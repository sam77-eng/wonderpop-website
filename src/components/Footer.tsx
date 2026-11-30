import React from 'react';
import { FOUNDERS_DATA } from '../data/wonderpopData';
import { Phone, Mail, Instagram, Linkedin, Twitter, Github, Dribbble, ArrowUp } from 'lucide-react';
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
                alt="Wonderpop"
                className="w-full h-auto object-contain rounded-xl shadow-sm"
              />
            </div>
            <p className="text-sm leading-relaxed max-w-sm text-[#5D5878] dark:text-[#A49FC0]">
              Technology, design and marketing under one roof. A global-standard digital studio for ambitious brands.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { href: 'https://instagram.com', label: 'Instagram', Icon: Instagram },
                { href: 'https://linkedin.com', label: 'LinkedIn', Icon: Linkedin },
                { href: 'https://twitter.com', label: 'Twitter / X', Icon: Twitter },
                { href: 'https://dribbble.com', label: 'Dribbble', Icon: Dribbble },
                { href: 'https://github.com', label: 'GitHub', Icon: Github },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 flex items-center justify-center hover:bg-[#4B2DB8] hover:text-white hover:border-transparent transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#14102A] dark:text-white">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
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

          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#14102A] dark:text-white">
              Direct Contact
            </h4>

            <div className="p-3.5 rounded-2xl bg-purple-50/50 dark:bg-white/5 border border-purple-100 dark:border-white/10 text-xs sm:text-sm space-y-1">
              <div className="font-bold text-[#14102A] dark:text-white">
                {vamshi.name} — <span className="text-[#4B2DB8] dark:text-[#FF9BD0] font-semibold">{vamshi.role}</span>
              </div>
              <a href={`tel:${vamshi.phoneClean}`} className="flex items-center gap-1.5 hover:underline">
                <Phone size={13} className="text-[#4B2DB8]" />
                <span>{vamshi.phone}</span>
              </a>
              <a href={`mailto:${vamshi.email}`} className="flex items-center gap-1.5 hover:underline">
                <Mail size={13} className="text-[#4B2DB8]" />
                <span>{vamshi.email}</span>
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
              <a href={`mailto:${sam.email}`} className="flex items-center gap-1.5 hover:underline">
                <Mail size={13} className="text-[#FF6B4A]" />
                <span>{sam.email}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5D5878] dark:text-[#A49FC0]">
          <div>© 2026 Wonderpop. All rights reserved. Built to global agency standards.</div>

          <div className="flex items-center gap-4">
            {/* Quality: Auto / High / Low Toggle */}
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
