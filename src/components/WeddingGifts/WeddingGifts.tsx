import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Flower, Gift, Heart, QrCode, Sparkles } from '../shared/Icons';
import { weddingConfig, type WeddingBankAccount } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

/**
 * Dùng ảnh ngân hàng xuất sẵn khi có qrImage; nếu không, tạo VietQR từ
 * bankBin/accountNumber. Không đặt số tiền mặc định để người gửi tự quyết định.
 * VietQR Quick Link: https://www.vietqr.io/qr-dong
 */
function getQrImage(account: WeddingBankAccount): string {
  const localQr = account.qrImage.trim();
  if (localQr) return localQr;
  const bin = account.bankBin.trim();
  const number = account.accountNumber.trim();
  if (!/^\d{6}$/.test(bin) || !/^\d{5,20}$/.test(number) || !account.accountHolder.trim()) return '';
  const image = new URL(`https://img.vietqr.io/image/${bin}-${number}-qr_only.png`);
  if (account.transferNote.trim()) image.searchParams.set('addInfo', account.transferNote.trim());
  image.searchParams.set('accountName', account.accountHolder.trim());
  return image.toString();
}

type GiftCardProps = { person: 'bride' | 'groom'; name: string; account: WeddingBankAccount };

function GiftCard({ person, name, account }: GiftCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [imageFailed, setImageFailed] = useState(false);
  const frontButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const qrImage = getQrImage(account);
  const configured = Boolean(qrImage);

  useEffect(() => { setImageFailed(false); }, [qrImage]);

  const flip = (next: boolean) => {
    setFlipped(next);
    setCopyStatus('idle');
    // Keep keyboard focus on the visible side after a flip.
    requestAnimationFrame(() => (next ? backButtonRef : frontButtonRef).current?.focus({ preventScroll: true }));
  };

  const copyNumber = async () => {
    if (!account.accountNumber.trim()) return;
    try {
      await navigator.clipboard.writeText(account.accountNumber.trim());
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <article className={`gift-card gift-card-${person}`} data-reveal>
      <div className={`gift-card-inner ${flipped ? 'gift-card-is-flipped' : ''}`}>
        <div className="gift-face gift-face-front" aria-hidden={flipped} onClick={() => { if (!flipped) flip(true); }}>
          <span className="gift-face-border" aria-hidden="true" />
          <div className="gift-front-flower flower-top" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div>
          <div className="gift-front-flower flower-bottom" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div>
          <span className="gift-card-kicker">{person === 'bride' ? 'TẶNG CÔ DÂU' : 'TẶNG CHÚ RỂ'}</span>
          <div className="gift-medallion" aria-hidden="true"><Heart size={27} strokeWidth={1.3} /></div>
          <span className="gift-italic">Gửi một chút yêu thương</span>
          <h3>{name}</h3>
          <p>Chỉ cần một lời chúc thật lòng cũng đủ làm ngày vui thêm trọn vẹn.</p>
          <button
            ref={frontButtonRef}
            type="button"
            className="gift-flip-trigger"
            onClick={(event) => { event.stopPropagation(); flip(true); }}
            tabIndex={flipped ? -1 : 0}
            aria-label={`Lật thẻ để xem mã QR ngân hàng của ${name}`}
            aria-expanded={flipped}
          >
            <QrCode size={17} strokeWidth={1.6} /> Lật thẻ xem mã QR
          </button>
          <span className="gift-footer-ornament" aria-hidden="true"><Heart size={16} /><Heart size={16} /><Heart size={16} /></span>
        </div>

        <div className="gift-face gift-face-back" aria-hidden={!flipped}>
          <span className="gift-face-border" aria-hidden="true" />
          <div className="gift-back-topline">
            <button
              ref={backButtonRef}
              className="gift-back-button"
              type="button"
              onClick={() => flip(false)}
              tabIndex={flipped ? 0 : -1}
              aria-label={`Quay lại mặt trước của thẻ ${name}`}
            ><ArrowLeft size={15} /> Quay lại</button>
            <span className="gift-back-mark"><Gift size={18} strokeWidth={1.3} /></span>
          </div>
          <h3>Mừng cưới <i>{person === 'bride' ? 'cô dâu' : 'chú rể'}</i></h3>
          <p className="gift-back-intro">Quét mã bằng ứng dụng ngân hàng để gửi lời chúc.</p>
          <div className="gift-qr-frame">
            {configured && !imageFailed ? (
              <img src={qrImage} alt={`Mã QR nhận chuyển khoản của ${name}`} loading="lazy" width="220" height="220" onError={() => setImageFailed(true)} />
            ) : (
              <div className="gift-qr-empty" role="status">
                <QrCode size={54} strokeWidth={1} aria-hidden="true" />
                <span>{imageFailed ? 'Không tải được ảnh QR' : 'Chưa cập nhật mã QR'}</span>
                <small>{imageFailed ? 'Vui lòng thử lại sau' : 'Cô dâu chú rể sẽ bổ sung thông tin ngân hàng'}</small>
              </div>
            )}
          </div>
          <dl className="gift-bank-details">
            <div><dt>Ngân hàng</dt><dd>{account.bankName || 'Chưa cập nhật'}</dd></div>
            <div><dt>Chủ tài khoản</dt><dd>{account.accountHolder || 'Chưa cập nhật'}</dd></div>
            <div><dt>Số tài khoản</dt><dd className="gift-account-row"><span>{account.accountNumber || 'Chưa cập nhật'}</span>
              <button
                className="gift-copy-button" type="button" onClick={copyNumber}
                disabled={!account.accountNumber.trim()}
                tabIndex={flipped && Boolean(account.accountNumber.trim()) ? 0 : -1}
                aria-label={`Sao chép số tài khoản của ${name}`}
                title="Sao chép số tài khoản"
              >{copyStatus === 'copied' ? <Check size={15} /> : <Copy size={15} />}</button>
            </dd></div>
          </dl>
          <p className="gift-copy-notice" role="status">
            {copyStatus === 'copied' ? 'Đã sao chép số tài khoản' : copyStatus === 'failed' ? 'Không thể sao chép tự động. Vui lòng sao chép thủ công.' : 'Vui lòng kiểm tra đúng người nhận trước khi chuyển khoản.'}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function WeddingGifts() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollAnimation(sectionRef);
  return (
    <section className="section gifts-section" id="gifts" ref={sectionRef}>
      <div className="gifts-ambient-star gifts-star-one" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div>
      <div className="gifts-ambient-star gifts-star-two" aria-hidden="true"><Flower size="1em" strokeWidth={0.85} /></div>
      <div className="section-heading" data-reveal>
        <span className="eyebrow">HỘP MỪNG CƯỚI</span>
        <span className="script heading-script">gửi chút yêu thương</span>
        <h2>Lời chúc <i>trăm năm</i></h2>
        <p>Sự hiện diện và tình cảm của bạn là món quà quý giá nhất. Với những người muốn gửi lời chúc từ xa, chúng mình có chuẩn bị một góc nhỏ ở đây.</p>
      </div>
      <div className="gifts-grid container">
        <GiftCard person="bride" name={weddingConfig.bride} account={weddingConfig.giftAccounts.bride} />
        <GiftCard person="groom" name={weddingConfig.groom} account={weddingConfig.giftAccounts.groom} />
      </div>
      <p className="gifts-after" data-reveal><Sparkles size={16} strokeWidth={1.4} aria-hidden="true" /> CẢM ƠN BẠN ĐÃ THƯƠNG VÀ CHÚC PHÚC CHO CHÚNG MÌNH <Sparkles size={16} strokeWidth={1.4} aria-hidden="true" /></p>
    </section>
  );
}
