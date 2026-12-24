import React, { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number; // 0.55 (far soft background) .. 1.25 (near crisp foreground)
  angle: number;
  spin: number;
  tumble: number;
  tumbleSpeed: number;
  swayPhase: number;
  swayAmp: number;
  opacity: number;
  kind: 'rose' | 'wisteria' | 'blush' | 'sparkle';
}

interface FloatingPetalsProps {
  /** Intensity of petals (subtle during reading, higher during reveal/celebration burst) */
  density?: 'subtle' | 'lush' | 'burst';
  className?: string;
}

/** Pre-render crisp Retina botanical rose petal sprite (delicate heart-notched tip & soft sheen) */
function createRosePetalSprite(
  baseRgb: [number, number, number],
  tipRgb: [number, number, number],
  dpr: number
): HTMLCanvasElement {
  const s = Math.ceil(44 * dpr);
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.save();
  ctx.translate(s * 0.5, s * 0.54);
  const r = s * 0.36;

  // Authentic cupped rose petal silhouette with subtle scalloped top notch
  ctx.beginPath();
  ctx.moveTo(0, r * 0.92); // narrow pale stem base
  ctx.bezierCurveTo(-r * 0.95, r * 0.48, -r * 1.15, -r * 0.55, -r * 0.42, -r * 0.96);
  ctx.quadraticCurveTo(-r * 0.14, -r * 1.06, 0, -r * 0.78); // soft organic cleft
  ctx.quadraticCurveTo(r * 0.14, -r * 1.06, r * 0.42, -r * 0.96);
  ctx.bezierCurveTo(r * 1.15, -r * 0.55, r * 0.95, r * 0.48, 0, r * 0.92);
  ctx.closePath();

  const grad = ctx.createRadialGradient(-r * 0.18, r * 0.36, r * 0.08, 0, -r * 0.18, r * 1.25);
  grad.addColorStop(0, `rgba(255, 248, 250, 0.94)`);
  grad.addColorStop(0.32, `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, 0.9)`);
  grad.addColorStop(0.82, `rgba(${tipRgb[0]}, ${tipRgb[1]}, ${tipRgb[2]}, 0.82)`);
  grad.addColorStop(1, `rgba(${Math.max(0, tipRgb[0] - 20)}, ${Math.max(0, tipRgb[1] - 24)}, ${Math.max(0, tipRgb[2] - 18)}, 0.65)`);
  ctx.fillStyle = grad;
  ctx.fill();

  // Whisper-delicate sunlit rim highlight along upper left curve
  ctx.strokeStyle = 'rgba(255, 252, 253, 0.5)';
  ctx.lineWidth = Math.max(0.8, 0.9 * dpr);
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, r * 0.65);
  ctx.quadraticCurveTo(-r * 0.82, r * 0.05, -r * 0.4, -r * 0.86);
  ctx.stroke();

  // Ultra-faint botanical vein glow near base
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(0.6, 0.65 * dpr);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.82);
  ctx.quadraticCurveTo(r * 0.08, r * 0.1, -r * 0.02, -r * 0.58);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Pre-render slender asymmetric lavender wisteria blossom petal */
function createWisteriaSprite(dpr: number): HTMLCanvasElement {
  const s = Math.ceil(40 * dpr);
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.save();
  ctx.translate(s * 0.5, s * 0.5);
  const r = s * 0.34;

  ctx.beginPath();
  ctx.moveTo(0, r * 1.05);
  ctx.bezierCurveTo(-r * 0.72, r * 0.35, -r * 0.65, -r * 0.65, 0, -r * 1.05);
  ctx.bezierCurveTo(r * 0.75, -r * 0.55, r * 0.68, r * 0.42, 0, r * 1.05);
  ctx.closePath();

  const grad = ctx.createRadialGradient(-r * 0.15, -r * 0.2, r * 0.05, 0, 0, r * 1.15);
  grad.addColorStop(0, 'rgba(248, 240, 255, 0.94)');
  grad.addColorStop(0.42, 'rgba(221, 194, 240, 0.86)');
  grad.addColorStop(1, 'rgba(184, 146, 214, 0.72)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 252, 255, 0.46)';
  ctx.lineWidth = Math.max(0.7, 0.75 * dpr);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Pre-render soft champagne-gold bokeh dust mote */
function createSparkleSprite(dpr: number): HTMLCanvasElement {
  const s = Math.ceil(28 * dpr);
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const cx = s * 0.5;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.92);
  grad.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
  grad.addColorStop(0.32, 'rgba(232, 198, 142, 0.68)');
  grad.addColorStop(0.7, 'rgba(218, 178, 126, 0.18)');
  grad.addColorStop(1, 'rgba(218, 178, 126, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cx, cx * 0.92, 0, Math.PI * 2);
  ctx.fill();
  return c;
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    // Pre-rendered Retina sprites — zero per-frame gradient allocations!
    let roseSprite = createRosePetalSprite([252, 212, 226], [228, 152, 186], dpr);
    let blushSprite = createRosePetalSprite([255, 228, 234], [240, 182, 200], dpr);
    let wisteriaSprite = createWisteriaSprite(dpr);
    let sparkleSprite = createSparkleSprite(dpr);

    const isMobile = width < 768;
    const baseCount =
      density === 'burst'
        ? isMobile ? 46 : 74
        : density === 'lush'
          ? isMobile ? 22 : 34
          : isMobile ? 14 : 24;

    const makePetal = (edge: 'random' | 'top' | 'bottom' = 'random'): Petal => {
      const roll = Math.random();
      const kind: Petal['kind'] =
        roll < 0.34 ? 'rose' : roll < 0.62 ? 'blush' : roll < 0.84 ? 'wisteria' : 'sparkle';
      const depth = kind === 'sparkle' ? 0.55 + Math.random() * 0.55 : 0.62 + Math.random() * 0.63;
      const y =
        edge === 'top'
          ? -30 - Math.random() * 60
          : edge === 'bottom'
            ? height + 30 + Math.random() * 60
            : Math.random() * height;
      const baseSize = kind === 'sparkle' ? 8 + Math.random() * 8 : 13 + Math.random() * 11;
      return {
        x: Math.random() * width,
        y,
        vx: (Math.random() - 0.45) * 0.36 + 0.14 * depth,
        vy:
          kind === 'sparkle'
            ? (0.16 + Math.random() * 0.32) * depth
            : density === 'burst'
              ? (1.2 + Math.random() * 1.9) * depth
              : (0.34 + Math.random() * 0.62) * depth,
        size: baseSize * depth * (isMobile ? 0.86 : 1),
        depth,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        tumble: Math.random() * Math.PI * 2,
        tumbleSpeed: 0.016 + Math.random() * 0.022,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: (0.38 + Math.random() * 0.68) * depth,
        opacity:
          kind === 'sparkle'
            ? 0.36 + Math.random() * 0.42
            : (0.34 + Math.random() * 0.38) * Math.min(1, depth * 0.92),
        kind,
      };
    };

    const petals: Petal[] = Array.from({ length: baseCount }, () => makePetal('random'));
    // Sort back-to-front so closer petals naturally float over softer distant ones
    petals.sort((a, b) => a.depth - b.depth);

    // Track scroll velocity so scrolling UP gently lifts petals in an upward breeze
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY;
      lastScrollY = current;
      scrollVelocity = Math.max(-7, Math.min(7, scrollVelocity + delta * 0.13));
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const handleResize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      roseSprite = createRosePetalSprite([252, 212, 226], [228, 152, 186], dpr);
      blushSprite = createRosePetalSprite([255, 228, 234], [240, 182, 200], dpr);
      wisteriaSprite = createWisteriaSprite(dpr);
      sparkleSprite = createSparkleSprite(dpr);
    };
    window.addEventListener('resize', handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.014;
      scrollVelocity *= 0.925;
      if (Math.abs(scrollVelocity) < 0.02) scrollVelocity = 0;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const breezeY = -scrollVelocity * 0.44 * p.depth;
        const swayX =
          Math.sin(tick * 1.1 + p.swayPhase) * (p.swayAmp * 0.62 + Math.abs(scrollVelocity) * 0.08);
        const flutterY = Math.cos(tick * 2.1 + p.swayPhase) * 0.14 * p.depth;

        p.x += p.vx + swayX;
        p.y += p.vy + flutterY + breezeY;
        p.angle += p.spin + scrollVelocity * 0.003 * p.depth;
        p.tumble += p.tumbleSpeed + Math.abs(scrollVelocity) * 0.004;

        if (p.y > height + 44) {
          petals[i] = makePetal('top');
          continue;
        }
        if (p.y < -44) {
          petals[i] = makePetal('bottom');
          continue;
        }
        if (p.x > width + 36) p.x = -24;
        if (p.x < -36) p.x = width + 24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.kind === 'sparkle') {
          const twinkle = 0.55 + 0.45 * Math.sin(tick * 2.8 + p.swayPhase);
          ctx.globalAlpha = p.opacity * twinkle;
          const s = p.size * (0.85 + twinkle * 0.25);
          ctx.drawImage(sparkleSprite, -s * 0.5, -s * 0.5, s, s);
        } else {
          // True 3D tumbling flutter (squash X as petal turns edge-on to light, never fully vanishes!)
          const flip = Math.cos(p.tumble);
          const scaleX = (flip < 0 ? -1 : 1) * (0.28 + 0.72 * Math.abs(flip));
          const scaleY = 0.92 + 0.08 * Math.sin(p.tumble);
          ctx.scale(scaleX, scaleY);
          // Catch subtle sunlight gleam when flat-on vs gentle dim when angled edge-on
          ctx.globalAlpha = p.opacity * (0.72 + 0.28 * Math.abs(flip));

          const sprite =
            p.kind === 'rose'
              ? roseSprite
              : p.kind === 'blush'
                ? blushSprite
                : wisteriaSprite;
          const s = p.size;
          ctx.drawImage(sprite, -s * 0.5, -s * 0.5, s, s);
        }
        ctx.restore();
      }

      ctx.restore();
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
