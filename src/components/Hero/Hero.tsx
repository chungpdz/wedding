import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { ArrowDown } from '../shared/Icons';
import { weddingConfig } from '../../config/wedding';
import { formatDate } from '../../utils/date';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import Photo from '../shared/Photo';

type Props = { entered: boolean; onNavigate: (selector: string) => void };

export default function Hero({ entered, onNavigate }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  // Chỉ khởi tạo animation trước khi trình duyệt vẽ frame đầu tiên sau khi mở thiệp.
  // Dùng useLayoutEffect để tránh flash: DOM hiển thị rồi GSAP mới ẩn chữ.
  useLayoutEffect(() => {
    if (!entered || !ref.current || reduced) return;
    const ctx = gsap.context(() => {
      const photo = ref.current!.querySelector<HTMLElement>('.hero-photo');
      const content = ref.current!.querySelector<HTMLElement>('.hero-inner');
      const lines = gsap.utils.toArray<HTMLElement>('.hero-inner > *');

      // Entrance riêng; không animation filter/blur để tránh repaint nặng khi mới cuộn.
      gsap.fromTo(lines,
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.15, duration: 0.95,
          ease: 'power2.out', overwrite: 'auto', clearProps: 'opacity,visibility' },
      );

      // Ảnh Hero chỉ chuyển động theo ScrollTrigger. Không chạy đồng thời
      // CSS Ken Burns animation trên chính ảnh này.
      if (photo) {
        gsap.fromTo(photo, { scale: 1.02, force3D: true }, {
          scale: 1.10, force3D: true, ease: 'none',
          scrollTrigger: {
            trigger: ref.current, start: 'top top', end: 'bottom top',
            scrub: 0.85, invalidateOnRefresh: true,
          },
        });
      }

      // Không scrub opacity của cả Hero: việc này xung đột về thị giác
      // với opacity của từng dòng đang xuất hiện ở trên.
      if (content) {
        gsap.fromTo(content, { yPercent: 0, force3D: true }, {
          yPercent: 9, force3D: true, ease: 'none',
          scrollTrigger: {
            trigger: ref.current, start: 'top top', end: 'bottom top',
            scrub: 0.85, invalidateOnRefresh: true,
          },
        });
      }
    }, ref);
    return () => ctx.revert();
  }, [entered, reduced]);

  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-photo"><Photo src={weddingConfig.heroImage} mobileSrc={weddingConfig.heroMobileImage} alt="Ảnh cưới lãng mạn" loading="eager" decoding="sync" fetchPriority="high" /></div>
      <div className="hero-overlay" />
      <div className="hero-side-label">THIỆP MỜI NGÀY TRỌNG ĐẠI <span>·</span> {new Date(weddingConfig.weddingDate).getFullYear()}</div>
      <div className="hero-inner">
        <p className="hero-kicker">TRÂN TRỌNG KÍNH MỜI BẠN ĐẾN CHUNG VUI</p>
        <span className="hero-line" aria-hidden="true" />
        <h1 className="hero-names"><span>{weddingConfig.groom}</span><em>&</em><span>{weddingConfig.bride}</span></h1>
        <p className="hero-event-date">
          <span className="hero-date-label">DƯƠNG LỊCH</span>
          {formatDate(weddingConfig.weddingDate)}
          <span className="hero-lunar-date"><b>ÂM LỊCH</b> · {weddingConfig.lunarWeddingDate}</span>
        </p>
        <p className="hero-subline">Một ngày hạnh phúc, một đời bên nhau.</p>
      </div>
      <button type="button" className="hero-scroll" onClick={() => onNavigate('#story')} aria-label="Xem câu chuyện tình yêu">
        <span>CUỘN ĐỂ KHÁM PHÁ</span><ArrowDown size={18} />
      </button>
      <div className="hero-corner">01 / 09</div>
    </section>
  );
}
