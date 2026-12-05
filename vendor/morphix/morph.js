// Morph Engine — веб-адаптер (ESM, без зависимостей, один файл).
// Контракт общий для всех веб/Electron-продуктов Morphix. Менять имена CSS-переменных нельзя
// без миграции: на них завязаны плеер, остров, виджеты Windows, превью лаунчера и сайт.
// Файл копируется в приложения (`node tools/sync.mjs` → vendor/morphix/morph.js), поэтому он
// не импортирует ничего и не читает файлов.
//
//   import { loadTheme, applyTheme, themeToCssVars, mergeTheme, DEFAULT_THEME } from './morph.js'
//   import { randomTheme, mixTheme, themeFromPalette, scheduleTheme, exportCode, importCode } from './morph.js'
//
// CSS-переменные (v1, исходные — не переименовывать):
//   --mx-bg --mx-surface --mx-text --mx-text-muted --mx-accent --mx-accent-2
//   --mx-blur (px) --mx-opacity --mx-noise --mx-material (glass|solid|frost|metal)
//   --mx-radius-sm/md/lg/pill (px) --mx-space (px) --mx-border (px, толщина рамки)
//   --mx-font-display --mx-font-text --mx-fs-0..5 (px)
//   --mx-speed --mx-ease --mx-dur-fast/base/slow (ms, уже поделены на speed)
// Добавлены в v1.1 (необязательные ключи темы, всегда заполнены нормализацией):
//   --mx-surface-2 --mx-border-color --mx-success --mx-warning --mx-danger --mx-on-accent
//   --mx-bg-rgb --mx-surface-rgb --mx-text-rgb --mx-accent-rgb --mx-accent-2-rgb ("r, g, b")
//   --mx-scheme (dark|light)
//   --mx-edge --mx-edge-color --mx-tint --mx-surface-tint --mx-glass --mx-shadow --mx-pattern
//   --mx-density --mx-density-scale --mx-gap (px) --mx-icon-shape --mx-icon-radius --mx-stroke (px)
//   --mx-font-pair --mx-font-weight --mx-font-weight-display --mx-letter-spacing (em)
//   --mx-motion-style --mx-reduce (0|1)
//   --mx-wallpaper (CSS background) --mx-wallpaper-type --mx-wallpaper-dim --mx-wallpaper-blur (px)

export const CURRENT_VERSION = 1;

export const DEFAULT_THEME = {
  version: 1,
  meta: { id: 'morphix', name: 'Morphix', author: 'morphix', tags: ['dark', 'red', 'pixel', 'default'] },
  colors: { background: '#0D0B0C', surface: '#171314', text: '#F5EFEE', textMuted: '#A89B9C', accent: '#FFFFFF', accent2: '#BDB6B4' },
  material: { type: 'frost', blur: 28, opacity: 0.68, noise: 0.03, edge: 0.55, tint: 0.08, shadow: 'soft', pattern: 'grain' },
  geometry: { radius: { sm: 8, md: 14, lg: 22, pill: 999 }, spacing: 8, borderWidth: 1, density: 'cozy', iconShape: 'squircle', stroke: 1.5 },
  typography: { display: 'Unbounded', text: 'Manrope', scale: [12, 14, 16, 20, 28, 40], pair: 'unbounded-manrope', weight: 'regular', letterSpacing: 0 },
  motion: { speed: 1, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', spring: { stiffness: 380, damping: 30 }, style: 'snappy', reduce: false },
  sound: { pack: 'pixel', volume: 0.4, clicks: 'default', notify: 'default', success: 'default' },
  wallpaper: { type: 'none', colors: [], angle: 180, image: '', dim: 0, blur: 0 },
  schedule: { mode: 'off', day: 'friend-morning', night: 'morphix', from: '07:00', to: '20:00' },
  layout: {}
};

/** Цвета, которые выводятся из остальных, если тема их не задала (deriveColors). */
export const DERIVED_COLORS = ['surface2', 'border', 'success', 'warning', 'danger', 'onAccent'];

/** Пары шрифтов: только с кириллицей и свободной лицензией (SIL OFL), файлы — в fonts/ (fonts.css). Копия — engine/presets.json.
 *  Новые пары добавлять только в конец: id старых пар живут в темах и кодах mx1. */
export const FONT_PAIRS = [
  { id: 'unbounded-manrope', name: 'Unbounded и Manrope', display: 'Unbounded', text: 'Manrope', mood: 'наш фирменный голос' },
  { id: 'inter-tight', name: 'Inter Tight и Inter', display: 'Inter Tight', text: 'Inter', mood: 'тихо и по делу' },
  { id: 'golos-onest', name: 'Onest и Golos Text', display: 'Onest', text: 'Golos Text', mood: 'просто и по-дружески' },
  { id: 'geologica-manrope', name: 'Geologica и Manrope', display: 'Geologica', text: 'Manrope', mood: 'чёткая, как чертёж' },
  { id: 'commissioner-inter', name: 'Commissioner и Inter', display: 'Commissioner', text: 'Inter', mood: 'спокойная и тёплая' },
  { id: 'playfair-manrope', name: 'Playfair Display и Manrope', display: 'Playfair Display', text: 'Manrope', mood: 'как глянцевый журнал' },
  { id: 'cormorant-literata', name: 'Cormorant Garamond и Literata', display: 'Cormorant Garamond', text: 'Literata', mood: 'для долгого чтения' },
  { id: 'lora-golos', name: 'Lora и Golos Text', display: 'Lora', text: 'Golos Text', mood: 'тёплая бумага' },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', display: 'JetBrains Mono', text: 'JetBrains Mono', mood: 'как в терминале' },
  { id: 'plex-mono', name: 'IBM Plex Mono и Plex Sans', display: 'IBM Plex Mono', text: 'IBM Plex Sans', mood: 'инженерная строгость' },
  { id: 'exo-onest', name: 'Exo 2 и Onest', display: 'Exo 2', text: 'Onest', mood: 'ретро-футуризм' },
  { id: 'dela-gothic-rubik', name: 'Dela Gothic One и Rubik', display: 'Dela Gothic One', text: 'Rubik', mood: 'жирно и громко' },
  { id: 'rubik-mono-rubik', name: 'Rubik Mono One и Rubik', display: 'Rubik Mono One', text: 'Rubik', mood: 'уличный плакат' },
  { id: 'russo-exo', name: 'Russo One и Exo 2', display: 'Russo One', text: 'Exo 2', mood: 'на гоночной скорости' },
  { id: 'tektur-jost', name: 'Tektur и Jost', display: 'Tektur', text: 'Jost', mood: 'пульт звездолёта' },
  { id: 'press-start-jetbrains', name: 'Press Start 2P и JetBrains Mono', display: 'Press Start 2P', text: 'JetBrains Mono', mood: 'восемь бит' },
  { id: 'caveat-nunito', name: 'Caveat и Nunito', display: 'Caveat', text: 'Nunito', mood: 'записка от руки' },
  { id: 'pacifico-raleway', name: 'Pacifico и Raleway', display: 'Pacifico', text: 'Raleway', mood: 'вывеска у моря' },
  { id: 'comfortaa-nunito', name: 'Comfortaa и Nunito', display: 'Comfortaa', text: 'Nunito', mood: 'круглая и мягкая' },
  { id: 'montserrat-golos', name: 'Montserrat и Golos Text', display: 'Montserrat', text: 'Golos Text', mood: 'уверенный город' },
  { id: 'oswald-rubik', name: 'Oswald и Rubik', display: 'Oswald', text: 'Rubik', mood: 'узкая, как афиша' },
  { id: 'raleway-lora', name: 'Raleway и Lora', display: 'Raleway', text: 'Lora', mood: 'лёгкая и изящная' },
  { id: 'alumni-jost', name: 'Alumni Sans и Jost', display: 'Alumni Sans', text: 'Jost', mood: 'высокая и стройная' },
  { id: 'pt-serif-golos', name: 'PT Serif и Golos Text', display: 'PT Serif', text: 'Golos Text', mood: 'хорошая газета' },
  { id: 'spectral-manrope', name: 'Spectral и Manrope', display: 'Spectral', text: 'Manrope', mood: 'тонкая литература' },
  { id: 'rubik', name: 'Rubik', display: 'Rubik', text: 'Rubik', mood: 'мягкие углы' },
  { id: 'yeseva-raleway', name: 'Yeseva One и Raleway', display: 'Yeseva One', text: 'Raleway', mood: 'нарядная открытка' },
  { id: 'amatic-nunito', name: 'Amatic SC и Nunito', display: 'Amatic SC', text: 'Nunito', mood: 'мелом на доске' },
  { id: 'jost-lora', name: 'Jost и Lora', display: 'Jost', text: 'Lora', mood: 'баухаус и книга' }
];

/** Характер анимаций: рекомендуемые speed/easing/spring для редакторов. Копия — engine/presets.json. */
export const MOTION_STYLES = {
  calm: { name: 'Спокойно', speed: 0.85, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)', spring: { stiffness: 180, damping: 26 } },
  snappy: { name: 'Чётко', speed: 1.15, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', spring: { stiffness: 420, damping: 32 } },
  bouncy: { name: 'Упруго', speed: 1, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)', spring: { stiffness: 260, damping: 15 } },
  none: { name: 'Без анимаций', speed: 1, easing: 'linear', spring: { stiffness: 600, damping: 60 } }
};

const DENSITY_SCALE = { compact: 0.75, cozy: 1, roomy: 1.25 };
const ICON_RADIUS = { circle: '50%', squircle: '30%', rounded: '22%', square: '8%' };
const WEIGHTS = { light: [300, 500], regular: [400, 600], bold: [500, 700] };
const SHADOWS = {
  dark: { none: 'none', soft: '0 10px 30px rgba(0, 0, 0, 0.35)', deep: '0 24px 64px rgba(0, 0, 0, 0.6)' },
  light: { none: 'none', soft: '0 8px 24px rgba(16, 24, 40, 0.10)', deep: '0 20px 52px rgba(16, 24, 40, 0.20)' }
};
const STATUS = {
  dark: { success: '#7FD6A4', warning: '#F2C77A', danger: '#F08A84' },
  light: { success: '#1E7A4C', warning: '#94600A', danger: '#B93A32' }
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- цвет ----------

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]) {
  const h = (c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0');
  return ('#' + h(r) + h(g) + h(b)).toUpperCase();
}

/** Относительная яркость WCAG 2.x, 0…1. */
export function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Контраст двух цветов #RRGGBB по WCAG, 1…21. null — если цвет не разобрать. */
export function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  if (la == null || lb == null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Смешивает два цвета в sRGB: t = 0 → a, t = 1 → b. */
export function mixColor(a, b, t) {
  const x = hexToRgb(a), y = hexToRgb(b);
  if (!x || !y) return a;
  return rgbToHex(x.map((c, i) => c + (y[i] - c) * t));
}

/** Тёмная схема, если фон тёмный. */
export const isDark = (hex) => (luminance(hex) ?? 0) < 0.18;

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

function hexToHsl(hex) {
  const [r, g, b] = (hexToRgb(hex) || [0, 0, 0]).map((c) => c / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

/** Двигает светлоту fg (вверх для тёмного фона, вниз для светлого), пока контраст с bg < min. */
function ensureContrast(fg, bg, min) {
  if (contrast(fg, bg) >= min) return fg;
  const [h, s, l0] = hexToHsl(fg);
  const up = isDark(bg);
  for (let l = l0, i = 0; i < 60; i++) {
    l = up ? Math.min(1, l + 0.015) : Math.max(0, l - 0.015);
    const c = hslToHex(h, s, l);
    if (contrast(c, bg) >= min) return c;
  }
  return up ? '#FFFFFF' : '#000000';
}

/**
 * Дополняет цвета темы выводимыми: surface2, border, success, warning, danger, onAccent.
 * Заданные явно не трогает. Возвращает новый объект.
 */
export function deriveColors(colors) {
  const c = { ...(colors || {}) };
  const bg = c.background, sf = c.surface || bg, tx = c.text;
  const scheme = isDark(bg) ? 'dark' : 'light';
  if (!c.surface2) c.surface2 = mixColor(sf, tx, 0.06);
  if (!c.border) c.border = mixColor(sf, tx, scheme === 'dark' ? 0.16 : 0.14);
  for (const k of ['success', 'warning', 'danger']) if (!c[k]) c[k] = STATUS[scheme][k];
  if (!c.onAccent) {
    const pick = (list) => list.reduce((best, x) => (contrast(x, c.accent) > contrast(best, c.accent) ? x : best));
    let on = pick([bg, tx]);
    if (contrast(on, c.accent) < 4.5) on = pick([on, '#FFFFFF', '#000000']);
    c.onAccent = on;
  }
  return c;
}

// ---------- слияние, миграции, нормализация ----------

/** Глубокое слияние: значения из patch поверх base. Массивы заменяются целиком. */
export function mergeTheme(base, patch) {
  if (!isObj(patch)) return structuredClone(base);
  const out = structuredClone(base);
  for (const [k, v] of Object.entries(patch)) {
    out[k] = isObj(v) && isObj(out[k]) ? mergeTheme(out[k], v) : structuredClone(v);
  }
  return out;
}

/** Миграции формата. Каждая ступень поднимает version на 1. */
const MIGRATIONS = {
  // 0 → 1: в черновиках цвета лежали в "palette"
  0: (t) => { const { palette, ...rest } = t; return { ...rest, colors: { ...(palette || {}), ...(t.colors || {}) }, version: 1 }; }
};

export function migrate(theme) {
  let t = structuredClone(theme || {});
  let v = typeof t.version === 'number' ? t.version : 0;
  while (v < CURRENT_VERSION) { t = MIGRATIONS[v](t); v = t.version; }
  if (v > CURRENT_VERSION) console.warn(`[morph] тема v${v} новее движка v${CURRENT_VERSION}; неизвестные ключи будут проигнорированы`);
  return t;
}

/** typography.pair ↔ display/text: пара заполняет пропущенные шрифты, шрифты без пары находят свою пару. */
function resolveTypography(ty, raw) {
  raw = isObj(raw) ? raw : {};
  const byId = FONT_PAIRS.find((p) => p.id === raw.pair);
  if (byId) {
    if (!raw.display) ty.display = byId.display;
    if (!raw.text) ty.text = byId.text;
  } else if (!raw.pair) {
    const m = FONT_PAIRS.find((p) => p.display === ty.display && p.text === ty.text);
    ty.pair = m ? m.id : 'custom';
  }
}

// ---------- защита: тема приходит из чужих рук (код mx1, файл, Hub) ----------

const HEX = /^#[0-9a-f]{6}$/i;
const SAFE_WORD = /^[\w .,()%#-]{0,80}$/; // шрифты, easing, enum-поля: без кавычек, <, >, ;, {, }
const SAFE_IMAGE = /^(?!\s*(javascript|vbscript|data:(?!image\/)):)[^<>\x00-\x1f]{1,2000000}$/i; // url("...") экранирует кавычки сам

/** Чистит тему после слияния: цвета только #RRGGBB, строки без символов разметки. Мутирует t. */
function sanitize(t) {
  const d = DEFAULT_THEME;
  for (const [k, v] of Object.entries(t.colors || {})) {
    if (!HEX.test(String(v ?? ''))) { if (d.colors[k]) t.colors[k] = d.colors[k]; else delete t.colors[k]; }
  }
  const w = t.wallpaper;
  w.colors = Array.isArray(w.colors) ? w.colors.filter((c) => HEX.test(String(c ?? ''))).slice(0, 8) : [];
  if (typeof w.image !== 'string' || (w.image && !SAFE_IMAGE.test(w.image))) w.image = '';
  for (const [sec, keys] of [['typography', ['display', 'text', 'pair', 'weight']], ['motion', ['easing', 'style']],
    ['material', ['type', 'shadow', 'pattern']], ['geometry', ['density', 'iconShape']], ['wallpaper', ['type']],
    ['sound', ['pack', 'clicks', 'notify', 'success']]]) {
    for (const k of keys) {
      const v = t[sec]?.[k];
      if (v !== undefined && (typeof v !== 'string' || !SAFE_WORD.test(v))) t[sec][k] = d[sec][k];
    }
  }
  const num = (sec, k, lo, hi) => { const v = Number(t[sec][k]); t[sec][k] = Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d[sec][k]; };
  num('material', 'blur', 0, 200); num('material', 'opacity', 0, 1); num('material', 'noise', 0, 1);
  num('material', 'edge', 0, 1); num('material', 'tint', 0, 1);
  num('geometry', 'spacing', 0, 64); num('geometry', 'borderWidth', 0, 16); num('geometry', 'stroke', 0, 16);
  num('typography', 'letterSpacing', -1, 1); num('motion', 'speed', 0, 10);
  num('wallpaper', 'angle', -360, 720); num('wallpaper', 'dim', 0, 1); num('wallpaper', 'blur', 0, 200);
  for (const k of Object.keys(d.geometry.radius)) {
    const v = Number(t.geometry.radius?.[k]);
    if (!isObj(t.geometry.radius)) t.geometry.radius = { ...d.geometry.radius };
    t.geometry.radius[k] = Number.isFinite(v) ? Math.min(9999, Math.max(0, v)) : d.geometry.radius[k];
  }
  if (!Array.isArray(t.typography.scale) || !t.typography.scale.every((x) => Number.isFinite(Number(x)))) t.typography.scale = [...d.typography.scale];
  else t.typography.scale = t.typography.scale.slice(0, 12).map((x) => Math.min(400, Math.max(4, Number(x))));
  return t;
}

/** Нормализует любую тему: миграция + заполнение пропусков фирменным шаблоном + выводимые цвета. */
export function normalize(theme) {
  const m = migrate(theme);
  const t = mergeTheme(DEFAULT_THEME, m);
  for (const k of Object.keys(DEFAULT_THEME)) if (isObj(DEFAULT_THEME[k]) && !isObj(t[k])) t[k] = structuredClone(DEFAULT_THEME[k]);
  sanitize(t);
  resolveTypography(t.typography, m.typography);
  t.colors = deriveColors(t.colors);
  return t;
}

// ---------- CSS ----------

const rgbStr = (hex) => (hexToRgb(hex) || [0, 0, 0]).join(', ');

function wallpaperCss(t) {
  const w = t.wallpaper, c = t.colors;
  const cols = Array.isArray(w.colors) && w.colors.length ? w.colors : [c.background, c.surface, c.accent2];
  switch (w.type) {
    case 'solid': case 'noise': return cols[0];
    case 'gradient': return `linear-gradient(${w.angle}deg, ${(cols.length > 1 ? cols : [cols[0], cols[0]]).join(', ')})`;
    case 'mesh': {
      const spots = [['18% 12%', '55%'], ['86% 24%', '50%'], ['60% 100%', '60%']];
      const layers = cols.slice(1, 4).map((col, i) => `radial-gradient(at ${spots[i][0]}, rgba(${rgbStr(col)}, 0.55) 0, transparent ${spots[i][1]})`);
      return [...layers, cols[0]].join(', ');
    }
    case 'image': return w.image ? `url("${String(w.image).replace(/"/g, '%22')}")` : 'none';
    default: return 'none';
  }
}

export function themeToCssVars(theme) {
  const t = normalize(theme);
  const c = t.colors, m = t.material, g = t.geometry, ty = t.typography, mo = t.motion, w = t.wallpaper;
  const sp = mo.speed > 0 ? mo.speed : 1;
  const still = mo.reduce === true || mo.style === 'none';
  const dur = (ms) => (still ? '0ms' : `${Math.round(ms / sp)}ms`);
  const scheme = isDark(c.background) ? 'dark' : 'light';
  const dens = DENSITY_SCALE[g.density] ?? 1;
  const [wText, wDisplay] = WEIGHTS[ty.weight] || WEIGHTS.regular;
  const edgeRgb = scheme === 'dark' ? rgbStr(c.text) : '255, 255, 255';
  const vars = {
    '--mx-bg': c.background, '--mx-surface': c.surface, '--mx-text': c.text,
    '--mx-text-muted': c.textMuted, '--mx-accent': c.accent, '--mx-accent-2': c.accent2,
    '--mx-material': m.type, '--mx-blur': `${m.blur}px`, '--mx-opacity': String(m.opacity), '--mx-noise': String(m.noise),
    '--mx-radius-sm': `${g.radius.sm}px`, '--mx-radius-md': `${g.radius.md}px`,
    '--mx-radius-lg': `${g.radius.lg}px`, '--mx-radius-pill': `${g.radius.pill}px`,
    '--mx-space': `${g.spacing}px`, '--mx-border': `${g.borderWidth}px`,
    '--mx-font-display': `"${ty.display}", system-ui, sans-serif`,
    '--mx-font-text': `"${ty.text}", system-ui, sans-serif`,
    '--mx-speed': String(sp), '--mx-ease': mo.easing,
    '--mx-dur-fast': dur(140), '--mx-dur-base': dur(260), '--mx-dur-slow': dur(480),
    // v1.1
    '--mx-surface-2': c.surface2, '--mx-border-color': c.border,
    '--mx-success': c.success, '--mx-warning': c.warning, '--mx-danger': c.danger, '--mx-on-accent': c.onAccent,
    '--mx-bg-rgb': rgbStr(c.background), '--mx-surface-rgb': rgbStr(c.surface), '--mx-text-rgb': rgbStr(c.text),
    '--mx-accent-rgb': rgbStr(c.accent), '--mx-accent-2-rgb': rgbStr(c.accent2),
    '--mx-scheme': scheme,
    '--mx-edge': String(m.edge), '--mx-edge-color': `rgba(${edgeRgb}, ${r3(m.edge * (scheme === 'dark' ? 0.3 : 0.9))})`,
    '--mx-tint': String(m.tint), '--mx-surface-tint': mixColor(c.surface, c.accent, m.tint * 0.2),
    '--mx-glass': `rgba(${rgbStr(c.surface)}, ${m.opacity})`,
    '--mx-shadow': SHADOWS[scheme][m.shadow] || SHADOWS[scheme].soft, '--mx-pattern': m.pattern,
    '--mx-density': g.density, '--mx-density-scale': String(dens), '--mx-gap': `${r3(g.spacing * dens)}px`,
    '--mx-icon-shape': g.iconShape, '--mx-icon-radius': ICON_RADIUS[g.iconShape] || ICON_RADIUS.squircle, '--mx-stroke': `${g.stroke}px`,
    '--mx-font-pair': ty.pair, '--mx-font-weight': String(wText), '--mx-font-weight-display': String(wDisplay),
    '--mx-letter-spacing': `${ty.letterSpacing}em`,
    '--mx-motion-style': mo.style, '--mx-reduce': still ? '1' : '0',
    '--mx-wallpaper': wallpaperCss(t), '--mx-wallpaper-type': w.type,
    '--mx-wallpaper-dim': String(w.dim), '--mx-wallpaper-blur': `${w.blur}px`
  };
  ty.scale.forEach((px, i) => { vars[`--mx-fs-${i}`] = `${px}px`; });
  return vars;
}

/** Применяет тему к элементу (по умолчанию :root). Возвращает нормализованную тему. */
export function applyTheme(theme, el = typeof document !== 'undefined' ? document.documentElement : null) {
  const t = normalize(theme);
  if (el) {
    const vars = themeToCssVars(t);
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
    Object.assign(el.dataset, {
      mxMaterial: t.material.type, mxTheme: t.meta?.id || 'custom', mxScheme: vars['--mx-scheme'],
      mxPattern: t.material.pattern, mxShadow: t.material.shadow, mxDensity: t.geometry.density,
      mxMotion: t.motion.style, mxReduce: vars['--mx-reduce'], mxWallpaper: t.wallpaper.type
    });
  }
  return t;
}

/** Настройки конкретного продукта: layoutFor(theme, 'player'). */
export function layoutFor(theme, product) {
  return normalize(theme).layout?.[product] || {};
}

export async function loadTheme(src) {
  if (typeof src === 'string') { const r = await fetch(src); if (!r.ok) throw new Error(`[morph] не загрузить ${src}`); return normalize(await r.json()); }
  return normalize(src);
}

// ---------- генерация и смешивание ----------

function seedHash(seed) {
  const s = String(seed ?? '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const RADIUS_SETS = [
  { sm: 4, md: 8, lg: 12, pill: 999 }, { sm: 6, md: 12, lg: 18, pill: 999 }, { sm: 8, md: 14, lg: 22, pill: 999 },
  { sm: 10, md: 18, lg: 28, pill: 999 }, { sm: 2, md: 4, lg: 6, pill: 6 }
];

/**
 * Случайная, но гармоничная тема. Один и тот же seed — одна и та же тема.
 * Контраст: текст/фон ≥ 7, текст/поверхность ≥ 4.5, вторичный текст ≥ 4.5, акцент ≥ 3.
 */
export function randomTheme(seed = Date.now()) {
  const rnd = mulberry32(seedHash(seed));
  const r = (a, b) => a + (b - a) * rnd();
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const dark = rnd() < 0.68;
  const hue = r(0, 360);
  const ah = hue + pick([0, 25, -25, 150, 180, 200]);
  const bgS = r(0.06, 0.22);
  let background, surface, text, textMuted, accent, accent2;
  if (dark) {
    background = hslToHex(hue, bgS, r(0.045, 0.09));
    surface = hslToHex(hue, bgS, hexToHsl(background)[2] + r(0.035, 0.06));
    text = hslToHex(hue, r(0.08, 0.2), r(0.92, 0.96));
    textMuted = hslToHex(hue, r(0.06, 0.14), r(0.64, 0.72));
    accent = hslToHex(ah, r(0.45, 0.75), r(0.66, 0.78));
    accent2 = hslToHex(ah + pick([-40, 40, 60]), r(0.35, 0.6), r(0.5, 0.62));
  } else {
    background = hslToHex(hue, r(0.1, 0.3), r(0.93, 0.965));
    surface = hslToHex(hue, r(0.1, 0.3), r(0.975, 0.995));
    text = hslToHex(hue, r(0.1, 0.25), r(0.1, 0.17));
    textMuted = hslToHex(hue, r(0.08, 0.18), r(0.36, 0.43));
    accent = hslToHex(ah, r(0.45, 0.7), r(0.33, 0.43));
    accent2 = hslToHex(ah + pick([-40, 40, 60]), r(0.3, 0.55), r(0.35, 0.48));
  }
  text = ensureContrast(ensureContrast(text, surface, 7), background, 7);
  textMuted = ensureContrast(ensureContrast(textMuted, background, 4.5), surface, 4.5);
  accent = ensureContrast(accent, background, 3.2);
  accent2 = ensureContrast(accent2, background, 3);

  const type = dark ? pick(['frost', 'glass', 'metal', 'solid']) : pick(['frost', 'solid', 'solid', 'glass']);
  const pair = pick(FONT_PAIRS);
  const style = pick(['calm', 'snappy', 'bouncy']);
  const ms = MOTION_STYLES[style];
  const id = `random-${seedHash(seed).toString(36)}`;
  return normalize({
    version: 1,
    meta: { id, name: 'Случайная', author: 'morphix', description: 'Сгенерирована движком Morph по зерну.', tags: [dark ? 'dark' : 'light', type, 'random'] },
    colors: { background, surface, text, textMuted, accent, accent2 },
    material: {
      type, blur: type === 'solid' ? 0 : Math.round(r(12, 40)), opacity: type === 'solid' ? 1 : r3(r(0.55, 0.85)),
      noise: r3(r(0, 0.06)), edge: r3(r(0.2, 0.7)), tint: r3(r(0, 0.2)), shadow: pick(['none', 'soft', 'soft', 'deep']),
      pattern: pick(['none', 'grain', type === 'frost' ? 'frost' : 'none', 'lines', 'dots'])
    },
    geometry: { radius: pick(RADIUS_SETS), spacing: 8, borderWidth: 1, density: pick(['compact', 'cozy', 'cozy', 'roomy']), iconShape: pick(['circle', 'squircle', 'rounded', 'square']), stroke: pick([1.25, 1.5, 1.75, 2]) },
    typography: { pair: pair.id, weight: pick(['light', 'regular', 'regular', 'bold']), letterSpacing: 0 },
    motion: { style, speed: ms.speed, easing: ms.easing, spring: { ...ms.spring }, reduce: false },
    sound: { pack: pick(['pixel', 'pixel', 'soft-clicks', 'deep-keys', 'bubbles', 'wood']), volume: 0.35 },
    wallpaper: rnd() < 0.5 ? { type: 'gradient', colors: [background, surface], angle: Math.round(r(140, 220)) } : { type: 'none' },
    layout: {}
  });
}

/** Тема из палитры: массив из 6 цветов [фон, поверхность, текст, вторичный, акцент, акцент 2] или объект. */
export function themeFromPalette(palette, opts = {}) {
  const keys = ['background', 'surface', 'text', 'textMuted', 'accent', 'accent2'];
  const src = Array.isArray(palette) ? palette : Array.isArray(palette?.colors) ? palette.colors : null;
  const colors = src ? Object.fromEntries(keys.map((k, i) => [k, src[i]]).filter(([, v]) => v)) : { ...(palette?.colors || palette || {}) };
  if (!colors.background) throw new Error('[morph] в палитре нет цвета фона');
  colors.surface ||= mixColor(colors.background, colors.text || '#808080', 0.05);
  colors.text ||= isDark(colors.background) ? '#F2F2F2' : '#151515';
  colors.textMuted ||= mixColor(colors.text, colors.background, 0.38);
  colors.accent ||= colors.text;
  colors.accent2 ||= mixColor(colors.accent, colors.background, 0.35);
  const dark = isDark(colors.background);
  const id = opts.id || (palette && !Array.isArray(palette) && palette.id) || 'custom';
  return normalize({
    version: 1,
    meta: { id, name: opts.name || palette?.name || 'Своя тема', author: opts.author || 'me', tags: [dark ? 'dark' : 'light'] },
    colors,
    material: dark ? { type: 'frost', blur: 28, opacity: 0.68 } : { type: 'solid', blur: 0, opacity: 1, noise: 0.03, edge: 0.4, pattern: 'none' },
    layout: {}
  });
}

function lerpDeep(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return r3(a + (b - a) * t);
  if (typeof a === 'string' && typeof b === 'string' && hexToRgb(a) && hexToRgb(b) && a.startsWith('#')) return mixColor(a, b, t);
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => typeof x === 'number' && typeof b[i] === 'number')) {
    return a.map((x, i) => Math.round(x + (b[i] - x) * t));
  }
  if (isObj(a) && isObj(b)) {
    const out = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = k in a && k in b ? lerpDeep(a[k], b[k], t) : structuredClone(t < 0.5 ? (a[k] ?? b[k]) : (b[k] ?? a[k]));
    return out;
  }
  return structuredClone(t < 0.5 ? a : b);
}

/** Смесь двух тем: t = 0 → a, t = 1 → b. Цвета и числа плавно, остальное — от ближайшей темы. */
export function mixTheme(a, b, t = 0.5) {
  t = Math.max(0, Math.min(1, Number(t) || 0));
  const A = normalize(a), B = normalize(b);
  const out = {};
  for (const k of ['colors', 'material', 'geometry', 'typography', 'motion', 'sound', 'wallpaper']) out[k] = lerpDeep(A[k], B[k], t);
  // шрифты и пара — целиком от ближайшей темы, иначе пара разъедется со шрифтами
  out.typography = { ...out.typography, ...(t < 0.5 ? { display: A.typography.display, text: A.typography.text, pair: A.typography.pair } : { display: B.typography.display, text: B.typography.text, pair: B.typography.pair }) };
  if (out.material.type === 'solid') out.material.blur = 0;
  const near = t < 0.5 ? A : B;
  return normalize({
    version: CURRENT_VERSION,
    meta: { id: `mix-${A.meta.id}-${B.meta.id}`.slice(0, 48).replace(/-+$/, ''), name: `${A.meta.name} + ${B.meta.name}`.slice(0, 48), author: 'morphix', tags: ['mix'] },
    ...out,
    schedule: structuredClone(near.schedule),
    layout: structuredClone(near.layout)
  });
}

// ---------- расписание ----------

const toMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };

/** Какая половина суток сейчас по расписанию: 'day' | 'night', или null если расписание выключено. */
export function schedulePeriod(schedule, date = new Date()) {
  const s = { ...DEFAULT_THEME.schedule, ...(schedule || {}) };
  if (s.mode !== 'daytime' && s.mode !== 'custom') return null;
  const from = s.mode === 'daytime' ? 7 * 60 : toMin(s.from) ?? 7 * 60;
  const to = s.mode === 'daytime' ? 20 * 60 : toMin(s.to) ?? 20 * 60;
  const now = date.getHours() * 60 + date.getMinutes();
  const day = from <= to ? now >= from && now < to : now >= from || now < to;
  return day ? 'day' : 'night';
}

/**
 * Какая тема должна быть сейчас.
 * themes — массив тем, объект { id: тема } или index.json ({ themes: [...] } — тогда вернутся записи индекса);
 * schedule — объект schedule или тема целиком (берётся её schedule).
 * Возвращает тему (элемент themes) или null, если расписание выключено или темы нет в списке.
 */
export function scheduleTheme(themes, schedule, date = new Date()) {
  const s = schedule && isObj(schedule.schedule) ? schedule.schedule : schedule;
  const period = schedulePeriod(s, date);
  if (!period) return null;
  const id = { ...DEFAULT_THEME.schedule, ...s }[period];
  const list = Array.isArray(themes) ? themes : Array.isArray(themes?.themes) ? themes.themes : isObj(themes) ? Object.entries(themes).map(([k, v]) => ({ ...v, meta: { id: k, ...(v?.meta || {}) } })) : [];
  return list.find((x) => (x?.meta?.id ?? x?.id) === id) || null;
}

// ---------- код темы ----------

const CODE_PREFIX = 'mx1.';

function diff(value, base) {
  if (isObj(value) && isObj(base)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (!(k in base)) { out[k] = v; continue; }
      const d = diff(v, base[k]);
      if (d !== undefined) out[k] = d;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return JSON.stringify(value) === JSON.stringify(base) ? undefined : value;
}

function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}

/** Компактный код темы для вставки: «mx1.» + base64url от отличий темы от фирменной. */
export function exportCode(theme) {
  const t = normalize(theme);
  delete t.$schema;
  const auto = deriveColors(Object.fromEntries(Object.entries(t.colors).filter(([k]) => !DERIVED_COLORS.includes(k))));
  for (const k of DERIVED_COLORS) if (t.colors[k] === auto[k]) delete t.colors[k];
  const fp = FONT_PAIRS.find((p) => p.id === t.typography.pair);
  if (fp && fp.display === t.typography.display && fp.text === t.typography.text) { delete t.typography.display; delete t.typography.text; }
  else delete t.typography.pair;
  const base = structuredClone(DEFAULT_THEME);
  delete base.typography.display; delete base.typography.text;
  const d = diff(t, base) || {};
  delete d.version;
  return CODE_PREFIX + b64urlEncode(JSON.stringify(d));
}

/** Разбирает код темы (можно со ссылкой или пробелами вокруг) и возвращает нормализованную тему. */
export function importCode(code) {
  const m = /mx1\.([A-Za-z0-9_-]+)/.exec(String(code || ''));
  if (!m) throw new Error('[morph] это не код темы Morphix (ожидается mx1.…)');
  let patch;
  try { patch = JSON.parse(b64urlDecode(m[1])); } catch { throw new Error('[morph] код темы повреждён'); }
  if (!isObj(patch)) throw new Error('[morph] код темы повреждён');
  return normalize({ ...patch, version: CURRENT_VERSION });
}

// ---------- тема из картинки ----------
// Фото комнаты, одежды, обложки → тема. Всё локально и без случайности: одинаковая картинка — одинаковая тема.
// 1) k-средних по 8 цветам на сетке до 6000 точек; 2) фон — самый массовый спокойный цвет (дотягивается до тёмного
// или светлого края), акцент — самый заметный насыщенный, второй акцент — другой по оттенку; 3) контраст доводится
// до норм (текст ≥ 4.5:1, акцент ≥ 3:1). В ответе — откуда взят каждый цвет (доля на снимке), чтобы это показать.

function hsl(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const toHex = (c) => rgbToHex(c.map((v) => Math.max(0, Math.min(255, Math.round(v)))));

/** Палитра снимка: data — RGBA (как ImageData.data). → [{ hex, share, s, l, h }] по убыванию доли. */
export function paletteFromPixels(data, width, height, k = 8) {
  const total = width * height, step = Math.max(1, Math.floor(Math.sqrt(total / 6000)));
  const pts = [];
  for (let y = 0; y < height; y += step) for (let x = 0; x < width; x += step) {
    const i = (y * width + x) * 4;
    if (data[i + 3] < 128) continue;
    pts.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!pts.length) throw new Error('[morph] на картинке нет непрозрачных точек');
  // начальные центры: самая далёкая точка от уже выбранных (детерминированно)
  const mean = [0, 1, 2].map((j) => pts.reduce((s, p) => s + p[j], 0) / pts.length);
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const C = [mean];
  while (C.length < Math.min(k, pts.length)) {
    let best = null, bd = -1;
    for (const p of pts) { const d = Math.min(...C.map((c) => d2(p, c))); if (d > bd) { bd = d; best = p; } }
    if (bd <= 0) break;
    C.push(best.slice());
  }
  let assign = new Array(pts.length).fill(0);
  for (let it = 0; it < 10; it++) {
    assign = pts.map((p) => { let bi = 0, bd = Infinity; C.forEach((c, i) => { const d = d2(p, c); if (d < bd) { bd = d; bi = i; } }); return bi; });
    const sum = C.map(() => [0, 0, 0, 0]);
    pts.forEach((p, n) => { const s = sum[assign[n]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    sum.forEach((s, i) => { if (s[3]) C[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const counts = C.map(() => 0); assign.forEach((a) => counts[a]++);
  return C.map((c, i) => ({ hex: toHex(c), share: counts[i] / pts.length }))
    .filter((x) => x.share > 0.004)
    .map((x) => ({ ...x, ...hsl(x.hex) }))
    .sort((a, b) => b.share - a.share);
}

/** Тема из пикселей. opts: { mode: 'dark'|'light'|'auto', name, id }. → { theme, palette, roles } */
export function themeFromPixels(data, width, height, opts = {}) {
  const pal = paletteFromPixels(data, width, height);
  const avgL = pal.reduce((s, x) => s + x.l * x.share, 0);
  const dark = opts.mode === 'dark' ? true : opts.mode === 'light' ? false : avgL < 0.55;
  // фон: массовый спокойный цвет; сдвигаем к краю, сохраняя оттенок
  const calm = [...pal].sort((a, b) => (b.share * (1.2 - b.s)) - (a.share * (1.2 - a.s)))[0];
  const bg = mixColor(calm.hex, dark ? '#05060A' : '#FBFBF8', dark ? 0.82 : 0.86);
  // акцент: насыщенный и заметный; второй — другой оттенок
  const vivid = [...pal].filter((x) => x.s > 0.18).sort((a, b) => (b.s * Math.sqrt(b.share) * (1 - Math.abs(b.l - 0.55))) - (a.s * Math.sqrt(a.share) * (1 - Math.abs(a.l - 0.55))));
  const accSrc = vivid[0] || [...pal].sort((a, b) => b.s - a.s)[0];
  const acc2Src = vivid.find((x) => x !== accSrc && hueGap(x.h, accSrc.h) > 28) || null;
  const push = (hex, min) => { // доводим контраст к фону, двигая цвет к белому или чёрному
    let c = hex;
    for (let i = 0; i < 24 && contrast(c, bg) < min; i++) c = mixColor(c, dark ? '#FFFFFF' : '#000000', 0.12);
    return c;
  };
  const accent = push(accSrc.hex, 3.2);
  const accent2 = acc2Src ? push(acc2Src.hex, 3) : push(mixColor(accent, bg, 0.3), 3);
  const text = push(mixColor(dark ? '#F4F5F7' : '#121316', accent, 0.06), 7);
  const textMuted = push(mixColor(text, bg, 0.38), 4.6);
  const surface = mixColor(bg, text, dark ? 0.06 : 0.04);
  const theme = themeFromPalette({ background: bg, surface, text, textMuted, accent, accent2 }, { id: opts.id || 'photo', name: opts.name || 'Тема из фото' });
  const share = (x) => (x ? Math.round(x.share * 100) : null);
  return { theme, palette: pal, roles: { background: { from: calm.hex, share: share(calm) }, accent: { from: accSrc.hex, share: share(accSrc) }, accent2: { from: acc2Src ? acc2Src.hex : null, share: share(acc2Src) } } };
}

// ---------- спрайт темы ----------
// Фирменный знак каждой темы — пиксельный спрайт, как персонаж из игры. Строится детерминированно из самой темы:
// одинаковая тема — одинаковый спрайт на любой платформе, разные темы — разные спрайты.
// Плотность — размер сетки (7–9), материал — вид клеток (плотные, с бликом, с отливом, с зазором),
// скругление — углы клеток. Редкость (обычный / редкий / легендарный) выпадает по хешу темы.

const crystalKey = (t) => JSON.stringify([t.meta && t.meta.id, t.colors, t.material, t.geometry, t.typography && t.typography.pair, t.motion && t.motion.style]);
function fnv1a(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
function prng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const f2 = (n) => +n.toFixed(2);
const escAttr = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/** Номер знака: «MX-» + 6 шестнадцатеричных знаков. Подходит для подписи дропов и ссылок. */
export function crystalCode(theme) {
  return 'MX-' + fnv1a(crystalKey(normalize(theme))).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

// ---------- редкость и дропы ----------
// Спрайт с редкостью выпадает только в Morphix для Windows (docs/SPRITES.md). Веса — на 10 000.
export const RARITIES = [
  { id: 'common', name: 'обычный', weight: 6995, n: 8 },
  { id: 'rare', name: 'редкий', weight: 2000, n: 8 },
  { id: 'epic', name: 'эпический', weight: 700, n: 9 },
  { id: 'mythic', name: 'мифический', weight: 250, n: 9 },
  { id: 'legend', name: 'легендарный', weight: 50, n: 10 },
  { id: 'secret', name: 'секретный', weight: 5, n: 10 }, // 0,05 % — в 10 раз реже легендарного; каждый из 10 — в одном экземпляре
  { id: 'relic', name: 'реликвия', weight: 0, n: 10 }    // не выпадает: выдаётся за достижение, 1 из 1 на весь мир
];
export const rarityOf = (id) => RARITIES.find((r) => r.id === id) || RARITIES[0];
const RANK = Object.fromEntries(RARITIES.map((r, i) => [r.id, i]));
export const rarityRank = (id) => RANK[id] ?? 0;

const NAME_A = ['Пик', 'Бу', 'Ки', 'Мо', 'Зу', 'Фи', 'Ло', 'Тя', 'Шу', 'Ри', 'Гро', 'Ню', 'Бор', 'Ку', 'Пу', 'Тик', 'Жу', 'Ми'];
const NAME_B = ['ксик', 'ня', 'бик', 'шка', 'ро', 'мка', 'чик', 'фи', 'ля', 'зик', 'нок', 'па', 'тос', 'вик', 'ми', 'шик'];
/** Имя спрайта из seed: короткое и милое, одинаковое везде. */
export function spriteName(seed) {
  const r = prng((seed >>> 0) ^ 0x9e3779b9);
  return NAME_A[Math.floor(r() * NAME_A.length)] + NAME_B[Math.floor(r() * NAME_B.length)];
}

/** Бросок: rnd() → [0, 1). palette — цвета темы, с которой выпал. → дроп без id и подписи.
 *  taken — номера секретных ('01'…'10'), которые уже у кого-то: они не выпадают. Все заняты — вместо секретного легендарный. */
export function rollSprite(rnd, palette, themeId = '', { taken = [] } = {}) {
  const seed = Math.floor(rnd() * 4294967296) >>> 0;
  let x = Math.floor(rnd() * 10000), rarity = 'common';
  for (const r of RARITIES) { if (x < r.weight) { rarity = r.id; break; } x -= r.weight; }
  if (rarity === 'secret') {
    const busy = new Set([...taken].map((t) => String(t).padStart(2, '0')));
    const free = SECRETS.filter((s) => !busy.has(s.id));
    if (free.length) return { ...secretDrop(free[Math.floor(rnd() * free.length)].id), themeId: String(themeId || '') };
    rarity = 'legend';
  }
  const p = palette || {};
  const pal = {};
  for (const k of ['background', 'accent', 'accent2', 'text', 'textMuted']) if (typeof p[k] === 'string') pal[k] = p[k];
  return { seed, rarity, palette: pal, themeId: String(themeId || ''), name: spriteName(seed), rolledAt: new Date().toISOString(), verified: false };
}

// клетки персонажа: левая половина случайна, правая — зеркало; 1 — акцент, 2 — второй, 3 — блик, 4 — глаз
function spriteCells(seed, n, threeTone) {
  const rnd = prng(seed), half = Math.ceil(n / 2);
  let cells;
  for (let tries = 0; tries < 12; tries++) {
    cells = [];
    for (let y = 0; y < n; y++) {
      const row = [];
      for (let x = 0; x < half; x++) {
        const edge = x === 0 ? 0.32 : 0.6, v = rnd();
        row.push(v < edge ? (v < edge * (threeTone ? 0.3 : 0.22) ? 2 : 1) : 0);
      }
      for (let x = n - half - 1; x >= 0; x--) row.push(row[x]);
      cells.push(row.slice(0, n));
    }
    // один шаг «жизни»: одиночные клетки пропадают, дыры зарастают — фигура становится цельной
    const nb = (y, x) => { let k = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dy || dx) && cells[y + dy] && cells[y + dy][x + dx]) k++; return k; };
    cells = cells.map((row, y) => row.map((v, x) => { const k = nb(y, x); return v ? (k >= 2 ? v : 0) : (k >= 5 ? 1 : 0); }));
    const filled = cells.flat().filter(Boolean).length;
    if (filled >= n * n * 0.38 && filled <= n * n * 0.72) break;
  }
  rnd(); // у каждого спрайта есть глаза — он персонаж
  const ey = 1 + Math.floor(rnd() * 2), ex = Math.max(1, half - 2);
  for (const x of [ex, n - 1 - ex]) { cells[ey][x] = 4; if (ey > 0) cells[ey - 1][x] = cells[ey - 1][x] || 1; if (ey + 1 < n) cells[ey + 1][x] = cells[ey + 1][x] || 1; }
  const shine = Math.floor(rnd() * half);
  for (const y of [0, 1]) if (cells[y][shine]) { cells[y][shine] = 3; cells[y][n - 1 - shine] = 3; break; }
  const acc = Math.floor(rnd() * 3); // аксессуар мифических и выше: 0 — антенна, 1 — рожки, 2 — нимб
  return { cells, acc };
}

/** Параметры знака темы (без дропа): всегда обычный, форма — из хеша темы. */
export function spriteSpec(theme) {
  const t = normalize(theme), m = t.material || {}, g = t.geometry || {};
  const seed = fnv1a(crystalKey(t));
  const n = { compact: 9, cozy: 8, roomy: 7 }[g.density] ?? 8;
  const style = { frost: 'gap', glass: 'shine', metal: 'shade', solid: 'flat' }[m.type] || 'flat';
  const round = f2(Math.min(0.5, Math.max(0, ((g.radius && g.radius.sm) ?? 8) / 32)));
  const { cells } = spriteCells(seed, n, false);
  return { seed, n, style, round, eyes: true, cells, rarity: 'common', rarityName: 'обычный' };
}
/** Старое имя — оставлено для совместимости. */
export const crystalSpec = spriteSpec;

// ---------- секретные спрайты ----------
// Всего 10 на всю систему, каждый существует в одном экземпляре; у каждого свой цвет.
// Клетки: 1 — тело, 2 — отлив, 3 — блик, 4 — глаза (светятся). cells — нарисованы вручную; без cells — из seed.
export const SECRETS = [
  { id: '01', name: 'Морок', color: 'чёрный', seed: 0x0b1ac4, cells: [
    '.2......2.',
    '.22....22.',
    '.21111112.',
    '2111111112',
    '1144114411',
    '1114114111',
    '1111111111',
    '.13111131.',
    '.11.11.11.',
    '.22....22.'],
    c: { background: '#050506', body: '#15151A', sheen: '#2C2C36', shine: '#5A5A6A', eye: '#FF3B3B', rim: '#FF3B3B', aura: '#7A1020', text: '#F5EFEE', textMuted: '#8C8C99' } },
  { id: '02', name: 'Призрак', color: 'белый', seed: 0x5ee2d02, c: { background: '#0B0B10', body: '#F2F2F7', sheen: '#C7C8D6', shine: '#FFFFFF', eye: '#6FD3FF', rim: '#FFFFFF', aura: '#5A6A8A', text: '#F5F5FA', textMuted: '#9A9AAD' } },
  { id: '03', name: 'Самородок', color: 'золотой', seed: 0x601d03, c: { background: '#0E0A04', body: '#F2C14E', sheen: '#B8860B', shine: '#FFF1B8', eye: '#1A1205', rim: '#FFD772', aura: '#6B4A0A', text: '#FFF6DA', textMuted: '#B39A63' } },
  { id: '04', name: 'Ртуть', color: 'серебряный', seed: 0x5117e04, c: { background: '#09090B', body: '#C9D1D9', sheen: '#7E8791', shine: '#FFFFFF', eye: '#0D1117', rim: '#E6EDF3', aura: '#3A4250', text: '#F0F4F8', textMuted: '#8B949E' } },
  { id: '05', name: 'Пламя', color: 'красный', seed: 0xf1a305, c: { background: '#0D0606', body: '#FF4A3D', sheen: '#B3261E', shine: '#FFD0A8', eye: '#FFE45C', rim: '#FF8A3D', aura: '#7A1A10', text: '#FFF0EC', textMuted: '#B38A85' } },
  { id: '06', name: 'Глубина', color: 'синий', seed: 0xdee906, c: { background: '#040714', body: '#3D7BFF', sheen: '#1E3FA8', shine: '#B8D2FF', eye: '#7CFFE5', rim: '#6FA0FF', aura: '#13286B', text: '#EAF1FF', textMuted: '#8496BD' } },
  { id: '07', name: 'Изумруд', color: 'зелёный', seed: 0xe3e707, c: { background: '#030D07', body: '#2FD27A', sheen: '#127A45', shine: '#C6FFE0', eye: '#F5FF6B', rim: '#5CF0A0', aura: '#0B4A28', text: '#EBFFF3', textMuted: '#7FAF93' } },
  { id: '08', name: 'Аметист', color: 'фиолетовый', seed: 0xa3e708, c: { background: '#09050F', body: '#A46BFF', sheen: '#5E2FB8', shine: '#E5D4FF', eye: '#FF7AD9', rim: '#C29BFF', aura: '#3A1A6B', text: '#F5EEFF', textMuted: '#9C8BB8' } },
  { id: '09', name: 'Зефир', color: 'розовый', seed: 0x2ef109, c: { background: '#100709', body: '#FF8FC7', sheen: '#D45594', shine: '#FFE3F1', eye: '#4A1030', rim: '#FFB3D9', aura: '#6B1F45', text: '#FFF0F7', textMuted: '#B88AA0' } },
  { id: '10', name: 'Хамелеон', color: 'радужный', seed: 0xc4a3e10, rainbow: true, c: { background: '#070708', body: '#FF5F5F', sheen: '#7A5CFF', shine: '#FFFFFF', eye: '#FFFFFF', rim: '#FFFFFF', aura: '#3A3A4A', text: '#F7F7F7', textMuted: '#9A9AA5' } }
];
export const secretOf = (id) => SECRETS.find((s) => s.id === String(id || '').padStart(2, '0')) || null;

/** Дроп секретного спрайта по номеру 01–10 (для выдачи; редкость secret). */
export function secretDrop(id, extra = {}) {
  const s = secretOf(id);
  if (!s) throw new Error('[morph] нет секретного спрайта ' + id);
  const c = s.c;
  return { seed: s.seed >>> 0, rarity: 'secret', secretId: s.id, palette: { background: c.background, accent: c.rim, accent2: c.sheen, text: c.text, textMuted: c.textMuted }, themeId: '', name: s.name, rolledAt: new Date().toISOString(), verified: false, ...extra };
}

// ---------- реликвии ----------
// Выше секретных. Не выпадают из бросков — выдаются за достижение, каждая в одном экземпляре на весь мир.
export const RELICS = [
  { id: '01', name: 'Хронометр', for: 'первому, кто проведёт в Morphix 500 часов', hours: 500, seed: 0xc4a0501, relic: true, cells: [
    '....33....',
    '....22....',
    '..111111..',
    '.12222221.',
    '1124224211',
    '1122332211',
    '1122232211',
    '.12222221.',
    '..111111..',
    '.11....11.'],
    c: { background: '#070708', body: '#E8E6E3', sheen: '#121214', shine: '#FFFFFF', eye: '#F4E2B8', rim: '#E8E6E3', aura: '#3A3A42', text: '#F5F3F0', textMuted: '#8E8C88' } }
];
export const relicOf = (id) => RELICS.find((s) => s.id === String(id || '').padStart(2, '0')) || null;

/** Дроп реликвии по номеру (для выдачи сервером «кто первый»). */
export function relicDrop(id, extra = {}) {
  const s = relicOf(id);
  if (!s) throw new Error('[morph] нет реликвии ' + id);
  const c = s.c;
  return { seed: s.seed >>> 0, rarity: 'relic', relicId: s.id, palette: { background: c.background, accent: c.rim, accent2: c.sheen, text: c.text, textMuted: c.textMuted }, themeId: '', name: s.name, rolledAt: new Date().toISOString(), verified: false, ...extra };
}

/** Параметры спрайта-дропа: форма из seed, вид — по редкости. */
export function dropSpec(drop) {
  const r = rarityOf(drop && drop.rarity), seed = (drop && drop.seed) >>> 0;
  const sec = r.id === 'secret' ? secretOf(drop && drop.secretId) : r.id === 'relic' ? (relicOf(drop && drop.relicId) || RELICS[0]) : null;
  if (sec) {
    const cells = sec.cells ? sec.cells.map((row) => [...row].map((ch) => (ch === '.' ? 0 : Number(ch)))) : spriteCells(sec.seed >>> 0, 10, true).cells;
    return { seed: sec.seed >>> 0, n: cells.length, style: 'flat', round: 0, eyes: true, cells, rarity: r.id, rarityName: r.name, accessory: null, secret: sec };
  }
  const { cells, acc } = spriteCells(seed, r.n, rarityRank(r.id) >= 1);
  return { seed, n: r.n, style: 'flat', round: 0, eyes: true, cells, rarity: r.id, rarityName: r.name, accessory: rarityRank(r.id) >= 3 ? ['antenna', 'horns', 'halo'][acc] : null };
}

// Секретный: свечение позади, подсветка контура, светящиеся моргающие глаза, пиксельные скобки по углам, искры.
function renderSecret(s, opts, code) {
  const sec = s.secret, c = sec.c, size = opts.size || 96, animate = opts.animate !== false;
  const id = (sec.relic ? 'mxr' : 'mxx') + sec.id, n = s.n, box = 56, cell = box / n, ox = -box / 2, oy = -box / 2 - 3;
  const out = [], defs = [];
  defs.push(`<radialGradient id="${id}a" cx="0" cy="-3" r="46" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.aura}" stop-opacity=".9"/><stop offset=".6" stop-color="${c.aura}" stop-opacity=".25"/><stop offset="1" stop-color="${c.aura}" stop-opacity="0"/></radialGradient>`);
  defs.push(`<filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  const pulse = animate ? '<animate attributeName="opacity" values="1;.7;1;.85;1" dur="3s" calcMode="discrete" repeatCount="indefinite"/>' : '';
  out.push(`<rect x="-50" y="-50" width="100" height="100" fill="url(#${id}a)">${pulse}</rect>`);
  const col = { 1: sec.c.body, 2: sec.c.sheen, 3: sec.c.shine };
  const rainbow = sec.rainbow && animate ? (v) => `<animate attributeName="fill" values="${v === 2 ? '#7A5CFF;#2FD27A;#FFC83D;#FF5F5F;#3D7BFF;#7A5CFF' : '#FF5F5F;#FFC83D;#2FD27A;#3D7BFF;#A46BFF;#FF5F5F'}" dur="3.6s" calcMode="discrete" repeatCount="indefinite"/>` : () => '';
  const body = [], eyes = [], rim = [];
  const filled = (y, x) => !!(s.cells[y] && s.cells[y][x]);
  s.cells.forEach((row, y) => row.forEach((v, x) => {
    if (!v) return;
    const px = f2(ox + x * cell), py = f2(oy + y * cell), w = f2(cell);
    if (v === 4) { if (!(opts.mood && opts.mood !== 'calm')) eyes.push(`<rect x="${px}" y="${py}" width="${w}" height="${w}" fill="${c.eye}"/>`); return; }
    body.push(`<rect x="${px}" y="${py}" width="${w}" height="${w}" fill="${col[v] || c.body}">${rainbow(v)}</rect>`);
    // подсветка контура: тонкая линия там, где у клетки нет соседа
    if (!filled(y - 1, x)) rim.push(`M${px} ${py}h${w}`);
    if (!filled(y + 1, x)) rim.push(`M${px} ${f2(py + w)}h${w}`);
    if (!filled(y, x - 1)) rim.push(`M${px} ${py}v${w}`);
    if (!filled(y, x + 1)) rim.push(`M${f2(px + w)} ${py}v${w}`);
  }));
  if (opts.mood && opts.mood !== 'calm') eyes.push(faceSvg(s.cells, ox, oy, cell, opts.mood, c.body, c.eye, null));
  const breathe = animate ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.5;0 0;0 -0.5" dur="2s" calcMode="discrete" repeatCount="indefinite"/>' : '';
  const blink = animate ? '<animate attributeName="opacity" values="1;1;1;1;1;1;0;1" dur="3.4s" calcMode="discrete" repeatCount="indefinite"/>' : '';
  out.push(`<g>${breathe}${body.join('')}<path d="${rim.join('')}" stroke="${c.rim}" stroke-width="0.9" stroke-opacity=".85" fill="none" filter="url(#${id}g)"/><g filter="url(#${id}g)">${blink}${eyes.join('')}</g></g>`);
  if (sec.relic) {
    // циферблат вокруг: 60 делений, каждое пятое длиннее; яркая секунда обходит круг за минуту, шагами
    const R = 42, ticks = [];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2, l2 = i % 5 ? 2.2 : 4.4, ca = Math.cos(a), sa = Math.sin(a);
      ticks.push(`M${f2(ca * R)} ${f2(sa * R - 3)}L${f2(ca * (R - l2))} ${f2(sa * (R - l2) - 3)}`);
    }
    out.push(`<path d="${ticks.join('')}" stroke="${c.rim}" stroke-opacity=".35" stroke-width=".8" fill="none" shape-rendering="geometricPrecision"/>`);
    const sweep = animate ? `<animateTransform attributeName="transform" type="rotate" values="${Array.from({ length: 60 }, (_, i) => `${i * 6} 0 -3`).join(';')}" dur="60s" calcMode="discrete" repeatCount="indefinite"/>` : '';
    out.push(`<g><path d="M0 ${-3 - R}V${f2(-3 - R + 5)}" stroke="${c.eye}" stroke-width="1.4" filter="url(#${id}g)" shape-rendering="geometricPrecision"/>${sweep}</g>`);
  } else {
  // пиксельные скобки по углам
  const k = 40, t = 3, l = 9;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = sx * k, y = sy * k - 3;
    out.push(`<path d="M${x} ${f2(y - sy * l)}V${y}H${f2(x - sx * l)}" stroke="${c.rim}" stroke-width="${t}" fill="none" stroke-linecap="square"/>`);
  }
  }
  // искры вокруг
  const sp = prng((sec.seed >>> 0) ^ 0x5ec4e7);
  for (let i = 0, nsp = sec.relic ? 6 : 10; i < nsp; i++) {
    const a = sp() * Math.PI * 2, d = sec.relic ? 30 + sp() * 5 : 36 + sp() * 9, x = f2(Math.cos(a) * d), y = f2(Math.sin(a) * d - 3), z = sp() < 0.3 ? 3 : 2;
    const tw = animate ? `<animate attributeName="opacity" values="0;1;0;0" dur="${f2(1.4 + sp() * 2)}s" begin="${f2(sp() * 2)}s" calcMode="discrete" repeatCount="indefinite"/>` : '';
    out.push(`<rect x="${x}" y="${y}" width="${z}" height="${z}" fill="${i % 3 ? c.rim : c.text}">${tw}</rect>`);
  }
  const back = opts.transparent ? '' : `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="${c.background}"/>`;
  const label = opts.label === false || opts.transparent ? '' :
    `<text x="0" y="47" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="4" letter-spacing="0.6" fill="${c.textMuted}">${escAttr(code)} · ${sec.relic ? 'реликвия · 1 из 1' : `секретный ${sec.id}/10`}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="${escAttr(opts.title)}" shape-rendering="crispEdges"><defs>${defs.join('')}</defs>${back}${out.join('')}${label}</svg>`;
}

function renderSprite(s, c, opts, code) {
  const size = opts.size || 96, id = 'mxs' + s.seed.toString(36) + s.rarity[0];
  const rank = rarityRank(s.rarity), animate = opts.animate !== false;
  const fillOf = { 1: c.accent, 2: c.accent2 || c.accent, 3: c.text, 4: c.background };
  // у мифических и выше тело чуть меньше — аксессуар над головой помещается внутри рамки
  const box = rank >= 3 ? 52 : 64, cell = box / s.n, gap = s.style === 'gap' ? f2(cell * 0.12) : 0, rx = f2(cell * s.round * 0.6);
  const fr = rank >= 3 ? 64 : box, ox = -box / 2, oy = -box / 2 + (rank >= 3 ? 4 : -3), fx = -fr / 2, fy = -fr / 2 - 3;
  const out = [], defs = [];
  const frame = (pad, col, w, op = 1) => `<rect x="${f2(fx - pad)}" y="${f2(fy - pad)}" width="${f2(fr + pad * 2)}" height="${f2(fr + pad * 2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}"/>`;
  if (s.rarity === 'secret') {
    // секретный — пока силуэт со знаком вопроса
    s.cells.forEach((row, y) => row.forEach((v, x) => { if (v && v !== 4) out.push(`<rect x="${f2(ox + x * cell)}" y="${f2(oy + y * cell)}" width="${f2(cell)}" height="${f2(cell)}" fill="${c.textMuted || c.text}" fill-opacity="0.35"/>`); }));
    out.push(`<text x="0" y="8" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="30" fill="${c.text}">?</text>`);
  } else {
    if (rank >= 2) out.push(`<rect x="${fx - 6}" y="${fy - 6}" width="${fr + 12}" height="${fr + 12}" fill="${c.accent}" fill-opacity="${rank >= 4 ? 0.2 : 0.12}"/>`);
    const body = [];
    s.cells.forEach((row, y) => row.forEach((v, x) => {
      if (!v || v === 4) return;
      const px = f2(ox + x * cell + gap / 2), py = f2(oy + y * cell + gap / 2), w = f2(cell - gap);
      const fill = s.style === 'shade' && v === 1 ? `url(#${id}g)` : fillOf[v];
      body.push(`<rect x="${px}" y="${py}" width="${w}" height="${w}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"/>`);
      if (s.style === 'shine' && v !== 3) body.push(`<rect x="${px}" y="${py}" width="${f2(w * 0.34)}" height="${f2(w * 0.34)}" fill="${c.text}" fill-opacity="0.35"/>`);
    }));
    if (opts.mood && opts.mood !== 'calm') body.push(faceSvg(s.cells, ox, oy, cell, opts.mood, c.accent, c.background, null));
    // аксессуар над головой (мифический и выше)
    if (s.accessory) {
      const mid = s.n / 2, top = oy - cell;
      const at = (x, y, col) => body.push(`<rect x="${f2(ox + x * cell)}" y="${f2(y)}" width="${f2(cell)}" height="${f2(cell)}" fill="${col}"/>`);
      const a2 = c.accent2 || c.accent;
      if (s.accessory === 'antenna') { at(Math.floor(mid), top, c.text); at(Math.floor(mid), top - cell, a2); }
      if (s.accessory === 'horns') { at(1, top, a2); at(s.n - 2, top, a2); at(0, top - cell, a2); at(s.n - 1, top - cell, a2); }
      if (s.accessory === 'halo') for (let x = 2; x < s.n - 2; x++) at(x, top - cell * 0.6, c.text);
    }
    // мифический и выше: цвета мерцают по шагам; легендарный ещё и «дышит»
    const shift = rank >= 3 && animate ? '<animate attributeName="opacity" values="1;0.82;1;0.9;1" dur="2.4s" calcMode="discrete" repeatCount="indefinite"/>' : '';
    const breathe = rank >= 4 && animate ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.5;0 0" dur="1.6s" calcMode="discrete" repeatCount="indefinite"/>' : '';
    out.push(`<g>${shift}${breathe}${body.join('')}</g>`);
    if (rank >= 1) out.push(frame(rank >= 2 ? 6 : 5, rank >= 2 ? c.accent : (c.textMuted || c.text), rank >= 2 ? 1.5 : 1, rank >= 2 ? 1 : 0.6));
    if (rank >= 4) {
      out.push(frame(9, c.accent2 || c.accent, 1));
      const sp = prng(s.seed ^ 0x51f15e);
      for (let i = 0; i < 7; i++) {
        const a = sp() * Math.PI * 2, d = 40 + sp() * 6, x = f2(Math.cos(a) * d), y = f2(Math.sin(a) * d - 3);
        const tw = animate ? `<animate attributeName="opacity" values="0;1;0" dur="${f2(1.2 + sp() * 1.6)}s" begin="${f2(sp() * 1.5)}s" calcMode="discrete" repeatCount="indefinite"/>` : '';
        out.push(`<rect x="${x}" y="${y}" width="2" height="2" fill="${c.text}">${tw}</rect>`);
      }
    }
  }
  const plateR = f2(4 + s.round * 16);
  const back = opts.transparent ? '' : `<rect x="-50" y="-50" width="100" height="100" rx="${plateR}" fill="${c.background}"/>`;
  const label = opts.label === false || opts.transparent ? '' :
    `<text x="0" y="47" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="4" letter-spacing="0.6" fill="${c.textMuted || c.text}" fill-opacity="0.8">${escAttr(code)}${s.rarity !== 'common' ? ' · ' + s.rarityName : ''}</text>`;
  if (s.style === 'shade') defs.push(`<linearGradient id="${id}g" x1="0" y1="${oy}" x2="0" y2="${oy + box}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.text}"/><stop offset=".35" stop-color="${c.accent}"/><stop offset="1" stop-color="${c.accent2 || c.accent}"/></linearGradient>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="${escAttr(opts.title)}" shape-rendering="crispEdges">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${back}${out.join('')}${label}</svg>`;
}

/** SVG-строка знака темы. opts: { size = 96, transparent = false, label = true, title, look } — look: soft|outline|volume (по умолчанию классика) */
export function sprite(theme, opts = {}) {
  const t = normalize(theme), code = crystalCode(t);
  if (opts.look && opts.look !== 'classic' && SPRITE_LOOKS.some((l) => l.id === opts.look)) {
    const c = t.colors;
    const pal = { body: c.accent, sheen: c.accent2 || c.accent, shine: c.text, eye: c.background, background: c.background, text: c.text, muted: c.textMuted || c.text };
    return renderLook(spriteSpec(t), pal, opts.look, { ...opts, title: opts.title || `Спрайт темы «${(t.meta && t.meta.name) || 'Morphix'}» ${code}` }, code);
  }
  return renderSprite(spriteSpec(t), t.colors, { ...opts, title: opts.title || `Спрайт темы «${(t.meta && t.meta.name) || 'Morphix'}» ${code}` }, code);
}
/** Старое имя — во всех продуктах знак темы теперь спрайт. */
export const crystal = sprite;

// ---------- эмоции и вид спрайта ----------
// Глаз — одна клетка; эмоция рисуется в ней узором 3×3 (# — зрачок, . — веко цвета тела).
// Правый глаз — зеркало левого, кроме mirror:false (взгляд в одну сторону).
export const SPRITE_MOODS = ['calm', 'happy', 'sleep', 'surprised', 'tired', 'hot', 'bored', 'music', 'love', 'angry', 'wink', 'sad', 'dizzy', 'starry', 'shy', 'curious'];
const FACES = {
  calm: ['###', '###', '###'],
  happy: ['.#.', '#.#', '...'],
  music: ['...', '#.#', '.#.'],
  sleep: ['...', '...', '###'],
  surprised: ['###', '#.#', '###'],
  tired: ['...', '###', '###'],
  hot: ['#..', '.#.', '#..'],
  bored: { mirror: false, rows: ['...', '.##', '.##'] },
  love: { color: '#FF5C8A', rows: ['#.#', '###', '.#.'] },
  angry: ['##.', '###', '###'],
  sad: ['.##', '###', '...'],
  wink: { right: ['...', '...', '###'], rows: ['###', '###', '###'] },
  // 2.12: голова кружится (крестики), звёзды в глазах (легендарный дроп), смущение (взгляд вниз), любопытство (смотрит вверх-вбок)
  dizzy: ['#.#', '.#.', '#.#'],
  starry: { color: '#FFD84A', rows: ['.#.', '###', '.#.'] },
  shy: ['...', '###', '.#.'],
  curious: { mirror: false, rows: ['##.', '##.', '...'] }
};
function faceRows(mood, side) {
  const f = FACES[mood] || FACES.calm, rows = Array.isArray(f) ? f : f.rows;
  if (side === 'right' && !Array.isArray(f) && f.right) return f.right;
  const mirror = Array.isArray(f) || f.mirror !== false;
  return side === 'right' && mirror ? rows.map((r) => [...r].reverse().join('')) : rows;
}
const faceColor = (mood, fallback) => (FACES[mood] && !Array.isArray(FACES[mood]) && FACES[mood].color) || fallback;
/** Глаз: область (px, py, w × h) → веко + узор эмоции 3×3 (+ блик). */
function eyeRects(px, py, w, mood, side, lid, eye, glint, h = w) {
  const sx = w / 3, sy = h / 3, out = [];
  if (lid) out.push(`<rect x="${f2(px)}" y="${f2(py)}" width="${f2(w)}" height="${f2(h)}" fill="${lid}"/>`);
  const col = faceColor(mood, eye);
  faceRows(mood, side).forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '#') out.push(`<rect x="${f2(px + i * sx)}" y="${f2(py + j * sy)}" width="${f2(sx + 0.02)}" height="${f2(sy + 0.02)}" fill="${col}"/>`);
  }));
  if (glint && (mood === 'calm' || mood === 'surprised' || mood === 'angry')) out.push(`<rect x="${f2(px + (side === 'right' ? sx : 0))}" y="${f2(py)}" width="${f2(sx)}" height="${f2(sy)}" fill="${glint}"/>`);
  return out.join('');
}
const eyeSide = (cells, x) => (x < cells[0].length / 2 ? 'left' : 'right');
/** Глаза как цельные пятна: связные клетки 4 → рамка (x0, y0, w, h) и сторона. */
function eyeBlobs(cells) {
  const seen = new Set(), out = [];
  cells.forEach((row, y) => row.forEach((v, x) => {
    if (v !== 4 || seen.has(y + ',' + x)) return;
    const st = [[y, x]], pts = []; seen.add(y + ',' + x);
    while (st.length) {
      const [cy, cx] = st.pop(); pts.push([cy, cx]);
      for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ny = cy + dy, nx = cx + dx, k = ny + ',' + nx;
        if (cells[ny] && cells[ny][nx] === 4 && !seen.has(k)) { seen.add(k); st.push([ny, nx]); }
      }
    }
    const ys = pts.map((p) => p[0]), xs = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    out.push({ pts, x0, y0, w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1, side: eyeSide(cells, x0) });
  }));
  return out;
}
/** Лицо: веко по клеткам глаза + узор эмоции 3×3 на всё пятно (у больших глаз узор крупнее). */
function faceSvg(cells, ox, oy, cell, mood, lid, eye, glint) {
  return eyeBlobs(cells).map((b) => {
    const lids = b.pts.map(([y, x]) => `<rect x="${f2(ox + x * cell)}" y="${f2(oy + y * cell)}" width="${f2(cell + 0.02)}" height="${f2(cell + 0.02)}" fill="${lid}"/>`).join('');
    return lids + eyeRects(ox + b.x0 * cell, oy + b.y0 * cell, b.w * cell, mood, b.side, null, eye, glint, b.h * cell);
  }).join('');
}

// Варианты рисовки (на выбор): классика, контур, объём, мягкий. Сетка ×3 — у каждой клетки 3×3 точки.
/** Вид спрайтов по умолчанию — «Мягкий» (выбор основателя 27.11); классика — по выбору в настройках. */
export const SPRITE_LOOK_DEFAULT = 'soft';
export const SPRITE_LOOKS = [
  { id: 'soft', name: 'Мягкий' },
  { id: 'classic', name: 'Классика' },
  { id: 'outline', name: 'Контур' },
  { id: 'volume', name: 'Объём' }
];
const dk = (h, t) => mixColor(h, '#000000', t), lt = (h, t) => mixColor(h, '#FFFFFF', t);
// Оформление легендарных и секретных (2.12, на выбор основателю): тело и пиксели те же, меняется «сцена» вокруг.
export const SPRITE_FRAMES = [
  { id: 'corners', name: 'Уголки' },      // как было: пиксельные скобки и искры
  { id: 'pedestal', name: 'Пьедестал' },  // стоит на пиксельной подставке в луче света, искры поднимаются
  { id: 'holo', name: 'Голограмма' },     // коллекционная карточка: рамка со срезанными углами, блик бежит по телу
  { id: 'orbit', name: 'Орбита' }         // вокруг летают пиксельные спутники, за телом и перед ним
];
export const SPRITE_FRAME_DEFAULT = 'holo'; // выбор Раймонда 2.12
// шаговая анимация: n кадров, дискретно — как всё в мире «Пиксель»
const stepsAnim = (attr, vals, dur, begin = 0, type) => `<animate${type ? 'Transform' : ''} attributeName="${attr}"${type ? ` type="${type}"` : ''} values="${vals.join(';')}" dur="${f2(dur)}s"${begin ? ` begin="-${f2(begin)}s"` : ''} calcMode="discrete" repeatCount="indefinite"/>`;

function renderLook(s, pal, look, opts, code) {
  const size = opts.size || 96, animate = opts.animate !== false, mood = opts.mood || 'calm';
  const K = 3, n = s.n, G = n * K, sec = s.secret || null, rank = rarityRank(s.rarity);
  const box = rank >= 3 && !sec ? 54 : 58, px = box / G, ox = -box / 2, oy = -box / 2 - 3;
  const cellOf = (Y, X) => (s.cells[Math.floor(Y / K)] || [])[Math.floor(X / K)] || 0;
  const tone = { 1: pal.body, 2: pal.sheen, 3: pal.shine, 4: pal.body };
  const grid = Array.from({ length: G }, (_, Y) => Array.from({ length: G }, (_, X) => tone[cellOf(Y, X)] || null));
  // мягкий: срезаем внешние углы клеток — силуэт круглее
  if (look === 'soft') {
    const has = (yy, xx) => !!(s.cells[yy] && s.cells[yy][xx]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!s.cells[y][x]) continue;
      for (const [dy, dx] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (!has(y + dy, x) && !has(y, x + dx)) grid[y * K + (dy < 0 ? 0 : K - 1)][x * K + (dx < 0 ? 0 : K - 1)] = null;
    }
  }
  const mask = (y, x) => y >= 0 && x >= 0 && y < G && x < G && !!grid[y][x];
  // свет сверху-слева и тень снизу-справа (контур, мягкий) или полосы с дизерингом (объём)
  const lit = grid.map((row) => row.slice());
  for (let Y = 0; Y < G; Y++) for (let X = 0; X < G; X++) {
    const c = grid[Y][X];
    if (!c || cellOf(Y, X) === 4) continue;
    if (look === 'volume') {
      const t = Y / G, d = (X + Y) % 2;
      if (t < 0.22 || (t < 0.34 && d)) lit[Y][X] = lt(c, 0.28);
      else if (t > 0.78 || (t > 0.64 && d)) lit[Y][X] = dk(c, 0.3);
    } else if (!mask(Y - 1, X) || !mask(Y, X - 1)) lit[Y][X] = lt(c, look === 'soft' ? 0.22 : 0.3);
    else if (!mask(Y + 1, X) || !mask(Y, X + 1)) lit[Y][X] = dk(c, look === 'soft' ? 0.18 : 0.32);
  }
  const out = [], defs = [], parts = [];
  const rect = (X, Y, w, h, col, op) => `<rect x="${f2(ox + X * px)}" y="${f2(oy + Y * px)}" width="${f2(w * px + 0.02)}" height="${f2(h * px + 0.02)}" fill="${col}"${op ? ` fill-opacity="${op}"` : ''}/>`;
  const runs = (g) => {
    const r = [];
    g.forEach((row, Y) => { let X = 0; while (X < G) { const c = row[X]; if (!c) { X++; continue; } let e = X; while (e + 1 < G && row[e + 1] === c) e++; r.push(rect(X, Y, e - X + 1, 1, c)); X = e + 1; } });
    return r.join('');
  };
  if (sec) {
    const id = 'mxl' + sec.id + look[0];
    defs.push(`<radialGradient id="${id}a" cx="0" cy="-3" r="46" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${sec.c.aura}" stop-opacity=".85"/><stop offset=".6" stop-color="${sec.c.aura}" stop-opacity=".22"/><stop offset="1" stop-color="${sec.c.aura}" stop-opacity="0"/></radialGradient>`);
    defs.push(`<filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
    out.push(`<rect x="-50" y="-50" width="100" height="100" fill="url(#${id}a)"/>`);
  } else if (rank >= 2) out.push(`<rect x="-40" y="-43" width="80" height="80" fill="${pal.body}" fill-opacity="${rank >= 4 ? 0.16 : 0.1}"/>`);
  const top = sec || rank >= 4, frame = top && SPRITE_FRAMES.some((f) => f.id === opts.frame) ? opts.frame : SPRITE_FRAME_DEFAULT;
  const fc0 = sec ? sec.c.rim : pal.body, front = [], inBody = [];
  if (top && frame === 'pedestal') {
    // луч света сверху — три ступени ширины; подставка в два яруса с огоньками
    for (const [w, o] of [[44, 0.07], [32, 0.08], [20, 0.1]]) out.push(`<rect x="${-w / 2}" y="-50" width="${w}" height="80" fill="${fc0}" fill-opacity="${o}"/>`);
    out.push(`<rect x="-24" y="27" width="48" height="3" fill="${lt(fc0, 0.25)}"/>`, `<rect x="-24" y="30" width="48" height="2" fill="${fc0}"/>`,
      `<rect x="-28" y="32" width="56" height="5" fill="${dk(fc0, 0.55)}"/>`, `<rect x="-28" y="32" width="56" height="1" fill="${dk(fc0, 0.3)}"/>`);
    for (let i = 0; i < 6; i++) {
      const x = -22 + i * 8.4;
      out.push(`<rect x="${f2(x)}" y="34" width="2" height="2" fill="${i % 2 ? pal.text : fc0}">${animate ? stepsAnim('opacity', i % 2 ? [1, 0.25, 1, 1] : [0.25, 1, 1, 0.25], 1.6, i * 0.2) : ''}</rect>`);
    }
    const sp = prng((s.seed >>> 0) ^ 0x9ed);
    for (let i = 0; i < 7; i++) {
      const x = Math.round(-20 + sp() * 40), d = 1.8 + sp() * 1.4, b = sp() * d;
      const ys = [0, -6, -12, -18, -24, -30], tr = animate ? stepsAnim('transform', ys.map((y) => `0 ${y}`), d, b, 'translate') : '';
      front.push(`<g><rect x="${x}" y="24" width="2" height="2" fill="${i % 3 ? fc0 : pal.text}"/>${tr}${animate ? stepsAnim('opacity', [0, 1, 1, 1, 0.5, 0], d, b) : ''}</g>`);
    }
  }
  if (top && frame === 'holo') {
    // карточка: срезанные углы, двойная рамка, камень редкости сверху
    const L = -41, R = 41, T = -47, B = 41, n2 = 5;
    const card = `M${L + n2} ${T}H${R - n2}L${R} ${T + n2}V${B - n2}L${R - n2} ${B}H${L + n2}L${L} ${B - n2}V${T + n2}Z`;
    out.push(`<path d="${card}" fill="${fc0}" fill-opacity=".07" stroke="${fc0}" stroke-width="2"/>`,
      `<path d="M${L + 4 + n2} ${T + 4}H${R - 4 - n2}L${R - 4} ${T + 4 + n2}V${B - 4 - n2}L${R - 4 - n2} ${B - 4}H${L + 4 + n2}L${L + 4} ${B - 4 - n2}V${T + 4 + n2}Z" fill="none" stroke="${pal.muted}" stroke-opacity=".35" stroke-width="1"/>`);
    front.push(`<rect x="-3" y="${T - 3}" width="6" height="6" fill="${pal.background}"/><rect x="-2" y="${T - 2}" width="4" height="4" fill="${lt(fc0, 0.35)}"/><rect x="-2" y="${T - 2}" width="2" height="2" fill="#FFFFFF"/>`);
    // блик по телу: диагональная полоса, обрезанная силуэтом
    const cid = 'mxh' + (s.seed >>> 0).toString(36) + look[0];
    const clip = [];
    grid.forEach((row, Y) => { let X = 0; while (X < G) { if (!row[X]) { X++; continue; } let e = X; while (e + 1 < G && row[e + 1]) e++; clip.push(rect(X, Y, e - X + 1, 1, '#000')); X = e + 1; } });
    defs.push(`<clipPath id="${cid}">${clip.join('')}</clipPath>`);
    const xs = [-70, -46, -22, 2, 26, 50, 80, 80, 80, 80];
    const band = `<g clip-path="url(#${cid})"><g>${animate ? stepsAnim('transform', xs.map((x) => `${x} 0`), 2.6, 0, 'translate') : '<animate/>'}<path d="M-6 -40h8l-22 76h-8zM6 -40h3l-22 76h-3z" fill="#FFFFFF" fill-opacity=".38"/></g></g>`;
    inBody.push(animate ? band : band.replace('<animate/>', '').replace('<g><path', '<g transform="translate(-22 0)"><path'));
  }
  if (top && frame === 'orbit') {
    // эллипс вокруг пояса; сзади тела точки тусклее, спереди ярче
    const N = 16, cx = 0, cy = -1, rxE = 40, ryE = 11;
    const pos = Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; return [Math.round(cx + Math.cos(a) * rxE), Math.round(cy + Math.sin(a) * ryE)]; });
    pos.forEach(([x, y], i) => { if (i % 2) (y < cy ? out : front).push(`<rect x="${x - 0.5}" y="${y - 0.5}" width="1.5" height="1.5" fill="${fc0}" fill-opacity="${y < cy ? 0.4 : 0.8}"/>`); });
    const sats = [[0, 4, pal.text], [N / 3, 3, fc0], [(2 * N) / 3, 3, lt(fc0, 0.3)]];
    for (const [k0, z, col] of sats) {
      const seq = Array.from({ length: N }, (_, i) => pos[(i + Math.round(k0)) % N]);
      const tr = seq.map(([x, y]) => `${x} ${y}`), back = seq.map(([, y]) => (y < cy ? 1 : 0)), fr = back.map((v) => 1 - v);
      const at = (vis) => `<g opacity="${animate ? 1 : vis[0]}">${animate ? stepsAnim('opacity', vis, 3.2) : ''}<g>${animate ? stepsAnim('transform', tr, 3.2, 0, 'translate') : ''}<rect x="${-z / 2}" y="${-z / 2}" width="${z}" height="${z}" fill="${col}"${animate ? '' : ` transform="translate(${tr[0]})"`}/></g></g>`;
      out.push(at(back)); front.push(at(fr));
    }
  }
  // тень на земле
  if (look !== 'outline' && !(top && frame === 'pedestal')) { const w = Math.round(G * 0.6), x0 = Math.round((G - w) / 2); out.push(rect(x0, G + 1, w, 1, '#000000', 0.3), rect(x0 + 2, G + 2, w - 4, 1, '#000000', 0.16)); }
  // обводка: точки снаружи силуэта рядом с телом
  if (look === 'outline' || look === 'soft') {
    const ol = look === 'outline' ? pal.outline || dk(pal.body, 0.72) : dk(pal.body, 0.45);
    for (let Y = -1; Y <= G; Y++) for (let X = -1; X <= G; X++) {
      if (mask(Y, X)) continue;
      if (mask(Y - 1, X) || mask(Y + 1, X) || mask(Y, X - 1) || mask(Y, X + 1)) parts.push(rect(X, Y, 1, 1, ol));
    }
  }
  parts.push(runs(lit));
  if (look === 'soft') { // лапки
    let b = G - 1; while (b > 0 && !grid[b].some(Boolean)) b--;
    const xs = grid[b].map((c, X) => (c ? X : -1)).filter((X) => X >= 0);
    if (xs.length >= 5) parts.push(rect(xs[0] + 1, b + 1, 2, 1, dk(pal.body, 0.45)), rect(xs[xs.length - 1] - 2, b + 1, 2, 1, dk(pal.body, 0.45)));
  }
  // глаза с эмоцией; у спокойных — моргание
  const glintCol = sec ? null : '#FFFFFF', cw = K * px;
  const eyes = [faceSvg(s.cells, ox, oy, cw, mood, pal.body, pal.eye, glintCol)], closed = [faceSvg(s.cells, ox, oy, cw, 'sleep', pal.body, pal.eye, null)];
  // щёчки: у смущения и любви — ярче и шире
  const blush = mood === 'shy' || mood === 'love';
  if (look === 'soft' && mood !== 'angry' && mood !== 'sleep' && mood !== 'dizzy') for (const b of eyeBlobs(s.cells)) {
    const X = ox + (b.side === 'left' ? b.x0 * cw - px * (blush ? 2 : 1) : (b.x0 + b.w) * cw - px), Y = oy + (b.y0 + b.h) * cw + px * 0.5;
    parts.push(`<rect x="${f2(X)}" y="${f2(Y)}" width="${f2(px * (blush ? 3 : 2))}" height="${f2(px)}" fill="#FF7A9C" fill-opacity="${blush ? '.95' : '.7'}"/>`);
  }
  const glow = sec ? ` filter="url(#mxl${sec.id}${look[0]}g)"` : '';
  const blinkable = animate && (mood === 'calm' || mood === 'bored' || mood === 'angry');
  const eyeG = blinkable
    ? `<g${glow}><animate attributeName="opacity" values="1;1;1;1;1;1;0;1" dur="3.4s" calcMode="discrete" repeatCount="indefinite"/>${eyes.join('')}</g><g opacity="0"><animate attributeName="opacity" values="0;0;0;0;0;0;1;0" dur="3.4s" calcMode="discrete" repeatCount="indefinite"/>${closed.join('')}</g>`
    : `<g${glow}>${eyes.join('')}</g>`;
  const breathe = animate ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${mood === 'sleep' ? '0.8' : '-1.2'};0 0" dur="${mood === 'sleep' ? '3s' : '1.8s'}" calcMode="discrete" repeatCount="indefinite"/>` : '';
  // радужный (Хамелеон): тело шагами меняет оттенок по кругу
  const hue = sec && sec.rainbow && animate ? ' class="mx-hue"' : '';
  if (hue) defs.push('<style>@keyframes mxhue{0%{filter:hue-rotate(0)}20%{filter:hue-rotate(60deg)}40%{filter:hue-rotate(130deg)}60%{filter:hue-rotate(200deg)}80%{filter:hue-rotate(270deg)}100%{filter:hue-rotate(360deg)}}.mx-hue{animation:mxhue 3.6s steps(6,end) infinite}</style>');
  out.push(`<g>${breathe}<g${hue}>${parts.join('')}${inBody.join('')}</g>${eyeG}</g>`);
  out.push(...front);
  // рамка редкости — пиксельные уголки; у легенд и секретных — искры (в других оформлениях — своё)
  const fc = sec ? sec.c.rim : rank >= 2 ? pal.body : pal.muted;
  if ((sec || rank >= 1) && !(top && frame !== 'corners')) {
    const k = 42, l = rank >= 4 || sec ? 10 : 7, t = rank >= 2 || sec ? 3 : 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * k, y = sy * k - 3;
      out.push(`<path d="M${x} ${f2(y - sy * l)}V${y}H${f2(x - sx * l)}" stroke="${fc}" stroke-width="${t}" fill="none" stroke-linecap="square"/>`);
    }
  }
  if (top && (frame === 'corners' || frame === 'holo')) {
    const sp = prng((s.seed >>> 0) ^ 0x10c4);
    for (let i = 0; i < 9; i++) {
      const a = sp() * Math.PI * 2, d = 37 + sp() * 8, x = f2(Math.cos(a) * d), y = f2(Math.sin(a) * d - 3);
      const tw = animate ? `<animate attributeName="opacity" values="0;1;0;0" dur="${f2(1.3 + sp() * 2)}s" begin="${f2(sp() * 2)}s" calcMode="discrete" repeatCount="indefinite"/>` : '';
      out.push(`<rect x="${x}" y="${y}" width="2" height="2" fill="${i % 3 ? fc : pal.text}">${tw}</rect>`);
    }
  }
  if (s.accessory && !sec) {
    const mid = Math.floor(n / 2) * K, at = (X, Y, col) => out.push(rect(X, Y, K, K, col));
    if (s.accessory === 'antenna') { at(mid, -K, pal.text); at(mid, -2 * K, pal.sheen); }
    if (s.accessory === 'horns') { at(K, -K, pal.sheen); at(G - 2 * K, -K, pal.sheen); at(0, -2 * K, pal.sheen); at(G - K, -2 * K, pal.sheen); }
    if (s.accessory === 'halo') out.push(rect(2 * K, -K - 1, G - 4 * K, 1, pal.text));
  }
  const back = opts.transparent ? '' : `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="${pal.background}"/>`;
  const label = opts.label === false || opts.transparent ? '' : `<text x="0" y="47" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="4" letter-spacing="0.6" fill="${pal.muted}">${escAttr(code)}${sec ? ` · секретный ${sec.id}/10` : s.rarity !== 'common' ? ' · ' + s.rarityName : ''}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100" width="${size}" height="${size}" role="img" aria-label="${escAttr(opts.title)}" shape-rendering="crispEdges">${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${back}${out.join('')}${label}</svg>`;
}

/** SVG-строка спрайта-дропа. opts: { size, transparent, label, animate = true, title, code } */
/** Косметика спрайта (подписки, 28.11): пиксельная вещь поверх рисунка. Только вид — на броски и редкость не влияет. */
export const SPRITE_ACCESSORIES = [
  { id: 'winter-hat', name: 'Зимняя шапка' },
];
function accessorySvg(id) {
  if (id === 'winter-hat') {
    // шапка с помпоном: красное тело, белый отворот, белый помпон; клетки по 4 — в одной сетке с «Пикселем»
    const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
    return `<g class="spr-acc" data-acc="winter-hat">${r(-16, -39, 32, 4, '#D9473F')}${r(-20, -35, 40, 6, '#F2655F')}${r(-12, -43, 20, 4, '#D9473F')}${r(4, -47, 8, 4, '#D9473F')}${r(10, -50, 8, 7, '#F5F7FF')}${r(-24, -30, 48, 6, '#F5F7FF')}${r(-24, -30, 48, 2, '#FFFFFF')}</g>`;
  }
  return '';
}
/** Ауры спрайта («Morphix Всё», 28.11): пиксельные частицы вокруг, SVG-анимация. Только вид. */
export const SPRITE_AURAS = [
  { id: 'sparks', name: 'Искры' }, { id: 'hearts', name: 'Сердечки' }, { id: 'snow', name: 'Снежинки' },
  { id: 'notes', name: 'Ноты' }, { id: 'flame', name: 'Пламя' },
];
function auraSvg(id, animate = true) {
  // клетка 3 ед. в системе координат спрайта (-50…50); у каждой частицы своё место, задержка и путь
  const P = {
    sparks: { color: ['#FFE27A', '#FFFFFF'], shape: [[0, 0]], spots: [[-34, -22], [30, -30], [36, 10], [-38, 14], [-8, -42], [20, 30]], move: [0, 0], dur: 1.6 },
    hearts: { color: ['#FF6B8A', '#FF9DB0'], shape: [[0, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]], spots: [[-36, 0], [30, -6], [-24, 26], [34, 24]], move: [0, -22], dur: 2.6 },
    snow: { color: ['#F5F7FF', '#CFE3FF'], shape: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], spots: [[-38, -44], [-12, -46], [16, -44], [36, -42], [-30, -30], [30, -28]], move: [3, 44], dur: 3.4 },
    notes: { color: ['#9AD7FF', '#C9A8FF'], shape: [[2, 0], [2, 1], [2, 2], [0, 3], [1, 3], [2, 3], [0, 4], [1, 4], [3, 0], [4, 1]], spots: [[-38, 4], [32, -2], [-30, 28], [36, 26]], move: [6, -26], dur: 2.4 },
    flame: { color: ['#FF7A2A', '#FFD46A'], shape: [[1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], spots: [[-28, 34], [-14, 38], [0, 36], [14, 38], [28, 34], [-36, 26], [36, 26]], move: [0, -12], dur: 0.9 },
  }[id];
  if (!P) return '';
  const cell = 3;
  const parts = P.spots.map(([x, y], i) => {
    const fill = P.color[i % P.color.length], delay = ((i * 0.37) % 1) * P.dur;
    const px = P.shape.map(([cx, cy]) => `<rect x="${x + cx * cell}" y="${y + cy * cell}" width="${cell}" height="${cell}" fill="${fill}"/>`).join('');
    if (!animate) return `<g opacity=".85">${px}</g>`;
    const mv = (P.move[0] || P.move[1]) ? `<animateTransform attributeName="transform" type="translate" values="0 0;${P.move[0]} ${P.move[1]}" dur="${P.dur}s" begin="-${delay.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;1"/>` : '';
    // шагами, как всё в мире «Пиксель»: 6 кадров
    const steps = Array.from({ length: 7 }, (_, k) => k / 6);
    const tr = (P.move[0] || P.move[1]) ? `<animateTransform attributeName="transform" type="translate" calcMode="discrete" keyTimes="${steps.join(';')}" values="${steps.map((k) => `${Math.round(P.move[0] * k)} ${Math.round(P.move[1] * k)}`).join(';')}" dur="${P.dur}s" begin="-${delay.toFixed(2)}s" repeatCount="indefinite"/>` : '';
    const op = `<animate attributeName="opacity" calcMode="discrete" keyTimes="0;.2;.8;1" values="0;1;1;0" dur="${P.dur}s" begin="-${delay.toFixed(2)}s" repeatCount="indefinite"/>`;
    return `<g>${px}${tr || mv}${op}</g>`;
  }).join('');
  return `<g class="spr-aura" data-aura="${id}">${parts}</g>`;
}
export function spriteFromDrop(drop, opts = {}) {
  const svg = spriteFromDropBase(drop, opts);
  const acc = opts.accessory && accessorySvg(opts.accessory);
  const aura = opts.aura && auraSvg(opts.aura, opts.animate !== false);
  if (!acc && !aura) return svg;
  // частицы стоят вокруг тела (не на нём), поэтому кладём поверх рисунка — фон карточки их не закрывает
  return svg.replace(/<\/svg>$/, (aura || '') + (acc || '') + '</svg>');
}
function spriteFromDropBase(drop, opts = {}) {
  const s = dropSpec(drop), p0 = (drop && drop.palette) || {}, d = DEFAULT_THEME.colors;
  const p = Object.fromEntries(Object.entries(p0).filter(([, v]) => HEX.test(String(v ?? ''))));
  const c = { background: p.background || d.background, accent: p.accent || d.accent, accent2: p.accent2 || p.accent || d.accent2, text: p.text || d.text, textMuted: p.textMuted || d.textMuted };
  const name = String((drop && drop.name) || '').slice(0, 40) || (s.secret && s.secret.name) || spriteName(s.seed);
  const code = s.secret ? (s.secret.relic ? 'RELIC-' : 'SECRET-') + s.secret.id : 'SP-' + s.seed.toString(16).toUpperCase().padStart(8, '0').slice(-6);
  const title = opts.title || (s.secret ? (s.secret.relic ? `${name}, реликвия, единственная в мире` : `${name}, секретный спрайт ${s.secret.id} из 10`) : `${name}, ${s.rarityName} спрайт`);
  const look = SPRITE_LOOKS.some((l) => l.id === opts.look) ? opts.look : SPRITE_LOOK_DEFAULT;
  if (look !== 'classic' && !(s.secret && s.secret.relic) && (s.secret || s.rarity !== 'secret')) {
    const sc = s.secret && s.secret.c;
    const pal = sc ? { body: sc.body, sheen: sc.sheen, shine: sc.shine, eye: sc.eye, outline: mixColor(sc.body, '#000000', 0.78), background: sc.background, text: sc.text, muted: sc.textMuted }
      : { body: c.accent, sheen: c.accent2, shine: c.text, eye: c.background, background: c.background, text: c.text, muted: c.textMuted || c.text };
    return renderLook(s, pal, look, { ...opts, title }, opts.code || code);
  }
  if (s.secret) return renderSecret(s, { ...opts, title }, opts.code || code);
  return renderSprite(s, c, { ...opts, title: opts.title || `${name}, ${s.rarityName} спрайт` }, opts.code || code);
}

