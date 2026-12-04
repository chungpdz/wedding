import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Heart } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';

export default function RecipientLinkGenerator() {
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  const createLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const recipient = name.trim();
    if (!recipient) return;
    const url = new URL(window.location.href);
    url.pathname = '/';
    url.search = '';
    url.searchParams.set('to', recipient);
    setLink(url.toString());
    setCopied(false);
  };

  const copyLink = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="link-generator-page">
      <div className="link-generator-card">
        <Heart size={24} strokeWidth={1.1} className="link-generator-heart" />
        <span className="eyebrow">THIỆP MỜI THÀNH HÔN</span>
        <h1>Tạo link <i>mời riêng</i></h1>
        <p>Nhập tên người nhận để tạo một đường link cá nhân hóa. Khi mở link, tên người nhận sẽ hiện trên phong bì thiệp.</p>
        <form onSubmit={createLink}>
          <label htmlFor="recipient-name-page">TÊN NGƯỜI NHẬN</label>
          <div className="link-generator-fields">
            <input id="recipient-name-page" value={name} onChange={(event) => setName(event.target.value)} placeholder="Ví dụ: Minh Anh" maxLength={80} required />
            <button type="submit" className="button-primary">Tạo link <ArrowUpRight size={16} /></button>
          </div>
        </form>
        {link && (
          <div className="link-generator-result">
            <label htmlFor="generated-recipient-link">LINK ĐÃ TẠO</label>
            <div className="link-generator-fields">
              <input id="generated-recipient-link" value={link} readOnly />
              <button type="button" className="button-outline" onClick={copyLink}>{copied ? 'Đã sao chép' : 'Sao chép'}</button>
            </div>
          </div>
        )}
        <a className="link-generator-back" href="/">Mở trang thiệp cưới của {weddingConfig.groom} & {weddingConfig.bride}</a>
      </div>
    </main>
  );
}
