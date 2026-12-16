/**
 * Canvas renderer. Kept framework-free so the same code powers the live
 * preview, the PNG export and any future thumbnail generation.
 */

export function drawCrosshair(ctx, size, config, spread = 0, zoom = 1) {
  const u = (size / 400) * zoom;        // 1 design unit -> device px
  const cx = size / 2;
  const cy = size / 2;
  const gap = Math.max(0, config.gap + spread) * u;
  const len = Math.max(1, config.length) * u;
  const weight = Math.max(1, config.thickness * u);
  const outline = Math.max(0, config.outline * u);
  const color = config.color;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.globalAlpha = Math.max(0.05, config.alpha / 100);
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  if (config.glow > 0) {
    ctx.shadowBlur = config.glow * u * 2;
    ctx.shadowColor = color;
  }

  const segments = [];
  const arms = (gapValue, lengthValue) => {
    const g = gapValue;
    const l = lengthValue;
    return [
      [cx, cy - g, cx, cy - g - l],   // top
      [cx, cy + g, cx, cy + g + l],   // bottom
      [cx - g, cy, cx - g - l, cy],   // left
      [cx + g, cy, cx + g + l, cy],   // right
    ];
  };

  if (config.style === 'cross') {
    segments.push(...arms(gap, len));
  } else if (config.style === 't') {
    const t = Math.max(1, config.tLength) * u;
    segments.push(
      [cx, cy - gap, cx, cy - gap - len],
      [cx - gap, cy, cx - gap - len, cy],
      [cx + gap, cy, cx + gap + len, cy],
      [cx, cy + gap, cx, cy + gap + t],
    );
  } else if (config.style === 'x') {
    const d = gap * 0.7071;
    const e = (gap + len) * 0.7071;
    segments.push(
      [cx - d, cy - d, cx - e, cy - e],
      [cx + d, cy + d, cx + e, cy + e],
      [cx + d, cy - d, cx + e, cy - e],
      [cx - d, cy + d, cx - e, cy + e],
    );
  }

  const paint = (w, c) => {
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.lineWidth = w;
    for (const [x1, y1, x2, y2] of segments) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  };

  if (outline > 0) {
    ctx.shadowBlur = 0;
    paint(weight + outline * 2, 'rgba(0,0,0,0.85)');
    if (config.glow > 0) ctx.shadowBlur = config.glow * u * 2;
  }

  if (config.glow > 0) ctx.shadowColor = color;
  paint(weight, color);

  if (config.style === 'circle') {
    const radius = Math.max(4, config.ringRadius) * u;
    const ringWeight = Math.max(1, config.ringThickness * u);
    const ring = (w, c) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    };
    if (outline > 0) {
      ctx.shadowBlur = 0;
      ring(ringWeight + outline * 2, 'rgba(0,0,0,0.85)');
      if (config.glow > 0) ctx.shadowBlur = config.glow * u * 2;
    }
    ring(ringWeight, color);
  }

  const wantsDot = config.dot || config.style === 'dot';
  if (wantsDot) {
    const r = Math.max(0.5, (config.dotSize / 2) * u);
    ctx.shadowBlur = config.glow > 0 ? config.glow * u * 2 : 0;
    if (outline > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.beginPath();
      ctx.arc(cx, cy, r + outline, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
