import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown, Music, RotateCcw, VolumeX } from 'lucide-react';
import { weddingConfig } from '../config/weddingConfig';
import { DoveIcon, GaneshaEmblem } from './Ornaments';
import heroMobile from '../assets/hero-mandap-mobile.jpg';
import heroDesktop from '../assets/hero-mandap-desktop.jpg';

interface HeroSectionProps {
  revealed: boolean;
  isPlaying: boolean;
  onToggleMusic: () => void;
  onReplayOpening: () => void;
  onExploreClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  revealed,
  isPlaying,
  onToggleMusic,
  onReplayOpening,
  onExploreClick,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const bgY = useTransform(smoothScroll, [0, 1], ['0%', '16%']);
  const bgScale = useTransform(smoothScroll, [0, 1], [1.0, 1.1]);
  const textY = useTransform(smoothScroll, [0, 1], ['0%', '28%']);
  const textScale = useTransform(smoothScroll, [0, 1], [1, 0.94]);
  const textOpacity = useTransform(smoothScroll, [0, 0.72], [1, 0]);
  const dovesY = useTransform(smoothScroll, [0, 1], ['0%', '-35%']);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#EDE4F5]"
    >
      {/* Art-directed full-bleed mandap & couple background with parallax + reveal zoom */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{ y: bgY, scale: bgScale }}
        initial={{ scale: 1.06 }}
        animate={{ scale: revealed ? 1.0 : 1.06 }}
        transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <picture>
          <source media="(min-width: 768px)" srcSet={heroDesktop} />
          <img
            src={heroMobile}
            alt={`${weddingConfig.bride.firstName} and ${weddingConfig.groom.firstName} walking toward a floral wisteria mandap in ${weddingConfig.city}`}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center md:object-[50%_62%]"
          />
        </picture>

        {/* Soft top atmospheric veil ensuring razor-sharp typography legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-[#F5EFFA]/75 via-[#F2EAF7]/32 to-transparent"
        />

        {/* Gentle warm sunrise flare glowing from the left horizon */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-[28%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,239,205,0.48)_0%,rgba(255,223,186,0.12)_48%,transparent_72%)] blur-2xl"
          animate={{ opacity: [0.55, 0.9, 0.55], scale: [0.98, 1.06, 0.98] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Seamless bottom melt into parchment background with crisp contrast for bottom pills */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#FCF8FC] via-[#FCF8FC]/70 to-transparent"
        />
      </motion.div>

      {/* Delicate gliding white doves rising softly as you scroll */}
      <motion.div
        style={{ y: dovesY }}
        className="pointer-events-none absolute inset-x-0 top-[24%] sm:top-[28%] z-10 overflow-hidden h-24 will-change-transform"
      >
        <motion.div
          className="absolute top-6"
          initial={{ x: '-12vw', y: 12, opacity: 0 }}
          animate={{ x: '112vw', y: [-2, -14, -4, -18], opacity: [0, 0.85, 0.85, 0] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear', delay: 1.5 }}
        >
          <DoveIcon className="w-7 h-5" />
        </motion.div>
        <motion.div
          className="absolute top-12"
          initial={{ x: '-18vw', y: 4, opacity: 0 }}
          animate={{ x: '110vw', y: [6, -6, 2, -10], opacity: [0, 0.72, 0.72, 0] }}
          transition={{ duration: 29, repeat: Infinity, ease: 'linear', delay: 4 }}
        >
          <DoveIcon className="w-5 h-3.5" />
        </motion.div>
      </motion.div>

      {/* Upper Sky Sacred Header & Calligraphic Names */}
      <motion.div
        style={{ y: textY, scale: textScale, opacity: textOpacity }}
        className="relative z-20 flex flex-col items-center px-6 pt-[9svh] sm:pt-[10svh] md:pt-[8svh] text-center will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.85, delay: 0.78 }}
        >
          <GaneshaEmblem className="w-11 h-10 sm:w-12 sm:h-11 text-[#6C4A66] mx-auto" />
        </motion.div>

        <motion.p
          className="mt-1.5 font-devanagari text-sm sm:text-base tracking-[0.06em] text-[#5F3F59]"
          initial={{ opacity: 0 }}
          animate={revealed ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.85, delay: 0.88 }}
        >
          {weddingConfig.heroBlessingText}
        </motion.p>

        <motion.h1
          className="mt-2.5 flex flex-wrap items-baseline justify-center gap-x-2.5 sm:gap-x-3.5 leading-none"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={revealed ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 1.05, delay: 0.98, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="font-serif font-normal tracking-[0.02em] text-[#4E2C47] text-[clamp(2.9rem,9.2vw,5.4rem)] drop-shadow-[0_2px_12px_rgba(255,255,255,0.75)]">
            {weddingConfig.bride.firstName}
          </span>
          <span className="font-serif italic font-light text-[#8B5C80] text-[clamp(1.7rem,4.5vw,2.7rem)]">
            &amp;
          </span>
          <span className="font-script-display text-[#9E2E74] text-[clamp(3.4rem,11vw,6.3rem)] drop-shadow-[0_3px_14px_rgba(255,255,255,0.7)] pr-1">
            {weddingConfig.groom.firstName}
          </span>
        </motion.h1>

        <motion.p
          className="mt-2 font-serif text-base sm:text-lg tracking-[0.16em] text-[#5A3A54] uppercase"
          initial={{ opacity: 0, y: 10 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.85, delay: 1.12 }}
        >
          {weddingConfig.displayDate}
          <span className="mx-2.5 text-[#9E2E74]">◆</span>
          {weddingConfig.city}
        </motion.p>
      </motion.div>

      {/* Bottom Floating Controls matching reference screenshots */}
      <motion.div
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:bottom-8 z-30 flex items-center justify-center gap-4 px-5"
        initial={{ opacity: 0, y: 18 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{ duration: 0.85, delay: 1.24 }}
      >
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
          className="glass-pill h-11 w-11 rounded-full flex items-center justify-center text-[#5B3654] transition-transform duration-300 hover:scale-105 md:hidden"
        >
          {isPlaying ? (
            <span className="flex items-end gap-[2.5px] h-4">
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-1 origin-bottom" />
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-2 origin-bottom" />
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-3 origin-bottom" />
            </span>
          ) : (
            <Music className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onExploreClick}
          className="glass-pill !bg-[#FFF9FD]/88 !border-[#C69F76]/50 rounded-full px-6 py-2.5 flex items-center gap-2 font-serif italic text-lg text-[#42223C] transition-all duration-300 hover:scale-[1.03] animate-float-gentle"
        >
          <span>Our invitation</span>
          <ChevronDown className="w-4 h-4 text-[#9E3276]" />
        </button>

        <button
          type="button"
          onClick={onReplayOpening}
          title="Replay ribbon opening"
          aria-label="Replay ribbon opening"
          className="glass-pill h-11 w-11 rounded-full flex items-center justify-center text-[#5B3654] transition-transform duration-300 hover:scale-105 hover:-rotate-45"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Desktop quick music status */}
        <button
          type="button"
          onClick={onToggleMusic}
          title={isPlaying ? 'Pause music' : 'Play music'}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="hidden md:flex glass-pill h-11 w-11 rounded-full items-center justify-center text-[#5B3654] transition-transform duration-300 hover:scale-105"
        >
          {isPlaying ? (
            <span className="flex items-end gap-[2.5px] h-4">
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-1 origin-bottom" />
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-2 origin-bottom" />
              <span className="w-[2.5px] h-full bg-[#9E3276] rounded-full eq-bar-3 origin-bottom" />
            </span>
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </motion.div>
    </section>
  );
};
