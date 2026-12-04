import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Flower, Heart } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type Props = { onOpen: () => void; onStart?: () => void };

export default function Envelope({ onOpen, onStart }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [opening, setOpening] = useState(false);
  const [recipientName] = useState(() => new URLSearchParams(window.location.search).get('to')?.trim() || '');
  const reduced = useReducedMotion();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; timelineRef.current?.kill(); };
  }, []);

  const open = () => {
    if (opening) return;
    onStart?.(); // Gọi đồng bộ trong click để trình duyệt cho phép phát nhạc.
    setOpening(true);
    const root = rootRef.current;
    if (!root || reduced) { onOpen(); return; }
    const select = (s: string) => root.querySelector(s);
    timelineRef.current = gsap.timeline({ onComplete: onOpen })
      .to(select('.envelope-assembly'), { scale: 1.075, duration: .65, ease: 'power2.inOut' })
      .to(select('.wax-seal'), { autoAlpha: 0, scale: .5, duration: .28 }, '-=.12')
      .to(select('.envelope-flap'), { rotateX: -178, duration: 1.1, ease: 'power3.inOut' })
      .to(select('.envelope-letter'), { y: -150, duration: 1.05, ease: 'power2.out' }, '-=.45')
      .to(select('.envelope-assembly'), { scale: 1.23, y: 55, autoAlpha: 0, duration: .85, ease: 'power2.inOut' })
      .to(root, { autoAlpha: 0, duration: .7 }, '-=.35');
  };

  return (
    <div className="invitation-overlay" ref={rootRef} role="dialog" aria-modal="true" aria-label="Mở thiệp cưới">
      <span className="intro-deco intro-deco-a" aria-hidden="true"><Flower size="1em" strokeWidth={0.8} /></span>
      <span className="intro-deco intro-deco-b" aria-hidden="true"><Flower size="1em" strokeWidth={0.8} /></span>
      <div className="intro-topline">MỘT CHUYỆN TÌNH ĐẸP SẮP BẮT ĐẦU</div>
      <div className="intro-body">
        <span className="eyebrow intro-eyebrow">THIỆP MỜI THÀNH HÔN</span>
        <h1 className="intro-title">
          Trân trọng <i>kính mời.</i>
          {recipientName && <><br /><strong>{recipientName}</strong></>}
        </h1>
        <p className="intro-subtitle">Một lời mời nhỏ, gửi đến người chúng mình yêu thương</p>
        <div className="envelope-assembly" aria-hidden="true">
          <div className="envelope-back" />
          <div className="envelope-letter">
            <span>LỄ THÀNH HÔN CỦA</span>
            <strong>{weddingConfig.groom}<em> & </em>{weddingConfig.bride}</strong>
            <small>TỪ HÔM NAY, MÃI BÊN NHAU</small>
          </div>
          <div className="envelope-front" />
          <div className="envelope-flap" />
          <div className="wax-seal"><span><Heart size={25} fill="currentColor" strokeWidth={1.2} /></span></div>
        </div>
        <button type="button" className="button-primary open-invitation" onClick={open} disabled={opening}>
          <span>{opening ? 'Đang mở thiệp...' : 'Mở thiệp cưới'}</span><ArrowUpRight size={17} />
        </button>
        <span className="intro-footnote">THƯƠNG GỬI · {recipientName ? recipientName.toUpperCase() : 'DÀNH RIÊNG CHO BẠN'}</span>
      </div>
      <span className="intro-bottomline">CÙNG CHÚNG MÌNH LƯU GIỮ YÊU THƯƠNG</span>
    </div>
  );
}
