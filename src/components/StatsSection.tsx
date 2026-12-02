import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { STATS_DATA } from '../data/wonderpopData';
import { ShieldCheck, Zap, HeartHandshake, Code2, Box, ShoppingBag, Globe } from 'lucide-react';
import { TiltCard } from './TiltCard';

export const StatsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });

  const featurePillars = [
    {
      icon: <Zap className="text-[#FF6B4A]" size={24} />,
      title: 'High Velocity Execution',
      desc: 'Rapid iterations from idea to launch without sacrificing architectural integrity.',
    },
    {
      icon: <ShieldCheck className="text-[#4B2DB8] dark:text-[#FF9BD0]" size={24} />,
      title: 'USA Agency Quality',
      desc: 'Global-standard design finesse, meticulous code reviews, and pristine UX.',
    },
    {
      icon: <HeartHandshake className="text-[#2EC4B6]" size={24} />,
      title: 'Direct Founder Access',
      desc: 'Work directly with the core builders. Zero account managers, zero telephone game.',
    },
    {
      icon: <Code2 className="text-[#FFD23F]" size={24} />,
      title: 'Zero Cookie-Cutter',
      desc: '100% custom-tailored bespoke digital engines designed to outperform competitors.',
    },
  ];

  const capabilityDemos = [
    {
      icon: <Box className="text-[#7C5CFF]" size={22} />,
      badge: 'Interactive 3D Demo',
      title: '3D Website Design & Storytelling',
      desc: 'Wonderpop Studio builds interactive 3D websites powered by Three.js and adaptive quality tiers—demonstrated live in our 15-service 3D stage above at smooth framerates across mobile and desktop.',
    },
    {
      icon: <ShoppingBag className="text-[#FF6B4A]" size={22} />,
      badge: 'Conversion Engineering',
      title: 'E-Commerce & Full-Stack Web Apps',
      desc: 'From custom e-commerce website design and fast product checkouts to full-stack TypeScript, React, Node.js, and PostgreSQL architectures built for clean Core Web Vitals and conversion.',
    },
    {
      icon: <Globe className="text-[#2EC4B6]" size={22} />,
      badge: 'Telangana & Global',
      title: 'Web Design in Warangal & Hanamkonda',
      desc: 'Rooted in Telangana and built to global standards, Wonderpop Digital Agency partners directly with founders seeking a trusted website designer in Warangal, Hanamkonda, and worldwide.',
    },
  ];

  return (
    <section
      id="why-us"
      aria-label="Why Wonderpop Studio"
      ref={sectionRef}
      className="relative z-20 py-24 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      style={{ perspective: '1000px' }}
    >
      <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-widest text-[#4B2DB8] dark:text-[#FF9BD0] bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700/40 mb-4"
        >
          Why Wonderpop Studio
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20, rotateX: 12 }}
          animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#14102A] dark:text-white leading-[1.1] mb-5"
        >
          Built to a global standard.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl text-[#5D5878] dark:text-[#A49FC0] font-normal leading-relaxed"
        >
          Premium web design, 3D websites, UI/UX, and full-stack development from Warangal &amp; Hanamkonda, Telangana to ambitious brands everywhere.
        </motion.p>
      </div>

      {/* 4 Animated Counter Cards with 3D Tilt & Staggered 3D Entrance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16 sm:mb-20">
        {STATS_DATA.map((stat, idx) => (
          <StatCardItem key={idx} stat={stat} idx={idx} />
        ))}
      </div>

      {/* 4 Pillars Grid with 3D Tilt */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {featurePillars.map((pillar, pIdx) => (
          <motion.div
            key={pIdx}
            initial={{ opacity: 0, y: 24, rotateY: 12 }}
            animate={isInView ? { opacity: 1, y: 0, rotateY: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 + pIdx * 0.08 }}
          >
            <TiltCard className="h-full rounded-24" maxTilt={7}>
              <div className="h-full p-6 rounded-24 bg-white/80 dark:bg-[#1A1438]/85 border border-[#E8E2F5] dark:border-[#2D235C] shadow-sm">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                  {pillar.icon}
                </div>
                <h3 className="text-lg font-bold text-[#14102A] dark:text-white mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#5D5878] dark:text-[#A49FC0] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      {/* Capabilities & Interactive Demo Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {capabilityDemos.map((item, dIdx) => (
          <motion.div
            key={dIdx}
            initial={{ opacity: 0, y: 24, rotateY: -10 }}
            animate={isInView ? { opacity: 1, y: 0, rotateY: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.45 + dIdx * 0.08 }}
          >
            <TiltCard className="h-full rounded-24" maxTilt={6}>
              <div className="h-full p-6 rounded-24 bg-white/85 dark:bg-[#1A1438]/90 border border-[#E8E2F5] dark:border-[#2D235C] shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-100/70 dark:bg-white/10 text-[#4B2DB8] dark:text-[#FF9BD0]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#14102A] dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5D5878] dark:text-[#A49FC0] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const StatCardItem: React.FC<{ stat: (typeof STATS_DATA)[0]; idx: number }> = ({ stat, idx }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isCardInView = useInView(cardRef, { once: true, amount: 0.6 });

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30, rotateY: -14 }}
      animate={isCardInView ? { opacity: 1, y: 0, rotateY: 0 } : {}}
      transition={{ duration: 0.65, delay: 0.08 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <TiltCard className="h-full rounded-32" maxTilt={9}>
        <div className="h-full p-6 sm:p-8 rounded-32 bg-white dark:bg-[#1A1438] border border-[#E8E2F5] dark:border-[#2D235C] shadow-card-soft dark:shadow-card-dark text-center">
          <div className="text-4xl sm:text-6xl font-black text-gradient-purple-coral mb-2 tabular-nums">
            <Counter target={stat.numericValue} suffix={stat.suffix || ''} trigger={isCardInView} />
          </div>
          <div className="text-base sm:text-lg font-bold text-[#14102A] dark:text-white mb-1">
            {stat.label}
          </div>
          <div className="text-xs sm:text-sm text-[#5D5878] dark:text-[#A49FC0] font-normal">
            {stat.subtext}
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
};

const Counter: React.FC<{ target: number; suffix: string; trigger: boolean }> = ({
  target,
  suffix,
  trigger,
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;

    let animId: number;
    const duration = 1500;
    const startTime = performance.now();

    const update = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * target));
      if (progress < 1) {
        animId = requestAnimationFrame(update);
      } else {
        setCount(target);
      }
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [trigger, target]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
};
