// Макеты продуктов. Каждый нарисован в своём «родном» размере и масштабируется целиком
// (fit-обёртка), поэтому на узких экранах ничего не налезает друг на друга — масштаб
// одинаков для всех элементов. Цвета, материал, радиусы и шрифты — из --mx-*/--mk-* темы,
// раскладка — из layout.<продукт> той же темы.
import { icon } from './icons.js';
import { normalize, scopeTheme, esc } from './core.js';

export const PRODUCTS = {
  player: { name: 'Плеер', full: 'Morphix Плеер', w: 340, h: 470, about: 'Музыка с обложкой, текстом и визуализатором — в цветах темы.' },
  island: { name: 'Остров', full: 'Morphix Остров', w: 440, h: 132, about: 'Динамический остров для Windows: музыка, таймеры, заметки, погода, быстрые запуски и капсула, которую собираешь сам.' },
  windows: { name: 'Windows', full: 'Morphix для Windows', w: 660, h: 410, about: 'Виджеты, обои, панель задач, Пуск, курсоры и звуки в одном стиле. Не понравится — откатишь.' },
  launcher: { name: 'Лаунчер', full: 'Morphix Лаунчер', w: 290, h: 600, about: 'Android-лаунчер: сетка, форма иконок, док, часы.' },
  keyboard: { name: 'Клавиатура', full: 'Morphix Клавиатура', w: 380, h: 250, about: 'Клавиатура для Android: стиль клавиш, отклик, звук.' }
};
export const MARKS = ['morphix', 'player', 'island', 'windows', 'launcher', 'keyboard', 'hub', 'ai', 'id'];
export const mark = (id, cls = '') => `<i class="mark mark--${id} ${cls}" aria-hidden="true"></i>`;

const lay = (t, p) => (t.layout && t.layout[p]) || {};
const pad = (n) => String(n).padStart(2, '0');
const DAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
function now() {
  const d = new Date();
  return { time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, date: `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`, short: `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}` };
}
const TRACK = { title: 'Северный ветер', artist: 'Демо-трек' };

// Обложка — геометрия той же семьи, что и знаки: квадрат, четверть круга, штрих.
const cover = (cls = '') => `<span class="mk-cover ${cls}" aria-hidden="true"><i class="c1"></i><i class="c2"></i></span>`;
const eq = (n = 5) => `<span class="mk-eq" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</span>`;

function player(t) {
  const L = lay(t, 'player');
  const order = (L.controlsOrder || ['shuffle', 'prev', 'play', 'next', 'repeat']).slice(0, 6);
  const art = L.artwork || 'rounded';
  const vis = L.visualizer || 'bars';
  return `
  <div class="mk mk-player mx-panel" data-art="${esc(art)}">
    <div class="mk-bar">${mark('player', 'mk-bar__mark')}<span>Плеер</span><span class="mk-bar__dots"><i></i><i></i><i></i></span></div>
    <div class="mk-player__art">${cover(art === 'vinyl' ? 'is-vinyl' : '')}${vis !== 'none' ? `<span class="mk-vis" data-v="${esc(vis)}">${eq(12)}</span>` : ''}</div>
    <div class="mk-player__meta"><b>${TRACK.title}</b><span>${TRACK.artist}</span></div>
    <div class="mk-progress"><span></span></div>
    <div class="mk-player__times"><span>1:12</span><span>3:08</span></div>
    <div class="mk-player__controls">${order.map((c) => `<span class="mk-btn ${c === 'play' ? 'is-main' : ''}">${icon(c === 'play' ? 'pause' : (c === 'queue' || c === 'lyrics') ? 'notes' : c)}</span>`).join('')}</div>
  </div>`;
}

function islandCapsule(compact = false) {
  return `<div class="mk-island ${compact ? 'is-compact' : ''}">
      ${cover('mk-cover--xs')}
      <span class="mk-island__text"><b>${TRACK.title}</b><span>${TRACK.artist}</span></span>
      ${eq(5)}
    </div>`;
}
function island(t) {
  const pos = lay(t, 'island').position || 'top-center';
  const { time } = now();
  return `
  <div class="mk mk-island-stage" data-pos="${esc(pos)}">
    <div class="mk-island-stage__bar"><span data-clock>${time}</span>${mark('island', 'mk-island-stage__mark')}</div>
    ${islandCapsule()}
  </div>`;
}

function widget(kind) {
  const { time, date } = now();
  if (kind === 'clock') return `<div class="mk-w mx-panel"><b class="mk-w__big" data-clock>${time}</b><span data-date>${date}</span></div>`;
  if (kind === 'music') return `<div class="mk-w mk-w--music mx-panel">${cover('mk-cover--sm')}<span class="mk-w__col"><b>${TRACK.title}</b><span class="mk-progress"><span></span></span></span></div>`;
  if (kind === 'weather') return `<div class="mk-w mx-panel mk-w--row">${icon('cloud', 'mk-w__ic')}<span><b>Погода</b><span>виджет</span></span></div>`;
  if (kind === 'calendar') return `<div class="mk-w mx-panel mk-w--row">${icon('calendar', 'mk-w__ic')}<span><b>Календарь</b><span data-date>${date}</span></span></div>`;
  return `<div class="mk-w mx-panel mk-w--row">${icon('notes', 'mk-w__ic')}<span><b>Заметки</b><span>виджет</span></span></div>`;
}
function windows(t) {
  const w = lay(t, 'windows');
  const align = w.taskbar?.align === 'left' ? 'left' : 'center';
  const tr = typeof w.taskbar?.transparency === 'number' ? w.taskbar.transparency : 0.6;
  const widgets = (w.widgets || ['clock', 'music', 'weather']).slice(0, 3);
  const { time, short } = now();
  const apps = ['folder', 'browser', 'music', 'mail', 'settings'];
  return `
  <div class="mk mk-desktop ${w.accentBorders ? 'is-accent-borders' : ''}">
    <div class="mk-desktop__island">${islandCapsule(true)}</div>
    <div class="mk-desktop__widgets">${widgets.map(widget).join('')}</div>
    <div class="mk-window mx-panel">
      <div class="mk-window__bar">${mark('windows', 'mk-window__mark')}<span>Оформление</span><span class="mk-window__ctl"><i></i><i></i><i></i></span></div>
      <div class="mk-window__body">
        <div class="mk-window__side"><span class="is-on"></span><span></span><span></span><span></span></div>
        <div class="mk-window__main">
          <span class="mk-line" style="--w:58%"></span>
          <div class="mk-window__sw"><i></i><i></i><i></i><i></i><i></i></div>
          <span class="mk-line" style="--w:82%"></span><span class="mk-line" style="--w:44%"></span>
          <span class="mk-toggle is-on"><i></i></span>
        </div>
      </div>
    </div>
    <div class="mk-taskbar" data-align="${align}" style="--tb:${(1 - Math.min(Math.max(tr, 0), 1) * 0.65).toFixed(2)}">
      <span class="mk-taskbar__apps">
        <span class="mk-tb-start">${mark('windows')}</span>
        ${apps.map((a, i) => `<span class="mk-tb-app ${i === 2 ? 'is-on' : ''}">${icon(a)}</span>`).join('')}
      </span>
      <span class="mk-taskbar__tray">${icon('wifi')}<span class="mk-taskbar__time"><b data-clock>${time}</b><span>${short}</span></span></span>
    </div>
  </div>`;
}

const GRID = [['mail', 'Почта'], ['map', 'Карты'], ['calendar', 'Календарь'], ['photos', 'Фото'], ['music', 'Плеер'], ['notes', 'Заметки'], ['clock', 'Часы'], ['settings', 'Настройки'], ['search', 'Поиск'], ['folder', 'Файлы'], ['cloud', 'Погода'], ['browser', 'Браузер'], ['camera', 'Камера'], ['messages', 'Чаты']];
function launcher(t) {
  const l = lay(t, 'launcher');
  const cols = Math.min(Math.max(Number(l.columns) || 4, 3), 5);
  const shape = l.iconShape || t.geometry.iconShape || 'squircle';
  const labels = l.iconLabels !== false;
  const dock = (l.dock || ['phone', 'messages', 'camera', 'browser']).slice(0, cols);
  const { time, date } = now();
  const apps = GRID.slice(0, cols * 3 - 1);
  return `
  <div class="mk mk-phone" data-shape="${esc(shape)}" style="--cols:${cols}">
    <div class="mk-phone__screen">
      <div class="mk-phone__status"><span data-clock>${time}</span><span class="mk-phone__cam"></span><span class="mk-phone__sys">${icon('wifi')}${icon('battery')}</span></div>
      <div class="mk-phone__clock"><b data-clock>${time}</b><span data-date>${date}</span></div>
      <div class="mk-phone__grid ${labels ? 'has-labels' : ''}">
        ${apps.map(([a, n]) => `<span class="mk-app-cell"><span class="mk-app ${a === 'music' ? 'is-accent' : ''}">${a === 'music' ? mark('player') : icon(a)}</span>${labels ? `<em>${n}</em>` : ''}</span>`).join('')}
        <span class="mk-app-cell"><span class="mk-app is-brand">${mark('launcher')}</span>${labels ? '<em>Morphix</em>' : ''}</span>
      </div>
      <div class="mk-phone__search mx-panel">${icon('search')}<span>Поиск</span></div>
      <div class="mk-phone__dock mx-panel">${dock.map((a) => `<span class="mk-app">${icon(a)}</span>`).join('')}</div>
      <span class="mk-phone__home"></span>
    </div>
  </div>`;
}

function keyboard(t) {
  const kb = lay(t, 'keyboard');
  const keys = (s) => [...s].map((k) => `<span class="mk-key">${k}</span>`).join('');
  return `
  <div class="mk mk-kb-wrap" data-key="${esc(kb.keyStyle || 'frost')}">
    <div class="mk-kb__bar">${mark('keyboard', 'mk-kb__mark')}<span>один</span><span class="is-on">стиль</span><span>везде</span>${icon('mic')}</div>
    <div class="mk-kb">
      <div class="mk-kb__row">${keys('йцукенгшщзх')}</div>
      <div class="mk-kb__row">${keys('фывапролджэ')}</div>
      <div class="mk-kb__row"><span class="mk-key is-fn">${icon('shift')}</span>${keys('ячсмитьбю')}<span class="mk-key is-fn">${icon('backspace')}</span></div>
      <div class="mk-kb__row"><span class="mk-key is-fn is-w">?123</span><span class="mk-key is-fn">,</span><span class="mk-key is-space">Morphix</span><span class="mk-key is-fn">.</span><span class="mk-key is-fn is-accent">${icon('enter')}</span></div>
    </div>
  </div>`;
}

const RENDER = { player, island, windows, launcher, keyboard };
/** HTML макета без обёртки (для сцен, где масштаб задаёт родитель). */
export const render = (kind, theme) => RENDER[kind](normalize(theme));

// ---------- масштабирование ----------
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => {
  for (const e of entries) fitNow(e.target);
}) : null;
function fitNow(el) {
  const w = Number(el.dataset.w) || 1;
  const width = el.clientWidth;
  if (width) el.style.setProperty('--s', (width / w).toFixed(4));
}

/** Возвращает HTML fit-обёртки для макета. */
export function shell(kind, inner) {
  const p = PRODUCTS[kind];
  return `<div class="fit fit--${kind}" data-w="${p.w}" data-h="${p.h}" style="aspect-ratio:${p.w}/${p.h}"><div class="fit__in" style="width:${p.w}px;height:${p.h}px">${inner}</div></div>`;
}

/**
 * Рисует макет kind в host. scoped — тема только на этом макете (иначе наследует тему сайта).
 * Возвращает нормализованную тему.
 */
export function mount(host, kind, theme, { scoped = true } = {}) {
  const t = normalize(theme);
  host.innerHTML = shell(kind, RENDER[kind](t));
  if (scoped) scopeTheme(t, host);
  const fit = host.querySelector('.fit');
  fitNow(fit);
  ro?.observe(fit);
  return t;
}

/** Обновляет тему уже нарисованного макета (перерисовывает, только если меняется раскладка). */
export function update(host, kind, theme) {
  const t = normalize(theme);
  const key = JSON.stringify(t.layout?.[kind === 'launcher' ? 'launcher' : kind] || {}) + (kind === 'launcher' ? t.geometry.iconShape : '');
  if (host.dataset.lk !== key || !host.querySelector('.fit')) { mount(host, kind, t); host.dataset.lk = key; }
  else scopeTheme(t, host);
  return t;
}

export function tick() {
  const { time, date } = now();
  document.querySelectorAll('[data-clock]').forEach((el) => { if (el.textContent !== time) el.textContent = time; });
  document.querySelectorAll('[data-date]').forEach((el) => { if (el.textContent !== date) el.textContent = date; });
}
setInterval(tick, 15000);
