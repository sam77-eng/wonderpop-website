import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { getGPUTier } from 'detect-gpu';

export type QualityTier = 'high' | 'medium' | 'low' | 'lite';
export type QualityPreference = 'auto' | QualityTier;

interface QualityContextType {
  quality: QualityTier;
  preference: QualityPreference;
  cyclePreference: () => void;
  setPreference: (p: QualityPreference) => void;
  stepDown: () => void;
  reportFrameDelta: (deltaSec: number) => void;
  forceLite: () => void;
  isTouch: boolean;
  isMobile: boolean;
  dpr: number;
  gpuName: string;
}

const QualityContext = createContext<QualityContextType>({
  quality: 'medium',
  preference: 'auto',
  cyclePreference: () => {},
  setPreference: () => {},
  stepDown: () => {},
  reportFrameDelta: () => {},
  forceLite: () => {},
  isTouch: false,
  isMobile: false,
  dpr: 1,
  gpuName: 'unknown',
});

function hasWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

function getTierRank(t: QualityTier): number {
  return t === 'high' ? 3 : t === 'medium' ? 2 : t === 'low' ? 1 : 0;
}

function detectInitialAutoTier(): { tier: QualityTier; isTouch: boolean; isMobile: boolean } {
  if (typeof window === 'undefined') return { tier: 'medium', isTouch: false, isMobile: false };

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isMobile = window.innerWidth < 768;

  if (!hasWebGLSupport()) {
    return { tier: 'lite', isTouch, isMobile };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 4;
  const saveData = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (saveData || reducedMotion || cores <= 2 || mem <= 2) {
    return { tier: 'low', isTouch, isMobile };
  }
  if (cores <= 4 || mem <= 4) {
    return { tier: 'low', isTouch, isMobile };
  }
  if (isTouch || isMobile || cores <= 6) {
    return { tier: 'medium', isTouch, isMobile };
  }
  return { tier: 'high', isTouch, isMobile };
}

export const QualityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [{ tier: initialAuto, isTouch, isMobile }] = useState(() => detectInitialAutoTier());
  const [gpuName, setGpuName] = useState('detecting...');

  const [preference, setPreferenceState] = useState<QualityPreference>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('wonderpop_quality_pref');
      if (saved === 'auto' || saved === 'high' || saved === 'medium' || saved === 'low' || saved === 'lite') {
        return saved;
      }
    }
    return 'auto';
  });

  const [quality, setQuality] = useState<QualityTier>(() => {
    if (preference !== 'auto') return preference;
    return initialAuto;
  });

  // Never step back up in the same session after a downgrade
  const lockedDownRef = useRef(false);
  const lastDowngradeRef = useRef(0);
  const lowFpsAccumRef = useRef(0);

  // Sync HTML classes for DOM/CSS tier behavior
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('quality-high', 'quality-medium', 'quality-low', 'quality-lite');
    root.classList.add(`quality-${quality}`);
  }, [quality]);

  // Non-blocking GPU tier refinement using detect-gpu
  useEffect(() => {
    let mounted = true;
    const runDetect = async () => {
      try {
        const gpuTier = await getGPUTier();
        if (!mounted) return;
        const renderer = gpuTier.gpu || 'generic-gpu';
        setGpuName(renderer);

        const cacheKey = `wonderpop_device_tier:${navigator.userAgent.slice(0, 60)}:${renderer}`;
        if (preference === 'auto') {
          let detected: QualityTier = initialAuto;
          if (gpuTier.tier === 0) detected = 'lite';
          else if (gpuTier.tier === 1) detected = 'low';
          else if (gpuTier.tier === 2 && getTierRank(detected) > 2) detected = 'medium';

          const cached = localStorage.getItem(cacheKey) as QualityTier | null;
          if (cached && getTierRank(cached) < getTierRank(detected)) {
            detected = cached;
          }

          if (getTierRank(detected) < getTierRank(quality)) {
            setQuality(detected);
          }
          try {
            localStorage.setItem(cacheKey, detected);
          } catch {
            // Ignore
          }
        }
      } catch {
        if (mounted) setGpuName('fallback');
      }
    };

    if ('requestIdleCallback' in window) {
      const id = (window as unknown as { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(runDetect);
      return () => {
        mounted = false;
        (window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(id);
      };
    } else {
      const id = setTimeout(runDetect, 300);
      return () => {
        mounted = false;
        clearTimeout(id);
      };
    }
  }, [initialAuto, preference, quality]);

  const setPreference = useCallback(
    (p: QualityPreference) => {
      setPreferenceState(p);
      try {
        localStorage.setItem('wonderpop_quality_pref', p);
      } catch {
        // Ignore
      }
      if (p === 'auto') {
        lockedDownRef.current = false;
        setQuality(initialAuto);
      } else {
        setQuality(p);
      }
    },
    [initialAuto]
  );

  const cyclePreference = useCallback(() => {
    const order: QualityPreference[] = ['auto', 'high', 'medium', 'low', 'lite'];
    const next = order[(order.indexOf(preference) + 1) % order.length];
    setPreference(next);
  }, [preference, setPreference]);

  const stepDown = useCallback(() => {
    if (preference !== 'auto') return;
    const now = performance.now();
    // Hysteresis + 2.5s cooldown so it never flaps
    if (now - lastDowngradeRef.current < 2500) return;

    lastDowngradeRef.current = now;
    lockedDownRef.current = true;
    lowFpsAccumRef.current = 0;

    setQuality((prev) => {
      if (prev === 'high') return 'medium';
      if (prev === 'medium') return 'low';
      if (prev === 'low') return 'lite';
      return 'lite';
    });
  }, [preference]);

  const forceLite = useCallback(() => {
    setQuality('lite');
  }, []);

  // Sample frame times in the render loop: if avg FPS < 50 for ~1.5s, drop ONE tier
  const reportFrameDelta = useCallback(
    (deltaSec: number) => {
      if (preference !== 'auto' || quality === 'lite') return;
      // Ignore huge spikes from tab switching
      if (deltaSec > 0.25) return;

      const fps = 1 / Math.max(0.001, deltaSec);
      if (fps < 50) {
        lowFpsAccumRef.current += deltaSec;
        if (lowFpsAccumRef.current >= 1.5) {
          stepDown();
        }
      } else {
        lowFpsAccumRef.current = Math.max(0, lowFpsAccumRef.current - deltaSec * 0.5);
      }
    },
    [preference, quality, stepDown]
  );

  const dpr =
    quality === 'high'
      ? Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, isMobile ? 1.25 : 1.5)
      : quality === 'medium'
      ? 1
      : quality === 'low'
      ? 0.85
      : 1;

  return (
    <QualityContext.Provider
      value={{
        quality,
        preference,
        cyclePreference,
        setPreference,
        stepDown,
        reportFrameDelta,
        forceLite,
        isTouch,
        isMobile,
        dpr,
        gpuName,
      }}
    >
      {children}
    </QualityContext.Provider>
  );
};

export const useQuality = () => useContext(QualityContext);
