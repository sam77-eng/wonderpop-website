import React, { useEffect, useRef, useState, useCallback, Suspense, lazy } from 'react';
import { SERVICES_DATA } from '../data/wonderpopData';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useQuality } from '../hooks/useQuality';
import { ServicesLiteStage } from './ServicesLiteStage';

const Service3DCanvas = lazy(() =>
  import('./canvas/Service3DCanvas').then((m) => ({ default: m.Service3DCanvas }))
);

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  onVisibilityChange?: (visible: boolean) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onVisibilityChange }) => {
  const { quality } = useQuality();
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const activeIndexRef = useRef(0);
  const targetIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const transitionTimerRef = useRef<NodeJS.Timeout | number>(0);

  // Cached layout measurements (refreshed only on debounced width resize, never inside scroll)
  const metricsRef = useRef({ top: 0, dist: 1, lastWidth: 0 });
  const touchStartX = useRef<number | null>(null);

  const totalServices = SERVICES_DATA.length;

  const advanceStep = useCallback(() => {
    if (activeIndexRef.current === targetIndexRef.current) {
      isTransitioningRef.current = false;
      return;
    }

    isTransitioningRef.current = true;
    const step = Math.sign(targetIndexRef.current - activeIndexRef.current);
    const next = activeIndexRef.current + step;
    activeIndexRef.current = next;
    setActiveIndex(next);

    transitionTimerRef.current = setTimeout(() => {
      advanceStep();
    }, 220);
  }, []);

  const setTargetIndex = useCallback(
    (newTarget: number) => {
      targetIndexRef.current = newTarget;
      if (!isTransitioningRef.current) {
        advanceStep();
      }
    },
    [advanceStep]
  );

  const scrollToService = useCallback(
    (index: number) => {
      const { top, dist } = metricsRef.current;
      if (dist <= 0) return;

      const targetScroll = top + (index / (totalServices - 1)) * dist;
      setTargetIndex(index);

      window.scrollTo({
        top: targetScroll,
        behavior: 'smooth',
      });
    },
    [totalServices, setTargetIndex]
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      metricsRef.current = {
        top: rect.top + scrollTop,
        dist: Math.max(1, rect.height - window.innerHeight),
        lastWidth: window.innerWidth,
      };
    };
    measure();

    let resizeTimer: NodeJS.Timeout | number = 0;
    const onResize = () => {
      // On mobile ignore height-only resize events caused by browser address bar
      if (window.innerWidth === metricsRef.current.lastWidth) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onProgress = (prog: number) => {
      const clamped = Math.max(0, Math.min(1, prog));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped})`;
      }
      const rawTarget = Math.round(clamped * (totalServices - 1));
      const target = Math.min(totalServices - 1, Math.max(0, rawTarget));
      if (target !== targetIndexRef.current) {
        setTargetIndex(target);
      }
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => onProgress(self.progress),
    });

    const visObserver = new IntersectionObserver(
      (entries) => {
        const vis = entries[0].isIntersecting;
        setIsSectionVisible(vis);
        onVisibilityChange?.(vis);
      },
      { threshold: 0.01 }
    );
    visObserver.observe(section);

    // Zero layout reads inside scroll handler (uses cached metricsRef)
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const { top, dist } = metricsRef.current;
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        onProgress((scrollTop - top) / dist);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      st.kill();
      visObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      clearTimeout(transitionTimerRef.current);
    };
  }, [totalServices, setTargetIndex, onVisibilityChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToService(Math.min(totalServices - 1, activeIndex + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToService(Math.max(0, activeIndex - 1));
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) scrollToService(Math.min(totalServices - 1, activeIndex + 1));
      else scrollToService(Math.max(0, activeIndex - 1));
    }
    touchStartX.current = null;
  };

  const activeService = SERVICES_DATA[activeIndex] || SERVICES_DATA[0];
  const whatsappUrl = `https://wa.me/919502759517?text=${encodeURIComponent(
    `Hi Wonderpop! I'd like to explore ${activeService.title}.`
  )}`;

  return (
    <section
      id="services"
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ height: `calc(100svh + ${totalServices * 60}svh)` }}
      aria-label="Wonderpop Studio Digital Services"
      className="relative z-20 bg-[#14102A] bg-radial-navy text-white focus:outline-none"
    >
      <h2 className="sr-only">
        Wonderpop Studio Services — Web Design, 3D Website Design, E-Commerce &amp; Full-Stack Development
      </h2>
      <ul className="sr-only">
        {SERVICES_DATA.map((srv) => (
          <li key={srv.id}>
            {srv.number}. {srv.title}: {srv.shortDesc} {srv.fullDesc}
          </li>
        ))}
      </ul>
      {/* ONE Sticky Stage inside normal page flow */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between pt-20 sm:pt-24 pb-4 overflow-x-clip">
        {/* Section Header Bar */}
        <div className="relative z-20 px-6 sm:px-12 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B4A]" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-[#FF9D85]">
              {activeService.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToService(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Previous service"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs sm:text-sm font-bold tracking-wider text-[#A49FC0] tabular-nums">
              <span className="text-white font-extrabold">{activeService.number}</span>{' '}
              <span className="text-white/30">/</span> {totalServices}
            </span>
            <button
              type="button"
              onClick={() => scrollToService(Math.min(totalServices - 1, activeIndex + 1))}
              disabled={activeIndex === totalServices - 1}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              aria-label="Next service"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Center Grid: Text Left (Desktop) / Bottom (Mobile), 3D Right (Desktop) / Top (Mobile) */}
        <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center px-6 sm:px-12 lg:px-16 gap-4 sm:gap-8 my-auto">
          <div className="lg:col-span-6 flex flex-col justify-start order-2 lg:order-1 max-w-xl">
            <div className="relative overflow-hidden w-full min-h-[260px] sm:min-h-[310px] lg:min-h-[340px] flex flex-col justify-start items-start">
              <div
                key={activeService.id}
                className="space-y-3 sm:space-y-4 w-full animate-service-text"
              >
                <div className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-white/10 text-white/90 border border-white/15">
                  Service {activeService.number}
                </div>

                <h3 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
                  {activeService.title}
                </h3>

                <p className="text-sm sm:text-lg text-[#C9C3E8] font-normal leading-relaxed">
                  {activeService.shortDesc}
                </p>

                <p className="text-xs sm:text-sm text-[#A49FC0] leading-relaxed hidden sm:block">
                  {activeService.fullDesc}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {activeService.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#FF6B4A] hover:text-[#ff896f] transition-colors group"
                  >
                    <span>Explore this service</span>
                    <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop) / Top Half (Mobile): Dedicated 3D Canvas OR Lite CSS Fallback */}
          <div className="lg:col-span-6 relative order-1 lg:order-2 h-[36vh] sm:h-[42vh] lg:h-[60vh] w-full">
            <div className="absolute inset-0">
              {quality === 'lite' ? (
                <ServicesLiteStage service={activeService} />
              ) : (
                <Suspense fallback={<ServicesLiteStage service={activeService} />}>
                  <Service3DCanvas
                    activeIndex={activeIndex}
                    isSectionVisible={isSectionVisible}
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Navigation & GPU Transform-Only Progress Bar */}
        <div className="relative z-20 px-6 sm:px-12 flex flex-col gap-2.5 flex-shrink-0">
          <div className="flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto py-1">
            {SERVICES_DATA.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToService(idx)}
                aria-label={`Jump to ${s.title}`}
                className="p-1.5 flex items-center justify-center"
              >
                <span
                  className={`block transition-all duration-300 rounded-full ${
                    idx === activeIndex
                      ? 'w-7 sm:w-8 h-2 sm:h-2.5 bg-[#FF6B4A]'
                      : 'w-2 sm:w-2.5 h-2 sm:h-2.5 bg-white/20 hover:bg-white/50'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="w-full h-1 sm:h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#7C5CFF] via-[#FF6B4A] to-[#FFD23F]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes serviceTextIn {
          0% {
            opacity: 0;
            transform: translate3d(0, 14px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-service-text {
          animation: serviceTextIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </section>
  );
};
