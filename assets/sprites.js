// Спрайты на сайте (договор — docs/SPRITES.md).
// 1) Лестница редкостей на главной: шесть ступеней с шансами и примеры дропов с постоянными seed.
// 2) «Мои спрайты» в Студии: коллекция на компьютере, выбрать активный. Спрайт выпадает только в Morphix для Windows;
//    сайт его не бросает. Токен выдаёт приложение само (аккаунтов нет, 5.12); без токена и сервера блок скрыт.
import { esc, serviceApi } from './core.js';
import { toast } from './shell.js';
import { RARITIES, rarityOf, rarityRank, spriteFromDrop, spriteName } from '../vendor/morphix/morph.js';

// примеры дропов: фирменный красный на тёплом чёрном, у каждой ступени свой seed — вид одинаковый везде
const BRAND = { background: '#0D0B0C', accent: '#F2655F', accent2: '#D9473F', text: '#F5EFEE', textMuted: '#A8998F' };
const EXAMPLE_SEED = { common: 1732050807, rare: 1414213562, epic: 161803398, mythic: 271828182, legend: 3141592653, secret: 99 };
const pct = (w) => (w / 100).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' %';

/** Лестница редкостей: <ol data-rarities> на главной. */
export function renderRarities(el) {
  if (!el) return;
  el.innerHTML = RARITIES.map((r) => {
    const secret = r.id === 'secret';
    const drop = { id: 'example-' + r.id, seed: EXAMPLE_SEED[r.id], rarity: r.id, palette: BRAND };
    return `<li class="rar-step rar-step--${r.id}">
      <div class="rar-step__art">${spriteFromDrop(drop, { size: 112, label: false, title: secret ? 'Секретный спрайт' : `${r.name} спрайт` })}</div>
      <span class="px-badge px-badge--${r.id}">${secret ? '???' : esc(r.name)}</span>
      <b class="rar-step__chance">${secret ? '???' : pct(r.weight)}</b>
    </li>`;
  }).join('');
}

/* ---------- «Мои спрайты» ---------- */
const TOKEN = 'mx-id-token';
const tok = { get() { try { return localStorage.getItem(TOKEN) || ''; } catch { return ''; } }, set(v) { try { v ? localStorage.setItem(TOKEN, v) : localStorage.removeItem(TOKEN); } catch { /* ничего */ } } };

async function call(api, method, path, body) {
  const t = tok.get();
  const r = await fetch(api + path, { method, cache: 'no-store', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(t ? { authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error?.message || `Сервер ответил ${r.status}`); e.status = r.status; throw e; }
  return j;
}

/** Блок «Мои спрайты» в Студии: <section data-my-sprites>. */
export async function mountMySprites(el) {
  if (!el) return;
  const body = el.querySelector('[data-spr-body]');
  if (!tok.get()) {
    el.hidden = true;
    return;
  }
  const api = await serviceApi();
  let st = { items: null, active: null, err: '' }, es = null, busy = false;

  const tile = (d) => {
    const r = rarityOf(d.rarity), on = d.id === st.active;
    return `<button class="spr-tile${on ? ' is-on' : ''}" type="button" data-spr="${esc(d.id)}" aria-pressed="${on}">
      <span class="spr-tile__art">${spriteFromDrop(d, { size: 72, label: false })}</span>
      <b>${esc(d.name || spriteName(d.seed))}</b>
      <span class="spr-tile__meta">${r.id === 'common' ? '<small>обычный</small>' : `<span class="px-badge px-badge--${r.id}">${r.id === 'secret' ? '???' : esc(r.name)}</span>`}${on ? '<small class="spr-tile__on">активный</small>' : ''}</span>
    </button>`;
  };
  function draw() {
    // без приложения (сервис не отвечает) или без токена коллекции нет — блок прячем целиком
    el.hidden = !api || !tok.get();
    if (el.hidden) return;
    if (st.err) { body.innerHTML = `<p class="tiny">${esc(st.err)}</p><div class="chips"><button class="chip" type="button" data-spr-reload>Проверить ещё раз</button></div>`; return; }
    if (!st.items) { body.innerHTML = '<p class="tiny">Смотрю коллекцию…</p>'; return; }
    const foot = '';
    if (!st.items.length) { body.innerHTML = '<p class="tiny">Тут пока пусто. Жми «Случайная тема» в Morphix для Windows — вдруг выпадет спрайт.</p>' + foot; return; }
    const list = [...st.items].sort((a, b) => rarityRank(b.rarity) - rarityRank(a.rarity) || String(b.rolledAt || '').localeCompare(String(a.rolledAt || '')));
    body.innerHTML = `<div class="spr-grid">${list.map(tile).join('')}</div>${foot}`;
  }
  async function load() {
    if (!api || !tok.get()) return draw();
    try {
      const j = await call(api, 'GET', '/sprites');
      st = { items: (j.items || []).filter((d) => d && d.id && typeof d.rarity === 'string'), active: j.active ?? null, err: '' };
      live();
    } catch (e) {
      if (e.status === 401) { tok.set(''); st = { items: null, active: null, err: '' }; }
      else st.err = 'Коллекция сейчас недоступна. Всё остальное работает';
    }
    draw();
  }
  // живые обновления: событие sprites в потоке синхронизации (бросок в Morphix для Windows, смена активного)
  async function live() {
    if (es || typeof EventSource === 'undefined') return;
    try {
      const { ticket } = await call(api, 'POST', '/sync/stream-ticket');
      es = new EventSource(`${api}/sync/stream?ticket=${encodeURIComponent(ticket)}`);
      es.addEventListener('sprites', () => load());
      es.onerror = () => { es?.close(); es = null; };
    } catch { /* без живых обновлений — только по кнопке */ }
  }

  el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-spr-reload]')) { st.err = ''; st.items = null; draw(); return load(); }
    const b = e.target.closest('[data-spr]');
    if (!b || busy || b.dataset.spr === st.active) return;
    busy = true;
    try {
      const j = await call(api, 'POST', '/sprites/active', { id: b.dataset.spr });
      st.active = j.active ?? b.dataset.spr; draw();
      const d = st.items.find((x) => x.id === st.active);
      toast(d ? `Готово, активный спрайт — ${d.name || spriteName(d.seed)}` : 'Готово');
    } catch (err) {
      toast('Не получилось. Попробуй ещё раз');
    }
    busy = false;
  });
  draw();
  load();
}
