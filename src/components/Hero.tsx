import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Users, Sparkles } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface HeroProps {
  introFinished: boolean;
}

export const Hero: React.FC<HeroProps> = ({ introFinished }) => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (introFinished) {
      const timer = setTimeout(() => setRevealed(true), 140);
      return () => clearTimeout(timer);
    }
  }, [introFinished]);

  return (
    <section
      id="top"
      aria-label="Wonderpop Studio Overview"
      className="relative z-20 min-h-[100dvh] sm:min-h-[100svh] flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 pt-20 sm:pt-20 md:pt-24 pb-8 sm:pb-12 overflow-hidden"
    >
      {/* Subtle static depth glow in dark mode */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[780px] h-[360px] sm:h-[460px] rounded-full pointer-events-none opacity-0 dark:opacity-100 transition-opacity duration-500 z-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(75, 45, 184, 0.24) 0%, rgba(255, 107, 74, 0.14) 40%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div
        className="relative z-10 max-w-4xl mx-auto flex flex-col items-center"
        style={{ perspective: '1000px' }}
      >
        {/* Studio Badge */}
        <motion.div
          initial={{ opacity: 0, y: -15, rotateX: 25 }}
          animate={revealed ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: -15, rotateX: 25 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100/80 dark:bg-purple-900/35 border border-purple-200 dark:border-purple-700/40 text-xs sm:text-sm font-semibold text-[#4B2DB8] dark:text-[#FF9BD0] mb-3 sm:mb-4 shadow-sm"
        >
          <Sparkles size={14} className="text-[#FF6B4A]" />
          <span>Wonderpop Studio — Digital Agency &amp; 3D Web</span>
        </motion.div>

        {/* Wordmark Logo kept untouched with white card, 3D fly-in */}
        <motion.div
          initial={{ opacity: 0, z: -60, rotateX: 22 }}
          animate={revealed ? { opacity: 1, z: 0, rotateX: 0 } : { opacity: 0, z: -60, rotateX: 22 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-3 sm:mb-4 md:mb-5 flex justify-center w-full max-w-[520px] px-4"
        >
          <img
            src="/wonderpop-wordmark.jpg"
            alt="Wonderpop Studio – Where Brands Become Wonders script logo"
            width={760}
            height={301}
            fetchPriority="high"
            decoding="async"
            className={`w-full max-w-[340px] sm:max-w-[420px] md:max-w-[460px] h-auto object-contain rounded-2xl drop-shadow-md logo-reveal-mask ${
              revealed ? 'logo-revealed' : ''
            }`}
          />
        </motion.div>

        {/* Headline: 2 clean lines with 3D fly-in */}
        <motion.h1
          initial={{ opacity: 0, y: 24, rotateX: 18 }}
          animate={revealed ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 24, rotateX: 18 }}
          transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
          className="text-[clamp(1.75rem,4.2vw,3.75rem)] font-extrabold tracking-tight text-[#14102A] dark:text-white leading-[1.12] mb-2 sm:mb-3 max-w-3xl"
        >
          Where brands become <br className="hidden sm:inline" />
          <span className="text-gradient-purple-coral font-black">wonders.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.65, delay: 0.4, ease: 'easeOut' }}
          className="text-xs sm:text-base md:text-lg text-[#5D5878] dark:text-[#A49FC0] max-w-xl font-normal leading-relaxed mb-5 sm:mb-6 px-2"
        >
          A creative web design agency uniting 3D website design, UI/UX, e-commerce website development and growth marketing under one roof.
        </motion.p>

        {/* Dual Magnetic CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.65, delay: 0.55, ease: 'easeOut' }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <MagneticButton
            href="#services"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm md:text-base bg-[#4B2DB8] text-white hover:bg-[#3d2498] shadow-[0_10px_30px_rgba(75,45,184,0.38)] transition-colors"
          >
            <span>Explore services</span>
            <ArrowDown size={18} />
          </MagneticButton>

          <MagneticButton
            href="#founders"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm md:text-base bg-white/85 dark:bg-white/10 text-[#14102A] dark:text-white border border-purple-200 dark:border-white/20 hover:border-[#4B2DB8] dark:hover:border-[#FF6B4A] transition-colors shadow-sm"
          >
            <Users size={18} className="text-[#FF6B4A]" />
            <span>Meet the founders</span>
          </MagneticButton>
        </motion.div>
      </div>
    </section>
  );
};
