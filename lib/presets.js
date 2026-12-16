/**
 * Shared crosshair model + preset library.
 * All sizes are expressed in "range units" (1 unit ≈ 1 px on a 400px viewport),
 * so the preview scales cleanly at any resolution.
 */

export const DEFAULT_CONFIG = {
  style: 'cross',      // cross | dot | circle | t | x
  color: '#3dff5c',
  thickness: 3,
  length: 12,
  gap: 6,
  dot: false,
  dotSize: 3,
  outline: 1,
  alpha: 100,
  tLength: 8,          // bottom leg for the T style
  ringRadius: 32,      // circle style
  ringThickness: 2,    // circle style
  glow: 0,             // 0 - 24 px bloom
};

export const PRESETS = [
  {
    id: 'cs2-classic',
    name: 'CS2 经典绿',
    game: 'CS2',
    note: '职业选手最常见的绿色十字，静态、无点、留小缝。',
    config: { ...DEFAULT_CONFIG, style: 'cross', color: '#3dff5c', thickness: 2, length: 10, gap: 4, outline: 1 },
  },
  {
    id: 'cs2-dot',
    name: 'CS2 纯点',
    game: 'CS2',
    note: '只保留中心点，视野最干净，适合步枪点射。',
    config: { ...DEFAULT_CONFIG, style: 'dot', color: '#00ff9d', thickness: 1, length: 0, gap: 0, dot: true, dotSize: 4, outline: 1 },
  },
  {
    id: 'valorant-cyan',
    name: 'VALORANT 青线',
    game: 'VALORANT',
    note: '短而细的青色十字，低遮挡，主流瓦罗兰特配置。',
    config: { ...DEFAULT_CONFIG, style: 'cross', color: '#00e7ff', thickness: 1, length: 7, gap: 3, outline: 1, alpha: 100 },
  },
  {
    id: 'valorant-dot',
    name: 'VALORANT 点',
    game: 'VALORANT',
    note: '中心点 + 极短外线，点射与压枪都稳。',
    config: { ...DEFAULT_CONFIG, style: 'cross', color: '#f5f7fa', thickness: 1, length: 4, gap: 4, dot: true, dotSize: 2, outline: 1 },
  },
  {
    id: 'apex-ring',
    name: 'Apex 圆环',
    game: 'Apex',
    note: '圆环加中心点，跟枪时视觉锚点更明显。',
    config: { ...DEFAULT_CONFIG, style: 'circle', color: '#ffd230', thickness: 2, length: 0, gap: 0, dot: true, dotSize: 2, ringRadius: 18, ringThickness: 2, outline: 1 },
  },
  {
    id: 'apex-t',
    name: 'Apex T 形',
    game: 'Apex',
    note: '去掉上方竖线，不遮挡远距离头部。',
    config: { ...DEFAULT_CONFIG, style: 't', color: '#ff7a3d', thickness: 2, length: 12, gap: 5, tLength: 6, outline: 1 },
  },
  {
    id: 'quake-x',
    name: 'Quake X',
    game: 'Quake',
    note: 'X 形斜线，老派竞技手感，弹道节奏感强。',
    config: { ...DEFAULT_CONFIG, style: 'x', color: '#ff3b6b', thickness: 2, length: 14, gap: 4, outline: 1 },
  },
  {
    id: 'pubg-thick',
    name: 'PUBG 粗十字',
    game: 'PUBG',
    note: '粗线 + 大缝隙，扫射时更好判断扩散。',
    config: { ...DEFAULT_CONFIG, style: 'cross', color: '#39ff14', thickness: 4, length: 16, gap: 10, outline: 2 },
  },
  {
    id: 'minimal-white',
    name: '极简白',
    game: '通用',
    note: '几乎不干扰画面的白点，适合任何游戏。',
    config: { ...DEFAULT_CONFIG, style: 'dot', color: '#ffffff', thickness: 1, length: 0, gap: 0, dot: true, dotSize: 3, outline: 0 },
  },
  {
    id: 'neon-glow',
    name: '霓虹光晕',
    game: '通用',
    note: '带发光扩散的品红十字，录屏素材很好看。',
    config: { ...DEFAULT_CONFIG, style: 'cross', color: '#ff4fd8', thickness: 2, length: 12, gap: 6, dot: true, dotSize: 2, outline: 0, glow: 14 },
  },
];

export const STYLE_LABELS = {
  cross: '十字',
  dot: '原点',
  circle: '圆环',
  t: 'T 形',
  x: 'X 形',
};

export const BACKGROUNDS = [
  { id: 'range', label: '训练靶场' },
  { id: 'dust', label: '沙漠' },
  { id: 'neon', label: '霓虹' },
  { id: 'black', label: '纯黑' },
];

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Map the design numbers onto CS2 console variables. */
export function toCS2Commands(config) {
  const { r, g, b } = hexToRgb(config.color);
  const dot = config.style === 'dot' || config.dot ? 1 : 0;
  const alpha = Math.round((config.alpha / 100) * 255);
  const size = (config.style === 'dot' ? 0 : config.length / 4).toFixed(1);
  const gap = Math.round(config.gap / 2 - 2);
  return [
    '// Crosshair Lab — paste into CS2 developer console',
    'cl_crosshairstyle 4',
    'cl_crosshaircolor 5',
    `cl_crosshaircolor_r ${r}`,
    `cl_crosshaircolor_g ${g}`,
    `cl_crosshaircolor_b ${b}`,
    `cl_crosshairdot ${dot}`,
    `cl_crosshairgap ${gap}`,
    `cl_crosshairsize ${size}`,
    `cl_crosshairthickness ${Math.max(0.5, config.thickness / 2).toFixed(1)}`,
    `cl_crosshair_outlinethickness ${config.outline}`,
    `cl_crosshair_drawoutline ${config.outline > 0 ? 1 : 0}`,
    `cl_crosshairalpha ${alpha}`,
    'cl_crosshairusealpha 1',
  ].join('\n');
}

export function encodeConfig(config) {
  const json = JSON.stringify(config);
  const b64 = typeof window === 'undefined'
    ? Buffer.from(json).toString('base64url')
    : btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64;
}

export function decodeConfig(code) {
  try {
    const normalized = code.replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof window === 'undefined'
      ? Buffer.from(normalized, 'base64').toString('utf8')
      : decodeURIComponent(escape(atob(normalized)));
    return { ...DEFAULT_CONFIG, ...JSON.parse(json) };
  } catch {
    return null;
  }
}
