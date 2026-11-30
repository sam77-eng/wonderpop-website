import React, { useEffect, useRef, useState } from 'react';
import { useQuality } from '../hooks/useQuality';

export const CustomCursor: React.FC = () => {
  const { quality, isTouch } = useQuality();
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  const disabled = isTouch || quality === 'low' || quality === 'lite';

  useEffect(() => {
    if (disabled) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, [role="button"], input, textarea, select')) {
        setHovered(true);
      } else {
        setHovered(false);
      }
    };

    const handleLeave = () => setVisible(false);

    const loop = () => {
      curX += (mouseX - curX) * 0.16;
      curY += (mouseY - curY) * 0.16;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(rafId);
    };
  }, [disabled, visible]);

  if (disabled) return null;

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-[9998] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Outer Ring */}
      <div
        ref={cursorRef}
        className={`fixed top-0 left-0 -ml-5 -mt-5 w-10 h-10 rounded-full border transition-all duration-200 pointer-events-none ${
          hovered
            ? 'scale-150 border-[#FF6B4A] bg-[#FF6B4A]/10'
            : 'scale-100 border-[#4B2DB8]/60 dark:border-white/50'
        }`}
      />
      {/* Inner Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-[#FF6B4A] pointer-events-none"
      />
    </div>
  );
};
