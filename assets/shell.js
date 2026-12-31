// Общая оболочка страниц: шапка с логотипом и переключателем тем, подвал, меню, появление блоков, тосты.
import { loadCatalog, restoreSiteTheme, setSiteTheme, getSiteTheme, resetSiteTheme, randomTheme, esc, swatch } from './core.js';
import { icon } from './icons.js';
import { initI18n, langSwitch } from './i18n.js';

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const NAV = [
  ['index', './index.html#windows', 'Windows'],
  ['index', './index.html#island', 'Остров'],
  ['index', './index.html#together', 'Темы'],
  ['studio', './studio.html', 'Студия'],
  ['ai', './ai.html', 'Генератор'],
  ['index', './index.html#download', 'Скачать']
];

function header(page) {
  return `
  <div class="wrap header-in">
    <a class="brand" href="./index.html" aria-label="Morphix — на главную"><img class="lockup-c" src="./vendor/morphix/brand/logo/morphix-lockup.svg" alt="" width="118" height="25"><i class="lockup lockup--mono" aria-hidden="true"></i></a>
    <nav class="site-nav" id="site-nav" aria-label="Разделы">
      ${NAV.map(([p, href, label]) => `<a href="${href}" ${p === page && p !== 'index' ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="header-tools">
      <div class="switcher" data-switcher>
        <button type="button" class="switcher__btn" aria-haspopup="dialog" aria-expanded="false" aria-label="Тема сайта">
          <span class="sw-slot"></span><span class="sw-label">Тема</span>
          <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        </button>
        <div class="switcher__pop" role="dialog" aria-label="Тема сайта">
          <div class="switcher__tools">
            <button type="button" class="chip" data-sw-random>${icon('dice')}Случайная</button>
            <button type="button" class="chip" data-sw-reset>Фирменная</button>
          </div>
          <div class="switcher__list" role="listbox" aria-label="Темы"></div>
        </div>
      </div>
      ${langSwitch()}
      <a class="btn btn--sm btn--accent header-cta" href="./index.html#download">Скачать</a>
      <button class="menu-toggle" type="button" aria-label="Меню" aria-expanded="false" aria-controls="site-nav" data-menu-toggle><span></span><span></span></button>
    </div>
  </div>`;
}

function footer() {
  return `
  <div class="wrap footer-in">
    <div class="footer-brand"><img class="lockup-c" src="./vendor/morphix/brand/logo/morphix-lockup.svg" alt="" width="118" height="25"><i class="lockup lockup--mono" aria-hidden="true"></i><p>Одна тема для Windows и Острова. Меняй цвета и шрифты в Студии.</p></div>
    <nav class="footer-nav" aria-label="Подвал">
      <div><b>Приложения</b><a href="./index.html#windows">Morphix для Windows</a><a href="./index.html#island">Остров</a><a href="./studio.html">Студия тем</a><a href="./ai.html">Генератор тем</a><a href="./index.html#download">Скачать</a></div>
      <div><b>Помощь</b><a href="./uninstall.html">Как удалить</a></div>
      <div><b>Документы</b><a href="./legal.html#privacy">Конфиденциальность</a><a href="./legal.html#terms">Лицензия</a><a href="./legal.html#content">Чужое содержимое</a></div>
    </nav>
    <p class="footer-note">Morphix · ${new Date().getFullYear()} · Тема сайта сохраняется в этом браузере.</p>
  </div>`;
}

let catalog = null;
export const siteCatalog = () => catalog;

function buildSwitcher() {
  const root = document.querySelector('[data-switcher]');
  if (!root || !catalog) return;
  const btn = root.querySelector('.switcher__btn');
  const list = root.querySelector('.switcher__list');
  const render = () => {
    const cur = getSiteTheme();
    const curId = cur?.meta?.id;
    list.innerHTML = catalog.groups.map((g) => {
      const items = catalog.themes.filter((t) => t.group === g.id);
      if (!items.length) return '';
      return `<div class="sw-group"><span class="sw-group__name">${esc(g.name)}</span>${items.map((t) => `
        <button type="button" role="option" class="sw-item" data-id="${esc(t.meta.id)}" aria-selected="${t.meta.id === curId}">${swatch(t, 'swatch--sm')}<span>${esc(t.meta.name)}</span></button>`).join('')}</div>`;
    }).join('');
    btn.querySelector('.sw-slot').innerHTML = cur ? swatch(cur, 'swatch--sm') : '';
    btn.querySelector('.sw-label').textContent = cur?.meta?.name || 'Тема';
  };
  const open = (v) => {
    root.classList.toggle('is-open', v);
    btn.setAttribute('aria-expanded', String(v));
    if (v) (list.querySelector('[aria-selected="true"]') || list.querySelector('.sw-item'))?.focus();
  };
  btn.addEventListener('click', () => open(!root.classList.contains('is-open')));
  document.addEventListener('focusin', e => { if (!root.contains(e.target)) open(false); });
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.sw-item');
    if (!b) return;
    setSiteTheme(catalog.byId[b.dataset.id]);
    open(false);
    btn.focus();
  });
  root.querySelector('[data-sw-random]').addEventListener('click', () => setSiteTheme(randomTheme(Date.now())));
  root.querySelector('[data-sw-reset]').addEventListener('click', () => resetSiteTheme());
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { open(false); btn.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = [...list.querySelectorAll('.sw-item')];
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      items[Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
    }
  });
  document.addEventListener('click', (e) => { if (!root.contains(e.target)) open(false); });
  document.addEventListener('mx:theme', render);
  render();
}

function buildMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  if (!toggle) return;
  const nav = document.getElementById('site-nav');
  function setOpen(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('a')?.focus();
  }
  toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) setOpen(false); });
  document.addEventListener('focusin', e => { if (!nav.contains(e.target) && e.target !== toggle) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width:960px)').addEventListener('change', () => setOpen(false));
}

export function reveal(scope = document) {
  const els = scope.querySelectorAll('[data-reveal]:not(.is-in)');
  if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  els.forEach((el) => io.observe(el));
}

// Экономия процессора: CSS-анимации идут только в видимой части страницы и только пока окно активно.
// Пауза — класс .mx-off (правило в site.css). Новые блоки подхватываются через MutationObserver.
function pauseOffscreen() {
  const root = document.documentElement;
  // окно неактивно или 10 с без действий — вся страница замирает; любое движение оживляет
  let focused = document.hasFocus(), last = Date.now();
  const sync = () => root.classList.toggle('mx-off', !focused || Date.now() - last > 10000);
  addEventListener('blur', () => { focused = false; sync(); });
  addEventListener('focus', () => { focused = true; last = Date.now(); sync(); });
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'].forEach((t) => addEventListener(t, () => { const was = Date.now() - last > 10000; last = Date.now(); if (was) sync(); }, { passive: true }));
  setInterval(sync, 2000);
  if (!('IntersectionObserver' in window)) return;
  const seen = new WeakSet();
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('mx-off', !e.isIntersecting)));
  const scan = () => document.querySelectorAll('section, .mk, .mk-eq, .tcard').forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  scan();
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 250); }).observe(document.body, { childList: true, subtree: true });
}

let toastTimer = 0;
export function toast(text) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2400);
}

// Облегчённый режим на слабых машинах (как на главной): без размытия фона, дешевле перерисовка. Внутри приложения (mx://) не трогаем.
function autoLite() {
  if (!/^https?:$/.test(location.protocol)) return;
  const c = navigator.connection || {};
  if (c.saveData) document.documentElement.classList.add('save-data');
  let mem = false; try { mem = Date.now() - +localStorage.getItem('mx-perf') < 14 * 864e5; } catch { /* ничего */ }
  if (mem || matchMedia('(prefers-reduced-motion: reduce)').matches || c.saveData || /(^|-)2g$/.test(c.effectiveType || '') || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4)
    document.documentElement.classList.add('lite');
}

export async function initShell(page, { lazy = false } = {}) {
  autoLite();
  restoreSiteTheme();
  const h = document.querySelector('[data-site-header]');
  if (h) h.innerHTML = header(page);
  const f = document.querySelector('[data-site-footer]');
  if (f) f.innerHTML = footer();
  buildMenu();
  // внутри самого приложения (mx://) скачивать нечего
  if (location.protocol === 'mx:') document.querySelectorAll('[href$="#download"]').forEach((a) => a.remove());
  const onScroll = () => document.body.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  await initI18n();
  if (lazy) {
    reveal(); pauseOffscreen();
    requestAnimationFrame(() => document.documentElement.classList.remove('booting'));
    // На страницах помощи каталог нужен только при открытии списка.
    const btn = document.querySelector('.switcher__btn');
    if (!btn) return null;
    const current = getSiteTheme();
    btn.querySelector('.sw-slot').innerHTML = current ? swatch(current, 'swatch--sm') : '';
    btn.addEventListener('click', async () => {
      btn.setAttribute('aria-busy', 'true');
      btn.focus();
      catalog = await loadCatalog();
      buildSwitcher();
      btn.removeAttribute('aria-busy');
      if (document.activeElement === btn) btn.click();
    }, { once: true });
    return null;
  }
  catalog = await loadCatalog();
  buildSwitcher();
  reveal();
  pauseOffscreen();
  requestAnimationFrame(() => document.documentElement.classList.remove('booting'));
  return catalog;
}
