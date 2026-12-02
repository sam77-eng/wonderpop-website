import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Phone, MessageSquare, Mail } from 'lucide-react';
import { FOUNDERS_DATA, CONTACT_DATA } from '../data/wonderpopData';
import { TiltCard } from './TiltCard';

interface FounderCardProps {
  name: string;
  role: string;
  image: string;
  phone: string;
  phoneClean: string;
  whatsappUrl: string;
  direction: 'left' | 'right';
  isInView: boolean;
  floatDuration: number;
  floatDelay: number;
}

const FounderCard: React.FC<FounderCardProps> = ({
  name,
  role,
  image,
  phone,
  phoneClean,
  whatsappUrl,
  direction,
  isInView,
  floatDuration,
  floatDelay,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: direction === 'left' ? -80 : 80, rotateY: direction === 'left' ? 14 : -14 }}
      animate={isInView ? { opacity: 1, x: 0, rotateY: 0 } : {}}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="w-full flex justify-center"
    >
      <motion.div
        animate={isInView ? { y: [0, -6, 0] } : {}}
        transition={{
          repeat: Infinity,
          duration: floatDuration,
          delay: floatDelay,
          ease: 'easeInOut',
        }}
        className="w-full max-w-[340px]"
      >
        <TiltCard className="rounded-[28px]" maxTilt={9}>
          <div className="w-full bg-white rounded-[28px] border border-[#E8E2F5] shadow-[0_15px_35px_rgba(20,16,42,0.08)] overflow-hidden text-center text-[#14102A] select-none">
            <div className="w-full h-64 sm:h-72 overflow-hidden bg-gray-50">
              <img
                src={image}
                alt={`${name}, Co-Founder of Wonderpop Studio`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-top block"
              />
            </div>

            <div className="p-6">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#14102A] mb-1">
                {name}
              </h3>
              <div className="text-xs font-bold tracking-wider uppercase text-[#4B2DB8] mb-4">
                {role}
              </div>

              <div className="mb-5">
                <a
                  href={`tel:${phoneClean}`}
                  className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#5D5878] hover:text-[#4B2DB8] transition-colors min-h-[32px]"
                >
                  <Phone size={14} className="text-[#4B2DB8]" />
                  <span>{phone}</span>
                </a>
              </div>

              <div className="flex items-center justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#4B2DB8] text-white hover:bg-[#3b2292] shadow-sm transition-colors min-h-[44px]"
                >
                  <MessageSquare size={14} />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${phoneClean}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold bg-[#F4F1FA] text-[#14102A] border border-[#E8E2F5] hover:border-[#4B2DB8] transition-colors min-h-[44px]"
                >
                  <Phone size={14} />
                  <span>Call</span>
                </a>
              </div>
            </div>
          </div>
        </TiltCard>
      </motion.div>
    </motion.div>
  );
};

export const FoundersSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' });

  const vamshi = FOUNDERS_DATA[0];
  const sam = FOUNDERS_DATA[1];

  return (
    <section
      id="founders"
      ref={sectionRef}
      className="relative z-20 py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      style={{ perspective: '1000px' }}
    >
      <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FF6B4A] bg-orange-100 dark:bg-orange-950/40 border border-[#FF6B4A]/30 mb-4"
        >
          Leadership
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#14102A] dark:text-white leading-[1.1] mb-4"
        >
          Meet the founders
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-base sm:text-xl text-[#5D5878] dark:text-[#A49FC0] font-normal leading-relaxed"
        >
          Two people. One vision. Say hello directly.
        </motion.p>
      </div>

      <div className="relative max-w-5xl mx-auto">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14">
          <FounderCard
            name={vamshi.name}
            role={vamshi.role}
            image="/images/founders/vamshi.jpg"
            phone={vamshi.phone}
            phoneClean={vamshi.phoneClean}
            whatsappUrl={vamshi.whatsappUrl}
            direction="left"
            isInView={isInView}
            floatDuration={4.4}
            floatDelay={0}
          />

          <FounderCard
            name={sam.name}
            role={sam.role}
            image="/images/founders/sam.jpg"
            phone={sam.phone}
            phoneClean={sam.phoneClean}
            whatsappUrl={sam.whatsappUrl}
            direction="right"
            isInView={isInView}
            floatDuration={5.0}
            floatDelay={0.8}
          />
        </div>

        {/* Centered Business Email Button under both cards */}
        <div className="mt-10 flex justify-center">
          <a
            href={CONTACT_DATA.contactEmailHref}
            aria-label="Email Wonderpop"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full text-sm font-bold bg-white dark:bg-[#1A1438] text-[#14102A] dark:text-white border border-purple-200 dark:border-white/15 shadow-sm hover:bg-[#4B2DB8] hover:text-white hover:border-[#4B2DB8] dark:hover:bg-[#4B2DB8] dark:hover:border-[#4B2DB8] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B2DB8]"
          >
            <Mail size={16} />
            <span>Email us</span>
          </a>
        </div>
      </div>
    </section>
  );
};
