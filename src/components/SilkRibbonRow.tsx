import React, { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';
import ribbonStripUrl from '../assets/ribbon-band-strip.png';

interface SilkRibbonRowProps {
  /** 0 = taut horizontal silk row, 1 = deep hand-pulled V-swag */
  pullProgress: MotionValue<number>;
  /** 0 = centered & sealed, 1 = retracted cleanly off-screen left & right */
  retractProgress: MotionValue<number>;
  /** 0 = pearls taut in double swag, 1 = pearls sagging downward with gravity lag */
  pearlSagProgress: MotionValue<number>;
  /** 0..1 overall fade as doors part */
  rowOpacity: MotionValue<number>;
}

/** Pre-rendered glossy freshwater ivory pearl sprite for ultra-fast 60fps crisp drawing */
function createPearlSprite(dpr: number): HTMLCanvasElement {
  const size = Math.ceil(16 * dpr);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const r = size * 0.44;
  const cx = size / 2;
  const cy = size / 2;

  // Soft cast shadow onto the lavender raw silk
  ctx.fillStyle = 'rgba(66, 24, 52, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy + 1.5 * dpr, r, 0, Math.PI * 2);
  ctx.fill();

  // Luminous ivory-nacre pearl sphere
  const g = ctx.createRadialGradient(
    cx - r * 0.3,
    cy - r * 0.34,
    r * 0.08,
    cx,
    cy,
    r * 1.06
  );
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.45, '#FAF3F1');
  g.addColorStop(0.78, '#E6D6DA');
  g.addColorStop(1, '#BE9FA9');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp pinhole studio catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.32, cy - r * 0.34, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

/**
 * Full-bleed Retina HTML5 canvas rendering the left-to-right woven duchess silk satin
 * ribbon row + closely-strung double ivory freshwater pearl garlands.
 *
 * Uses the exact photographic-grade color-matched `ribbon-band-strip.png` texture mapped
 * across smooth vertical slices so stitched selvedges, diagonal silk twill, diffused
 * highlights, ambient contact occlusion near the bow, AND both pearl catenaries all bend
 * physically straight -> V-swag at silky 60-120fps across phones, tablets, and desktops!
 */
export const SilkRibbonRow: React.FC<SilkRibbonRowProps> = ({
  pullProgress,
  retractProgress,
  pearlSagProgress,
  rowOpacity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = ribbonStripUrl;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = 0;
    let viewH = 0;
    let pearlSprite = createPearlSprite(dpr);
    let rafId = 0;
    let dirty = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      pearlSprite = createPearlSprite(dpr);
      dirty = true;
    };

    const drawRibbonSide = (
      side: 'left' | 'right',
      pull: number,
      retract: number,
      baseBandH: number,
      baseCenterY: number,
      centerGap: number
    ) => {
      const halfW = viewW * 0.5;
      const slidePx = retract * (halfW + 64) * (side === 'left' ? -1 : 1);
      const outerEdge = side === 'left' ? -18 : viewW + 18;
      // Inner ribbon end tucks snugly behind the center knot
      const innerEdge = side === 'left' ? halfW + 10 - centerGap : halfW - 10 + centerGap;

      const xStart = Math.min(outerEdge, innerEdge);
      const xEnd = Math.max(outerEdge, innerEdge);
      const span = Math.max(1, Math.abs(innerEdge - outerEdge));

      // Compute natural silk tension catenary at normalized distance u (0 = outer edge, 1 = knot)
      const curveAt = (u: number) => {
        const drop = pull * (36.0 * Math.pow(u, 1.38) + 8.0 * Math.sin(u * Math.PI * 0.5));
        const edgeLift = -pull * 5.0 * (1.0 - u);
        // Gentle cloth pinch narrowing right where the ribbon pulls into the tight knot
        const pinch = 1.0 - 0.14 * Math.pow(u, 3.2) - pull * 0.08 * Math.pow(u, 2.0);
        return {
          cy: baseCenterY + edgeLift + drop,
          h: baseBandH * pinch,
        };
      };

      // 1) Soft blurred drop shadow cast underneath the entire curved satin row
      ctx.save();
      ctx.beginPath();
      const shadowSamples = 28;
      for (let i = 0; i <= shadowSamples; i++) {
        const t = i / shadowSamples;
        const x = xStart + (xEnd - xStart) * t + slidePx;
        const u = side === 'left' ? t : 1 - t;
        const { cy, h } = curveAt(u);
        const y = cy + h * 0.5 + 3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(62, 16, 42, 0.22)';
      ctx.lineWidth = Math.max(10, baseBandH * 0.36);
      ctx.filter = 'blur(7px)';
      ctx.stroke();
      ctx.restore();

      // 2) True textured woven silk ribbon slices (zero vector flatness, seamless bending!)
      if (img.complete && img.naturalWidth > 0) {
        const imgW = img.naturalWidth;
        const imgH = img.naturalHeight;
        const step = 3; // crisp 3px horizontal cloth columns overlapping 0.75px for zero cracks

        for (let sx = xStart; sx < xEnd; sx += step) {
          const drawX = sx + slidePx;
          if (drawX > viewW + 12 || drawX + step < -12) continue;

          const t = (sx - xStart) / span;
          const u = side === 'left' ? t : 1 - t;
          const { cy, h } = curveAt(u);

          // Sample seamless woven texture scaled uniformly to preserve crisp diagonal twill!
          const texScale = imgW / Math.max(680, viewW * 0.78);
          const srcX = ((Math.abs(sx) * texScale) % (imgW - 4));
          const srcW = Math.min(imgW - srcX, Math.max(2, step * texScale + 0.5));

          ctx.drawImage(
            img,
            srcX,
            0,
            srcW,
            imgH,
            drawX - 0.35,
            cy - h * 0.5,
            step + 0.9,
            h
          );

          // Subtle ambient contact occlusion darkening right as ribbon tucks under the bow wings
          const bowShadowWidth = Math.min(185, viewW * 0.24);
          const distFromKnot = Math.abs(sx - innerEdge);
          if (distFromKnot < bowShadowWidth) {
            const occ = Math.pow(1 - distFromKnot / bowShadowWidth, 1.85) * 0.38;
            ctx.fillStyle = `rgba(54, 14, 36, ${occ.toFixed(3)})`;
            ctx.fillRect(drawX - 0.35, cy - h * 0.5 + 1, step + 0.9, h - 2);
          }
        }
      } else {
        // Instant color-matched silk fallback during first microsecond of image decode
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const x = xStart + (xEnd - xStart) * t + slidePx;
          const u = side === 'left' ? t : 1 - t;
          const { cy, h } = curveAt(u);
          if (i === 0) ctx.moveTo(x, cy - h * 0.5);
          else ctx.lineTo(x, cy - h * 0.5);
        }
        for (let i = 24; i >= 0; i--) {
          const t = i / 24;
          const x = xStart + (xEnd - xStart) * t + slidePx;
          const u = side === 'left' ? t : 1 - t;
          const { cy, h } = curveAt(u);
          ctx.lineTo(x, cy + h * 0.5);
        }
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, baseCenterY - baseBandH * 0.5, 0, baseCenterY + baseBandH * 0.5);
        grad.addColorStop(0, '#742E4C');
        grad.addColorStop(0.28, '#ECBACF');
        grad.addColorStop(0.6, '#B86286');
        grad.addColorStop(1, '#702A46');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }
    };

    const drawPearlSwag = (
      side: 'left' | 'right',
      strandIdx: 0 | 1,
      pull: number,
      retract: number,
      sag: number,
      baseBandH: number,
      baseCenterY: number
    ) => {
      const halfW = viewW * 0.5;
      const slidePx = retract * (halfW + 90) * (side === 'left' ? -1 : 1);
      const isMobile = viewW < 640;

      // Anchor seamlessly right behind the lower selvedge of the satin ribbon edge-to-edge!
      const outerX = side === 'left' ? -10 : viewW + 10;
      const innerOffset = isMobile ? 16 : 24;
      const innerX = side === 'left' ? halfW - innerOffset : halfW + innerOffset;

      // Slightly higher outer anchor & soft deeper natural catenary matching the luxury photo!
      const baseAnchorY = baseCenterY + baseBandH * (strandIdx === 0 ? 0.36 : 0.44);
      const sagDepthBase = isMobile
        ? strandIdx === 0 ? 34 : 54
        : strandIdx === 0 ? 52 : 84;
      const dynamicSag = sagDepthBase + sag * (strandIdx === 0 ? 22 : 34);
      const innerPullDrop = pull * (strandIdx === 0 ? 26 : 32) + sag * (strandIdx === 0 ? 12 : 18);

      const x0 = outerX + slidePx;
      const y0 = baseAnchorY - pull * 4;
      const x2 = innerX + slidePx;
      const y2 = baseAnchorY + innerPullDrop;
      const cx = (x0 + x2) * (side === 'left' ? 0.48 : 0.52) + (side === 'left' ? -viewW * (strandIdx === 0 ? 0.03 : 0.01) : viewW * (strandIdx === 0 ? 0.03 : 0.01));
      const cy = Math.max(y0, y2) + dynamicSag;

      // Calculate exact arc length so pearls are tightly & uniformly beaded (zero gaps!)
      const pearlDia = isMobile ? 6.2 : 7.6;
      const spacing = pearlDia * 0.96; // touching delicate seed pearls!
      const samples = 120;
      let totalLen = 0;
      let pxPrev = x0;
      let pyPrev = y0;
      const pts: Array<{ x: number; y: number; s: number }> = [{ x: x0, y: y0, s: 0 }];

      for (let i = 1; i <= samples; i++) {
        const t = i / samples;
        const inv = 1 - t;
        const x = inv * inv * x0 + 2 * inv * t * cx + t * t * x2;
        const y = inv * inv * y0 + 2 * inv * t * cy + t * t * y2;
        totalLen += Math.hypot(x - pxPrev, y - pyPrev);
        pts.push({ x, y, s: totalLen });
        pxPrev = x;
        pyPrev = y;
      }

      // Faint silk cord threading the pearls together
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = 'rgba(255, 248, 244, 0.48)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      const count = Math.floor(totalLen / spacing);
      const drawSizeBase = pearlDia * 1.18;
      let segIdx = 0;

      for (let k = 0; k <= count; k++) {
        const targetS = (k / Math.max(1, count)) * totalLen;
        while (segIdx < pts.length - 2 && pts[segIdx + 1].s < targetS) {
          segIdx += 1;
        }
        const a = pts[segIdx];
        const b = pts[segIdx + 1];
        const segLen = Math.max(0.0001, b.s - a.s);
        const f = (targetS - a.s) / segLen;
        const x = a.x + (b.x - a.x) * f;
        const y = a.y + (b.y - a.y) * f;
        if (x < -16 || x > viewW + 16) continue;

        // Tiny organic size variation across the swag for real freshwater pearl charm
        const sizeBoost = 0.94 + Math.sin((k / Math.max(1, count)) * Math.PI) * 0.12;
        const s = drawSizeBase * sizeBoost;
        ctx.drawImage(pearlSprite, x - s * 0.5, y - s * 0.5, s, s);
      }
    };

    const draw = () => {
      if (!viewW || !viewH) return;
      dirty = false;

      const pull = pullProgress.get();
      const retract = retractProgress.get();
      const sag = pearlSagProgress.get();
      const opacity = rowOpacity.get();

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewW, viewH);

      if (opacity <= 0.005) {
        ctx.restore();
        return;
      }

      ctx.globalAlpha = opacity;

      const isMobile = viewW < 640;
      const baseBandH = isMobile ? 42 : Math.min(54, Math.max(46, viewW * 0.036));
      const baseCenterY = viewH * 0.34;
      const centerGap = retract * 22;

      // 1) Draped double freshwater pearl swags tucked smoothly BEHIND the satin ribbon!
      drawPearlSwag('left', 1, pull, retract, sag, baseBandH, baseCenterY);
      drawPearlSwag('left', 0, pull, retract, sag, baseBandH, baseCenterY);
      drawPearlSwag('right', 1, pull, retract, sag, baseBandH, baseCenterY);
      drawPearlSwag('right', 0, pull, retract, sag, baseBandH, baseCenterY);

      // 2) Left & right woven duchess silk satin ribbon row
      drawRibbonSide('left', pull, retract, baseBandH, baseCenterY, centerGap);
      drawRibbonSide('right', pull, retract, baseBandH, baseCenterY, centerGap);

      ctx.restore();
    };

    const tick = () => {
      if (dirty) draw();
      rafId = requestAnimationFrame(tick);
    };

    const markDirty = () => {
      dirty = true;
    };

    resize();
    draw();
    img.onload = markDirty;
    window.addEventListener('resize', resize);

    const unsubs = [
      pullProgress.on('change', markDirty),
      retractProgress.on('change', markDirty),
      pearlSagProgress.on('change', markDirty),
      rowOpacity.on('change', markDirty),
    ];

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      unsubs.forEach((u) => u());
    };
  }, [pullProgress, retractProgress, pearlSagProgress, rowOpacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-[34%] w-full h-[220px] sm:h-[260px]"
    />
  );
};
