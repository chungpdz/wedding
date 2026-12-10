/**
 * Vercel Function: nhận RSVP từ website và chuyển dữ liệu an toàn tới Google Apps Script.
 * Không đưa GOOGLE_APPS_SCRIPT_URL hoặc GOOGLE_APPS_SCRIPT_TOKEN vào biến VITE_*.
 */
type Attendance = 'yes' | 'no';
type FriendOf = 'bride' | 'groom';
type GuestInput = {
  name: string;
  guests: number;
  attendance: Attendance;
  friendOf: FriendOf;
  message: string;
  submissionId: string;
  website?: string; // Honeypot, phải để trống.
};

const googleWebAppPattern = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const makeJson = (data: object, status = 200) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

type ConfigStatus = 'READY' | 'MISSING_URL' | 'INVALID_URL' | 'MISSING_TOKEN' | 'INVALID_TOKEN';

function config() {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL?.trim() || '';
  const token = process.env.GOOGLE_APPS_SCRIPT_TOKEN?.trim() || '';

  // Trạng thái chỉ cho biết biến môi trường hợp lệ; CHƯA chứng minh đã ghi được vào Sheets.
  // Không trả URL, token hoặc nội dung bí mật cho trình duyệt.
  let status: ConfigStatus = 'READY';
  if (!url) status = 'MISSING_URL';
  else if (!googleWebAppPattern.test(url) || /DEPLOYMENT_ID|YOUR|ID_WEB_APP_CUA_BAN/i.test(url)) {
    status = 'INVALID_URL';
  } else if (!token) status = 'MISSING_TOKEN';
  else if (token.length < 16 || /REPLACE_WITH|CHUOI_BI_MAT|YOUR_SECRET/i.test(token)) {
    status = 'INVALID_TOKEN';
  }
  return { url, token, ready: status === 'READY', status };
}

const setupHint: Record<Exclude<ConfigStatus, 'READY'>, string> = {
  MISSING_URL: 'Thiếu GOOGLE_APPS_SCRIPT_URL trong .env.local (local) hoặc Environment Variables (Vercel).',
  INVALID_URL: 'GOOGLE_APPS_SCRIPT_URL không hợp lệ. Dùng URL Web App gốc https://script.google.com/macros/s/.../exec, không dùng /dev hoặc URL mẫu.',
  MISSING_TOKEN: 'Thiếu GOOGLE_APPS_SCRIPT_TOKEN trong .env.local hoặc Environment Variables.',
  INVALID_TOKEN: 'GOOGLE_APPS_SCRIPT_TOKEN cần dài ít nhất 16 ký tự, không phải giá trị mẫu, và phải trùng RSVP_SECRET ở Apps Script.',
};

/** GET /api/rsvp: chỉ kiểm tra cấu hình máy chủ, không thử ghi Google Sheets. */
export function GET(): Response {
  const settings = config();
  return makeJson(settings.ready
    ? { configured: true, status: 'READY', message: 'API đã nhận cấu hình. Hãy gửi RSVP thử để kiểm tra Google Sheets.' }
    : { configured: false, status: settings.status, message: setupHint[settings.status as Exclude<ConfigStatus, 'READY'>] }
  );
}

export async function POST(request: Request): Promise<Response> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return makeJson({ ok: false, message: 'Dữ liệu gửi lên không đúng định dạng.' }, 415);
  }
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 6000) return makeJson({ ok: false, message: 'Nội dung quá dài.' }, 413);
  const settings = config();
  if (!settings.ready) {
    return makeJson({ ok: false, status: settings.status, message: 'Chưa cấu hình kết nối Google Sheets. Chủ website cần kiểm tra biến môi trường.' }, 503);
  }

  let input: GuestInput;
  try {
    const raw = await request.text();
    if (raw.length > 6000) return makeJson({ ok: false, message: 'Nội dung quá dài.' }, 413);
    input = JSON.parse(raw) as GuestInput;
  } catch {
    return makeJson({ ok: false, message: 'Không đọc được thông tin xác nhận.' }, 400);
  }

  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const message = typeof input?.message === 'string' ? input.message.trim() : '';
  const attendance = input?.attendance;
  const friendOf = input?.friendOf;
  const guests = input?.guests;
  const submissionId = typeof input?.submissionId === 'string' ? input.submissionId : '';
  if (input?.website) return makeJson({ ok: false, message: 'Dữ liệu không hợp lệ.' }, 400);
  if (!name || name.length > 120 || message.length > 1000 || !['yes', 'no'].includes(attendance)
      || !['bride', 'groom'].includes(friendOf)
      || !Number.isInteger(guests) || (attendance === 'yes' && (guests < 1 || guests > 10))
      || (attendance === 'no' && guests !== 0)
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submissionId)) {
    return makeJson({ ok: false, message: 'Thông tin không hợp lệ. Vui lòng kiểm tra lại.' }, 400);
  }

  try {
    const body = new URLSearchParams({
      secret: settings.token,
      name, guests: String(guests), attendance, friendOf, message, submissionId,
    });
    console.info('[RSVP] Forwarding submission to Google Apps Script', {
      friendOf,
      attendance,
      guests,
    });
    // Gọi Google Apps Script trên máy chủ để không lộ token và tránh CORS.
    // Chỉ gửi POST một lần: gửi lại có thể tạo bản ghi trùng khi phản hồi thất lạc.
    let upstream = await fetch(settings.url, {
      method: 'POST',
      body,
      // Apps Script trả 302 tới script.googleusercontent.com sau khi nhận POST.
      // Bắt redirect thủ công để GET URL phản hồi ngay, tránh follow tự động thành 404 HTML.
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json' },
    });

    const redirectUrl = upstream.headers.get('location');
    if (upstream.status >= 300 && upstream.status < 400 && redirectUrl) {
      upstream = await fetch(redirectUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(10000),
        headers: { Accept: 'application/json' },
      });
    }

    // Google ContentService có thể redirect sang script.googleusercontent.com.
    // Nếu redirect trả 404 tạm thời, chỉ GET lại URL phản hồi; KHÔNG POST lại.
    const redirectedContent404 = () => upstream.status === 404 &&
      /^https:\/\/script\.googleusercontent\.com\//.test(upstream.url);
    if (redirectedContent404()) {
      const responseUrl = upstream.url;
      for (const delay of [1200, 2500]) {
        await new Promise<void>((resolve) => setTimeout(resolve, delay));
        try {
          upstream = await fetch(responseUrl, {
            method: 'GET',
            redirect: 'follow',
            signal: AbortSignal.timeout(6000),
            headers: { Accept: 'application/json' },
          });
        } catch {
          // Có thể phản hồi đã hết hiệu lực hoặc Google đang lỗi tạm thời.
          break;
        }
        if (!redirectedContent404()) break;
      }
    }

    if (!upstream.ok) {
      const redirect404 = redirectedContent404();
      const reason = redirect404 ? 'GOOGLE_REDIRECT_404' : `GOOGLE_HTTP_${upstream.status}`;
      console.error('RSVP upstream HTTP failure:', reason);
      const hint = redirect404
        ? 'Google trả 404 tại URL phản hồi. Dữ liệu có thể đã được lưu: hãy kiểm tra Google Sheet trước khi gửi lại.'
        : upstream.status === 403 || upstream.status === 401
          ? 'Google từ chối truy cập. Kiểm tra Web App: Execute as Me, Who has access Anyone và URL /exec.'
          : upstream.status === 404
            ? 'Google trả 404. Kiểm tra URL Web App /exec và phiên bản triển khai Apps Script.'
            : `Google trả HTTP ${upstream.status}. Kiểm tra Apps Script → Executions và Vercel → Logs.`;
      return makeJson({ ok: false, status: reason, message: hint }, 502);
    }

    const rawResult = await upstream.text();
    let result: { ok?: boolean; submissionId?: string; error?: string };
    try {
      result = JSON.parse(rawResult) as typeof result;
    } catch {
      // Không trả HTML đăng nhập/Google lỗi về trình duyệt.
      console.error('RSVP upstream returned non-JSON content');
      return makeJson({
        ok: false,
        status: 'GOOGLE_NON_JSON',
        message: 'Google không trả JSON. Kiểm tra quyền Web App (Anyone), URL /exec và cập nhật phiên bản triển khai.',
      }, 502);
    }

    // Xác nhận cả hai điều kiện trước khi hiển thị gửi thành công.
    if (result.ok !== true || result.submissionId !== submissionId) {
      const reason = result.error === 'Unauthorized' ? 'AUTH_REJECTED'
        : result.error === 'Invalid input' ? 'INPUT_REJECTED'
        : result.error === 'Could not save RSVP' ? 'SHEETS_WRITE_FAILED'
        : 'UNCONFIRMED';
      console.error('Google Apps Script rejected RSVP:', reason);
      const explanations: Record<string, string> = {
        AUTH_REJECTED: 'Apps Script từ chối khóa. Kiểm tra GOOGLE_APPS_SCRIPT_TOKEN có trùng RSVP_SECRET.',
        INPUT_REJECTED: 'Apps Script từ chối dữ liệu. Kiểm tra đã triển khai phiên bản Code.gs mới nhất.',
        SHEETS_WRITE_FAILED: 'Apps Script không ghi được vào Sheet. Mở Apps Script → Executions để xem lỗi.',
        UNCONFIRMED: 'Apps Script chưa xác nhận bản ghi. Kiểm tra Google Sheet và phiên bản Code.gs đang triển khai.',
      };
      return makeJson({ ok: false, status: reason, message: explanations[reason] }, 502);
    }
    return makeJson({ ok: true, message: 'Đã lưu xác nhận tham dự vào Google Sheets.' });
  } catch (error) {
    const isTimeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    const reason = isTimeout ? 'GOOGLE_REQUEST_TIMEOUT' : 'GOOGLE_NETWORK_ERROR';
    // Không log token, body, URL có query hay dữ liệu khách mời.
    console.error('RSVP upstream request failed:', reason, error instanceof Error ? error.name : 'Unknown');
    return makeJson({
      ok: false,
      status: reason,
      message: isTimeout
        ? 'Google Apps Script phản hồi quá chậm. Kiểm tra Google Sheet trước khi thử gửi lại để tránh trùng.'
        : 'Máy chủ không kết nối được Google Apps Script. Kiểm tra URL, mạng máy chủ và Vercel → Logs.',
    }, 502);
  }
}
