import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Layers, TrendingUp } from 'lucide-react';
import { SERVICES_DATA } from '../data/wonderpopData';
import { useQuality } from '../hooks/useQuality';
import { useTheme } from '../hooks/useTheme';
import { TiltCard } from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

interface WordToken {
  text: string;
  gradientDark?: string;
  gradientLight?: string;
  glow?: boolean;
  underlineGroup?: 'start' | 'end';
}

const TOKENS: WordToken[] = [
  { text: 'We' },
  { text: 'design,', gradientDark: 'linear-gradient(135deg, #4B2DB8, #7C5CFF)', gradientLight: 'linear-gradient(135deg, #3B1FA6, #5D3DE0)' },
  { text: 'build', gradientDark: 'linear-gradient(135deg, #2EC4B6, #4B8BFF)', gradientLight: 'linear-gradient(135deg, #0D7A70, #2358B8)' },
  { text: 'and' },
  { text: 'market', gradientDark: 'linear-gradient(135deg, #FF6B4A, #FFB347)', gradientLight: 'linear-gradient(135deg, #C93E20, #B85200)' },
  { text: 'digital', gradientDark: 'linear-gradient(135deg, #FF9BD0, #7C5CFF)', gradientLight: 'linear-gradient(135deg, #B32B74, #4B2DB8)' },
  { text: 'experiences', gradientDark: 'linear-gradient(135deg, #FF9BD0, #7C5CFF)', gradientLight: 'linear-gradient(135deg, #B32B74, #4B2DB8)' },
  { text: 'that' },
  { text: 'make' },
  { text: 'people' },
  { text: 'stop', gradientDark: 'linear-gradient(135deg, #FFD23F, #FF6B4A)', gradientLight: 'linear-gradient(135deg, #A36800, #C93E20)', underlineGroup: 'start' },
  { text: 'scrolling.', gradientDark: 'linear-gradient(135deg, #FFD23F, #FF6B4A)', gradientLight: 'linear-gradient(135deg, #A36800, #C93E20)', underlineGroup: 'end' },
  { text: 'From' },
  { text: 'first' },
  { text: 'idea' },
  { text: 'to' },
  { text: 'launch' },
  { text: 'day' },
  { text: 'and' },
  { text: 'beyond,' },
  { text: 'Wonderpop', gradientDark: 'linear-gradient(135deg, #7C5CFF, #FF6B4A)', gradientLight: 'linear-gradient(135deg, #4B2DB8, #C93E20)' },
  { text: 'turns' },
  { text: 'ambitious', gradientDark: 'linear-gradient(135deg, #2EC4B6, #C6F24E)', gradientLight: 'linear-gradient(135deg, #0D7A70, #487305)' },
  { text: 'brands' },
  { text: 'into' },
  { text: 'unforgettable', gradientDark: 'linear-gradient(135deg, #FF6B4A, #FF9BD0)', gradientLight: 'linear-gradient(135deg, #C93E20, #A32466)', glow: true },
  { text: 'ones.' },
];

const MARGIN_CHIPS = [
  { emoji: '🚀', label: 'Launch', pos: 'left-3 lg:left-8 top-14', delay: '0s', mobile: true },
  { emoji: '🎨', label: 'Design', pos: 'right-3 lg:right-8 top-16', delay: '-1.1s', mobile: true },
  { emoji: '📈', label: 'Growth', pos: 'left-4 lg:left-10 top-[44%]', delay: '-2.2s', mobile: false },
  { emoji: '💡', label: 'Ideas', pos: 'right-4 lg:right-10 top-[46%]', delay: '-0.7s', mobile: false },
  { emoji: '✨', label: 'Wonder', pos: 'left-6 lg:left-14 bottom-[34%]', delay: '-1.8s', mobile: false },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Strategy',
    desc: 'We understand your brand, audience, and edge.',
    Icon: Compass,
    accent: '#7C5CFF',
    borderGrad: 'linear-gradient(135deg, rgba(124,92,255,0.45), rgba(75,45,184,0.15))',
  },
  {
    num: '02',
    title: 'Design & Build',
    desc: 'We craft every pixel and line of code with care.',
    Icon: Layers,
    accent: '#2EC4B6',
    borderGrad: 'linear-gradient(135deg, rgba(46,196,182,0.45), rgba(75,139,255,0.15))',
  },
  {
    num: '03',
    title: 'Grow',
    desc: 'Ads, SEO and content engines that scale.',
    Icon: TrendingUp,
    accent: '#FF6B4A',
    borderGrad: 'linear-gradient(135deg, rgba(255,107,74,0.45), rgba(255,155,208,0.15))',
  },
];

export const AboutSection: React.FC = () => {
  const { quality, isTouch } = useQuality();
  const { theme } = useTheme();
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const glowRef = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] = useState(true);
  const [underlineDrawn, setUnderlineDrawn] = useState(false);
  const [cardsRevealed, setCardsRevealed] = useState(false);

  const isLowOrLite = quality === 'low' || quality === 'lite';
  const isDark = theme === 'dark';

  // Pause section animations when off-screen + trigger underline & process cards once
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setUnderlineDrawn(true);
          setCardsRevealed(true);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Scroll word-by-word reveal driven by the single existing GSAP ScrollTrigger loop (zero React state per tick)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      wordRefs.current.forEach((w) => {
        if (w) w.style.opacity = '1';
      });
      return;
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      end: 'center 38%',
      onUpdate: (self) => {
        const litCount = self.progress * TOKENS.length;
        for (let i = 0; i < TOKENS.length; i++) {
          const span = wordRefs.current[i];
          if (!span) continue;
          const active = i <= litCount;
          span.style.opacity = active ? '1' : '0.25';
        }
      },
    });

    return () => st.kill();
  }, []);

  // Desktop-only mouse-follow glow throttled with requestAnimationFrame
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isTouch || isLowOrLite) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (glowRef.current) {
            glowRef.current.style.transform = `translate3d(${targetX - 180}px, ${targetY - 180}px, 0)`;
          }
        });
      }
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isTouch, isLowOrLite]);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className={`relative pt-24 sm:pt-32 pb-[20vh] px-4 sm:px-6 lg:px-8 overflow-x-clip z-10 ${
        !isVisible ? 'is-offscreen' : ''
      }`}
    >
      {/* 2a) Aurora Background: 3 static radial gradient blobs drifting via transform only */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="animate-aurora-a absolute -top-20 left-[12%] w-[360px] h-[360px] rounded-full opacity-25 dark:opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(124, 92, 255, 0.45) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-aurora-b absolute top-[20%] right-[10%] w-[340px] h-[340px] rounded-full opacity-25 dark:opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(255, 107, 74, 0.42) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-aurora-a absolute bottom-[18%] left-[35%] w-[320px] h-[320px] rounded-full opacity-20 dark:opacity-25"
          style={{
            animationDelay: '-8s',
            background: 'radial-gradient(circle, rgba(46, 196, 182, 0.4) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* 2e) Desktop-only Mouse-Follow Subtle Radial Glow */}
      {!isTouch && !isLowOrLite && (
        <div
          ref={glowRef}
          className="pointer-events-none absolute top-0 left-0 w-[360px] h-[360px] rounded-full opacity-40 dark:opacity-30 z-0"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 107, 74, 0.22) 0%, rgba(124, 92, 255, 0.12) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* 2b) Floating Margin Sticker Chips (outside central text block, 2 on mobile, 5 on desktop) */}
      <div className="max-w-7xl mx-auto relative">
        <div className="pointer-events-none select-none" aria-hidden="true">
          {MARGIN_CHIPS.map((chip, idx) => (
            <div
              key={idx}
              style={{ animationDelay: chip.delay }}
              className={`absolute ${chip.pos} animate-chip-bob z-10 px-3 py-1.5 rounded-full text-xs font-bold bg-white/85 dark:bg-[#1A1438]/90 text-[#14102A] dark:text-white border border-purple-200/70 dark:border-white/15 shadow-sm ${
                chip.mobile ? 'inline-flex' : 'hidden xl:inline-flex'
              } items-center gap-1.5`}
            >
              <span>{chip.emoji}</span>
              <span>{chip.label}</span>
            </div>
          ))}
        </div>

        {/* 1) Main Colorful Philosophy Paragraph */}
        <div className="relative z-10 max-w-4xl mx-auto text-center px-2 sm:px-8">
          <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-[0.22em] text-[#FF6B4A] bg-orange-100/80 dark:bg-orange-950/40 border border-[#FF6B4A]/30 mb-8">
            Our Philosophy
          </div>

          <h2
            className="font-extrabold tracking-tight leading-[1.1] text-[#14102A] dark:text-white"
            style={{
              fontSize: 'clamp(1.85rem, 4.1vw, 3.35rem)',
              textWrap: 'balance',
            }}
          >
            {TOKENS.map((tok, idx) => {
              const grad = isDark ? tok.gradientDark : tok.gradientLight;
              const style: React.CSSProperties = {
                opacity: 0.25,
                transition: 'opacity 0.28s ease-out',
                ...(grad
                  ? {
                      backgroundImage: grad,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }
                  : {}),
                ...(tok.glow && isDark
                  ? { filter: 'drop-shadow(0 0 18px rgba(255, 107, 74, 0.38))' }
                  : {}),
              };

              if (tok.underlineGroup === 'start') {
                const nextTok = TOKENS[idx + 1];
                const nextGrad = isDark ? nextTok.gradientDark : nextTok.gradientLight;
                return (
                  <span key={idx} className="relative inline-block mr-[0.26em]">
                    <span
                      ref={(el) => (wordRefs.current[idx] = el)}
                      style={style}
                      className="inline-block mr-[0.26em]"
                    >
                      {tok.text}
                    </span>
                    <span
                      ref={(el) => (wordRefs.current[idx + 1] = el)}
                      style={{
                        opacity: 0.25,
                        transition: 'opacity 0.28s ease-out',
                        backgroundImage: nextGrad,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}
                      className="inline-block"
                    >
                      {nextTok.text}
                    </span>
                    {/* Hand-drawn SVG marker underline drawing left-to-right once */}
                    <svg
                      viewBox="0 0 260 16"
                      fill="none"
                      className="absolute -bottom-2 left-0 w-full h-3 pointer-events-none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 11 C75 4, 185 13, 257 6"
                        stroke="#FF6B4A"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray="280"
                        strokeDashoffset={underlineDrawn ? 0 : 280}
                        style={{
                          transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.2s',
                        }}
                      />
                    </svg>
                  </span>
                );
              }

              if (tok.underlineGroup === 'end') return null;

              return (
                <span
                  key={idx}
                  ref={(el) => (wordRefs.current[idx] = el)}
                  style={style}
                  className="inline-block mr-[0.26em]"
                >
                  {tok.text}
                </span>
              );
            })}
          </h2>
        </div>

        {/* 2c) Process Strip Under Paragraph (3 cards, no backdrop-filter, thin gradient border) */}
        <div className="relative z-10 max-w-5xl mx-auto mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 px-2">
          {PROCESS_STEPS.map((step, sIdx) => {
            const Icon = step.Icon;
            return (
              <div
                key={step.num}
                style={{
                  transitionDelay: `${sIdx * 90}ms`,
                }}
                className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  cardsRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
              >
                <TiltCard className="h-full rounded-[22px]" maxTilt={6}>
                  <div
                    className="h-full p-[1px] rounded-[22px]"
                    style={{ background: step.borderGrad }}
                  >
                    <div className="h-full p-5 sm:p-6 rounded-[21px] bg-white/85 dark:bg-[#171230]/90 text-left">
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className="text-xs font-extrabold tracking-widest uppercase"
                          style={{ color: step.accent }}
                        >
                          {step.num} {step.title}
                        </span>
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${step.accent}20`, color: step.accent }}
                        >
                          <Icon size={16} />
                        </div>
                      </div>
                      <p className="text-sm text-[#5D5878] dark:text-[#C5C0DE] leading-relaxed font-medium">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </div>

        {/* 2d) Outlined Marquee of all 15 service names */}
        <div className="relative z-10 mt-14 sm:mt-16 overflow-hidden select-none">
          <div className="animate-marquee flex items-center gap-8 sm:gap-12">
            {[...SERVICES_DATA, ...SERVICES_DATA].map((srv, idx) => (
              <div key={idx} className="flex items-center gap-8 sm:gap-12 flex-shrink-0">
                <span className="outlined-marquee-word text-2xl sm:text-4xl font-extrabold uppercase tracking-tight whitespace-nowrap cursor-default">
                  {srv.title}
                </span>
                <span className="text-[#FF6B4A] text-lg">★</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
