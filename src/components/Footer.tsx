import React from 'react';
import { FOUNDERS_DATA, CONTACT_DATA } from '../data/wonderpopData';
import { Phone, Mail, Instagram, ArrowUp } from 'lucide-react';
import { useQuality } from '../hooks/useQuality';

export const Footer: React.FC = () => {
  const { preference, quality, cyclePreference } = useQuality();
  const vamshi = FOUNDERS_DATA[0];
  const sam = FOUNDERS_DATA[1];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const labelMap = {
    auto: `Auto (${quality})`,
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    lite: 'Lite',
  };

  return (
    <footer className="relative z-20 bg-white dark:bg-[#0D0924] border-t border-[#E8E2F5] dark:border-[#2D235C] pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-[#5D5878] dark:text-[#A49FC0] transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#E8E2F5] dark:border-[#2D235C]">
          <div className="lg:col-span-5 space-y-4">
            <div className="w-56 sm:w-64">
              <img
                src="/wonderpop-wordmark.jpg"
                alt="Wonderpop Studio – Where Brands Become Wonders logo"
                width={760}
                height={301}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-contain rounded-xl shadow-sm"
              />
            </div>
            <p className="text-sm leading-relaxed max-w-sm text-[#5D5878] dark:text-[#A49FC0]">
              Technology, design and marketing under one roof. A global-standard digital studio for ambitious brands.
            </p>

            {/* Exactly TWO clean social/contact links */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={CONTACT_DATA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Wonderpop on Instagram"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 text-[#14102A] dark:text-white hover:bg-[#FF6B4A] hover:text-white hover:border-[#FF6B4A] dark:hover:bg-[#FF6B4A] dark:hover:border-[#FF6B4A] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              >
                <Instagram size={16} />
                <span>Instagram</span>
              </a>

              <a
                href={CONTACT_DATA.contactEmailHref}
                aria-label="Email Wonderpop"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 text-[#14102A] dark:text-white hover:bg-[#4B2DB8] hover:text-white hover:border-[#4B2DB8] dark:hover:bg-[#4B2DB8] dark:hover:border-[#4B2DB8] transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B2DB8]"
              >
                <Mail size={16} />
                <span>Email us</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#14102A] dark:text-white">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#philosophy" className="hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors">
                  Our Philosophy
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors">
                  All 15 Services
                </a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors">
                  Why Wonderpop &amp; Stats
                </a>
              </li>
              <li>
                <a href="#founders" className="hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors">
                  Meet the Founders
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors">
                  Start a Project
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#14102A] dark:text-white">
              Direct Contact
            </h3>

            <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-white/5 border border-purple-100 dark:border-white/10 text-xs sm:text-sm space-y-1">
              <div className="font-bold text-[#14102A] dark:text-white">
                {vamshi.name} — <span className="text-[#4B2DB8] dark:text-[#FF9BD0] font-semibold">{vamshi.role}</span>
              </div>
              <a href={`tel:${vamshi.phoneClean}`} className="flex items-center gap-1.5 hover:underline">
                <Phone size={13} className="text-[#4B2DB8]" />
                <span>{vamshi.phone}</span>
              </a>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-white/5 border border-purple-100 dark:border-white/10 text-xs sm:text-sm space-y-1">
              <div className="font-bold text-[#14102A] dark:text-white">
                {sam.name} — <span className="text-[#FF6B4A] font-semibold">{sam.role}</span>
              </div>
              <a href={`tel:${sam.phoneClean}`} className="flex items-center gap-1.5 hover:underline">
                <Phone size={13} className="text-[#FF6B4A]" />
                <span>{sam.phone}</span>
              </a>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-white/5 border border-purple-100 dark:border-white/10 text-xs sm:text-sm">
              <a
                href={CONTACT_DATA.contactEmailHref}
                aria-label="Email Wonderpop"
                className="flex items-center gap-2 font-semibold text-[#14102A] dark:text-white hover:text-[#4B2DB8] dark:hover:text-[#FF9BD0] transition-colors"
              >
                <Mail size={14} className="text-[#4B2DB8] dark:text-[#FF9BD0]" />
                <span>{CONTACT_DATA.contactEmail}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5D5878] dark:text-[#A49FC0]">
          <div>© 2026 Wonderpop. All rights reserved. Built to global agency standards.</div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={cyclePreference}
              className="px-3.5 py-1.5 rounded-full bg-purple-50 dark:bg-white/10 border border-purple-200 dark:border-white/15 text-[#14102A] dark:text-white font-semibold hover:border-[#FF6B4A] transition-colors"
            >
              Quality: {labelMap[preference]}
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:text-[#4B2DB8] dark:hover:text-[#FF6B4A] transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
