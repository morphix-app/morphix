// Hub: каталог тем с группами, фильтрами, сортировкой, избранным и страницей темы (#t=<id>).
// Источник — копия тем внутри сайта; если доступен сервис Hub, к каталогу молча добавляется «Сообщество».
import { initShell, toast, reveal } from './shell.js';
import {
  normalize, setSiteTheme, getSiteTheme, serviceApi, fetchJson, favs, esc, swatch, tagLabel, MATERIAL_RU,
  downloadTheme, themeCode, studioLink, copyText, contrast, isDark, scopeTheme, loadPresets
} from './core.js';
import { PRODUCTS, update, mark } from './mockups.js';
import { cardHtml, hydrateCards, bindFavs, spriteTile } from './cards.js';
import { icon } from './icons.js';

const catalog = await initShell('hub');
const presets = await loadPresets();
const themes = [...catalog.themes];
const byId = Object.fromEntries(themes.map((t) => [t.meta.id, t]));
const groups = [...catalog.groups];
const groupName = () => Object.fromEntries(groups.map((g) => [g.id, g.name]));

const els = {
  catalog: document.querySelector('[data-catalog]'), page: document.querySelector('[data-theme-page]'),
  grid: document.querySelector('[data-grid]'), groups: document.querySelector('[data-groups]'),
  q: document.querySelector('[data-q]'), sort: document.querySelector('[data-sort]'), scheme: document.querySelector('[data-scheme]'),
  source: document.querySelector('[data-source]')
};
const state = { group: 'all', q: '', sort: 'order', scheme: 'all' };
const isDarkT = (t) => isDark(t.colors.background);

function drawGroups() {
  const items = [['all', 'Все', themes.length], ...groups.map((g) => [g.id, g.name, themes.filter((t) => t.group === g.id).length]).filter(([, , n]) => n), ['fav', 'Избранное', themes.filter((t) => favs.has(t.meta.id)).length]];
  els.groups.innerHTML = items.map(([id, name, n]) => `<button class="chip" type="button" data-g="${esc(id)}" aria-pressed="${state.group === id}">${esc(name)} <small>${n}</small></button>`).join('');
}

function matches(t) {
  if (state.group === 'fav' && !favs.has(t.meta.id)) return false;
  if (state.group !== 'all' && state.group !== 'fav' && t.group !== state.group) return false;
  if (state.scheme !== 'all' && (state.scheme === 'dark') !== isDarkT(t)) return false;
  if (!state.q) return true;
  const hay = [t.meta.name, t.meta.id, t.meta.description, ...(t.meta.tags || []).map(tagLabel), ...(t.meta.tags || []), t.typography.display, t.typography.text, MATERIAL_RU[t.material.type], groupName()[t.group]].join(' ').toLowerCase();
  return state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

function sorted(list) {
  const l = [...list];
  if (state.sort === 'name') l.sort((a, b) => a.meta.name.localeCompare(b.meta.name, 'ru'));
  else if (state.sort === 'fav') l.sort((a, b) => (favs.has(b.meta.id) - favs.has(a.meta.id)) || a.order - b.order);
  else if (state.sort === 'contrast') l.sort((a, b) => contrast(b.colors.text, b.colors.background) - contrast(a.colors.text, a.colors.background));
  else l.sort((a, b) => a.order - b.order);
  return l;
}

function drawGrid() {
  const list = sorted(themes.filter(matches));
  const gn = groupName();
  els.grid.innerHTML = list.map((t) => cardHtml(t, { href: `#t=${encodeURIComponent(t.meta.id)}`, meta: gn[t.group] || '' })).join('')
    || `<p class="empty">${state.group === 'fav' ? 'Тут пока пусто. Отметь темы звёздочкой — соберутся здесь.' : 'Ничего не нашлось. Попробуй другое слово или сбрось фильтры.'}</p>`;
  hydrateCards(els.grid, (id) => byId[id]);
}

els.groups.addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]');
  if (!b) return;
  state.group = b.dataset.g;
  drawGroups(); drawGrid();
});
els.q.addEventListener('input', () => { state.q = els.q.value.trim(); drawGrid(); });
els.sort.addEventListener('change', () => { state.sort = els.sort.value; drawGrid(); });
els.scheme.addEventListener('change', () => { state.scheme = els.scheme.value; drawGrid(); });
bindFavs(els.grid, () => { drawGroups(); if (state.group === 'fav' || state.sort === 'fav') drawGrid(); });

/* ---------- страница темы ---------- */
const COLOR_RU = [['background', 'Фон'], ['surface', 'Поверхность'], ['text', 'Текст'], ['textMuted', 'Вторичный'], ['accent', 'Акцент'], ['accent2', 'Акцент 2']];
const SHAPE_RU = { circle: 'круг', squircle: 'сквиркл', rounded: 'скруглённый квадрат', square: 'квадрат' };
const DENS_RU = { compact: 'плотно', cozy: 'удобно', roomy: 'просторно' };
const MOTION_RU = { calm: 'спокойно', snappy: 'чётко', bouncy: 'упруго', none: 'без анимаций' };
const WALL_RU = { none: 'без обоев', solid: 'цвет', gradient: 'градиент', mesh: 'сетка цветов', noise: 'шум', image: 'картинка' };
const soundName = (id) => (presets.soundPacks || []).find((p) => p.id === id)?.name || id;

// автор темы из Hub: у подписчика Студии+ — баннер и рамка аватара (только вид)
function authorBlock(a) {
  if (!a?.name) return '';
  const st = a.style || {}, av = a.avatar || {};
  const pic = av.url ? `<img src="${esc(av.url)}" alt="">` : `<span>${esc((av.initials || a.name || '?').slice(0, 2))}</span>`;
  return `<div class="hub-author${st.banner ? ' hub-author--' + esc(st.banner) : ''}"><i class="hub-ava${st.frame ? ' hub-ava--' + esc(st.frame) : ''}">${pic}</i><div><small>Автор</small><b>${esc(a.name)}${a.plus ? ' <em title="Студия+">✦</em>' : ''}</b></div></div>`;
}
function themePage(t) {
  const fav = favs.has(t.meta.id);
  const gn = groupName();
  const ratio = contrast(t.colors.text, t.colors.background);
  const same = themes.filter((x) => x.group === t.group && x.meta.id !== t.meta.id).slice(0, 4);
  els.page.innerHTML = `
    <div class="theme-page__back"><a class="btn btn--sm btn--ghost" href="#">${icon('back')}Все темы</a></div>
    <div class="theme-hero">
      <div class="theme-hero__sprite">${spriteTile(t, 176)}</div>
      <div>
        <span class="eyebrow"><b>${esc(gn[t.group] || 'Тема')}</b> ${esc(isDarkT(t) ? 'тёмная' : 'светлая')}</span>
        <h1 style="margin-top:12px">${esc(t.meta.name)}</h1>
        ${t.meta.description ? `<p class="lead" style="margin-top:12px">${esc(t.meta.description)}</p>` : ''}
        <div class="theme-hero__meta">${(t.meta.tags || []).map((x) => `<span class="chip">${esc(tagLabel(x))}</span>`).join('')}</div>
        ${authorBlock(t.meta.authorCard)}
      </div>
      <div class="theme-hero__actions">
        <button class="btn btn--accent" type="button" data-act="apply">Поставить на сайт</button>
        <a class="btn" href="${esc(studioLink(t))}">${icon('edit')}Открыть в Студии</a>
        <button class="btn" type="button" data-act="download">${icon('download')}Скачать</button>
        <button class="btn" type="button" data-act="fav" aria-pressed="${fav}">${icon('star')}${fav ? 'В избранном' : 'В избранное'}</button>
      </div>
    </div>
    <div class="theme-stage" data-tstage>
      ${['windows', 'player', 'launcher', 'island', 'keyboard'].map((k) => `<div class="v-${k}" data-k="${k}" title="${esc(PRODUCTS[k].full)}"></div>`).join('')}
    </div>
    <div class="stage-legend" aria-hidden="true">${['windows', 'player', 'launcher', 'island', 'keyboard'].map((k) => `<span>${mark(k)}${esc(PRODUCTS[k].name)}</span>`).join('')}</div>
    <div class="colors-row">${COLOR_RU.map(([k, n]) => `<button class="cswatch" type="button" data-hex="${t.colors[k]}" title="Скопировать ${t.colors[k]}"><i style="background:${t.colors[k]}"></i><span>${n}<b>${t.colors[k]}</b></span></button>`).join('')}</div>
    <dl class="theme-specs">
      <div><dt>Материал</dt><dd>${esc(MATERIAL_RU[t.material.type] || t.material.type)}, размытие ${t.material.blur} px</dd></div>
      <div><dt>Шрифты</dt><dd>${esc(t.typography.display)} и ${esc(t.typography.text)}</dd></div>
      <div><dt>Форма</dt><dd>радиус ${t.geometry.radius.lg} px, иконки — ${esc(SHAPE_RU[t.geometry.iconShape] || t.geometry.iconShape)}</dd></div>
      <div><dt>Плотность</dt><dd>${esc(DENS_RU[t.geometry.density] || t.geometry.density)}</dd></div>
      <div><dt>Анимации</dt><dd>${esc(MOTION_RU[t.motion.style] || t.motion.style)}, скорость ×${t.motion.speed}</dd></div>
      <div><dt>Звуки</dt><dd>${esc(soundName(t.sound.pack))}</dd></div>
      <div><dt>Обои</dt><dd>${esc(WALL_RU[t.wallpaper.type] || t.wallpaper.type)}</dd></div>
      <div><dt>Контраст текста</dt><dd>${ratio.toFixed(1)} : 1</dd></div>
    </dl>
    <div class="codebox"><code data-code>${esc(themeCode(t))}</code><button class="btn btn--sm" type="button" data-act="code">${icon('copy')}Скопировать код</button><button class="btn btn--sm btn--ghost" type="button" data-act="link">${icon('link')}Ссылка</button></div>
    ${same.length ? `<div class="section-head" style="margin:56px 0 20px"><span class="eyebrow">Ещё в группе «${esc(gn[t.group] || '')}»</span></div><div class="gallery" data-same>${same.map((x) => cardHtml(x, { href: `#t=${encodeURIComponent(x.meta.id)}`, meta: gn[x.group] || '' })).join('')}</div>` : ''}`;
  const stage = els.page.querySelector('[data-tstage]');
  scopeTheme(t, stage);
  stage.querySelectorAll('[data-k]').forEach((h) => update(h, h.dataset.k, t));
  const sameEl = els.page.querySelector('[data-same]');
  if (sameEl) { hydrateCards(sameEl, (id) => byId[id]); bindFavs(sameEl); }
  els.page.onclick = async (e) => {
    const sw = e.target.closest('[data-hex]');
    if (sw) { await copyText(sw.dataset.hex); toast(`Скопировал ${sw.dataset.hex}`); return; }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'apply') { setSiteTheme(t); toast(`Готово, теперь у тебя «${t.meta.name}»`); }
    if (act === 'download') { downloadTheme(t); toast('Скачал файл темы'); }
    if (act === 'code') { await copyText(themeCode(t)); toast('Скопировал код темы'); }
    if (act === 'link') { await copyText(new URL(studioLink(t), location.href).href); toast('Скопировал ссылку на тему в Студии'); }
    if (act === 'fav') {
      const on = favs.toggle(t.meta.id);
      b.setAttribute('aria-pressed', String(on));
      b.lastChild.textContent = on ? 'В избранном' : 'В избранное';
    }
  };
}

function route() {
  const m = /^#t=(.+)$/.exec(location.hash);
  const id = m ? decodeURIComponent(m[1]) : null;
  const t = id && byId[id];
  els.catalog.hidden = !!t;
  els.page.hidden = !t;
  if (t) {
    themePage(t);
    document.title = `${t.meta.name} — Hub Morphix`;
    scrollTo({ top: 0 });
  } else {
    document.title = 'Hub — темы Morphix';
    drawGroups(); drawGrid();
  }
}
addEventListener('hashchange', route);
route();

/* ---------- сервис Hub (необязательно) ---------- */
const api = await serviceApi();
if (api) {
  try {
    const list = await fetchJson(`${api}/hub/themes?limit=100`, { timeoutMs: 2500 });
    const extra = [];
    for (const e of (list.items || [])) {
      if (!e.price?.free) continue;
      const one = await fetchJson(`${api}/hub/themes/${encodeURIComponent(e.id)}`, { timeoutMs: 2500 }).catch(() => null);
      if (!one?.theme) continue;
      const t = normalize(one.theme);
      if (byId[t.meta.id]) continue;
      t.meta = { ...t.meta, name: e.name || t.meta.name, description: e.description || t.meta.description, author: e.author?.name ? e.author.name + (e.author.plus ? ' ✦' : '') : t.meta.author, authorCard: e.author || null };
      t.group = 'community'; t.order = 1000 + extra.length;
      extra.push(t);
    }
    if (extra.length) {
      groups.push({ id: 'community', name: 'Сообщество' });
      extra.forEach((t) => { themes.push(t); byId[t.meta.id] = t; });
      els.source.textContent = `Темы лежат прямо в сайте, плюс ${extra.length} тем сообщества из Hub`;
      els.source.classList.add('is-on');
      route();
    }
  } catch { /* сервис ответил странно — остаёмся на локальном каталоге */ }
}
