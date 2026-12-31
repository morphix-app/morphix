// Ядро сайта: движок Morph из своей копии (vendor/morphix), каталог тем, хранилище, шрифты, сервисы.
// Сайт самодостаточен: всё берётся из папки web/. Сервисы (Hub, AI) — необязательная надстройка:
// если window.MX_API задан или сайт открыт с localhost и сервис отвечает — используем его молча.
import {
  applyTheme, normalize, mergeTheme, DEFAULT_THEME, FONT_PAIRS, MOTION_STYLES, randomTheme, mixTheme,
  themeFromPalette, exportCode, importCode, contrast, mixColor, isDark, luminance, scheduleTheme, schedulePeriod
} from '../vendor/morphix/morph.js';

export {
  applyTheme, normalize, mergeTheme, DEFAULT_THEME, FONT_PAIRS, MOTION_STYLES, randomTheme, mixTheme,
  themeFromPalette, exportCode, importCode, contrast, mixColor, isDark, luminance, scheduleTheme, schedulePeriod
};

export const VENDOR = new URL('../vendor/morphix/', import.meta.url);
export const THEMES_DIR = new URL('themes/', VENDOR);
export const BRAND_DIR = new URL('brand/', VENDOR);

// ---------- хранилище (приватный режим и запреты не ломают сайт) ----------
export const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  },
  del(key) { try { localStorage.removeItem(key); } catch { /* ничего */ } }
};

export async function fetchJson(url, { timeoutMs = 5000, ...init } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { cache: 'no-cache', ...init, signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(timer); }
}

// ---------- пресеты и каталог ----------
let presetsP = null;
export function loadPresets() {
  presetsP ||= fetchJson(new URL('presets.json', VENDOR)).catch(() => ({ palettes: [], fontPairs: FONT_PAIRS, materials: [], shapes: [], wallpapers: [], densities: [], patterns: [], shadows: [], iconShapes: [], weights: [], scales: [], motionStyles: MOTION_STYLES, soundPacks: [], schedules: [] }));
  return presetsP;
}

let catalogP = null;
/** { groups: [{id,name,description}], themes: [нормализованные темы с .group] , byId } */
export function loadCatalog() {
  catalogP ||= (async () => {
    let idx;
    try { idx = await fetchJson(new URL('index.json', THEMES_DIR)); }
    catch { idx = { groups: [{ id: 'brand', name: 'Фирменные' }], themes: [{ id: 'morphix', group: 'brand', file: 'morphix.json' }] }; }
    const themes = (await Promise.all((idx.themes || []).map(async (e, order) => {
      try {
        const t = normalize(await fetchJson(new URL(e.file || `${e.id}.json`, THEMES_DIR)));
        t.group = e.group; t.order = order;
        return t;
      } catch { return null; }
    }))).filter(Boolean);
    if (!themes.length) { const t = normalize(DEFAULT_THEME); t.group = 'brand'; t.order = 0; themes.push(t); }
    const byId = Object.fromEntries(themes.map((t) => [t.meta.id, t]));
    return { groups: idx.groups || [], themes, byId, default: idx.default || 'morphix' };
  })();
  return catalogP;
}

// ---------- сервисы (необязательно) ----------
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let apiP = null;
/** Адрес сервиса, если он доступен, иначе null. Проверка одна на сессию вкладки. */
export function serviceApi() {
  apiP ||= (async () => {
    const explicit = globalThis.MX_API ? String(globalThis.MX_API).replace(/\/$/, '') : null;
    // в интернете сайт и сервис живут на одном домене: сайт — /, сервис — /api (deploy/Caddyfile);
    // другой адрес можно задать <meta name="mx-api" content="https://…">
    const meta = document.querySelector('meta[name="mx-api"]')?.content?.replace(/\/$/, '') || null;
    const online = /^https?:$/.test(location.protocol) && !LOCAL_HOST ? location.origin + '/api' : null;
    const base = explicit || meta || (LOCAL_HOST ? (location.port === '8787' ? location.origin : 'http://localhost:8787') : online);
    if (!base) return null;
    let cached = null;
    try { cached = sessionStorage.getItem('mx-api-ok'); } catch { /* ничего */ }
    if (cached === 'no') return null;
    if (cached === base) return base;
    try {
      await fetchJson(`${base}/health`, { timeoutMs: 1200 });
      try { sessionStorage.setItem('mx-api-ok', base); } catch { /* ничего */ }
      return base;
    } catch {
      try { sessionStorage.setItem('mx-api-ok', 'no'); } catch { /* ничего */ }
      return null;
    }
  })();
  return apiP;
}

// ---------- шрифты ----------
// Все шрифты пар лежат в своей копии (vendor/morphix/fonts, подключены в <head> каждой страницы).
// Google Fonts — только для чужих семейств из тем Hub; свои шрифты пользователя не уходят с устройства.
export const FONTS_CSS = new URL('fonts/fonts.css', VENDOR);
// декоративные шрифты Студии+ (28.11) тоже в своей копии fonts.css
export const PLUS_FONTS = ['Pixelify Sans', 'Tiny5', 'Rubik Glitch', 'Rubik Bubbles', 'Rubik Wet Paint', 'Ruslan Display'];
const loadedFonts = new Set([...FONT_PAIRS.flatMap((p) => [p.display, p.text]), ...PLUS_FONTS]);
export function ensureFonts(t) {
  // На открытом сайте не передаём названия шрифтов из импортированных тем сторонним сервисам.
  // Встроенные семейства уже подключены через fonts.css, пользовательские доступны через FontFace.
  if (/^https?:$/.test(location.protocol) && !LOCAL_HOST) return;
  const names = [t?.typography?.display, t?.typography?.text];
  for (const name of names) {
    if (!name || loadedFonts.has(name) || ownFonts.names.has(name) || !/^[A-Za-z0-9 ]{2,40}$/.test(name)) continue;
    loadedFonts.add(name);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@300;400;500;600;700&display=swap`;
    document.head.appendChild(link);
  }
}
export function ensureAllPairFonts() {
  for (const p of FONT_PAIRS) ensureFonts({ typography: p });
}

/** Свои шрифты: файл читается в браузере (FontFace), хранится в IndexedDB этого браузера, на сервер не уходит. */
export const ownFonts = {
  // имена — сразу из localStorage, чтобы ensureFonts не просил их у Google, пока файлы читаются из IndexedDB
  names: new Set(store.get('mx-own-fonts', [])),
  list: [],
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open('morphix-fonts', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('f');
        r.onsuccess = () => res((this.db = r.result));
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('f', mode), st = t.objectStore('f'), r = fn(st);
      t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error);
    });
  },
  async register(name, buf) {
    const face = new FontFace(name, buf);
    await face.load();
    document.fonts.add(face);
    this.names.add(name);
    if (!this.list.includes(name)) this.list.push(name);
    store.set('mx-own-fonts', this.list);
  },
  /** Загружает сохранённые шрифты; без IndexedDB (приватный режим) — пустой список. */
  async restore() {
    try {
      const all = (await this.tx('readonly', (st) => st.getAll())) || [];
      for (const f of all) { try { await this.register(f.name, f.buf); } catch { /* битый файл пропускаем */ } }
      this.names = new Set(this.list);
      store.set('mx-own-fonts', this.list);
    } catch { /* нет IndexedDB */ }
    return this.list;
  },
  /** Добавляет файл .ttf/.otf/.woff/.woff2; возвращает имя семейства. Бросает Error с понятным текстом. */
  async add(file) {
    if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) throw new Error('Такой файл не открою. Нужен .ttf, .otf, .woff или .woff2');
    if (file.size > 15 * 1024 * 1024) throw new Error('Шрифт тяжелее 15 МБ — возьми файл полегче');
    let name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32) || 'My Font';
    if (loadedFonts.has(name)) name = `${name} Own`;
    const buf = await file.arrayBuffer();
    try { await this.register(name, buf); } catch { throw new Error('Не получилось прочитать шрифт — попробуй другой файл'); }
    try { await this.tx('readwrite', (st) => st.put({ name, buf }, name)); } catch { /* останется до перезагрузки */ }
    return name;
  },
  async remove(name) {
    for (const f of [...document.fonts]) if (f.family.replace(/^["']|["']$/g, '') === name) document.fonts.delete(f);
    this.names.delete(name);
    this.list = this.list.filter((x) => x !== name);
    store.set('mx-own-fonts', this.list);
    try { await this.tx('readwrite', (st) => st.delete(name)); } catch { /* ничего */ }
  }
};

// ---------- материал как переменные (наследуются, поэтому вложенные макеты не конфликтуют) ----------
const GRAIN = (op) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 ${op} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const rgb = (hex) => { const n = parseInt(String(hex).slice(1), 16); return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`; };

export function materialVars(t) {
  const c = t.colors, m = t.material, dark = isDark(c.background);
  const tx = rgb(c.text);
  const tint = mixColor(c.surface, c.accent, (m.tint || 0) * 0.2);
  const v = {};
  if (m.type === 'solid') {
    v['--mk-panel'] = c.surface; v['--mk-backdrop'] = 'none'; v['--mk-sheen'] = 'none';
  } else if (m.type === 'metal') {
    v['--mk-panel'] = `linear-gradient(165deg, ${mixColor(c.surface, c.text, dark ? 0.1 : 0.04)} 0%, ${c.surface} 46%, ${mixColor(c.surface, c.background, 0.5)} 100%)`;
    v['--mk-backdrop'] = 'none';
    v['--mk-sheen'] = `linear-gradient(105deg, transparent 32%, rgba(${tx}, ${dark ? 0.07 : 0.05}) 46%, transparent 58%)`;
  } else {
    const op = m.type === 'glass' ? m.opacity * 0.9 : m.opacity;
    v['--mk-panel'] = `rgba(${rgb(tint)}, ${op})`;
    v['--mk-backdrop'] = `blur(${m.blur}px) saturate(${m.type === 'glass' ? 150 : 115}%)`;
    v['--mk-sheen'] = m.type === 'glass'
      ? `linear-gradient(180deg, rgba(${dark ? tx : '255, 255, 255'}, ${dark ? 0.07 : 0.5}) 0%, transparent 38%)`
      : `linear-gradient(180deg, rgba(${dark ? tx : '255, 255, 255'}, ${dark ? 0.035 : 0.35}) 0%, transparent 30%)`;
  }
  const n = Math.max(m.noise || 0, 0.02);
  const pat = {
    none: 'none',
    grain: GRAIN((n * (dark ? 2.2 : 1.6)).toFixed(3)),
    frost: `${GRAIN((n * 3).toFixed(3))}, radial-gradient(rgba(${tx}, 0.05) 0.6px, transparent 0.9px)`,
    lines: `repeating-linear-gradient(0deg, rgba(${tx}, 0.045) 0 1px, transparent 1px 5px)`,
    dots: `radial-gradient(rgba(${tx}, 0.09) 0.9px, transparent 1.3px)`,
    // Студия+ (28.11)
    grid: `linear-gradient(rgba(${tx}, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(${tx}, 0.06) 1px, transparent 1px)`,
    scan: `repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.18) 0 1px, transparent 1px 3px)`,
    snow: `radial-gradient(rgba(${tx}, 0.22) 1px, transparent 1.6px), radial-gradient(rgba(${tx}, 0.12) 0.8px, transparent 1.2px)`,
    honey: `radial-gradient(circle at 50% 0, transparent 9px, rgba(${tx}, 0.06) 9.5px, transparent 10.5px), radial-gradient(circle at 0 50%, transparent 9px, rgba(${tx}, 0.06) 9.5px, transparent 10.5px)`
  }[m.pattern] || 'none';
  v['--mk-pattern'] = pat;
  v['--mk-pattern-size'] = { dots: '9px 9px', frost: '160px 160px, 5px 5px', grid: '14px 14px', snow: '22px 22px, 13px 13px', honey: '18px 18px' }[m.pattern] || 'auto';
  // фон-подложка макетов: цвет допустим только последним слоем, поэтому разбираем по типу обоев
  const wt = t.wallpaper.type;
  v['--mk-wall'] = wt === 'none' ? c.background
    : wt === 'solid' || wt === 'noise' ? ((t.wallpaper.colors || [])[0] || c.background)
    : wt === 'mesh' ? 'var(--mx-wallpaper)'
    : `var(--mx-wallpaper), ${c.background}`;
  v['--mk-glow'] = `rgba(${rgb(c.accent)}, ${dark ? 0.16 : 0.12})`;
  return v;
}
function applyMaterial(t, el) {
  for (const [k, val] of Object.entries(materialVars(t))) el.style.setProperty(k, val);
}

// ---------- тема на элементе и на сайте ----------
export function scopeTheme(theme, el) {
  const t = applyTheme(theme, el);
  applyMaterial(t, el);
  el.classList.add('mx-scope');
  if (t.wallpaper?.live) el.dataset.mkLive = '1'; else delete el.dataset.mkLive; // живая тема (Студия+)
  ensureFonts(t);
  return t;
}

const SITE_KEY = 'mx-site-theme';
let current = null;
export function setSiteTheme(theme, { persist = true } = {}) {
  const t = applyTheme(theme);
  applyMaterial(t, document.documentElement);
  ensureFonts(t);
  current = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = t.colors.background;
  document.documentElement.style.colorScheme = isDark(t.colors.background) ? 'dark' : 'light';
  if (persist) store.set(SITE_KEY, t);
  document.dispatchEvent(new CustomEvent('mx:theme', { detail: t }));
  return t;
}
export const getSiteTheme = () => current;
export function restoreSiteTheme() {
  const saved = store.get(SITE_KEY);
  let t = null;
  try { t = saved ? normalize(saved) : null; } catch { t = null; }
  return setSiteTheme(t || DEFAULT_THEME, { persist: false });
}
export function resetSiteTheme() {
  store.del(SITE_KEY);
  return setSiteTheme(DEFAULT_THEME, { persist: false });
}

// ---------- избранное и «Мои темы» ----------
export const favs = {
  all: () => new Set(store.get('mx-favs', [])),
  has: (id) => favs.all().has(id),
  toggle(id) { const s = favs.all(); s.has(id) ? s.delete(id) : s.add(id); store.set('mx-favs', [...s]); return s.has(id); }
};
export const myThemes = {
  list: () => (store.get('mx-my-themes', []) || []).filter((t) => t && t.colors),
  save(theme) {
    const list = myThemes.list();
    const t = normalize(theme);
    const i = list.findIndex((x) => x.meta?.id === t.meta.id);
    if (i >= 0) list[i] = t; else list.unshift(t);
    return store.set('mx-my-themes', list.slice(0, 60));
  },
  remove(id) { store.set('mx-my-themes', myThemes.list().filter((t) => t.meta?.id !== id)); }
};

// ---------- файлы и коды ----------
export const slug = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е')
  .replace(/[а-я]/g, (ch) => ({ а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }[ch] || ''))
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'tema';

export function downloadTheme(theme) {
  const t = normalize(theme);
  for (const k of ['group', 'order', 'listing']) delete t[k];
  t.$schema = 'https://morphix.app/schema/theme/v1.json';
  const body = JSON.stringify({ $schema: t.$schema, ...t }, null, 2) + '\n';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
  a.download = `${slug(t.meta.id || t.meta.name)}.morphix.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function themeCode(theme) {
  const t = normalize(theme);
  for (const k of ['group', 'order', 'listing']) delete t[k];
  return exportCode(t);
}
export const studioLink = (theme) => `./studio.html#code=${themeCode(theme)}`;

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove(); return ok;
  }
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

export const MATERIAL_RU = { glass: 'Стекло', solid: 'Плотный', frost: 'Иней', metal: 'Металл' };
const TAGS_RU = {
  dark: 'тёмная', light: 'светлая', glass: 'стекло', default: 'фирменная', solid: 'плотная', frost: 'иней', ice: 'лёд',
  metal: 'металл', warm: 'тёплая', cool: 'холодная', cold: 'холодная', neon: 'неон', retro: 'ретро', paper: 'бумага',
  minimal: 'минимализм', mono: 'монохром', nature: 'природа', night: 'ночь', day: 'день', calm: 'спокойная',
  serif: 'с засечками', soft: 'мягкая', vivid: 'яркая', random: 'случайная', mix: 'смесь', ai: 'ИИ', forest: 'лес',
  ocean: 'море', sunset: 'закат', contrast: 'контраст', vinyl: 'винил', terminal: 'терминал', print: 'печать'
};
export const tagLabel = (tag) => TAGS_RU[String(tag).toLowerCase()] || String(tag).replace(/-/g, ' ');

/** Полоска цветов темы (для карточек и списков). */
export const swatch = (t, cls = '') => {
  const c = t.colors;
  return `<span class="swatch ${cls}" aria-hidden="true">${[c.background, c.surface, c.text, c.accent, c.accent2].map((x) => `<i style="background:${x}"></i>`).join('')}</span>`;
};
