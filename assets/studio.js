// Студия тем: полноценный редактор темы в браузере с превью на всех макетах продуктов.
// Код темы — в ссылке (#code=mx1.…), свои темы — в localStorage этого браузера.
import { initShell, toast } from './shell.js';
import { themeFromPixels } from '../vendor/morphix/morph.js';
import { PLUS_FONTS,
  normalize, mergeTheme, DEFAULT_THEME, randomTheme, mixTheme, themeFromPalette, importCode, contrast,
  loadPresets, scopeTheme, setSiteTheme, myThemes, downloadTheme, themeCode, copyText, esc, swatch, slug, ensureFonts, ownFonts
} from './core.js';
import { PRODUCTS, update, mark } from './mockups.js';
import { crystal, crystalCode } from '../vendor/morphix/morph.js';
import { mountMySprites } from './sprites.js';
import { plusGuard } from './plus.js';

const catalog = await initShell('studio');
mountMySprites(document.querySelector('[data-my-sprites]'));
const P = await loadPresets();
const $ = (s) => document.querySelector(s);
const base = () => structuredClone(catalog.byId.morphix || normalize(DEFAULT_THEME));
const strip = (t) => { const x = normalize(t); delete x.group; delete x.order; return x; };

let cur = base();
const undo = [];
function commit(next, { push = true } = {}) {
  if (push) { undo.push(cur); if (undo.length > 60) undo.shift(); }
  cur = strip(next);
  draw();
}
const patch = (p) => commit(mergeTheme(cur, p));

/* ---------- описание панелей ---------- */
const COLORS = [['background', 'Фон'], ['surface', 'Поверхность'], ['text', 'Текст'], ['textMuted', 'Вторичный текст'], ['accent', 'Акцент'], ['accent2', 'Акцент 2']];
const opt = (items) => items;
const TABS = [
  ['colors', 'Цвета'], ['material', 'Материал'], ['shape', 'Форма'], ['type', 'Шрифты'], ['motion', 'Движение'], ['wall', 'Обои'], ['products', 'Продукты'], ['mine', 'Мои темы']
];
const C = []; // контролы: { pane, type, label, items?, get, set, min, max, step, fmt }
const add = (pane, c) => { C.push({ pane, ...c }); };

// Цвета
add('colors', { type: 'select', label: 'Начать с темы', items: () => [['', 'Выбрать…'], ...catalog.themes.map((t) => [t.meta.id, t.meta.name]), ...myThemes.list().map((t) => [`my:${t.meta.id}`, `Мои: ${t.meta.name}`])], get: () => '', set: (v) => { if (!v) return; const t = v.startsWith('my:') ? myThemes.list().find((x) => x.meta.id === v.slice(3)) : catalog.byId[v]; if (t) commit(structuredClone(t)); } });
add('colors', { type: 'palettes', label: 'Палитры' });
add('colors', { type: 'colors', label: 'Свои цвета' });
add('colors', { type: 'contrast', label: 'Контраст' });
// Материал
add('material', { type: 'opts', label: 'Материал', items: () => (P.materials || []).map((m) => ({ id: m.id, name: m.name })), get: () => (P.materials || []).find((m) => Object.entries(m.material).every(([k, v]) => cur.material[k] === v))?.id, set: (id) => patch({ material: (P.materials || []).find((m) => m.id === id).material }) });
add('material', { type: 'range', label: 'Размытие', min: 0, max: 64, step: 1, get: () => cur.material.blur, set: (v) => patch({ material: { blur: v } }), fmt: (v) => `${v} px` });
add('material', { type: 'range', label: 'Плотность панели', min: 0.2, max: 1, step: 0.01, get: () => cur.material.opacity, set: (v) => patch({ material: { opacity: v } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('material', { type: 'range', label: 'Кромка', min: 0, max: 1, step: 0.01, get: () => cur.material.edge, set: (v) => patch({ material: { edge: v } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('material', { type: 'range', label: 'Подкраска акцентом', min: 0, max: 1, step: 0.01, get: () => cur.material.tint, set: (v) => patch({ material: { tint: v } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('material', { type: 'range', label: 'Зерно', min: 0, max: 0.2, step: 0.005, get: () => cur.material.noise, set: (v) => patch({ material: { noise: v } }), fmt: (v) => v.toFixed(3) });
// узоры с plus — из Студии+ (28.11): ставятся в свою тему по подписке, смотреть чужие можно всем
add('material', { type: 'chips', label: 'Узор', items: () => (P.patterns || []).map((x) => ({ id: x.id, name: x.name })), get: () => cur.material.pattern,
  set: async (v) => { const x = (P.patterns || []).find((p) => p.id === v); if (x?.plus && !(await plusGuard('pattern', v, `Узор «${x.name}»`))) return; patch({ material: { pattern: v } }); } });
add('material', { type: 'chips', label: 'Тень', items: () => (P.shadows || []).map((x) => ({ id: x.id, name: x.name })), get: () => cur.material.shadow, set: (v) => patch({ material: { shadow: v } }) });
// Форма
add('shape', { type: 'opts', label: 'Скругления', items: () => (P.shapes || []).map((s) => ({ id: s.id, name: s.name, shape: s })), get: () => (P.shapes || []).find((s) => JSON.stringify(s.radius) === JSON.stringify(cur.geometry.radius))?.id, set: (id) => { const s = P.shapes.find((x) => x.id === id); patch({ geometry: { radius: s.radius, iconShape: s.iconShape }, layout: { launcher: { iconShape: s.iconShape } } }); } });
add('shape', { type: 'range', label: 'Большой радиус', min: 0, max: 40, step: 1, get: () => cur.geometry.radius.lg, set: (v) => patch({ geometry: { radius: { lg: v, md: Math.round(v * 0.64), sm: Math.round(v * 0.36) } } }), fmt: (v) => `${v} px` });
add('shape', { type: 'chips', label: 'Форма иконок', items: () => (P.iconShapes || []).map((x) => ({ id: x.id, name: x.name })), get: () => cur.geometry.iconShape, set: (v) => patch({ geometry: { iconShape: v }, layout: { launcher: { iconShape: v } } }) });
add('shape', { type: 'chips', label: 'Плотность', items: () => (P.densities || []).map((x) => ({ id: x.id, name: x.name })), get: () => cur.geometry.density, set: (v) => patch({ geometry: { density: v } }) });
add('shape', { type: 'chips', label: 'Толщина линий', items: () => (P.strokes || []).map((x) => ({ id: String(x), name: String(x).replace('.', ',') })), get: () => String(cur.geometry.stroke), set: (v) => patch({ geometry: { stroke: Number(v) } }) });
add('shape', { type: 'range', label: 'Рамка', min: 0, max: 4, step: 0.5, get: () => cur.geometry.borderWidth, set: (v) => patch({ geometry: { borderWidth: v } }), fmt: (v) => `${v} px` });
// Шрифты
add('type', { type: 'opts', label: 'Пара шрифтов', items: () => (P.fontPairs || []).map((p) => ({ id: p.id, name: p.display === p.text ? p.display : `${p.display} и ${p.text}`, hint: p.mood, font: p.display, textFont: p.text })), get: () => cur.typography.pair, set: (id) => { const p = P.fontPairs.find((x) => x.id === id); patch({ typography: { pair: p.id, display: p.display, text: p.text } }); } });
// декоративный шрифт заголовков — Студия+ (только вид; текст остаётся читаемым шрифтом пары)
add('type', { type: 'chips', label: 'Декоративные заголовки', items: () => [{ id: '', name: 'Из пары' }, ...PLUS_FONTS.map((f) => ({ id: f, name: f }))],
  get: () => (PLUS_FONTS.includes(cur.typography.display) ? cur.typography.display : ''),
  set: async (v) => {
    if (!v) { const pr = (P.fontPairs || []).find((p) => p.id === cur.typography.pair); return patch({ typography: { display: pr?.display || 'Unbounded' } }); }
    if (!(await plusGuard('font', 'display', `Шрифт «${v}»`))) return;
    patch({ typography: { display: v } });
  } });
add('type', { type: 'ownfont', label: 'Свой шрифт' });
add('type', { type: 'chips', label: 'Насыщенность', items: () => (P.weights || []).map((x) => ({ id: x.id, name: x.name })), get: () => cur.typography.weight, set: (v) => patch({ typography: { weight: v } }) });
add('type', { type: 'chips', label: 'Кегль', items: () => (P.scales || []).map((x) => ({ id: x.id, name: x.name })), get: () => (P.scales || []).find((s) => JSON.stringify(s.scale) === JSON.stringify(cur.typography.scale))?.id, set: (v) => patch({ typography: { scale: P.scales.find((s) => s.id === v).scale } }) });
add('type', { type: 'range', label: 'Трекинг', min: -0.05, max: 0.1, step: 0.005, get: () => cur.typography.letterSpacing, set: (v) => patch({ typography: { letterSpacing: v } }), fmt: (v) => `${v.toFixed(3)} em` });
// Движение
add('motion', { type: 'opts', label: 'Характер анимаций', items: () => Object.entries(P.motionStyles || {}).map(([id, m]) => ({ id, name: m.name, hint: { calm: 'мягко и неспешно', snappy: 'быстро, без отскока', bouncy: 'с лёгкой пружиной', none: 'мгновенно' }[id] })), get: () => cur.motion.style, set: (id) => { const m = P.motionStyles[id]; patch({ motion: { style: id, speed: m.speed, easing: m.easing, spring: m.spring } }); pop(); } });
add('motion', { type: 'range', label: 'Скорость', min: 0.25, max: 3, step: 0.05, get: () => cur.motion.speed, set: (v) => patch({ motion: { speed: v } }), fmt: (v) => `×${v.toFixed(2)}` });
add('motion', { type: 'button', label: 'Проверить движение', run: () => pop() });
add('motion', { type: 'toggle', label: 'Уменьшить движение', get: () => !!cur.motion.reduce, set: (v) => patch({ motion: { reduce: v } }) });
add('motion', { type: 'select', label: 'Звуковой пак', items: () => (P.soundPacks || []).map((s) => [s.id, s.name]), get: () => cur.sound.pack, set: (v) => patch({ sound: { pack: v } }) });
add('motion', { type: 'range', label: 'Громкость', min: 0, max: 1, step: 0.05, get: () => cur.sound.volume, set: (v) => patch({ sound: { volume: v } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('motion', { type: 'note', label: 'Звуки играют сами приложения. Тема помнит только пак и громкость.' });
// Обои
add('wall', { type: 'chips', label: 'Готовые обои', items: () => (P.wallpapers || []).filter((w) => w.id !== 'image').map((w) => ({ id: w.id, name: w.name })), get: () => null, set: (id) => { const w = P.wallpapers.find((x) => x.id === id); commit({ ...mergeTheme(cur, {}), wallpaper: { type: 'none', colors: [], angle: 180, image: '', dim: 0, blur: 0, ...structuredClone(w.wallpaper) } }); } });
add('wall', { type: 'chips', label: 'Тип', items: () => [['none', 'Нет'], ['solid', 'Цвет'], ['gradient', 'Градиент'], ['mesh', 'Сетка цветов'], ['noise', 'Шум'], ['image', 'Картинка']].map(([id, name]) => ({ id, name })), get: () => cur.wallpaper.type, set: (v) => patch({ wallpaper: { type: v } }) });
add('wall', { type: 'chips', label: 'Живая тема +', items: () => [{ id: 'off', name: 'Обычная' }, { id: 'on', name: 'Дышит и плывёт' }], get: () => (cur.wallpaper.live ? 'on' : 'off'),
  set: async (v) => { if (v === 'on' && !(await plusGuard('theme-live', 'live', 'Живая тема'))) return; patch({ wallpaper: { live: v === 'on' } }); } });
add('wall', { type: 'range', label: 'Угол градиента', min: 0, max: 360, step: 5, get: () => cur.wallpaper.angle, set: (v) => patch({ wallpaper: { angle: v } }), fmt: (v) => `${v}°` });
add('wall', { type: 'range', label: 'Затемнение', min: 0, max: 0.8, step: 0.05, get: () => cur.wallpaper.dim, set: (v) => patch({ wallpaper: { dim: v } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('wall', { type: 'image', label: 'Своя картинка' });
// Продукты
add('products', { type: 'chips', label: 'Плеер: обложка', items: () => [['square', 'Квадрат'], ['rounded', 'Скруглённая'], ['circle', 'Круг'], ['vinyl', 'Пластинка'], ['full-bleed', 'Во всю ширину']].map(([id, name]) => ({ id, name })), get: () => cur.layout.player?.artwork, set: (v) => patch({ layout: { player: { artwork: v } } }) });
add('products', { type: 'chips', label: 'Плеер: визуализатор', items: () => [['none', 'Нет'], ['bars', 'Столбики'], ['wave', 'Волна'], ['glow', 'Свечение']].map(([id, name]) => ({ id, name })), get: () => cur.layout.player?.visualizer, set: (v) => patch({ layout: { player: { visualizer: v } } }) });
add('products', { type: 'chips', label: 'Остров: положение', items: () => [['top-left', 'Слева'], ['top-center', 'По центру'], ['top-right', 'Справа']].map(([id, name]) => ({ id, name })), get: () => cur.layout.island?.position, set: (v) => patch({ layout: { island: { position: v } } }) });
add('products', { type: 'chips', label: 'Windows: панель задач', items: () => [['left', 'Слева'], ['center', 'По центру']].map(([id, name]) => ({ id, name })), get: () => cur.layout.windows?.taskbar?.align, set: (v) => patch({ layout: { windows: { taskbar: { align: v } } } }) });
add('products', { type: 'range', label: 'Windows: прозрачность панели', min: 0, max: 1, step: 0.05, get: () => cur.layout.windows?.taskbar?.transparency ?? 0.6, set: (v) => patch({ layout: { windows: { taskbar: { transparency: v } } } }), fmt: (v) => `${Math.round(v * 100)}%` });
add('products', { type: 'toggle', label: 'Windows: рамки акцентом', get: () => !!cur.layout.windows?.accentBorders, set: (v) => patch({ layout: { windows: { accentBorders: v } } }) });
add('products', { type: 'chips', label: 'Лаунчер: колонки', items: () => [3, 4, 5].map((n) => ({ id: String(n), name: String(n) })), get: () => String(cur.layout.launcher?.columns ?? 4), set: (v) => patch({ layout: { launcher: { columns: Number(v) } } }) });
add('products', { type: 'toggle', label: 'Лаунчер: подписи иконок', get: () => cur.layout.launcher?.iconLabels !== false, set: (v) => patch({ layout: { launcher: { iconLabels: v } } }) });
add('products', { type: 'chips', label: 'Клавиатура: клавиши', items: () => [['frost', 'Иней'], ['glass', 'Стекло'], ['solid', 'Плотные'], ['metal', 'Металл'], ['flat', 'Плоские'], ['outline', 'Контур']].map(([id, name]) => ({ id, name })), get: () => cur.layout.keyboard?.keyStyle, set: (v) => patch({ layout: { keyboard: { keyStyle: v } } }) });
add('mine', { type: 'mine', label: 'Мои темы' });
void opt;

/* ---------- отрисовка панелей ---------- */
const panesEl = $('[data-panes]');
$('[data-tabs]').innerHTML = TABS.map(([id, n], i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="pane-${id}" tabindex="${i ? -1 : 0}" data-tab="${id}" aria-selected="${i === 0}">${n}</button>`).join('');
panesEl.innerHTML = TABS.map(([id], i) => `<div class="studio__pane" role="tabpanel" id="pane-${id}" aria-labelledby="tab-${id}" data-pane="${id}" ${i ? 'hidden' : ''}>${C.map((c, ci) => c.pane === id ? ctlHtml(c, ci) : '').join('')}</div>`).join('');
(P.fontPairs || []).forEach((p) => ensureFonts({ typography: p }));

function ctlHtml(c, i) {
  const lab = `<div class="ctl__label"><span>${esc(c.label)}</span><b data-out="${i}"></b></div>`;
  switch (c.type) {
    case 'opts': return `<div class="ctl">${lab}<div class="opt-grid">${c.items().map((it) => `<button type="button" class="opt" data-c="${i}" data-v="${esc(it.id)}" aria-pressed="false">${it.font ? `<span class="opt__font" style="font-family:'${esc(it.font)}',system-ui">Аа Morphix</span>` : ''}${it.shape ? `<span class="opt__shape"><i style="border-radius:${it.shape.radius.md}px"></i><i style="border-radius:${it.shape.radius.pill}px"></i></span>` : ''}<span${it.textFont ? ` style="font-family:'${esc(it.textFont)}',system-ui"` : ''}>${esc(it.name)}</span>${it.hint ? `<small${it.textFont ? ` style="font-family:'${esc(it.textFont)}',system-ui"` : ''}>${esc(it.hint)}</small>` : ''}</button>`).join('')}</div></div>`;
    case 'chips': return `<div class="ctl">${lab}<div class="chips">${c.items().map((it) => `<button type="button" class="chip" data-c="${i}" data-v="${esc(it.id)}" aria-pressed="false">${esc(it.name)}</button>`).join('')}</div></div>`;
    case 'range': return `<div class="ctl">${lab}<div class="range-row"><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" data-c="${i}" aria-label="${esc(c.label)}"><output data-val="${i}"></output></div></div>`;
    case 'select': return `<label class="ctl"><div class="ctl__label"><span>${esc(c.label)}</span></div><select class="select" data-c="${i}" data-sel></select></label>`;
    case 'toggle': return `<label class="switch"><span>${esc(c.label)}</span><input type="checkbox" data-c="${i}"></label>`;
    case 'button': return `<div><button type="button" class="btn btn--sm" data-c="${i}" data-run>${esc(c.label)}</button></div>`;
    case 'note': return `<p class="ctl__sub">${esc(c.label)}</p>`;
    case 'palettes': return `<div class="ctl">${lab}<div class="palettes">${(P.palettes || []).map((p) => `<button type="button" class="pal" data-pal="${esc(p.id)}" title="${esc(p.name)}" aria-label="Палитра ${esc(p.name)}">${[p.colors[0], p.colors[4], p.colors[5]].map((x) => `<i style="background:${x}"></i>`).join('')}</button>`).join('')}</div></div>`;
    case 'colors': return `<div class="ctl">${lab}<div class="color-rows">${COLORS.map(([k, n]) => `<div class="color-row"><input type="color" data-color="${k}" aria-label="${n}: пипетка"><label for="hex-${k}">${n}</label><input class="input" id="hex-${k}" data-hex="${k}" maxlength="7" spellcheck="false"></div>`).join('')}</div></div>`;
    case 'contrast': return `<div class="ctl">${lab}<div class="contrast" data-contrast></div></div>`;
    case 'image': return `<div class="ctl">${lab}<label class="drop" data-drop>Перетащи картинку или <u>выбери файл</u> (до 1,5 МБ)<input type="file" accept="image/*" data-img class="sr"></label><button class="chip" type="button" data-img-clear>Убрать картинку</button></div>`;
    case 'ownfont': return `<div class="ctl">${lab}<label class="drop" data-font-drop>Перетащи шрифт или <u>выбери файл</u> — он останется на этом устройстве<input type="file" accept=".ttf,.otf,.woff,.woff2" data-font-file class="sr"></label><div class="own-fonts" data-own-fonts></div></div>`;
    case 'mine': return `<div class="ctl">${lab}<div class="mine" data-mine></div><p class="ctl__sub">Живут только в этом браузере. Хочешь перенести — скачай файл или скопируй код.</p></div>`;
    default: return '';
  }
}

function syncPanes() {
  C.forEach((c, i) => {
    if (c.type === 'opts' || c.type === 'chips') {
      const v = c.get();
      panesEl.querySelectorAll(`[data-c="${i}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      const o = panesEl.querySelector(`[data-out="${i}"]`);
      const on = panesEl.querySelector(`[data-c="${i}"][aria-pressed="true"]`);
      if (o) o.textContent = (on?.querySelector(':scope > span:not(.opt__font):not(.opt__shape)') || on)?.textContent.trim().slice(0, 30) || (v == null ? '' : 'своё');
    } else if (c.type === 'range') {
      const el = panesEl.querySelector(`[data-c="${i}"]`);
      const v = Number(c.get()) || 0;
      if (document.activeElement !== el) el.value = v;
      panesEl.querySelector(`[data-val="${i}"]`).textContent = c.fmt ? c.fmt(v) : v;
    } else if (c.type === 'select') {
      const el = panesEl.querySelector(`[data-c="${i}"]`);
      el.innerHTML = c.items().map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('');
      el.value = c.get() ?? '';
    } else if (c.type === 'toggle') panesEl.querySelector(`[data-c="${i}"]`).checked = !!c.get();
  });
  for (const [k] of COLORS) {
    const hex = panesEl.querySelector(`[data-hex="${k}"]`);
    if (document.activeElement !== hex) { hex.value = cur.colors[k]; hex.classList.remove('is-bad'); }
    panesEl.querySelector(`[data-color="${k}"]`).value = cur.colors[k].toLowerCase();
  }
  const c = cur.colors;
  const pairs = [['Текст / фон', c.text, c.background, 4.5], ['Текст / поверхность', c.text, c.surface, 4.5], ['Вторичный / фон', c.textMuted, c.background, 3], ['Акцент / фон', c.accent, c.background, 3]];
  panesEl.querySelector('[data-contrast]').innerHTML = pairs.map(([n, a, b, min]) => { const r = contrast(a, b) || 0; return `<span class="${r >= min ? 'ok' : 'bad'}">${n} <b>${r.toFixed(1)}</b></span>`; }).join('');
  panesEl.querySelectorAll('[data-pal]').forEach((b) => { const p = P.palettes.find((x) => x.id === b.dataset.pal); b.setAttribute('aria-pressed', String(p.colors.every((x, i) => x.toUpperCase() === c[COLORS[i][0]].toUpperCase()))); });
  drawMine();
  drawOwnFonts();
}

/** Свои шрифты: строка на шрифт — образец его же начертанием, куда применить, удалить. */
function drawOwnFonts() {
  const el = panesEl.querySelector('[data-own-fonts]');
  if (!el) return;
  const ty = cur.typography;
  el.innerHTML = ownFonts.list.map((n) => {
    const on = (k) => String(k === 'all' ? ty.display === n && ty.text === n : k === 'display' ? ty.display === n && ty.text !== n : ty.text === n && ty.display !== n);
    return `<div class="own-font" data-font="${esc(n)}"><b style="font-family:'${esc(n)}',system-ui">${esc(n)}</b><div class="chips">${[['display', 'Заголовки'], ['text', 'Текст'], ['all', 'Везде']].map(([k, l]) => `<button type="button" class="chip" data-font-use="${k}" aria-pressed="${on(k)}">${l}</button>`).join('')}<button type="button" class="chip" data-font-del>Удалить</button></div></div>`;
  }).join('');
}
async function addOwnFont(file) {
  try {
    const name = await ownFonts.add(file);
    patch({ typography: { pair: 'custom', display: name } });
    toast(`Поставил шрифт «${name}» в заголовки`);
  } catch (e) { toast(e.message); }
}
ownFonts.restore().then((l) => { if (l.length) drawOwnFonts(); });

function drawMine() {
  const el = panesEl.querySelector('[data-mine]');
  const list = myThemes.list();
  el.innerHTML = list.length ? list.map((t) => `<div class="mine__item" data-id="${esc(t.meta.id)}"><span class="mine__sprite">${crystal(t, { size: 32, label: false })}</span><b>${esc(t.meta.name)}</b><span class="mine__btns">
    <button class="icon-btn" type="button" data-mine-act="open" title="Открыть" aria-label="Открыть"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19h3.5L19 8.5 15.5 5 5 15.5z"/></svg></button>
    <button class="icon-btn" type="button" data-mine-act="dup" title="Дублировать" aria-label="Дублировать"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg></button>
    <button class="icon-btn" type="button" data-mine-act="del" title="Удалить" aria-label="Удалить"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button></span></div>`).join('')
    : '<p class="tiny">Тут пока пусто. Сохрани тему — она появится здесь.</p>';
}

/* ---------- превью ---------- */
const stage = $('[data-stage]');
$('[data-legend]').innerHTML = ['windows', 'launcher', 'player', 'keyboard', 'island'].map((k) => `<span>${mark(k)}${esc(PRODUCTS[k].name)}</span>`).join('');
function pop() {
  stage.querySelectorAll('.fit__in > .mk').forEach((m, i) => { m.classList.remove('is-pop'); void m.offsetWidth; m.style.animationDelay = `${i * 70}ms`; m.classList.add('is-pop'); });
}
let hashTimer = 0;
function draw() {
  scopeTheme(cur, stage);
  stage.style.setProperty('--dim', String(cur.wallpaper.dim || 0));
  stage.querySelectorAll('[data-k]').forEach((h) => update(h, h.dataset.k, cur));
  const nameEl = $('[data-name]');
  if (document.activeElement !== nameEl) nameEl.value = cur.meta.name;
  $('[data-sw]').innerHTML = crystal(cur, { size: 48, label: false });
  $('[data-sprite-id]').innerHTML = `<code class="px-code">${crystalCode(cur)}</code>`;
  $('[data-code]').value = themeCode(cur);
  syncPanes();
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => { try { history.replaceState(null, '', `#code=${themeCode(cur)}`); } catch { /* длинный код */ } }, 400);
}

/* ---------- события ---------- */
const studioTabs = [...document.querySelectorAll('[data-tab]')];
$('[data-tabs]').setAttribute('aria-label', 'Настройки темы');
$('[data-tabs]').addEventListener('keydown', e => {
  const i = studioTabs.indexOf(e.target);
  if (i < 0) return;
  const next = { ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:studioTabs.length-1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  const tab = studioTabs[(next+studioTabs.length)%studioTabs.length];
  tab.focus();
  tab.click();
});
$('[data-tabs]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  studioTabs.forEach(tab => {
    tab.setAttribute('aria-selected', String(tab === b));
    tab.tabIndex = tab === b ? 0 : -1;
  });
  const bar = b.parentElement;
  bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth)/2;
  document.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== b.dataset.tab; });
});
panesEl.addEventListener('click', (e) => {
  const pal = e.target.closest('[data-pal]');
  if (pal) { const p = P.palettes.find((x) => x.id === pal.dataset.pal); commit(mergeTheme(cur, { colors: themeFromPalette(p).colors })); return; }
  const run = e.target.closest('[data-run]');
  if (run) { C[run.dataset.c].run(); return; }
  const b = e.target.closest('button[data-c][data-v]');
  if (b) { C[b.dataset.c].set(b.dataset.v); return; }
  if (e.target.closest('[data-img-clear]')) { patch({ wallpaper: { type: 'gradient', image: '' } }); return; }
  const fu = e.target.closest('[data-font-use]');
  if (fu) {
    const n = fu.closest('[data-font]').dataset.font, k = fu.dataset.fontUse, ty = cur.typography;
    const pr = (P.fontPairs || []).find((p) => p.id === ty.pair) || (P.fontPairs || [])[0];
    const display = k === 'text' ? (ty.display === n ? pr.display : ty.display) : n;
    const text = k === 'display' ? (ty.text === n ? pr.text : ty.text) : n;
    patch({ typography: { pair: 'custom', display, text } });
    return;
  }
  const fd = e.target.closest('[data-font-del]');
  if (fd) {
    const n = fd.closest('[data-font]').dataset.font, ty = cur.typography;
    const pr = (P.fontPairs || []).find((p) => p.display === ty.display || p.text === ty.text) || P.fontPairs[0];
    ownFonts.remove(n).then(() => {
      if (ty.display === n || ty.text === n) patch({ typography: { pair: pr.id, display: ty.display === n ? pr.display : ty.display, text: ty.text === n ? pr.text : ty.text } });
      else drawOwnFonts();
      toast(`Убрал шрифт «${n}»`);
    });
    return;
  }
  const m = e.target.closest('[data-mine-act]');
  if (m) {
    const id = m.closest('[data-id]').dataset.id;
    const t = myThemes.list().find((x) => x.meta.id === id);
    if (!t) return;
    if (m.dataset.mineAct === 'open') { commit(structuredClone(t)); toast(`Открыл «${t.meta.name}»`); }
    if (m.dataset.mineAct === 'dup') { const d = structuredClone(t); d.meta.name = `${t.meta.name} (копия)`.slice(0, 48); d.meta.id = `${t.meta.id}-${Date.now().toString(36)}`.slice(0, 48); myThemes.save(d); drawMine(); }
    if (m.dataset.mineAct === 'del') { myThemes.remove(id); drawMine(); toast('Убрал из «Моих тем»'); }
  }
});
let rangeStart = null;
panesEl.addEventListener('input', (e) => {
  const el = e.target;
  if (el.matches('input[type="range"][data-c]')) {
    if (!rangeStart) { rangeStart = cur; }
    const c = C[el.dataset.c];
    cur = strip(mergeTheme(cur, {}));
    c.set(Number(el.value));
    undo.pop(); // одно перетаскивание — один шаг отмены
  }
  if (el.matches('[data-color]')) commit(mergeTheme(cur, { colors: { [el.dataset.color]: el.value.toUpperCase() } }));
  if (el.matches('[data-hex]')) {
    let v = el.value.trim(); if (!v.startsWith('#')) v = `#${v}`;
    const ok = /^#[0-9a-f]{6}$/i.test(v);
    el.classList.toggle('is-bad', !ok);
    if (ok) commit(mergeTheme(cur, { colors: { [el.dataset.hex]: v.toUpperCase() } }));
  }
});
panesEl.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('input[type="range"][data-c]') && rangeStart) { undo.push(rangeStart); rangeStart = null; }
  if (el.matches('select[data-c]')) C[el.dataset.c].set(el.value);
  if (el.matches('input[type="checkbox"][data-c]')) C[el.dataset.c].set(el.checked);
  if (el.matches('[data-img]') && el.files[0]) readImage(el.files[0]);
  if (el.matches('[data-font-file]') && el.files[0]) { addOwnFont(el.files[0]); el.value = ''; }
});
const drop = panesEl.querySelector('[data-drop]');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('is-over'); if (e.dataTransfer.files[0]) readImage(e.dataTransfer.files[0]); });
const fdrop = panesEl.querySelector('[data-font-drop]');
fdrop.addEventListener('dragover', (e) => { e.preventDefault(); fdrop.classList.add('is-over'); });
fdrop.addEventListener('dragleave', () => fdrop.classList.remove('is-over'));
fdrop.addEventListener('drop', (e) => { e.preventDefault(); fdrop.classList.remove('is-over'); if (e.dataTransfer.files[0]) addOwnFont(e.dataTransfer.files[0]); });
function readImage(file) {
  if (!file.type.startsWith('image/')) { toast('Такой файл не открою — нужна картинка'); return; }
  if (file.size > 1.5 * 1024 * 1024) { toast('Картинка тяжелее 1,5 МБ — уменьши её'); return; }
  const r = new FileReader();
  r.onload = () => { patch({ wallpaper: { type: 'image', image: r.result, dim: Math.max(cur.wallpaper.dim, 0.2) } }); toast('Обои на месте. С картинкой код выйдет длинным — лучше скачай файл.'); };
  r.readAsDataURL(file);
}

$('[data-name]').addEventListener('change', (e) => {
  const name = e.target.value.trim().slice(0, 48) || 'Своя тема';
  commit(mergeTheme(cur, { meta: { name, id: cur.meta.id === 'morphix' || catalog.byId[cur.meta.id] ? `my-${slug(name)}` : cur.meta.id } }));
});

document.querySelector('.studio__main').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'undo') { if (undo.length) { cur = undo.pop(); draw(); } else toast('Отменять нечего'); }
  if (act === 'photo') { // фото → тема, прямо в браузере: картинка никуда не загружается
    const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const bmp = await createImageBitmap(f), k = Math.min(1, 320 / Math.max(bmp.width, bmp.height));
        const cv = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(bmp.width * k)), height: Math.max(1, Math.round(bmp.height * k)) });
        const g = cv.getContext('2d'); g.drawImage(bmp, 0, 0, cv.width, cv.height);
        const { theme, roles } = themeFromPixels(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { name: f.name.replace(/.[^.]+$/, '').slice(0, 40) });
        theme.layout = structuredClone(cur.layout); commit(theme); pop();
        toast(`Фон взял из ${roles.background.share} % снимка, акцент — из ${roles.accent.share} %. Фото никуда не улетело, оно только у тебя`);
      } catch (err) { toast(String(err.message || err).replace('[morph] ', '')); }
    };
    inp.click();
  }
  if (act === 'random') { const r = randomTheme(Date.now()); r.layout = structuredClone(cur.layout); commit(r); pop(); }
  if (act === 'reset') { commit(base()); toast('Вернул фирменную тему'); }
  if (act === 'download') { downloadTheme(cur); toast('Скачал файл .morphix.json'); }
  if (act === 'save') {
    const t = structuredClone(cur);
    if (catalog.byId[t.meta.id] || t.meta.id === 'custom') t.meta.id = `my-${slug(t.meta.name)}`.slice(0, 48);
    cur = strip(t);
    toast(myThemes.save(cur) ? `Сохранил «${cur.meta.name}» в «Мои темы»` : 'Браузер не дал сохранить — скачай файл');
    draw();
  }
  if (act === 'copy-code') { await copyText(themeCode(cur)); toast('Скопировал код темы'); }
  if (act === 'copy-link') { await copyText(`${location.origin}${location.pathname}#code=${themeCode(cur)}`); toast('Скопировал ссылку'); }
  if (act === 'import-code') {
    try { commit(importCode($('[data-import]').value)); $('[data-import]').value = ''; toast('Открыл тему из кода'); }
    catch { toast('Код какой-то кривой — скопируй его целиком, он начинается с mx1.'); }
  }
  if (act === 'site') { setSiteTheme(cur); toast('Поставил тему на сайт'); }
  if (act === 'mix') {
    const t = Number($('[data-mix-t]').value) / 100;
    const A = catalog.byId[$('[data-mix-a]').value], B = catalog.byId[$('[data-mix-b]').value];
    if (A && B) { commit(mixTheme(A, B, t)); pop(); }
  }
});
$('[data-file]').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try { const t = normalize(JSON.parse(await f.text())); if (!t.colors?.background) throw new Error(); commit(t); toast(`Открыл «${t.meta.name}»`); }
  catch { toast('Не смог прочитать файл. Нужен .morphix.json'); }
  e.target.value = '';
});
const mixA = $('[data-mix-a]'), mixB = $('[data-mix-b]');
const opts = catalog.themes.map((t) => `<option value="${esc(t.meta.id)}">${esc(t.meta.name)}</option>`).join('');
mixA.innerHTML = opts; mixB.innerHTML = opts;
mixA.value = 'morphix'; mixB.value = catalog.byId['sunset-vinyl'] ? 'sunset-vinyl' : catalog.themes.at(-1).meta.id;
$('[data-mix-t]').addEventListener('input', (e) => { const v = Number(e.target.value); $('[data-mix-out]').textContent = `${100 - v} / ${v}`; });
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input, textarea')) { e.preventDefault(); if (undo.length) { cur = undo.pop(); draw(); } }
});

/* ---------- старт: код из ссылки или фирменная ---------- */
const fromHash = /code=(mx1\.[A-Za-z0-9_-]+)/.exec(location.hash);
if (fromHash) { try { cur = strip(importCode(fromHash[1])); } catch { toast('Код в ссылке сломан, открыл фирменную тему'); } }
draw();
