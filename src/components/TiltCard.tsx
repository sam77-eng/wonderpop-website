import React, { useRef, useState } from 'react';
import { useQuality } from '../hooks/useQuality';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 9,
}) => {
  const { quality, isTouch } = useQuality();
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{ rx: number; ry: number; gx: number; gy: number; hovered: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    hovered: false,
  });

  const disabled = isTouch || quality === 'low' || quality === 'lite';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setStyle({
      rx: (0.5 - y) * maxTilt * 2,
      ry: (x - 0.5) * maxTilt * 2,
      gx: x * 100,
      gy: y * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    if (disabled) return;
    setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-transform duration-200 ease-out ${className}`}
      style={{
        transform: disabled
          ? undefined
          : style.hovered
          ? `perspective(1000px) rotateX(${style.rx.toFixed(2)}deg) rotateY(${style.ry.toFixed(2)}deg) translate3d(0, -4px, 8px)`
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
      {/* Cursor-following subtle glare highlight */}
      {!disabled && (
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          style={{
            opacity: style.hovered ? 0.22 : 0,
            background: `radial-gradient(circle at ${style.gx}% ${style.gy}%, rgba(255,255,255,0.65), transparent 60%)`,
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};
