'use client';

import { useEffect, useRef } from 'react';
import { drawCrosshair } from '@/lib/draw';

/**
 * Renders the crosshair into a square canvas that follows its container.
 * `animate` drives a recoil-style spread so the preview feels like a live game.
 */
export default function Crosshair({ config, spread = 0, animate = false, maxSpread = 14, zoom = 1 }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const configRef = useRef(config);
  const spreadRef = useRef(spread);
  const zoomRef = useRef(zoom);

  configRef.current = config;
  spreadRef.current = spread;
  zoomRef.current = zoom;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;

    let raf = 0;
    let start = performance.now();
    let size = 0;

    const render = (extraSpread) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      if (size === 0) return;
      if (canvas.width !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCrosshair(ctx, size, configRef.current, extraSpread, zoomRef.current);
    };

    const loop = (now) => {
      const t = (now - start) / 1000;
      const cycle = 1.35;
      const phase = (t % cycle) / cycle;
      const kick = Math.pow(Math.sin(Math.PI * phase), 1.4);
      const wobble = Math.sin(t * 9.3) * 0.6 + Math.sin(t * 3.1) * 0.4;
      render(spreadRef.current + kick * maxSpread + wobble);
      raf = requestAnimationFrame(loop);
    };

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      const next = Math.round(Math.min(rect.width, rect.height));
      if (next > 0) size = next;
      render(spreadRef.current);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    measure();

    if (animate) {
      start = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [animate, maxSpread]);

  useEffect(() => {
    if (animate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const size = canvas.width / dpr;
    if (!size) return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCrosshair(ctx, size, config, spread, zoom);
  }, [config, spread, animate, zoom]);

  return (
    <div ref={wrapRef} className="crosshair-canvas-wrap">
      <canvas ref={canvasRef} aria-label="准星预览" />
    </div>
  );
}
