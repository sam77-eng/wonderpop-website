import React from 'react';
import { MARQUEE_ITEMS } from '../data/wonderpopData';

export const Marquee: React.FC = () => {
  return (
    <div className="relative z-20 bg-[#FF6B4A] text-white py-3.5 sm:py-4 overflow-hidden border-y border-white/15 select-none">
      <div className="animate-marquee flex items-center gap-8 sm:gap-12">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
          <div key={idx} className="flex items-center gap-8 sm:gap-12 flex-shrink-0">
            <span className="text-sm sm:text-lg font-extrabold uppercase tracking-[0.14em] whitespace-nowrap">
              {item}
            </span>
            <span className="text-white/80 text-base">★</span>
          </div>
        ))}
      </div>
    </div>
  );
};
