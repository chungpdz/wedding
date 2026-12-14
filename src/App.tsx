import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { Heart, Menu, Music2, VolumeX, X } from './components/shared/Icons';
import { weddingConfig } from './config/wedding';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import Envelope from './components/Envelope/Envelope';
import Hero from './components/Hero/Hero';
import LoveStory from './components/LoveStory/LoveStory';
import SaveTheDate from './components/SaveTheDate/SaveTheDate';
import Gallery from './components/Gallery/Gallery';
import WeddingFilm from './components/WeddingFilm/WeddingFilm';
import WeddingDetails from './components/WeddingDetails/WeddingDetails';
import RSVP from './components/RSVP/RSVP';
import WeddingGifts from './components/WeddingGifts/WeddingGifts';
import FinalScene from './components/FinalScene/FinalScene';

const links = [
  ['#story', 'Chuyện tình yêu'], ['#date', 'Ngày cưới'], ['#details', 'Địa điểm'],
  ['#rsvp', 'Xác nhận tham dự'], ['#gifts', 'Mừng cưới'], ['#gallery', 'Album ảnh'],
  ['#film', 'Video cưới'],
] as const;

export default function App() {
  const [opened, setOpened] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const musicPlayingRef = useRef(false);
  const shouldResumeAfterVideoRef = useRef(false);
  const scrollTo = useSmoothScroll(opened);
  const groomInitial = weddingConfig.groomInitial;
  const brideInitial = weddingConfig.brideInitial;

  useEffect(() => {
    const theme = weddingConfig.theme;
    const root = document.documentElement;
    root.style.setProperty('--pink', theme.primary);
    root.style.setProperty('--rose', theme.secondary);
    root.style.setProperty('--ivory', theme.background);
    root.style.setProperty('--mauve', theme.accent);
    root.style.setProperty('--gold', theme.gold);
    const title = `Thiệp cưới ${weddingConfig.groom} & ${weddingConfig.bride}`;
    document.title = title;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    const seoImage = new URL(weddingConfig.seoImage, window.location.origin).toString();
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', seoImage);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', seoImage);
  }, []);

  useEffect(() => {
    if (!opened) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
      // Ngưỡng có hysteresis để tránh chớp header ở ranh giới màu nền.
      const header = headerRef.current;
      if (header) {
        const threshold = window.innerHeight * 0.64;
        if (window.scrollY > threshold + 12) header.classList.add('header-scrolled');
        else if (window.scrollY < threshold - 12) header.classList.remove('header-scrolled');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [opened]);

  const navigate = (selector: string) => { scrollTo(selector); setMenuOpen(false); };
  const clickAnchor = (event: MouseEvent<HTMLAnchorElement>, hash: string) => {
    event.preventDefault(); navigate(hash);
  };
  // Phát nhạc chỉ sau tương tác trực tiếp: click "Mở thiệp" hoặc nút nhạc.
  // Audio luôn được mount trước khi mở thiệp, tránh browser chặn autoplay.
  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    const tracks = weddingConfig.backgroundMusic;
    if (!audio || tracks.length === 0) return;
    audio.volume = Math.max(0, Math.min(1, weddingConfig.backgroundMusicVolume));
    setMusicError(false);
    void audio.play().catch(() => {
      // Nếu trình duyệt chặn hoặc không tải được MP3, khách vẫn có thể bật lại.
      setMusicError(true);
      setMusicOn(false);
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const tracks = weddingConfig.backgroundMusic;
    if (!audio || !musicPlayingRef.current || tracks.length === 0) return;
    audio.volume = Math.max(0, Math.min(1, weddingConfig.backgroundMusicVolume));
    audio.load();
    void audio.play().catch(() => {
      musicPlayingRef.current = false;
      setMusicError(true);
      setMusicOn(false);
    });
  }, [currentTrack]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) { audio.pause(); return; }
    startMusic();
  };

  // Không để nhạc nền chồng lên âm thanh trong video cưới.
  const handleFilmOpenChange = useCallback((isOpen: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isOpen) {
      shouldResumeAfterVideoRef.current = !audio.paused;
      audio.pause();
    } else if (shouldResumeAfterVideoRef.current) {
      shouldResumeAfterVideoRef.current = false;
      // Đóng video bằng click / Escape là hành động chủ động của người dùng.
      void audio.play().catch(() => {
        setMusicError(true);
        setMusicOn(false);
      });
    }
  }, []);

  return (
    <>
      <div className="scroll-progress" ref={progressRef} aria-hidden="true" />
      {opened && (
        <header className="site-header" ref={headerRef}>
          <a href="#home" className="brand" onClick={(e) => clickAnchor(e, '#home')} aria-label="Về đầu trang">{groomInitial} <span>&</span> {brideInitial}</a>
          <nav className={`site-nav ${menuOpen ? 'nav-visible' : ''}`} aria-label="Điều hướng chính">
            {links.map(([hash, text]) => <a href={hash} key={hash} onClick={(e) => clickAnchor(e, hash)}>{text}</a>)}
          </nav>
          <div className="header-right"><a href="#rsvp" className="header-rsvp" onClick={(e) => clickAnchor(e, '#rsvp')}>Tham dự <Heart size={13} /></a>
            <button type="button" className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={menuOpen}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>
        </header>
      )}
      <main>
        <Hero entered={opened} onNavigate={navigate} />
        <LoveStory />
        <SaveTheDate />
        <WeddingDetails />
        <RSVP />
        <WeddingGifts />
        <Gallery />
        <WeddingFilm onOpenChange={handleFilmOpenChange} />
        <FinalScene />
      </main>
      <footer className="site-footer">
        <span className="footer-monogram">{groomInitial} <i>&</i> {brideInitial}</span>
        <span>THƯƠNG GỬI · {weddingConfig.groom.toUpperCase()} & {weddingConfig.bride.toUpperCase()}</span>
        <span>HẠNH PHÚC TRỌN ĐỜI <Heart size={14} aria-hidden="true" /></span>
      </footer>
      {weddingConfig.backgroundMusic.length > 0 && (
        <audio
          ref={audioRef}
          src={weddingConfig.backgroundMusic[currentTrack]}
          preload="none"
          onPlay={() => { musicPlayingRef.current = true; setMusicOn(true); setMusicError(false); }}
          onPause={() => { if (!audioRef.current?.ended) musicPlayingRef.current = false; setMusicOn(false); }}
          onEnded={() => { musicPlayingRef.current = true; setCurrentTrack((track) => (track + 1) % weddingConfig.backgroundMusic.length); }}
          onError={() => { musicPlayingRef.current = false; setMusicError(true); setMusicOn(false); }}
        />
      )}
      {opened && weddingConfig.backgroundMusic.length > 0 && (
        <button
          type="button"
          className={`music-toggle ${musicOn ? 'music-toggle--playing' : ''}`}
          onClick={toggleMusic}
          aria-pressed={musicOn}
          aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          title={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        >
          <span className="music-toggle-icon" aria-hidden="true">
            {musicOn ? <Music2 size={20} /> : <VolumeX size={20} />}
          </span>
          <span className="music-toggle-text">
            <strong>NHẠC NỀN</strong>
            <small aria-live="polite">{musicError ? 'Không phát được · Thử lại' : musicOn ? 'Đang phát · Nhấn để tắt' : 'Đã tắt · Nhấn để bật'}</small>
          </span>
          <span className="music-toggle-equalizer" aria-hidden="true"><i /><i /><i /><i /></span>
        </button>
      )}
      {!opened && <Envelope onStart={startMusic} onOpen={() => { setOpened(true); window.scrollTo({ top: 0, behavior: 'instant' }); }} />}
    </>
  );
}
