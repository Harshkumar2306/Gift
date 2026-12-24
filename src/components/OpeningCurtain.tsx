import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue } from 'framer-motion';
import { weddingConfig } from '../config/weddingConfig';
import { GaneshaEmblem } from './Ornaments';
import { SilkRibbonRow } from './SilkRibbonRow';
import coverMobile from '../assets/cover-silk-mobile.jpg';
import coverDesktop from '../assets/cover-silk-desktop.jpg';
import bowTailLeft from '../assets/bow-tail-left.png';
import bowTailRight from '../assets/bow-tail-right.png';
import bowLoopLeft from '../assets/bow-loop-left.png';
import bowLoopRight from '../assets/bow-loop-right.png';
import bowKnot from '../assets/bow-knot.png';
import goldLatkan from '../assets/gold-latkan.png';

interface OpeningCurtainProps {
  isOpen: boolean;
  onStartOpen: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

const SHIMMER_SPECKS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + 0.16;
  const dist = 76 + (i % 3) * 40;
  return {
    id: i,
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist * 0.72,
    size: i % 3 === 0 ? 3.5 : 2.2,
    delay: 0.34 + (i % 4) * 0.035,
  };
});

/**
 * Couture lavender raw-silk double-door invitation cover.
 * Opening mimics REAL silk ribbon physics (matching the user's two-frame reference):
 * - Sealed: taut straight luminous satin ribbon, balanced hand-tied bow, pearl cords & gold latkan.
 * - Tapped (0.00–0.44s): bow physically drops downward under soft hand-pulled tension, bending
 *   BOTH straight horizontal satin bands smoothly down into a deep V-swag curve while the right
 *   wing droops, left wing lifts slightly, tails lengthen, and gold latkan swings with lag.
 * - Release (0.44–1.05s): knot untwists, wings glide outward & flatten, pearls sag softly,
 *   satin bands retract cleanly left & right.
 * - Reveal (0.72–2.20s): silk doors glide smoothly apart revealing the sunlit Hero Mandap.
 */
export const OpeningCurtain: React.FC<OpeningCurtainProps> = ({
  isOpen,
  onStartOpen,
  onComplete,
  onSkip,
}) => {
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);
  const animRefs = useRef<Array<ReturnType<typeof animate>>>([]);

  // Independent silky motion values driving the Retina SilkRibbonRow canvas at 60-120fps!
  const pullProgress = useMotionValue(0);
  const retractProgress = useMotionValue(0);
  const pearlSagProgress = useMotionValue(0);
  const rowOpacity = useMotionValue(1);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      animRefs.current.forEach((a) => a.stop());
      animRefs.current = [];
    };
  }, [isOpen]);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onStartOpen();

    // Orchestrated real-cloth physics sequence:
    // 1) Immediate soft downward V-swag pull (0.00 -> 0.48s)
    // 2) Delayed gravity sag on both pearl swags (0.06 -> 0.64s)
    // 3) Smooth retraction left & right off-screen as silk doors part (0.38 -> 1.26s)
    animRefs.current = [
      animate(pullProgress, 1, {
        duration: 0.48,
        ease: [0.32, 1.08, 0.52, 1],
      }),
      animate(pearlSagProgress, 1, {
        duration: 0.64,
        delay: 0.06,
        ease: [0.22, 1, 0.36, 1],
      }),
      animate(retractProgress, 1, {
        duration: 0.88,
        delay: 0.38,
        ease: [0.22, 1, 0.36, 1],
      }),
      animate(rowOpacity, 0, {
        duration: 0.46,
        delay: 0.82,
        ease: 'easeOut',
      }),
    ];

    timerRef.current = window.setTimeout(() => {
      onComplete();
    }, 2280);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleOpen();
    }
  };

  const silkEase = [0.22, 1, 0.36, 1] as const;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Wedding Invitation Cover"
          className="fixed inset-0 z-50 overflow-hidden select-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
        >
          {/* Soft golden sunrise veil between parting silk doors */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                'radial-gradient(ellipse 46% 92% at 50% 50%, rgba(255,248,230,0.78) 0%, rgba(252,228,196,0.34) 38%, transparent 72%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: opening ? [0, 0.85, 0] : 0 }}
            transition={{ duration: 1.55, delay: 0.6, times: [0, 0.38, 1], ease: 'easeInOut' }}
          />

          {/* LEFT EMBROIDERED RAW-SILK DOOR */}
          <motion.div
            className="absolute inset-y-0 left-0 w-[50.15%] overflow-hidden bg-[#E5D7F1] will-change-transform"
            initial={{ x: '0%' }}
            animate={{ x: opening ? '-103%' : '0%' }}
            transition={{ duration: 1.48, delay: 0.72, ease: silkEase }}
          >
            <div className="relative h-full w-[200%]">
              <picture>
                <source media="(min-width: 768px)" srcSet={coverDesktop} />
                <img
                  src={coverMobile}
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
              <div className="absolute inset-0 bg-silk-sheen" />
            </div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#FFF4DE]/45 via-[#D5B58B]/18 to-transparent"
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 1 : 0 }}
              transition={{ duration: 0.32, delay: 0.68 }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-px bg-[#C9A478]/55"
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 1 : 0 }}
              transition={{ duration: 0.25, delay: 0.7 }}
            />
          </motion.div>

          {/* RIGHT EMBROIDERED RAW-SILK DOOR */}
          <motion.div
            className="absolute inset-y-0 right-0 w-[50.15%] overflow-hidden bg-[#E5D7F1] will-change-transform"
            initial={{ x: '0%' }}
            animate={{ x: opening ? '103%' : '0%' }}
            transition={{ duration: 1.48, delay: 0.72, ease: silkEase }}
          >
            <div className="relative h-full w-[200%] -translate-x-1/2">
              <picture>
                <source media="(min-width: 768px)" srcSet={coverDesktop} />
                <img
                  src={coverMobile}
                  alt=""
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </picture>
              <div className="absolute inset-0 bg-silk-sheen" />
            </div>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#5C3152]/20 via-[#D5B58B]/12 to-transparent"
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 1 : 0 }}
              transition={{ duration: 0.32, delay: 0.68 }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-px bg-[#C9A478]/55"
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 1 : 0 }}
              transition={{ duration: 0.25, delay: 0.7 }}
            />
          </motion.div>

          {/* Subtle ambient daylight sheen sweep while sealed */}
          {!opening && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden opacity-30"
            >
              <div
                className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"
                style={{ animationDuration: '6.8s' }}
              />
            </div>
          )}

          {/* HEADER: Ganesha + शुभ विवाह + Names floating over seamless silk */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[11.5vh] sm:top-[13vh] md:top-[13.5vh] z-20 flex flex-col items-center px-9 sm:px-6 text-center will-change-transform"
            initial={{ opacity: 1, y: 0 }}
            animate={{
              opacity: opening ? 0 : 1,
              y: opening ? -28 : 0,
            }}
            transition={{ duration: 0.62, delay: opening ? 0.42 : 0, ease: silkEase }}
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.08, ease: silkEase }}
            >
              <GaneshaEmblem className="w-10 h-9 sm:w-12 sm:h-11 text-[#684461] mx-auto" />
            </motion.div>

            <motion.div
              className="mt-2 flex items-center gap-3 text-[#65415E]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.2 }}
            >
              <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#8B6D85]/55" />
              <span className="font-devanagari text-sm sm:text-base tracking-[0.08em]">
                {weddingConfig.sacredTopText}
              </span>
              <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#8B6D85]/55" />
            </motion.div>

            <motion.h1
              className="mt-2.5 flex flex-wrap items-baseline justify-center gap-x-2 sm:gap-x-3.5 leading-none"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.3, ease: silkEase }}
            >
              <span className="font-serif font-normal tracking-[0.02em] text-[#532E4C] text-[clamp(2.3rem,8vw,5.3rem)] drop-shadow-[0_2px_10px_rgba(255,255,255,0.7)]">
                {weddingConfig.bride.firstName}
              </span>
              <span className="font-serif italic font-light text-[#8A5A7E] text-[clamp(1.45rem,4.5vw,2.75rem)]">
                &amp;
              </span>
              <span className="font-script-display text-[#9E2A73] text-[clamp(2.85rem,9.8vw,6.35rem)] drop-shadow-[0_3px_12px_rgba(255,255,255,0.65)] pr-1">
                {weddingConfig.groom.firstName}
              </span>
            </motion.h1>

            <motion.p
              className="mt-2.5 font-serif text-[0.86rem] sm:text-lg tracking-[0.16em] text-[#5F3C59] uppercase"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.44, ease: silkEase }}
            >
              {weddingConfig.displayDate}
              <span className="mx-2 sm:mx-2.5 text-[#A12E77]">◆</span>
              {weddingConfig.city}
            </motion.p>
          </motion.div>

          {/* CENTER: SEAMLESS WOVEN SATIN RIBBON ROW + DOUBLE PEARL SWAGS + REALISTIC STUDIO BOW */}
          <div className="absolute inset-x-0 top-[51.5%] sm:top-[52.5%] -translate-y-1/2 z-30 flex items-center justify-center pointer-events-none">
            {/* Full-bleed Retina canvas: color-matched woven satin ribbon + tightly beaded pearl cords */}
            <SilkRibbonRow
              pullProgress={pullProgress}
              retractProgress={retractProgress}
              pearlSagProgress={pearlSagProgress}
              rowOpacity={rowOpacity}
            />

            {/* Delicate champagne-gold shimmer motes releasing when the pulled knot gives way */}
            {opening && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center z-40">
                {SHIMMER_SPECKS.map((s) => (
                  <motion.span
                    key={s.id}
                    className="absolute rounded-full will-change-transform"
                    style={{
                      width: s.size,
                      height: s.size,
                      backgroundColor: s.id % 2 === 0 ? '#FFF8E8' : '#E7BE86',
                    }}
                    initial={{ x: 0, y: 24, opacity: 0.95, scale: 0.6 }}
                    animate={{ x: s.tx, y: 24 + s.ty, opacity: 0, scale: 0.15 }}
                    transition={{ duration: 0.85, delay: s.delay, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
            )}

            {/* Vertical alignment wrapper: positions knot center (33.2% down the 830x770 bow) squarely over the ribbon row */}
            <div className="relative translate-y-[16.8%] pointer-events-none">
              {/* INTERACTIVE HAND-TIED STUDIO DUCHESS SATIN BOW */}
              <motion.button
                type="button"
                onClick={handleOpen}
                onKeyDown={handleKeyDown}
                aria-label="Tap the bow to open the wedding invitation"
                className="pointer-events-auto relative z-30 w-[268px] sm:w-[336px] md:w-[376px] aspect-[830/770] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69F76] rounded-full group cursor-pointer will-change-transform"
                style={{
                  filter: 'drop-shadow(0 9px 14px rgba(68, 18, 44, 0.28))',
                }}
                whileHover={!opening ? { scale: 1.03 } : undefined}
                whileTap={!opening ? { scale: 0.97 } : undefined}
                initial={{ y: 0, rotate: 0 }}
                animate={
                  opening
                    ? { y: [0, 34, 54], rotate: [0, 2.2, 0.8] }
                    : { y: 0, rotate: 0 }
                }
                transition={{ duration: 1.06, times: [0, 0.42, 1], ease: silkEase }}
              >
                {/* Layer 1: Left Flowing Satin Swallowtail */}
                <motion.img
                  src={bowTailLeft}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{ transformOrigin: '45% 44%' }}
                  initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                  animate={
                    opening
                      ? {
                          x: [0, -8, -68],
                          y: [0, 16, 92],
                          rotate: [0, 4, 16],
                          scaleY: [1, 1.1, 1.04],
                          opacity: [1, 1, 0],
                        }
                      : { x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }
                  }
                  transition={{ duration: 1.1, times: [0, 0.42, 1], ease: silkEase }}
                />

                {/* Layer 2: Right Flowing Satin Swallowtail */}
                <motion.img
                  src={bowTailRight}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{ transformOrigin: '55% 44%' }}
                  initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                  animate={
                    opening
                      ? {
                          x: [0, 10, 68],
                          y: [0, 22, 98],
                          rotate: [0, -5, -16],
                          scaleY: [1, 1.12, 1.04],
                          opacity: [1, 1, 0],
                        }
                      : { x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }
                  }
                  transition={{ duration: 1.1, times: [0, 0.42, 1], ease: silkEase }}
                />

                {/* Layer 3: Left Pillowy Duchess Satin Loop */}
                <motion.img
                  src={bowLoopLeft}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{ transformOrigin: '45% 33%' }}
                  initial={{ x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }}
                  animate={
                    opening
                      ? {
                          x: [0, -8, -158],
                          y: [0, -6, 18],
                          rotate: [0, 7, -16],
                          scaleX: [1, 1.04, 1.24],
                          scaleY: [1, 1.06, 0.74],
                          opacity: [1, 1, 0],
                        }
                      : { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }
                  }
                  transition={{ duration: 1.08, times: [0, 0.4, 1], ease: silkEase }}
                />

                {/* Layer 4: Right Pillowy Duchess Satin Loop */}
                <motion.img
                  src={bowLoopRight}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{ transformOrigin: '55% 33%' }}
                  initial={{ x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }}
                  animate={
                    opening
                      ? {
                          x: [0, 4, 158],
                          y: [0, 12, 28],
                          rotate: [0, 10, 22],
                          scaleX: [1, 1.02, 1.24],
                          scaleY: [1, 1.08, 0.74],
                          opacity: [1, 1, 0],
                        }
                      : { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }
                  }
                  transition={{ duration: 1.08, times: [0, 0.4, 1], ease: silkEase }}
                />

                {/* Layer 5: Photographed Antique-Gold & Ruby Chandbali Latkan (tucked right under knot!) */}
                <motion.div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[40.5%] w-[15%] aspect-[280/760] will-change-transform"
                  initial={{ y: 0, rotate: 0, opacity: 1, scale: 1 }}
                  animate={
                    opening
                      ? { y: [0, 22, 66], rotate: [0, -8, 12], opacity: [1, 1, 0], scale: [1, 1, 0.88] }
                      : { y: 0, rotate: 0, opacity: 1, scale: 1 }
                  }
                  transition={{ duration: 1.02, times: [0, 0.44, 1], ease: silkEase }}
                >
                  <div className="h-full w-full animate-sway" style={{ transformOrigin: 'top center' }}>
                    <img
                      src={goldLatkan}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_4px_8px_rgba(68,22,52,0.28)]"
                    />
                  </div>
                </motion.div>

                {/* Layer 6: Hand-Tied Pleated Center Satin Knot (sits cleanly on top covering seam & latkan pin!) */}
                <motion.img
                  src={bowKnot}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                  style={{ transformOrigin: '50% 33%' }}
                  initial={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
                  animate={
                    opening
                      ? {
                          scale: [1, 0.94, 0.78],
                          rotate: [0, -5, 16],
                          y: [0, 4, -10],
                          opacity: [1, 1, 0],
                        }
                      : { scale: 1, rotate: 0, y: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.96, times: [0, 0.42, 1], ease: silkEase }}
                />
              </motion.button>
            </div>
          </div>

          {/* Whisper-refined bare italic cue below the swallowtails */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[76%] sm:top-[78%] z-20 flex justify-center"
            initial={{ opacity: 0, y: 8 }}
            animate={{
              opacity: opening ? 0 : 1,
              y: opening ? 10 : 0,
            }}
            transition={{ duration: opening ? 0.3 : 0.85, delay: opening ? 0 : 0.6, ease: silkEase }}
          >
            <button
              type="button"
              onClick={handleOpen}
              className="pointer-events-auto flex flex-col items-center gap-1.5 text-[#5A3553] transition-opacity duration-300 hover:opacity-75"
            >
              <span className="font-serif italic text-[1.06rem] sm:text-lg tracking-[0.06em]">
                Tap the bow to open
              </span>
              <span className="h-px w-14 bg-gradient-to-r from-transparent via-[#A47A4B]/70 to-transparent" />
            </button>
          </motion.div>

          {/* Bottom-right "Skip opening" subtle link */}
          <motion.div
            className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-8 sm:bottom-8 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: opening ? 0.25 : 0.7, delay: opening ? 0 : 0.45 }}
          >
            <button
              type="button"
              onClick={onSkip}
              className="glass-pill rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 font-serif italic text-[0.84rem] sm:text-base text-[#5D3C58] underline decoration-[#C69F76]/70 underline-offset-4 transition-all duration-300 hover:scale-[1.03]"
            >
              Skip opening
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
