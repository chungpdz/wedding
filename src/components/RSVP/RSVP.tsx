import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Flower, Heart, Send } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

type FormData = { name: string; guests: number; attendance: 'yes' | 'no'; friendOf: 'bride' | 'groom'; message: string; consent: boolean };
type Connection = 'checking' | 'connected' | 'disconnected';
const initial: FormData = { name: '', guests: 1, attendance: 'yes', friendOf: 'bride', message: '', consent: false };

const recipientNameFromLink = () => new URLSearchParams(window.location.search).get('to')?.trim().slice(0, 120) || '';

export default function RSVP() {
  const ref = useRef<HTMLElement>(null);
  const submissionId = useRef<string | null>(null);
  const [data, setData] = useState<FormData>(() => ({ ...initial, name: recipientNameFromLink() }));
  const [connection, setConnection] = useState<Connection>('checking');
  const [connectionHint, setConnectionHint] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  useScrollAnimation(ref);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/rsvp', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('API unavailable');
        const result = await response.json() as { configured?: boolean; message?: string };
        setConnection(result.configured === true ? 'connected' : 'disconnected');
        setConnectionHint(result.configured === true ? '' : (result.message || 'Chưa có cấu hình Google Sheets.'));
      })
      .catch(() => { if (!controller.signal.aborted) { setConnection('disconnected'); setConnectionHint('Không gọi được /api/rsvp. Kiểm tra máy chủ Vite/Vercel hoặc cấu hình deploy.'); } });
    return () => controller.abort();
  }, []);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((current) => ({ ...current, [key]: value }));
    setNotice(null);
    submissionId.current = null;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || connection !== 'connected') return;
    setNotice(null);
    const name = data.name.trim();
    const guests = data.attendance === 'no' ? 0 : data.guests;
    if (!name || name.length > 120 || data.message.length > 1000 ||
        (data.attendance === 'yes' && (guests < 1 || guests > 10)) || !data.consent) {
      setNotice({ ok: false, text: 'Vui lòng kiểm tra họ tên, số khách và đồng ý gửi thông tin.' });
      return;
    }
    submissionId.current ??= crypto.randomUUID();
    setSending(true);
    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, guests, attendance: data.attendance, friendOf: data.friendOf, message: data.message.trim(),
          submissionId: submissionId.current, website: '',
        }),
      });
      const result = await response.json() as { ok?: boolean; message?: string; status?: string };
      if (!response.ok || result.ok !== true) throw new Error(`${result.message || 'Chưa thể lưu xác nhận.'}${result.status ? ` (Mã lỗi: ${result.status})` : ''}`);
      submissionId.current = null;
      setData(initial);
      setNotice({ ok: true, text: 'Đã ghi nhận xác nhận tham dự vào Google Sheets. Chúng mình cảm ơn bạn!' });
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : 'Không thể gửi xác nhận. Vui lòng thử lại.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section rsvp-section" id="rsvp" ref={ref}>
      <div className="section-heading" data-reveal>
        <span className="eyebrow">MONG ĐƯỢC CHUNG VUI CÙNG BẠN</span>
        <span className="script heading-script">thật nhiều yêu thương</span>
        <h2>Xác nhận <i>tham dự</i></h2>
        <p>Sự hiện diện của bạn sẽ khiến ngày vui thêm ý nghĩa.</p>
      </div>
      <div className="rsvp-card container-narrow" data-reveal>
        <div className="rsvp-ornament" aria-hidden="true"><Flower size="1em" strokeWidth={1} /></div>
        <Heart size={22} strokeWidth={1.1} className="rsvp-heart" aria-hidden="true" />
        <div className="rsvp-card-heading">
          <span className="eyebrow">SỰ HIỆN DIỆN CỦA BẠN LÀ NIỀM HẠNH PHÚC</span>
          <h3>Hẹn gặp <i>bạn nhé!</i></h3>
        </div>
        {connection === 'checking' && <p className="demo-banner" role="status">Đang kiểm tra kết nối Google Sheets...</p>}
        {connection === 'disconnected' && <p className="demo-banner" role="alert"><strong>CHƯA KẾT NỐI GOOGLE SHEETS</strong> — {connectionHint || 'Chức năng gửi xác nhận chưa sẵn sàng.'}</p>}
        <form className="rsvp-form" onSubmit={submit}>
          <label htmlFor="guest-name">HỌ VÀ TÊN *</label>
          <input id="guest-name" type="text" maxLength={120} autoComplete="name" required placeholder="Tên của bạn" value={data.name} onChange={(e) => update('name', e.target.value)} />
          <div style={{ marginTop: '12px' }}>
            <fieldset className="rsvp-attendance">
            <legend >BẠN SẼ THAM DỰ? *</legend>
            <div className="attendance-choices">
              <label><input type="radio" name="attendance" value="yes" checked={data.attendance === 'yes'} onChange={() => update('attendance', 'yes')} /><span>Có, mình sẽ đến</span></label>
              <label><input type="radio" name="attendance" value="no" checked={data.attendance === 'no'} onChange={() => update('attendance', 'no')} /><span>Rất tiếc, mình không thể</span></label>
            </div>
          </fieldset>
          </div>
          <div className="rsvp-form-row rsvp-guest-count">
            <div>
              <label htmlFor="guest-count">SỐ NGƯỜI THAM DỰ *</label>
              <select id="guest-count" value={data.attendance === 'no' ? 0 : data.guests} disabled={data.attendance === 'no'} onChange={(e) => update('guests', Number(e.target.value))}>
                {data.attendance === 'no' && <option value={0}>0 người</option>}
                {Array.from({ length: 10 }, (_, i) => <option value={i + 1} key={i + 1}>{i + 1} người</option>)}
              </select>
            </div>
          </div>
          <label htmlFor="guest-side">BẠN LÀ BẠN CỦA AI? *</label>
          <select id="guest-side" value={data.friendOf} onChange={(e) => update('friendOf', e.target.value as FormData['friendOf'])}>
            <option value="bride">Bạn cô dâu</option>
            <option value="groom">Bạn chú rể</option>
          </select>
          <label htmlFor="guest-message">LỜI NHẮN GỬI YÊU THƯƠNG</label>
          <textarea id="guest-message" rows={4} maxLength={1000} placeholder="Gửi lời chúc đến cô dâu và chú rể..." value={data.message} onChange={(e) => update('message', e.target.value)} />
          <label className="rsvp-consent"><input type="checkbox" required checked={data.consent} onChange={(e) => update('consent', e.target.checked)} />
            <span>Mình đồng ý gửi thông tin trên để cô dâu chú rể chuẩn bị và sắp xếp tiệc cưới.</span>
          </label>
          <button type="submit" className="button-primary rsvp-submit" disabled={sending || connection !== 'connected'}>
            {sending ? 'Đang gửi xác nhận...' : connection === 'checking' ? 'Đang kiểm tra...' : 'Gửi xác nhận tham dự'}<Send size={16} />
          </button>
          {notice && <p className={`rsvp-message ${notice.ok ? 'rsvp-message-ok' : 'rsvp-message-error'}`} role="status">
            {notice.ok && <CheckCircle2 size={18} />}{notice.text}</p>}
          <span className="rsvp-footnote">{weddingConfig.groom} & {weddingConfig.bride} · THƯƠNG GỬI</span>
        </form>
      </div>
    </section>
  );
}
