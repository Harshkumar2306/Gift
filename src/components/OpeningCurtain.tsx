import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue, useTransform } from 'framer-motion';
import { weddingConfig } from '../config/weddingConfig';
import { GaneshaEmblem } from './Ornaments';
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

/** Generate delicate real-proportion micro-pearl coordinates along a smooth catenary arc */
function samplePearls(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  count: number
): Array<{ x: number; y: number; r: number }> {
  const pts: Array<{ x: number; y: number; r: number }> = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const inv = 1 - t;
    const x = inv * inv * p0[0] + 2 * inv * t * p1[0] + t * t * p2[0];
    const y = inv * inv * p0[1] + 2 * inv * t * p1[1] + t * t * p2[1];
    pts.push({ x, y, r: 2.3 + Math.sin(t * Math.PI) * 0.55 });
  }
  return pts;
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
  const pullAnimRef = useRef<ReturnType<typeof animate> | null>(null);

  // Continuous cloth-pull progress (0 = straight taut ribbon, 1 = deep pulled-down V-swag!)
  const pullProgress = useMotionValue(0);

  // Morph SVG ribbon paths smoothly from dead-straight horizontal -> deep pulled-down V-swag!
  const leftRibbonPath = useTransform(pullProgress, (p) => {
    const outerTop = 31 - p * 5;
    const outerBot = 65 - p * 5;
    const midTop = 31 + p * 12;
    const midBot = 65 + p * 12;
    const innerTop = 31 + p * 36;
    const innerBot = 65 + p * 36;
    return `M-12 ${outerTop} Q300 ${midTop} 608 ${innerTop} L608 ${innerBot} Q300 ${midBot} -12 ${outerBot} Z`;
  });

  const leftRibbonSheenPath = useTransform(pullProgress, (p) => {
    const outerY = 39 - p * 5;
    const midY = 39 + p * 12;
    const innerY = 39 + p * 36;
    return `M-12 ${outerY} Q300 ${midY} 608 ${innerY}`;
  });

  const rightRibbonPath = useTransform(pullProgress, (p) => {
    const outerTop = 31 - p * 5;
    const outerBot = 65 - p * 5;
    const midTop = 31 + p * 12;
    const midBot = 65 + p * 12;
    const innerTop = 31 + p * 36;
    const innerBot = 65 + p * 36;
    return `M-8 ${innerTop} Q300 ${midTop} 612 ${outerTop} L612 ${outerBot} Q300 ${midBot} -8 ${innerBot} Z`;
  });

  const rightRibbonSheenPath = useTransform(pullProgress, (p) => {
    const outerY = 39 - p * 5;
    const midY = 39 + p * 12;
    const innerY = 39 + p * 36;
    return `M-8 ${innerY} Q300 ${midY} 612 ${outerY}`;
  });

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (pullAnimRef.current) {
        pullAnimRef.current.stop();
      }
    };
  }, [isOpen]);

  const pearlsLeftUpper = useMemo(
    () => samplePearls([-8, 22], [235, 86], [568, 26], 42),
    []
  );
  const pearlsLeftLower = useMemo(
    () => samplePearls([-8, 32], [295, 108], [568, 34], 45),
    []
  );
  const pearlsRightUpper = useMemo(
    () => samplePearls([1208, 22], [965, 86], [632, 26], 42),
    []
  );
  const pearlsRightLower = useMemo(
    () => samplePearls([1208, 32], [905, 108], [632, 34], 45),
    []
  );

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onStartOpen();

    // Smooth physical cloth-pull down curve (0 -> 1 over 0.46s with velvet ease!)
    pullAnimRef.current = animate(pullProgress, 1, {
      duration: 0.46,
      ease: [0.34, 1.15, 0.56, 1],
    });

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

          {/* CENTER: STRAIGHT TAUT SATIN RIBBON -> PULLS DOWN INTO DEEP V-SWAG ON TAP! */}
          <div className="absolute inset-x-0 top-[52%] sm:top-[53%] -translate-y-1/2 z-30 flex items-center justify-center pointer-events-none">
            {/* Draped natural double micro-pearl cords lagging softly downward under pull */}
            <motion.svg
              viewBox="0 0 1200 130"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-x-0 top-1/2 -translate-y-[6px] w-full h-[108px] sm:h-[130px] overflow-visible will-change-transform"
              initial={{ opacity: 1, y: 0, scaleY: 1 }}
              animate={
                opening
                  ? { opacity: [1, 1, 0], y: [0, 26, 54], scaleY: [1, 1.12, 1.24] }
                  : { opacity: 1, y: 0, scaleY: 1 }
              }
              transition={{ duration: 0.96, delay: opening ? 0.08 : 0, times: [0, 0.45, 1], ease: silkEase }}
            >
              <defs>
                <radialGradient id="pearlSphere" cx="34%" cy="30%" r="68%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="52%" stopColor="#F8EFE8" />
                  <stop offset="100%" stopColor="#CBB0BA" />
                </radialGradient>
              </defs>
              <g fill="none" stroke="rgba(255,248,242,0.52)" strokeWidth="0.9">
                <path d="M-8 22 Q235 86 568 26" />
                <path d="M-8 32 Q295 108 568 34" />
                <path d="M1208 22 Q965 86 632 26" />
                <path d="M1208 32 Q905 108 632 34" />
              </g>
              <g>
                {[
                  ...pearlsLeftUpper,
                  ...pearlsLeftLower,
                  ...pearlsRightUpper,
                  ...pearlsRightLower,
                ].map((pt, i) => (
                  <g key={i}>
                    <circle cx={pt.x} cy={pt.y + 2} r={pt.r} fill="rgba(72,28,58,0.2)" />
                    <circle cx={pt.x} cy={pt.y} r={pt.r} fill="url(#pearlSphere)" />
                    <circle cx={pt.x - 0.65} cy={pt.y - 0.65} r={pt.r * 0.25} fill="#FFFFFF" opacity="0.94" />
                  </g>
                ))}
              </g>
            </motion.svg>

            {/* Left Satin Ribbon Band — morphs straight -> pulled V-swag -> slides smoothly off-screen! */}
            <div className="pointer-events-none absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-[116px]">
              <motion.svg
                viewBox="0 0 600 96"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible will-change-transform"
                initial={{ x: '0%', opacity: 1 }}
                animate={
                  opening
                    ? { x: ['0%', '0%', '-108%'], opacity: [1, 1, 0.1] }
                    : { x: '0%', opacity: 1 }
                }
                transition={{ duration: 1.18, times: [0, 0.36, 1], ease: silkEase }}
              >
                <defs>
                  <linearGradient id="archedSilkL" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A64682" />
                    <stop offset="18%" stopColor="#E191C3" />
                    <stop offset="40%" stopColor="#F5CBE6" />
                    <stop offset="68%" stopColor="#C96AA5" />
                    <stop offset="100%" stopColor="#8E306B" />
                  </linearGradient>
                  <filter id="ribbonDropL" x="-10%" y="-30%" width="120%" height="180%">
                    <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#5C1F48" floodOpacity="0.24" />
                  </filter>
                </defs>
                <motion.path
                  d={leftRibbonPath}
                  fill="url(#archedSilkL)"
                  filter="url(#ribbonDropL)"
                />
                <motion.path
                  d={leftRibbonSheenPath}
                  fill="none"
                  stroke="rgba(255,244,252,0.58)"
                  strokeWidth="3.5"
                />
              </motion.svg>
            </div>

            {/* Right Satin Ribbon Band — morphs straight -> pulled V-swag -> slides smoothly off-screen! */}
            <div className="pointer-events-none absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-[116px]">
              <motion.svg
                viewBox="0 0 600 96"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible will-change-transform"
                initial={{ x: '0%', opacity: 1 }}
                animate={
                  opening
                    ? { x: ['0%', '0%', '108%'], opacity: [1, 1, 0.1] }
                    : { x: '0%', opacity: 1 }
                }
                transition={{ duration: 1.18, times: [0, 0.36, 1], ease: silkEase }}
              >
                <defs>
                  <linearGradient id="archedSilkR" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A64682" />
                    <stop offset="18%" stopColor="#E191C3" />
                    <stop offset="40%" stopColor="#F5CBE6" />
                    <stop offset="68%" stopColor="#C96AA5" />
                    <stop offset="100%" stopColor="#8E306B" />
                  </linearGradient>
                  <filter id="ribbonDropR" x="-10%" y="-30%" width="120%" height="180%">
                    <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#5C1F48" floodOpacity="0.24" />
                  </filter>
                </defs>
                <motion.path
                  d={rightRibbonPath}
                  fill="url(#archedSilkR)"
                  filter="url(#ribbonDropR)"
                />
                <motion.path
                  d={rightRibbonSheenPath}
                  fill="none"
                  stroke="rgba(255,244,252,0.58)"
                  strokeWidth="3.5"
                />
              </motion.svg>
            </div>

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

            {/* INTERACTIVE HAND-TIED 3D SATIN BOW: physically drops down with asymmetric silk gravity! */}
            <motion.button
              type="button"
              onClick={handleOpen}
              onKeyDown={handleKeyDown}
              aria-label="Tap the bow to open the wedding invitation"
              className="pointer-events-auto relative z-30 w-[280px] sm:w-[375px] md:w-[420px] aspect-[860/600] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69F76] rounded-full group cursor-pointer will-change-transform"
              whileHover={!opening ? { scale: 1.035 } : undefined}
              whileTap={!opening ? { scale: 0.97 } : undefined}
              initial={{ y: 0, rotate: 0 }}
              animate={
                opening
                  ? { y: [0, 36, 56], rotate: [0, 2.5, 1] }
                  : { y: 0, rotate: 0 }
              }
              transition={{ duration: 1.05, times: [0, 0.42, 1], ease: silkEase }}
            >
              {/* Soft grounded contact shadow cast onto the silk */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[18%] top-[34%] bottom-[20%] rounded-full bg-[#4A1738]/24 blur-xl"
                initial={{ opacity: 1 }}
                animate={{ opacity: opening ? 0 : 1 }}
                transition={{ duration: 0.55, delay: opening ? 0.32 : 0 }}
              />

              {/* Layer 1: Left Flowing Rippled Swallowtail — stretches down gracefully on pull! */}
              <motion.img
                src={bowTailLeft}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                style={{ transformOrigin: '48% 52%' }}
                initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                animate={
                  opening
                    ? {
                        x: [0, -8, -68],
                        y: [0, 18, 92],
                        rotate: [0, 5, 18],
                        scaleY: [1, 1.14, 1.05],
                        opacity: [1, 1, 0],
                      }
                    : { x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }
                }
                transition={{ duration: 1.1, times: [0, 0.42, 1], ease: silkEase }}
              />

              {/* Layer 2: Right Flowing Rippled Swallowtail — slightly deeper gravity drop matching reference! */}
              <motion.img
                src={bowTailRight}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                style={{ transformOrigin: '52% 52%' }}
                initial={{ x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }}
                animate={
                  opening
                    ? {
                        x: [0, 10, 68],
                        y: [0, 26, 98],
                        rotate: [0, -7, -18],
                        scaleY: [1, 1.18, 1.06],
                        opacity: [1, 1, 0],
                      }
                    : { x: 0, y: 0, rotate: 0, scaleY: 1, opacity: 1 }
                }
                transition={{ duration: 1.1, times: [0, 0.42, 1], ease: silkEase }}
              />

              {/* Layer 3: Left Hand-Tied Wing Loop — lifts & bends up softly on pull, then sweeps out! */}
              <motion.img
                src={bowLoopLeft}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                style={{ transformOrigin: '48% 49%' }}
                initial={{ x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }}
                animate={
                  opening
                    ? {
                        x: [0, -8, -158],
                        y: [0, -8, 18],
                        rotate: [0, 8, -18],
                        scaleX: [1, 1.04, 1.26],
                        scaleY: [1, 1.08, 0.72],
                        opacity: [1, 1, 0],
                      }
                    : { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }
                }
                transition={{ duration: 1.08, times: [0, 0.4, 1], ease: silkEase }}
              />

              {/* Layer 4: Right Hand-Tied Wing Loop — droops gently downward on pull, then sweeps out! */}
              <motion.img
                src={bowLoopRight}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                style={{ transformOrigin: '52% 49%' }}
                initial={{ x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }}
                animate={
                  opening
                    ? {
                        x: [0, 4, 158],
                        y: [0, 14, 28],
                        rotate: [0, 12, 24],
                        scaleX: [1, 1.02, 1.26],
                        scaleY: [1, 1.1, 0.72],
                        opacity: [1, 1, 0],
                      }
                    : { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1, opacity: 1 }
                }
                transition={{ duration: 1.08, times: [0, 0.4, 1], ease: silkEase }}
              />

              {/* Layer 5: Diagonal Hand-Tied Center Satin Knot (pulls taut, then untwists!) */}
              <motion.img
                src={bowKnot}
                alt=""
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-transform"
                style={{ transformOrigin: '50% 50%' }}
                initial={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
                animate={
                  opening
                    ? {
                        scale: [1, 0.94, 0.78],
                        rotate: [0, -6, 18],
                        y: [0, 4, -10],
                        opacity: [1, 1, 0],
                      }
                    : { scale: 1, rotate: 0, y: 0, opacity: 1 }
                }
                transition={{ duration: 0.96, times: [0, 0.42, 1], ease: silkEase }}
              />

              {/* Layer 6: Swinging 3D Antique Gold & Ruby Chandbali Latkan with realistic pendulum lag! */}
              <motion.div
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[55.5%] w-[17.5%] aspect-[150/190] will-change-transform"
                initial={{ y: 0, rotate: 0, opacity: 1, scale: 1 }}
                animate={
                  opening
                    ? { y: [0, 24, 68], rotate: [0, -8, 12], opacity: [1, 1, 0], scale: [1, 1, 0.88] }
                    : { y: 0, rotate: 0, opacity: 1, scale: 1 }
                }
                transition={{ duration: 1.02, times: [0, 0.44, 1], ease: silkEase }}
              >
                <div className="h-full w-full animate-sway" style={{ transformOrigin: 'top center' }}>
                  <img
                    src={goldLatkan}
                    alt=""
                    draggable={false}
                    className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(68,22,52,0.34)]"
                  />
                </div>
              </motion.div>
            </motion.button>
          </div>

          {/* Whisper-refined bare italic cue below the bow */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-[71%] sm:top-[73%] z-20 flex justify-center"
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
