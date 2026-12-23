import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Menu, Music, RotateCcw, X } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { FloralDivider } from './Ornaments';

interface FloatingChromeProps {
  visible: boolean;
  isPlaying: boolean;
  onToggleMusic: () => void;
  onReplayOpening: () => void;
  onNavigate: (target: string | number, immediate?: boolean) => void;
}

const NAV_ITEMS = [
  { label: 'Welcome', hindi: 'स्वागत', href: '#home' },
  { label: 'Invitation & Countdown', hindi: 'सादर आमंत्रण', href: '#blessings' },
  { label: 'Save the Date', hindi: 'शुभ तिथि', href: '#save-the-date' },
  { label: 'The Celebrations', hindi: 'शुभ कार्यक्रम', href: '#celebrations' },
  { label: 'The Venue', hindi: 'विवाह स्थल', href: '#venue' },
];

export const FloatingChrome: React.FC<FloatingChromeProps> = ({
  visible,
  isPlaying,
  onToggleMusic,
  onReplayOpening,
  onNavigate,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close drawer on Escape key and lock background scrolling while open
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navigateTo = (href: string) => {
    setMenuOpen(false);
    // Allow drawer exit animation a brief beat before Lenis smoothly glides
    window.setTimeout(() => onNavigate(href), 120);
  };

  const scrollToTop = () => {
    onNavigate(0);
  };

  const isDesktop = () =>
    typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches;

  return (
    <>
      <AnimatePresence>
        {visible && (
          <>
            {/* Bottom-Left Floating Music Button */}
            <motion.button
              type="button"
              onClick={onToggleMusic}
              aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="fixed left-3 bottom-[max(0.875rem,env(safe-area-inset-bottom))] sm:left-6 sm:bottom-6 z-40 glass-pill h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center text-[#5B3654] opacity-90 hover:opacity-100 transition-all duration-300 hover:scale-105"
            >
              {isPlaying ? (
                <span className="flex items-end gap-[2.5px] h-4">
                  <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-1 origin-bottom" />
                  <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-2 origin-bottom" />
                  <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-3 origin-bottom" />
                </span>
              ) : (
                <Music className="w-4.5 h-4.5" />
              )}
            </motion.button>

            {/* Bottom-Right Floating Back-to-Top + Menu Controls */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="fixed right-3 bottom-[max(0.875rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 z-40 flex items-center gap-2 sm:gap-2.5"
            >
              <button
                type="button"
                onClick={scrollToTop}
                title="Back to top"
                aria-label="Scroll back to top"
                className="glass-pill h-10 w-10 sm:h-11 sm:w-11 rounded-full flex items-center justify-center text-[#7D265D] opacity-90 hover:opacity-100 transition-all duration-300 hover:scale-105 hover:-translate-y-0.5"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                className="glass-pill h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center text-[#5B3654] opacity-90 hover:opacity-100 transition-all duration-300 hover:scale-105"
              >
                <Menu className="w-5 h-5" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Elegant Bilingual Navigation Drawer (slides up on phone, right-side on desktop) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-[#3B2137]/38 backdrop-blur-[3px]"
            />

            <motion.nav
              role="dialog"
              aria-modal="true"
              aria-label="Invitation sections"
              initial={isDesktop() ? { x: '100%' } : { y: '100%' }}
              animate={{ x: 0, y: 0 }}
              exit={isDesktop() ? { x: '100%' } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              className="relative w-full sm:w-[392px] sm:h-full rounded-t-3xl sm:rounded-none sm:rounded-l-3xl border-t sm:border-t-0 sm:border-l border-[#C69F76]/45 bg-[#FCF8FC]/96 backdrop-blur-xl px-7 py-8 shadow-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-script-display text-3xl text-[#9E3276]">
                    {weddingConfig.monogram}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="h-9 w-9 rounded-full border border-[#DFC4DA] flex items-center justify-center text-[#5B3654] hover:bg-[#F5E8F5] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <FloralDivider className="w-full my-5" />

                <ul className="space-y-1">
                  {NAV_ITEMS.map((item, idx) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: 0.06 + idx * 0.045 }}
                    >
                      <button
                        type="button"
                        onClick={() => navigateTo(item.href)}
                        className="w-full text-left rounded-xl px-4 py-2.5 flex items-baseline justify-between gap-2 text-[#4A2B45] hover:bg-[#F5E6F4] hover:text-[#9E3276] transition-colors group"
                      >
                        <span className="font-serif text-[1.18rem] sm:text-xl whitespace-nowrap">{item.label}</span>
                        <span className="font-devanagari text-xs text-[#9C7894] group-hover:text-[#9E3276] whitespace-nowrap shrink-0">
                          {item.hindi}
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-[#EBD8EA] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayOpening();
                  }}
                  className="inline-flex items-center gap-2 font-serif italic text-base text-[#7D265D] hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay opening</span>
                </button>
                <span className="font-sans text-[0.6rem] tracking-[0.18em] uppercase text-[#8B6D85]">
                  {weddingConfig.displayDate}
                </span>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
