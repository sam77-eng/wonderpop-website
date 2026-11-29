import React, { useEffect, useRef, useState } from 'react';

const STATEMENT =
  'We design, build and market digital experiences that make people stop scrolling. From first idea to launch day and beyond, Wonderpop turns ambitious brands into unforgettable ones.';

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [litRatio, setLitRatio] = useState(0);

  const words = STATEMENT.split(' ');

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Map section center traversal through viewport to [0, 1]
      const progress = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.65 + rect.height * 0.5)));
      setLitRatio(progress);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const litCount = Math.floor(litRatio * words.length);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="relative pt-24 sm:pt-32 pb-[20vh] px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center z-10"
    >
      <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.22em] text-[#FF6B4A] bg-orange-100/80 dark:bg-orange-950/40 border border-[#FF6B4A]/30 mb-8">
        Our Philosophy
      </div>

      <h2 className="text-3xl sm:text-5xl md:text-[54px] font-extrabold leading-[1.22] tracking-tight text-[#14102A] dark:text-white">
        {words.map((word, idx) => {
          const isLit = idx <= litCount;
          return (
            <span
              key={idx}
              className={`inline-block mr-[0.26em] transition-opacity duration-300 ${
                isLit ? 'opacity-100' : 'opacity-20'
              }`}
            >
              {word}
            </span>
          );
        })}
      </h2>
    </section>
  );
};
