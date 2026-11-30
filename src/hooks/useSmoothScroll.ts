import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useQuality } from './useQuality';

gsap.registerPlugin(ScrollTrigger);

export const useSmoothScroll = (isLocked: boolean = true) => {
  const lenisRef = useRef<Lenis | null>(null);
  const { quality, isTouch } = useQuality();

  // Disable Lenis on touch devices or on LOW/LITE tiers (use native scroll)
  const useLenis = !isTouch && quality !== 'low' && quality !== 'lite';

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !useLenis) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    lenisRef.current = lenis;

    if (isLocked) {
      lenis.stop();
      document.body.classList.add('lock-scroll');
    }

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
      document.body.classList.remove('lock-scroll');
    };
  }, [useLenis]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) {
      if (isLocked) {
        document.body.classList.add('lock-scroll');
      } else {
        document.body.classList.remove('lock-scroll');
        ScrollTrigger.refresh();
      }
      return;
    }

    if (isLocked) {
      lenis.stop();
      document.body.classList.add('lock-scroll');
    } else {
      lenis.start();
      document.body.classList.remove('lock-scroll');
      ScrollTrigger.refresh();
    }
  }, [isLocked]);

  return lenisRef;
};
