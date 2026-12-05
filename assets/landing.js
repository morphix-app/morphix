// Лендинг: живая сцена «одна тема — все устройства», продукты, интерактивная кастомизация,
// галерея тем, расписание день/ночь, скачивание.
import { initShell, reduceMotion, toast } from './shell.js';
import {
  normalize, mergeTheme, setSiteTheme, getSiteTheme, loadPresets, scopeTheme, themeFromPalette, scheduleTheme,
  studioLink, esc, ensureFonts, MOTION_STYLES, favs
} from './core.js';
import { crystal, crystalCode } from '../vendor/morphix/morph.js';
import { PRODUCTS, mount, update, render, mark } from './mockups.js';
import { cardHtml, hydrateCards, bindFavs } from './cards.js';
import { renderRarities } from './sprites.js';

const catalog = await initShell('index');
renderRarities(document.querySelector('[data-rarities]'));
const T = (id) => catalog.byId[id] || catalog.themes[0];
const merge = (a, b) => normalize(mergeTheme(a, b));

/* ---------- сцена героя ---------- */
const STAGE_W = 1200, STAGE_H = 690;
const PLACE = [
  // kind, left, top, scale, z
  ['island', 412, 14, 0.86, 3],
  ['windows', 286, 140, 1, 1],
  ['player', 26, 176, 0.84, 2],
  ['launcher', 952, 20, 0.8, 2],
  ['keyboard', 744, 470, 0.8, 4]
];
const stageEl = document.querySelector('[data-stage]');
const STAGE_THEMES = ['morphix', 'cassette', 'paper', 'sunset-vinyl', 'sage', 'graphite', 'forest', 'crt-amber', 'arctic'].filter((id) => catalog.byId[id]);
let stageTheme = T('morphix');

function drawStage(t) {
  stageEl.innerHTML = `<div class="fit" data-w="${STAGE_W}" style="aspect-ratio:${STAGE_W}/${STAGE_H}"><div class="fit__in" style="width:${STAGE_W}px;height:${STAGE_H}px"><div class="stage-canvas">
    ${PLACE.map(([k, x, y, s, z]) => `<div class="stage-item" style="left:${x}px;top:${y}px;width:${PRODUCTS[k].w}px;height:${PRODUCTS[k].h}px;transform:scale(${s});z-index:${z}">${render(k, t)}</div>`).join('')}
  </div></div></div>`;
  const fit = stageEl.querySelector('.fit');
  const resize = () => fit.style.setProperty('--s', (fit.clientWidth / STAGE_W).toFixed(4));
  resize();
  new ResizeObserver(resize).observe(fit);
}
function setStage(t) {
  stageTheme = t;
  const layoutKey = JSON.stringify(t.layout);
  if (stageEl.dataset.lk !== layoutKey) { drawStage(t); stageEl.dataset.lk = layoutKey; }
  scopeTheme(t, stageEl);
  document.querySelector('[data-stage-name]').textContent = t.meta.name;
  document.querySelector('[data-stage-code]').textContent = crystalCode(t);
  document.querySelector('[data-stage-cr]').innerHTML = crystal(t, { size: 40, label: false });
  document.querySelectorAll('[data-stage-chips] .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === t.meta.id)));
}
const chipsEl = document.querySelector('[data-stage-chips]');
chipsEl.innerHTML = STAGE_THEMES.map((id) => `<button class="chip chip--cr" type="button" data-id="${id}" aria-pressed="false" title="${esc(T(id).meta.name)}" aria-label="Тема ${esc(T(id).meta.name)}">${crystal(T(id), { size: 30, label: false })}</button>`).join('');
let auto = !reduceMotion();
chipsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  auto = false;
  setStage(T(b.dataset.id));
});
setStage(stageTheme);
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stageEl);
setInterval(() => {
  if (!auto || !visible || document.hidden || document.documentElement.classList.contains('mx-off')) return;
  const i = STAGE_THEMES.indexOf(stageTheme.meta.id);
  setStage(T(STAGE_THEMES[(i + 1) % STAGE_THEMES.length]));
}, 4200);

/* ---------- продукты ---------- */
const prodEl = document.querySelector('[data-products]');
const ORDER = [['windows', 'pcard--wide'], ['player', 'pcard--wide'], ['island', ''], ['launcher', ''], ['keyboard', '']];
prodEl.innerHTML = ORDER.map(([k, cls]) => `
  <article class="pcard pcard--${k} ${cls}" data-reveal>
    <div class="pcard__view" data-pview="${k}"></div>
    <div class="pcard__body">
      <div class="pcard__title">${mark(k)}<h3>${esc(PRODUCTS[k].full)}</h3></div>
      <p>${esc(PRODUCTS[k].about)}</p>
    </div>
  </article>`).join('');
const drawProducts = () => prodEl.querySelectorAll('[data-pview]').forEach((host) => update(host, host.dataset.pview, getSiteTheme()));
drawProducts();
document.addEventListener('mx:theme', drawProducts);

/* ---------- кастомизация ---------- */
const presets = await loadPresets();
const cState = { palette: 'ice', material: 'frost', shape: 'balanced', pair: 'unbounded-manrope', motion: 'snappy', wallpaper: 'frost' };
let cTheme = T('morphix');
const ctlEl = document.querySelector('[data-custom-controls]');
const viewEl = document.querySelector('[data-custom-view]');
const MOTION_HINT = { calm: 'мягко и неспешно', snappy: 'быстро, без отскока', bouncy: 'с лёгкой пружиной', none: 'мгновенно' };

function chipGroup(key, items, label) {
  return `<div class="ctl"><div class="ctl__label"><span>${label}</span><b data-cur="${key}"></b></div>
    <div class="chips" data-group="${key}">${items.map((it) => `<button type="button" class="chip" data-v="${esc(it.id)}" aria-pressed="false"${it.style ? ` style="${it.style}"` : ''}>${esc(it.name)}</button>`).join('')}</div></div>`;
}
const pals = presets.palettes || [];
ctlEl.innerHTML = `
  <div class="ctl"><div class="ctl__label"><span>Палитра</span><b data-cur="palette"></b></div>
    <div class="palettes" data-group="palette">${pals.map((p) => `<button type="button" class="pal" data-v="${esc(p.id)}" aria-pressed="false" title="${esc(p.name)}" aria-label="Палитра ${esc(p.name)}">${[p.colors[0], p.colors[4], p.colors[5]].map((c) => `<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div></div>
  ${chipGroup('material', (presets.materials || []).map((m) => ({ id: m.id, name: m.name })), 'Материал')}
  ${chipGroup('shape', (presets.shapes || []).map((m) => ({ id: m.id, name: m.name })), 'Форма')}
  ${chipGroup('pair', (presets.fontPairs || []).map((p) => ({ id: p.id, name: p.display, style: `font-family:'${p.display}',system-ui` })), 'Шрифты')}
  ${chipGroup('motion', Object.entries(presets.motionStyles || MOTION_STYLES).map(([id, m]) => ({ id, name: m.name })), 'Анимации')}
  ${chipGroup('wallpaper', (presets.wallpapers || []).filter((w) => w.id !== 'image').map((w) => ({ id: w.id, name: w.name })), 'Обои')}`;
(presets.fontPairs || []).forEach((p) => ensureFonts({ typography: p }));

function buildCustom() {
  const pal = pals.find((p) => p.id === cState.palette) || pals[0];
  let t = pal ? themeFromPalette(pal, { id: 'custom', name: 'Моя тема' }) : normalize({});
  const mat = (presets.materials || []).find((m) => m.id === cState.material);
  const shp = (presets.shapes || []).find((m) => m.id === cState.shape);
  const ms = (presets.motionStyles || MOTION_STYLES)[cState.motion];
  const wp = (presets.wallpapers || []).find((w) => w.id === cState.wallpaper);
  const patch = {
    material: mat?.material || {},
    geometry: shp ? { radius: shp.radius, iconShape: shp.iconShape } : {},
    typography: { pair: cState.pair, display: undefined, text: undefined },
    motion: ms ? { style: cState.motion, speed: ms.speed, easing: ms.easing, spring: ms.spring } : {},
    wallpaper: wp?.wallpaper ? { colors: [], angle: 180, dim: 0, blur: 0, ...wp.wallpaper } : { type: 'none' },
    layout: structuredClone(T('morphix').layout)
  };
  const fp = (presets.fontPairs || []).find((p) => p.id === cState.pair);
  if (fp) patch.typography = { pair: fp.id, display: fp.display, text: fp.text };
  t = merge(t, patch);
  if (shp) t.layout.launcher = { ...t.layout.launcher, iconShape: shp.iconShape };
  t.meta = { ...t.meta, id: 'custom', name: 'Моя тема' };
  return t;
}
function syncCustomUi() {
  ctlEl.querySelectorAll('[data-group]').forEach((g) => {
    const key = g.dataset.group;
    g.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === cState[key])));
    const cur = g.querySelector(`[data-v="${CSS.escape(cState[key])}"]`);
    const out = ctlEl.querySelector(`[data-cur="${key}"]`);
    if (out) out.textContent = key === 'motion' ? `${cur?.textContent || ''} — ${MOTION_HINT[cState.motion] || ''}` : (cur?.getAttribute('title') || cur?.textContent || '');
  });
}
function drawCustom(pop = false) {
  cTheme = buildCustom();
  if (!viewEl.children.length) viewEl.innerHTML = '<div class="v-player"></div><div class="v-launcher"></div><div class="v-keyboard"></div>';
  scopeTheme(cTheme, viewEl);
  for (const k of ['player', 'launcher', 'keyboard']) update(viewEl.querySelector(`.v-${k}`), k, cTheme);
  if (pop && !reduceMotion()) viewEl.querySelectorAll('.fit__in > .mk').forEach((m, i) => { m.classList.remove('is-pop'); void m.offsetWidth; m.style.animationDelay = `${i * 60}ms`; m.classList.add('is-pop'); });
  document.querySelector('[data-custom-studio]').href = studioLink(cTheme);
  const pal = pals.find((p) => p.id === cState.palette);
  document.querySelector('[data-custom-summary]').textContent = `${pal?.name || ''} · ${cTheme.typography.display} и ${cTheme.typography.text}`;
  syncCustomUi();
}
ctlEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (!b) return;
  const key = b.closest('[data-group]').dataset.group;
  cState[key] = b.dataset.v;
  drawCustom(key === 'motion' || key === 'shape');
});
document.querySelector('[data-custom-site]').addEventListener('click', () => { setSiteTheme(cTheme); toast('Поставил тему на сайт'); });
drawCustom();

/* ---------- галерея ---------- */
const galEl = document.querySelector('[data-gallery]');
const tabsEl = document.querySelector('[data-gallery-tabs]');
document.querySelector('[data-theme-count]').textContent = String(catalog.themes.length);
let gFilter = 'all';
const groupName = Object.fromEntries(catalog.groups.map((g) => [g.id, g.name]));
tabsEl.innerHTML = [['all', 'Все'], ...catalog.groups.filter((g) => catalog.themes.some((t) => t.group === g.id)).map((g) => [g.id, g.name]), ['fav', 'Избранное']]
  .map(([id, name]) => `<button class="chip" type="button" role="tab" data-g="${id}" aria-pressed="${id === 'all'}">${esc(name)}</button>`).join('');
function drawGallery() {
  const list = gFilter === 'all' ? catalog.themes : gFilter === 'fav' ? catalog.themes.filter((t) => favs.has(t.meta.id)) : catalog.themes.filter((t) => t.group === gFilter);
  let html = '';
  if (gFilter === 'all') {
    for (const g of catalog.groups) {
      const items = list.filter((t) => t.group === g.id);
      if (!items.length) continue;
      html += `<div class="gallery-group"><b>${esc(g.name)}</b><span>${esc(g.description || '')}</span></div>`;
      html += items.map((t) => cardHtml(t, { meta: groupName[t.group] })).join('');
    }
  } else html = list.map((t) => cardHtml(t, { meta: groupName[t.group] })).join('') || '<p class="empty">Тут пока пусто. Отметь темы звёздочкой — соберутся здесь.</p>';
  galEl.innerHTML = html;
  hydrateCards(galEl, (id) => catalog.byId[id]);
}
tabsEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]');
  if (!b) return;
  gFilter = b.dataset.g;
  tabsEl.querySelectorAll('[data-g]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  drawGallery();
});
galEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-apply]');
  if (!b) return;
  const id = b.closest('.tcard').dataset.id;
  setSiteTheme(catalog.byId[id]);
  galEl.querySelectorAll('.tcard').forEach((c) => c.classList.toggle('is-current', c.dataset.id === id));
  toast(`Готово, теперь у тебя «${catalog.byId[id].meta.name}».`);
});
bindFavs(galEl, () => { if (gFilter === 'fav') drawGallery(); });
drawGallery();

/* ---------- AI примеры ---------- */
const EX = ['туманное утро в горах', 'тёплая бумага и кофе', 'ночной город после дождя', 'северное сияние'];
document.querySelector('[data-ai-examples]').innerHTML = EX.map((p) => `<a class="chip" href="./ai.html#p=${encodeURIComponent(p)}">${esc(p)}</a>`).join('') + '<a class="btn btn--sm" href="./ai.html">Открыть генератор</a>';

/* ---------- расписание ---------- */
const sRange = document.querySelector('[data-sched-range]');
const sView = document.querySelector('[data-sched-view]');
sView.innerHTML = '<div class="v-island"></div><div class="v-windows"></div><div class="v-launcher"></div>';
const SCHED = { mode: 'daytime', day: 'friend-morning', night: 'morphix' };
let lastSched = '';
function drawSched() {
  const min = Number(sRange.value);
  const d = new Date(); d.setHours(Math.floor(min / 60), min % 60, 0, 0);
  const t = scheduleTheme(catalog.themes, SCHED, d) || T('morphix');
  const hh = String(Math.floor(min / 60)).padStart(2, '0'), mm = String(min % 60).padStart(2, '0');
  document.querySelector('[data-sched-time]').textContent = `${hh}:${mm}`;
  const day = t.meta.id === SCHED.day;
  document.querySelector('[data-sched-state]').innerHTML = `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${day ? '<circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v2M12 18.5v2M20.5 12h-2M5.5 12h-2M18 6l-1.4 1.4M7.4 16.6 6 18M18 18l-1.4-1.4M7.4 7.4 6 6"/>' : '<path d="M18.5 14.5A7 7 0 0 1 9.5 5.5a7 7 0 1 0 9 9z"/>'}</svg>${day ? 'День' : 'Ночь'} — тема «${esc(t.meta.name)}»`;
  if (lastSched === t.meta.id) return;
  lastSched = t.meta.id;
  scopeTheme(t, sView);
  for (const k of ['island', 'windows', 'launcher']) update(sView.querySelector(`.v-${k}`), k, t);
}
sRange.addEventListener('input', drawSched);
drawSched();
