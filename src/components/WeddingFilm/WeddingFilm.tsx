import { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import Photo from '../shared/Photo';

function toYouTubeEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const videoId = parsed.searchParams.get('v') || parsed.pathname.split('/').filter(Boolean).pop();
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : url;
  } catch {
    return url;
  }
}

type Props = { onOpenChange?: (isOpen: boolean) => void };

export default function WeddingFilm({ onOpenChange }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useScrollAnimation(sectionRef);

  const openFilm = () => { onOpenChange?.(true); setOpen(true); };
  const closeFilm = () => { onOpenChange?.(false); setOpen(false); };

  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') closeFilm(); };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = oldOverflow;
    };
  }, [open, onOpenChange]);

  return (
    <section className="section film-section" id="film" ref={sectionRef}>
      <div className="film-title" data-reveal><span className="eyebrow">CÂU CHUYỆN TÌNH QUA THƯỚC PHIM</span>
        <span className="script heading-script">cùng xem nhé</span>
        <h2>Thước phim <i>tình yêu</i></h2>
        <p>Những khoảnh khắc ngọt ngào được lưu lại qua từng thước phim.</p>
      </div>
      <div className="film-frame container" data-reveal data-mask>
        <Photo src={weddingConfig.filmPoster} alt="Ảnh bìa bộ phim cưới" />
        <div className="film-poster-shade" />
        <button type="button" className="film-play" onClick={openFilm} aria-label="Phát video">
          <Play size={26} fill="currentColor" /><span>XEM PHIM CƯỚI</span>
        </button>
        <span className="film-corner">YÊU THƯƠNG · KỶ NIỆM · HẠNH PHÚC</span>
      </div>
      {open && (
        <div className="video-modal" role="dialog" aria-modal="true" aria-label="Trình phát phim cưới" onClick={(e) => { if (e.target === e.currentTarget) closeFilm(); }}>
          <div className="video-dialog">
            <div className="video-dialog-head"><span>THƯỚC PHIM TÌNH YÊU</span>
              <button ref={closeRef} className="icon-button icon-light" onClick={closeFilm} aria-label="Đóng video"><X /></button></div>
            <iframe className="video-youtube" src={toYouTubeEmbedUrl(weddingConfig.weddingVideo)}
              title="Phim cưới Đức Chung và Hồng Ngọc" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen loading="lazy" />
          </div>
        </div>
      )}
    </section>
  );
}
