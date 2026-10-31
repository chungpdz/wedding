import { useEffect, useRef, useState } from 'react';
import { Expand, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { weddingConfig } from '../../config/wedding';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import Photo from '../shared/Photo';

function timeLabel(value: number) {
  if (!Number.isFinite(value)) return '0:00';
  return `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
}

type Props = { onOpenChange?: (isOpen: boolean) => void };

export default function WeddingFilm({ onOpenChange }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState(false);
  useScrollAnimation(sectionRef);

  const openFilm = () => { onOpenChange?.(true); setOpen(true); setError(false); };
  const closeFilm = () => { onOpenChange?.(false); setOpen(false); };

  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') closeFilm(); };
    window.addEventListener('keydown', key);
    videoRef.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    return () => {
      videoRef.current?.pause();
      window.removeEventListener('keydown', key);
      document.body.style.overflow = oldOverflow;
    };
  }, [open, onOpenChange]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try { await video.play(); setPlaying(true); }
      catch { setError(true); }
    } else { video.pause(); setPlaying(false); }
  };
  const fullscreen = () => { void videoRef.current?.requestFullscreen?.().catch(() => undefined); };
  const seek = (value: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = value;
    setPosition(value);
  };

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
      {weddingConfig.isDemoVideo && <p className="demo-hint">Video minh hoạ CC0; thay đường dẫn trong <code>src/config/wedding.ts</code> bằng phim cưới thực tế.</p>}
      {open && (
        <div className="video-modal" role="dialog" aria-modal="true" aria-label="Trình phát phim cưới" onClick={(e) => { if (e.target === e.currentTarget) closeFilm(); }}>
          <div className="video-dialog">
            <div className="video-dialog-head"><span>THƯỚC PHIM TÌNH YÊU</span>
              <button ref={closeRef} className="icon-button icon-light" onClick={closeFilm} aria-label="Đóng video"><X /></button></div>
            <video ref={videoRef} src={weddingConfig.weddingVideo} poster={weddingConfig.filmPoster}
              playsInline muted={muted} preload="metadata"
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
              onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)} onError={() => setError(true)}
              onClick={togglePlay} aria-label="Phim cưới" />
            {error && <p className="video-error">Không tải được video. Hãy kiểm tra đường dẫn MP4 trong cấu hình.</p>}
            <div className="video-controls">
              <button className="icon-button icon-light" onClick={togglePlay} aria-label={playing ? 'Tạm dừng' : 'Phát'}>
                {playing ? <Pause /> : <Play />}</button>
              <span className="video-time">{timeLabel(position)}</span>
              <input aria-label="Tua video" type="range" min={0} max={duration || 1} step={0.1} value={Math.min(position, duration || 1)}
                onChange={(e) => seek(Number(e.target.value))} />
              <span className="video-time">{timeLabel(duration)}</span>
              <button className="icon-button icon-light" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}>
                {muted ? <VolumeX /> : <Volume2 />}</button>
              <button className="icon-button icon-light" onClick={fullscreen} aria-label="Toàn màn hình"><Expand /></button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
