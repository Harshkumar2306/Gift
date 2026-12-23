import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';

/** Reactive media-query helper so horizontal editorial sweeps stay desktop-only */
function useIsDesktop(breakpointPx = 1024): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia(`(min-width: ${breakpointPx}px)`).matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${breakpointPx}px)`);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [breakpointPx]);

  return matches;
}

/** Smooth spring helper tuned for silk-smooth bidirectional scroll motion */
export function useSmoothProgress(
  targetRef: React.RefObject<HTMLElement | null>,
  offset: NonNullable<Parameters<typeof useScroll>[0]>['offset'] = [
    'start end',
    'end start',
  ]
): MotionValue<number> {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset,
  });
  return useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
    restDelta: 0.001,
  });
}

/**
 * Top hairline rose-gold & berry silk progress ribbon.
 * Draws smoothly right when scrolling DOWN, smoothly retracts left when scrolling UP.
 */
export const ScrollProgressGarland: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });
  const dotLeft = useTransform(smoothScale, (v) => `${Math.max(0, Math.min(100, v * 100))}%`);
  const dotOpacity = useTransform(smoothScale, [0, 0.02, 0.98, 1], [0, 1, 1, 0.85]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] bg-[#EBD9EC]/45 backdrop-blur-[2px]"
    >
      <motion.div
        style={{ scaleX: smoothScale, transformOrigin: 'left center' }}
        className="h-full w-full bg-gradient-to-r from-[#C69F76] via-[#B4448A] to-[#8F2868] shadow-[0_0_10px_rgba(158,50,118,0.45)]"
      />
      {/* Delicate glowing pearl tip tracking forward & backward scroll */}
      <motion.span
        style={{ left: dotLeft, opacity: dotOpacity }}
        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#FFF7EC] ring-2 ring-[#B4448A]/65 shadow-[0_0_8px_rgba(158,50,118,0.65)]"
      />
    </div>
  );
};

interface FloralParallaxProps {
  src: string;
  className?: string;
  direction?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  intensity?: number;
  rotateClass?: string;
}

/**
 * Corner watercolor floral spray that glides, sways, and rotates smoothly
 * in BOTH scroll directions (up and down) for living stationery depth.
 */
export const FloralParallax: React.FC<FloralParallaxProps> = ({
  src,
  className = '',
  direction = 'top-right',
  intensity = 42,
  rotateClass = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const smooth = useSmoothProgress(ref, ['start end', 'end start']);

  const isDesktop = useIsDesktop(1024);
  const scaleAmt = isDesktop ? 1 : 0.62;
  const yRange: [number, number] =
    direction.startsWith('top')
      ? [-intensity * 0.55 * scaleAmt, intensity * scaleAmt]
      : [intensity * scaleAmt, -intensity * 0.55 * scaleAmt];
  const xRange: [number, number] =
    direction.endsWith('right') ? [14 * scaleAmt, -10 * scaleAmt] : [-14 * scaleAmt, 10 * scaleAmt];
  const rotRange: [number, number] =
    direction.endsWith('right') ? [-3.5, 4.5] : [3.5, -4.5];

  const y = useTransform(smooth, [0, 1], yRange);
  const x = useTransform(smooth, [0, 1], xRange);
  const rotate = useTransform(smooth, [0, 1], rotRange);

  return (
    <div ref={ref} className="pointer-events-none select-none absolute inset-0 overflow-x-clip" aria-hidden="true">
      <motion.div
        style={{ y, x, rotate }}
        className={`will-change-transform ${className}`}
      >
        <img
          src={src}
          alt=""
          loading="eager"
          decoding="async"
          className={`w-full h-auto ${rotateClass}`}
        />
      </motion.div>
    </div>
  );
};

interface ScrubRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Offset distance in pixels as it enters/exits vertically */
  yOffset?: number;
  /** Optional subtle horizontal slide for opposing editorial balance */
  xOffset?: number;
  /** Subtle scale breath on enter/exit */
  scaleFrom?: number;
}

/**
 * Bidirectional scroll-scrubbed reveal wrapper:
 * Smoothly moves, breathes, and settles as you scroll DOWN *AND*
 * smoothly glides back when you scroll UP — never flashes blank!
 */
export const ScrubReveal: React.FC<ScrubRevealProps> = ({
  children,
  className = '',
  yOffset = 34,
  xOffset = 0,
  scaleFrom = 0.96,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const isDesktop = useIsDesktop(1024);
  const effectiveX = isDesktop ? xOffset : 0;
  const effectiveY = isDesktop ? yOffset : Math.min(yOffset, 24);
  const smooth = useSmoothProgress(ref, ['start end', 'end start']);

  // Enter gracefully from 0→0.32, stay serene & crisp through 0.32→0.72, gently drift out 0.72→1
  const y = useTransform(smooth, [0, 0.3, 0.7, 1], [effectiveY, 0, 0, -effectiveY * 0.52]);
  const x = useTransform(smooth, [0, 0.32, 0.7, 1], [effectiveX, 0, 0, -effectiveX * 0.45]);
  const scale = useTransform(smooth, [0, 0.3, 0.72, 1], [scaleFrom, 1, 1, 0.985]);
  const opacity = useTransform(smooth, [0, 0.2, 0.85, 1], [0.34, 1, 1, 0.92]);

  return (
    <motion.div
      ref={ref}
      style={{ y, x, scale, opacity }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxImageWindowProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Vertical scrub percent inside the masked window */
  travel?: number;
}

/**
 * Living gallery window: the painting drifts gently up/down and breathes in scale
 * inside its arched mask whenever the user scrolls UP or DOWN.
 */
export const ParallaxImageWindow: React.FC<ParallaxImageWindowProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  travel = 7,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const smooth = useSmoothProgress(ref, ['start end', 'end start']);

  const y = useTransform(smooth, [0, 1], [`-${travel}%`, `${travel}%`]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1.14, 1.09, 1.14]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        style={{ y, scale }}
        className={`h-full w-full object-cover will-change-transform transition-[filter] duration-500 ${imgClassName}`}
      />
    </div>
  );
};

interface LotusScrollNodeProps {
  children: React.ReactNode;
  className?: string;
}

/** Delicate lotus node along the timeline that blooms & gently turns as you scroll past in either direction */
export const LotusScrollNode: React.FC<LotusScrollNodeProps> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const smooth = useSmoothProgress(ref, ['start end', 'end start']);
  const scale = useTransform(smooth, [0.15, 0.5, 0.85], [0.78, 1.12, 0.86]);
  const rotate = useTransform(smooth, [0.15, 0.5, 0.85], [-24, 0, 24]);

  return (
    <motion.div
      ref={ref}
      style={{ scale, rotate }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};
