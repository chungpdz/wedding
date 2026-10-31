import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, X } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import Photo from '../shared/Photo';

export default function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const touchX = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const images = weddingConfig.galleryImages;
  useScrollAnimation(ref);
  const next = () => setActive((i) => i === null ? 0 : (i + 1) % images.length);
  const previous = () => setActive((i) => i === null ? 0 : (i - 1 + images.length) % images.length);
  useEffect(() => {
    if (active === null) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
      if (event.key === 'ArrowRight') setActive((i) => i === null ? 0 : (i + 1) % images.length);
      if (event.key === 'ArrowLeft') setActive((i) => i === null ? 0 : (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = oldOverflow; };
  }, [active, images.length]);

  return (
    <section className="section gallery-section" id="gallery" ref={ref}>
      <div className="section-heading" data-reveal>
        <span className="eyebrow">NHỮNG KHOẢNH KHẮC ĐÁNG NHỚ</span>
        <span className="script heading-script">mình cùng lưu giữ</span>
        <h2>Khoảnh khắc <i>yêu thương</i></h2>
        <p>Những khoảnh khắc bình dị, lưu giữ một tình yêu lớn.</p>
      </div>
      <div className="gallery-grid container">
        {images.map((src, index) => (
          <button type="button" className={`gallery-tile gallery-tile-${index % 8}`} key={`${src}-${index}`}
            onClick={() => setActive(index)} data-reveal aria-label={`Mở ảnh ${index + 1} trong album cưới`}>
            <Photo src={src} alt={`Kỷ niệm cưới số ${index + 1}`} />
            <span className="gallery-tile-label"><span>KỶ NIỆM / 0{index + 1}</span><span><ArrowUpRight size={18} /></span></span>
          </button>
        ))}
      </div>
      <div className="gallery-after" data-reveal>TÌNH YÊU ĐƯỢC DỆT TỪ NHỮNG ĐIỀU BÉ NHỎ <span>✴</span></div>
      {active !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Album ảnh cưới"
          onClick={(e) => { if (e.target === e.currentTarget) setActive(null); }}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 55) { if (dx < 0) next(); else previous(); }
          }}>
          <div className="lightbox-top"><span>KỶ NIỆM / {String(active + 1).padStart(2, '0')} — {String(images.length).padStart(2, '0')}</span>
            <button ref={closeRef} className="icon-button icon-light" onClick={() => setActive(null)} aria-label="Đóng album"><X size={22} /></button></div>
          <div className="lightbox-center"><button className="icon-button icon-light" onClick={previous} aria-label="Ảnh trước"><ArrowLeft /></button>
            <img src={images[active]} alt={`Ảnh kỷ niệm ${active + 1}`} key={active} />
            <button className="icon-button icon-light" onClick={next} aria-label="Ảnh tiếp theo"><ArrowRight /></button></div>
          <div className="lightbox-footer">MỘT PHẦN CÂU CHUYỆN TÌNH YÊU <span><Heart size={16} fill="currentColor" /></span></div>
        </div>
      )}
    </section>
  );
}
