import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

export type QualityTier = 'high' | 'medium' | 'low';
export type QualityPreference = 'auto' | 'high' | 'low';

interface QualityContextType {
  quality: QualityTier;
  preference: QualityPreference;
  cyclePreference: () => void;
  stepDown: () => void;
  isTouch: boolean;
}

const QualityContext = createContext<QualityContextType>({
  quality: 'medium',
  preference: 'auto',
  cyclePreference: () => {},
  stepDown: () => {},
  isTouch: false,
});

function detectInitialAutoTier(): { tier: QualityTier; isTouch: boolean } {
  if (typeof window === 'undefined') return { tier: 'medium', isTouch: false };
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 4;

  if (cores <= 4 || mem <= 4) {
    return { tier: 'low', isTouch };
  }
  if (isTouch || cores <= 6) {
    return { tier: 'medium', isTouch };
  }
  return { tier: 'high', isTouch };
}

export const QualityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [{ tier: initialAuto, isTouch }] = useState(() => detectInitialAutoTier());

  const [preference, setPreference] = useState<QualityPreference>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('wonderpop_quality');
      if (saved === 'auto' || saved === 'high' || saved === 'low') return saved;
    }
    return 'auto';
  });

  const [quality, setQuality] = useState<QualityTier>(() => {
    if (preference === 'high') return 'high';
    if (preference === 'low') return 'low';
    return initialAuto;
  });

  // Never step up again in the same session after an auto step-down
  const lockedDownRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem('wonderpop_quality', preference);
    } catch {
      // Ignore
    }

    if (preference === 'high') {
      lockedDownRef.current = false;
      setQuality('high');
    } else if (preference === 'low') {
      setQuality('low');
    } else {
      setQuality(initialAuto);
    }
  }, [preference, initialAuto]);

  const stepDown = useCallback(() => {
    if (preference !== 'auto') return;
    lockedDownRef.current = true;
    setQuality((prev) => {
      if (prev === 'high') return 'medium';
      if (prev === 'medium') return 'low';
      return 'low';
    });
  }, [preference]);

  const cyclePreference = useCallback(() => {
    setPreference((prev) => {
      if (prev === 'auto') return 'high';
      if (prev === 'high') return 'low';
      return 'auto';
    });
  }, []);

  return (
    <QualityContext.Provider value={{ quality, preference, cyclePreference, stepDown, isTouch }}>
      {children}
    </QualityContext.Provider>
  );
};

export const useQuality = () => useContext(QualityContext);
