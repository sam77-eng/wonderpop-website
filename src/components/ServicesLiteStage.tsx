import React from 'react';
import { ServiceItem } from '../types';
import {
  Cpu,
  Layout,
  Code2,
  Smartphone,
  Layers,
  Sparkles,
  PenTool,
  Share2,
  Megaphone,
  Target,
  Search,
  Gem,
  Clapperboard,
  Camera,
  Wand2,
  LucideIcon,
} from 'lucide-react';

interface ServicesLiteStageProps {
  service: ServiceItem;
}

const ICON_MAP: Record<string, LucideIcon> = {
  techSolutions: Cpu,
  webDesign: Layout,
  webDev: Code2,
  appDev: Smartphone,
  fullStack: Layers,
  uiux: Sparkles,
  graphicDesign: PenTool,
  socialMedia: Share2,
  metaAds: Megaphone,
  googleAds: Target,
  seo: Search,
  branding: Gem,
  videoEditing: Clapperboard,
  photography: Camera,
  contentCreation: Wand2,
};

export const ServicesLiteStage: React.FC<ServicesLiteStageProps> = ({ service }) => {
  const Icon = ICON_MAP[service.modelType] || Sparkles;

  return (
    <div
      className="w-full h-full flex items-center justify-center select-none"
      style={{ perspective: '900px' }}
    >
      <div
        key={service.id}
        className="relative w-48 h-48 sm:w-64 sm:h-64 rounded-[36px] flex flex-col items-center justify-center border border-white/20 shadow-xl transition-transform duration-500 ease-out"
        style={{
          background: `linear-gradient(145deg, ${service.color} 0%, ${service.accentColor} 100%)`,
          transform: 'rotateY(-8deg) rotateX(4deg)',
        }}
      >
        <Icon size={76} className="text-white drop-shadow-md" />
        <span className="mt-3 text-xs font-bold uppercase tracking-widest text-white/90">
          {service.number}
        </span>
      </div>
    </div>
  );
};
