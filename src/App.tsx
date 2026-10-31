import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Heart, Menu, Music2, VolumeX, X } from 'lucide-react';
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
  ['#story', 'Chuyện tình yêu'], ['#date', 'Ngày cưới'], ['#gallery', 'Album ảnh'],
  ['#details', 'Địa điểm'], ['#rsvp', 'Xác nhận tham dự'], ['#gifts', 'Mừng cưới'],
] as const;

export default function App() {
  const [opened, setOpened] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollTo = useSmoothScroll(opened);
  const groomInitial = weddingConfig.groom.trim().charAt(0).toUpperCase();
  const brideInitial = weddingConfig.bride.trim().charAt(0).toUpperCase();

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
  }, []);

  useEffect(() => {
    if (!opened) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
      headerRef.current?.classList.toggle('header-scrolled', window.scrollY > window.innerHeight * 0.64);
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
  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) { audio.pause(); setMusicOn(false); return; }
    try { await audio.play(); setMusicOn(true); setMusicError(false); }
    catch { setMusicOn(false); setMusicError(true); }
  };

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
        <Gallery />
        <WeddingFilm />
        <WeddingDetails />
        <RSVP />
        <WeddingGifts />
        <FinalScene />
      </main>
      <footer className="site-footer">
        <span className="footer-monogram">{groomInitial} <i>&</i> {brideInitial}</span>
        <span>THƯƠNG GỬI · {weddingConfig.groom.toUpperCase()} & {weddingConfig.bride.toUpperCase()}</span>
        <span>HẠNH PHÚC TRỌN ĐỜI ♡</span>
      </footer>
      {opened && weddingConfig.backgroundMusic && (
        <>
          <audio ref={audioRef} src={weddingConfig.backgroundMusic} loop preload="none" onError={() => { setMusicError(true); setMusicOn(false); }} />
          <button type="button" className="music-toggle" onClick={toggleMusic} aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'} title={musicError ? 'Không tải được tệp nhạc' : 'Bật/tắt nhạc'}>
            {musicOn ? <Music2 size={18} /> : <VolumeX size={18} />}<span>{musicError ? 'LỖI NHẠC' : musicOn ? 'ĐANG PHÁT NHẠC' : 'BẬT NHẠC'}</span>
          </button>
        </>
      )}
      {!opened && <Envelope onOpen={() => { setOpened(true); window.scrollTo({ top: 0, behavior: 'instant' }); }} />}
    </>
  );
}
