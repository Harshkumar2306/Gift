import React, { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swayAmp: number;
  opacity: number;
  kind: 'rose' | 'wisteria' | 'sparkle';
}

interface FloatingPetalsProps {
  /** Intensity of petals (subtle during reading, higher during reveal/celebration burst) */
  density?: 'subtle' | 'lush' | 'burst';
  className?: string;
}

export const FloatingPetals: React.FC<FloatingPetalsProps> = ({
  density = 'subtle',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const baseCount =
      density === 'burst'
        ? isMobile ? 42 : 68
        : density === 'lush'
          ? isMobile ? 22 : 34
          : isMobile ? 13 : 22;

    const makePetal = (edge: 'random' | 'top' | 'bottom' = 'random'): Petal => {
      const roll = Math.random();
      const kind: Petal['kind'] = roll < 0.45 ? 'rose' : roll < 0.8 ? 'wisteria' : 'sparkle';
      const y =
        edge === 'top'
          ? -20 - Math.random() * 50
          : edge === 'bottom'
            ? height + 20 + Math.random() * 50
            : Math.random() * height;
      return {
        x: Math.random() * width,
        y,
        vx: (Math.random() - 0.5) * 0.45 + 0.12,
        vy:
          kind === 'sparkle'
            ? 0.22 + Math.random() * 0.42
            : density === 'burst'
              ? 1.45 + Math.random() * 2.1
              : 0.42 + Math.random() * 0.82,
        size: kind === 'sparkle' ? 1.8 + Math.random() * 2.2 : 5 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 0.8,
        opacity: kind === 'sparkle' ? 0.35 + Math.random() * 0.45 : 0.36 + Math.random() * 0.36,
        kind,
      };
    };

    const petals: Petal[] = Array.from({ length: baseCount }, () => makePetal('random'));

    // Track scroll velocity so scrolling UP gently lifts petals in an upward breeze
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY;
      lastScrollY = current;
      // Scrolling UP yields negative delta -> push velocity upward gently
      scrollVelocity = Math.max(-7, Math.min(7, scrollVelocity + delta * 0.14));
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.015;
      // Gently decay scroll breeze back to calm stillness
      scrollVelocity *= 0.92;
      if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const depthFactor = p.kind === 'sparkle' ? 0.55 : 1.0;
        const breezeY = -scrollVelocity * 0.48 * depthFactor;
        const breezeSwirl = scrollVelocity * 0.004;

        p.x += p.vx + Math.sin(tick + p.swayPhase) * (p.swayAmp * 0.65 + Math.abs(scrollVelocity) * 0.08);
        p.y += p.vy + breezeY;
        p.angle += p.spin + breezeSwirl;

        if (p.y > height + 36) {
          petals[i] = makePetal('top');
          continue;
        }
        if (p.y < -36) {
          petals[i] = makePetal('bottom');
          continue;
        }
        if (p.x > width + 30) p.x = -20;
        if (p.x < -30) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.opacity;

        if (p.kind === 'sparkle') {
          const glow = 0.65 + 0.35 * Math.sin(tick * 2.5 + p.swayPhase);
          ctx.fillStyle = `rgba(226, 194, 148, ${glow})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const w = p.size;
          const h = p.size * 0.62;
          const grad = ctx.createRadialGradient(-w * 0.2, -h * 0.2, 0, 0, 0, w);
          if (p.kind === 'rose') {
            grad.addColorStop(0, 'rgba(255, 224, 236, 0.95)');
            grad.addColorStop(1, 'rgba(232, 162, 194, 0.78)');
          } else {
            grad.addColorStop(0, 'rgba(240, 228, 250, 0.95)');
            grad.addColorStop(1, 'rgba(198, 162, 224, 0.78)');
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-w, 0);
          ctx.bezierCurveTo(-w * 0.6, -h, w * 0.6, -h, w, 0);
          ctx.bezierCurveTo(w * 0.6, h, -w * 0.6, h, -w, 0);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-30 ${className}`}
    />
  );
};
