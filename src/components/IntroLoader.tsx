import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface IntroLoaderProps {
  onComplete: () => void;
}

export const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelTopRef = useRef<HTMLDivElement>(null);
  const panelBottomRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const ctx = gsap.context(() => {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.4,
          delay: 0.5,
          onComplete: () => {
            if (overlayRef.current) overlayRef.current.style.display = 'none';
            onComplete();
          },
        });
      });
      return () => ctx.revert();
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (overlayRef.current) overlayRef.current.style.display = 'none';
          onComplete();
        },
      });

      gsap.set(iconRef.current, { scale: 0, rotation: -24, opacity: 0 });
      gsap.set(glowRef.current, { scale: 0.5, opacity: 0 });
      gsap.set(textRef.current, { opacity: 0, y: 16 });
      gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'center' });

      tl.to(iconRef.current, {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'back.out(1.8)',
      }, 0)
        .to(glowRef.current, {
          scale: 1.15,
          opacity: 0.85,
          duration: 0.65,
          ease: 'power2.out',
        }, 0.08)
        .to(textRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        }, 0.6)
        .to(lineRef.current, {
          scaleX: 1,
          duration: 0.65,
          ease: 'power2.inOut',
        }, 0.7)
        .to({}, { duration: 0.25 })
        .to(glowRef.current, { opacity: 0, duration: 0.25 }, 1.65)
        .to([iconRef.current, textRef.current, lineRef.current], {
          opacity: 0,
          scale: 0.9,
          duration: 0.3,
          ease: 'power2.in',
        }, 1.65)
        .to(panelTopRef.current, {
          yPercent: -100,
          duration: 0.55,
          ease: 'power3.inOut',
        }, 1.8)
        .to(panelBottomRef.current, {
          yPercent: 100,
          duration: 0.55,
          ease: 'power3.inOut',
        }, 1.8);
    });

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] pointer-events-auto select-none overflow-hidden"
      style={{ backgroundColor: 'transparent' }}
    >
      <div ref={panelTopRef} className="absolute top-0 left-0 right-0 h-1/2 bg-[#14102A] z-10" />
      <div ref={panelBottomRef} className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#14102A] z-10" />

      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
        <div
          ref={glowRef}
          className="absolute w-72 h-72 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(75,45,184,0.45) 0%, rgba(255,107,74,0.18) 50%, transparent 72%)',
          }}
        />
        <div
          ref={iconRef}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-24 overflow-hidden shadow-2xl border border-white/20"
        >
          <img src="/wonderpop-icon.jpg" alt="Wonderpop Studio icon" width={96} height={96} className="w-full h-full object-cover" />
        </div>
        <div
          ref={textRef}
          className="mt-5 text-xs sm:text-sm font-bold tracking-[0.36em] text-white uppercase"
        >
          WONDERPOP
        </div>
        <div
          ref={lineRef}
          className="mt-3 w-36 h-[2px] rounded-full bg-gradient-to-r from-[#FF6B4A] to-[#7C5CFF]"
        />
      </div>
    </div>
  );
};
