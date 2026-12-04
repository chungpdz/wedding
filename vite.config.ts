import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { GET, POST } from './api/rsvp';

// Trên môi trường local: Vite chạy /api/rsvp tương tự Vercel Function.
// Khi deploy Vercel, thư mục /api được Vercel xử lý riêng.
export default defineConfig(({ mode }) => {
  const serverEnv = loadEnv(mode, process.cwd(), '');
  const configuredHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteOrigin = configuredHost ? `https://${configuredHost.replace(/^https?:\/\//, '').replace(/\/$/, '')}` : '';
  if (serverEnv.GOOGLE_APPS_SCRIPT_URL) process.env.GOOGLE_APPS_SCRIPT_URL ??= serverEnv.GOOGLE_APPS_SCRIPT_URL;
  if (serverEnv.GOOGLE_APPS_SCRIPT_TOKEN) process.env.GOOGLE_APPS_SCRIPT_TOKEN ??= serverEnv.GOOGLE_APPS_SCRIPT_TOKEN;

  return {
    plugins: [
      react(),
      {
        name: 'absolute-social-metadata',
        transformIndexHtml(html) {
          if (!siteOrigin) return html;
          return html
            .replace(/content="\//g, `content="${siteOrigin}/`)
            .replace(/href="\//g, `href="${siteOrigin}/`);
        },
      },
      {
        name: 'local-rsvp-endpoint',
        configureServer(server) {
          server.middlewares.use('/api/rsvp', async (req, res) => {
            try {
              const request = new Request('http://localhost/api/rsvp', {
                method: req.method,
                ...(req.method === 'POST' ? { body: await new Promise<string>((resolve, reject) => {
                  let body = '';
                  req.on('data', (part: Buffer) => {
                    body += part.toString();
                    if (body.length > 6000) req.destroy(new Error('Payload too large'));
                  });
                  req.on('end', () => resolve(body));
                  req.on('error', reject);
                }) } : {}),
                headers: { 'content-type': req.headers['content-type'] || '' },
              });
              const response = req.method === 'GET' ? GET() : req.method === 'POST'
                ? await POST(request)
                : Response.json({ message: 'Method not allowed' }, { status: 405 });
              res.statusCode = response.status;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(await response.text());
            } catch {
              if (!res.writableEnded) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, message: 'Lỗi máy chủ.' })); }
            }
          });
        },
      },
    ],
    build: { target: 'es2022', cssCodeSplit: true },
  };
});
