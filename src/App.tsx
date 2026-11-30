import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { ThemeProvider } from './hooks/useTheme';
import { QualityProvider, useQuality } from './hooks/useQuality';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { IntroLoader } from './components/IntroLoader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { DebugOverlay } from './components/DebugOverlay';
import { sceneBridge } from './components/canvas/sceneBridge';

const Ambient3DCanvas = lazy(() =>
  import('./components/canvas/Ambient3DCanvas').then((m) => ({ default: m.Ambient3DCanvas }))
);
const StatsSection = lazy(() =>
  import('./components/StatsSection').then((m) => ({ default: m.StatsSection }))
);
const FoundersSection = lazy(() =>
  import('./components/FoundersSection').then((m) => ({ default: m.FoundersSection }))
);
const ContactCTA = lazy(() =>
  import('./components/ContactCTA').then((m) => ({ default: m.ContactCTA }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);

export const AppContent: React.FC = () => {
  const { quality } = useQuality();
  const [introFinished, setIntroFinished] = useState(false);
  const [servicesVisible, setServicesVisible] = useState(false);
  const initialHashRef = useRef<string>('');

  useEffect(() => {
    if (window.location.hash) {
      initialHashRef.current = window.location.hash;
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {
        // Ignore
      }
    }
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      sceneBridge.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      sceneBridge.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const lenisRef = useSmoothScroll(!introFinished);

  const handleIntroComplete = () => {
    setIntroFinished(true);

    if (initialHashRef.current) {
      const targetHash = initialHashRef.current;
      setTimeout(() => {
        const el = document.querySelector(targetHash);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(targetHash, { offset: -60, duration: 1.4 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }, 350);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FAF7FE] dark:bg-[#0D0924] text-[#14102A] dark:text-[#F3F0FF] transition-colors duration-300 overflow-x-clip">
      <IntroLoader onComplete={handleIntroComplete} />
      <DebugOverlay />

      <div
        className={`relative w-full transition-opacity duration-500 ${
          introFinished ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        style={{ visibility: introFinished ? 'visible' : 'hidden' }}
      >
        <ScrollProgressBar />
        <CustomCursor />
        <Navbar />

        <main>
          {/* Hero + Philosophy Wrapper with Ambient 3D Canvas loaded after intro */}
          <div className="relative">
            <div className="absolute inset-0 pointer-events-none z-0">
              {introFinished && quality !== 'lite' && (
                <Suspense fallback={null}>
                  <Ambient3DCanvas pausedByServices={servicesVisible} />
                </Suspense>
              )}
            </div>

            <div className="relative z-10">
              <Hero introFinished={introFinished} />
              <Marquee />
              <AboutSection />
            </div>
          </div>

          {/* Services Section: Solid background, own lazy 3D canvas or Lite CSS fallback */}
          <ServicesSection onVisibilityChange={setServicesVisible} />

          {/* Below-the-fold sections with content-visibility containment */}
          <div className="below-fold-section">
            <Suspense fallback={<div className="min-h-[400px]" />}>
              <StatsSection />
              <FoundersSection />
              <ContactCTA />
            </Suspense>
          </div>
        </main>

        <div className="below-fold-section">
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <QualityProvider>
        <AppContent />
      </QualityProvider>
    </ThemeProvider>
  );
};

export default App;
