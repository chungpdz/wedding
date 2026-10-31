import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { ArrowDown } from 'lucide-react';
import { weddingConfig } from '../../config/wedding';
import { formatDate } from '../../utils/date';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import Photo from '../shared/Photo';

type Props = { entered: boolean; onNavigate: (selector: string) => void };

export default function Hero({ entered, onNavigate }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!entered || !ref.current || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-inner > *', { y: 38, autoAlpha: 0, filter: 'blur(8px)', stagger: .18, duration: 1.15, ease: 'power3.out' });
      gsap.to('.hero-photo', { scale: 1.11, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1.2 } });
      gsap.to('.hero-inner', { yPercent: 20, opacity: .3, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 1.2 } });
    }, ref);
    return () => ctx.revert();
  }, [entered, reduced]);

  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-photo"><Photo src={weddingConfig.heroImage} alt="Ảnh cưới lãng mạn" /></div>
      <div className="hero-overlay" />
      <div className="hero-side-label">THIỆP MỜI NGÀY TRỌNG ĐẠI <span>·</span> {new Date(weddingConfig.weddingDate).getFullYear()}</div>
      <div className="hero-inner">
        <p className="hero-kicker">TRÂN TRỌNG KÍNH MỜI BẠN ĐẾN CHUNG VUI</p>
        <span className="hero-line" aria-hidden="true" />
        <h1 className="hero-names"><span>{weddingConfig.groom}</span><em>&</em><span>{weddingConfig.bride}</span></h1>
        <p className="hero-event-date">{formatDate(weddingConfig.weddingDate)}</p>
        <p className="hero-subline">Một ngày hạnh phúc, một đời bên nhau.</p>
      </div>
      <button type="button" className="hero-scroll" onClick={() => onNavigate('#story')} aria-label="Xem câu chuyện tình yêu">
        <span>CUỘN ĐỂ KHÁM PHÁ</span><ArrowDown size={18} />
      </button>
      <div className="hero-corner">01 / 09</div>
    </section>
  );
}
