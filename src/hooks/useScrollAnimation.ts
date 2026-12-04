import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/** Scoped GSAP timelines: no duplicated ScrollTriggers, cleaned on unmount. */
export function useScrollAnimation(sectionRef: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((node) => {
        gsap.from(node, {
          y: node.classList.contains('gallery-tile') ? 24 : 48,
          autoAlpha: 0,
          filter: node.classList.contains('gallery-tile') ? 'none' : 'blur(7px)',
          duration: 1.13, ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 89%', once: true },
        });
      });
      if (window.matchMedia('(min-width: 768px)').matches) {
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((node) => {
          gsap.fromTo(node, { yPercent: -6 }, {
            yPercent: 6, ease: 'none',
            scrollTrigger: { trigger: node.parentElement ?? node, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
          });
        });
      }
      gsap.utils.toArray<HTMLElement>('[data-mask]').forEach((node) => {
        gsap.fromTo(node, { clipPath: 'inset(9% 0% 13% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.out',
          scrollTrigger: { trigger: node, start: 'top 85%', once: true },
        });
      });
      gsap.utils.toArray<SVGPathElement>('[data-draw]').forEach((path) => {
        const length = path.getTotalLength?.() ?? 0;
        if (!length) return;
        gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, {
          strokeDashoffset: 0, duration: 1.8, ease: 'power2.out',
          scrollTrigger: { trigger: path, start: 'top 86%', once: true },
        });
      });
    }, section);
    return () => ctx.revert();
  }, [sectionRef, reduced]);
}
