import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/** One ticker controls Lenis; ScrollTrigger stays in step with the same RAF clock. */
export function useSmoothScroll(enabled = true) {
  const lenisRef = useRef<Lenis | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!enabled || reduced) return;
    const lenis = new Lenis({
      duration: 1.12,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1,
      wheelMultiplier: 0.9,
      anchors: true,
    });
    lenisRef.current = lenis;
    const tick = (time: number) => lenis.raf(time * 1000);
    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onLenisScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();
    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled, reduced]);

  return (selector: string) => {
    if (lenisRef.current) lenisRef.current.scrollTo(selector, { offset: -68 });
    else document.querySelector(selector)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  };
}
