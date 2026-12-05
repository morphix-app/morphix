// Генератор тем: всё собирается в браузере (облачного ИИ нет). Сервер не нужен.
// История генераций хранится в этом браузере; любой результат открывается в Студии.
import { initShell, toast } from './shell.js';
import {
  normalize, mergeTheme, setSiteTheme, loadPresets, scopeTheme, store, esc,
  downloadTheme, themeCode, studioLink, copyText
} from './core.js';
import { update } from './mockups.js';
import { generateLocal } from './localgen.js';
import { spriteTile } from './cards.js';
import { crystal } from '../vendor/morphix/morph.js';

const catalog = await initShell('ai');
const presets = await loadPresets();
const baseLayout = structuredClone(catalog.byId.morphix?.layout || {});
const $ = (s) => document.querySelector(s);
const EXAMPLES = ['туманное утро в горах', 'тёплая бумага и кофе', 'ночной город после дождя', 'восемь бит и неон', 'старый терминал', 'спокойный лес'];
$('[data-examples]').innerHTML = EXAMPLES.map((p) => `<button type="button" class="chip" data-example="${esc(p)}">${esc(p)}</button>`).join('');

let current = null; // { prompt, variant, theme, how, matched }
const HIST = 'mx-ai-history';

async function generate(prompt, variant = 0) {
  const r = generateLocal(prompt, presets, variant);
  return { theme: r.theme, how: variant ? `Собрал в браузере · вариант ${variant + 1}` : 'Собрал в браузере', matched: r.matched };
}

function show(res) {
  const t = normalize(mergeTheme({ layout: baseLayout }, res.theme));
  if (!Object.keys(res.theme.layout || {}).length) t.layout = baseLayout;
  current = { ...res, theme: t };
  $('[data-placeholder]').hidden = true;
  $('[data-result]').hidden = false;
  $('[data-name]').textContent = t.meta.name;
  $('[data-how]').textContent = res.how;
  $('[data-matched]').textContent = res.matched?.length ? `Узнал слова: ${res.matched.join(', ')}` : 'Знакомых слов не нашёл — собрал тему по самому тексту.';
  $('[data-studio]').href = studioLink(t);
  $('[data-sprite]').innerHTML = spriteTile(t, 112);
  const view = $('[data-view]');
  scopeTheme(t, view);
  for (const k of ['island', 'player', 'launcher']) update(view.querySelector(`.v-${k}`), k, t);
  $('[data-colors]').innerHTML = [['background', 'Фон'], ['surface', 'Поверхность'], ['text', 'Текст'], ['textMuted', 'Вторичный'], ['accent', 'Акцент'], ['accent2', 'Акцент 2']]
    .map(([k, n]) => `<button class="cswatch" type="button" data-hex="${t.colors[k]}"><i style="background:${t.colors[k]}"></i><span>${n}<b>${t.colors[k]}</b></span></button>`).join('');
  $('[data-again]').disabled = false;
}

function history() { return (store.get(HIST, []) || []).filter((x) => x && x.theme); }
function drawHistory() {
  const list = history();
  $('[data-clear]').hidden = !list.length;
  $('[data-history]').innerHTML = list.length ? list.map((h, i) => {
    const c = h.theme.colors || {};
    return `<button class="hist" type="button" data-h="${i}"><span class="hist__sprite">${crystal(h.theme, { size: 40, label: false })}</span><b>${esc(h.theme.meta?.name || h.prompt)}</b><span>${esc(h.how || '')}</span></button>`;
  }).join('') : '<p class="tiny">Тут пока пусто. Собранные темы появятся здесь — только в этом браузере.</p>';
}
function remember(prompt, variant, res) {
  const list = history().filter((h) => !(h.prompt === prompt && h.variant === variant));
  list.unshift({ prompt, variant, how: res.how, matched: res.matched, theme: res.theme });
  store.set(HIST, list.slice(0, 18));
  drawHistory();
}

async function run(prompt, variant = 0) {
  prompt = String(prompt || '').trim();
  if (!prompt) { $('[data-prompt]').focus(); toast('Опиши настроение хотя бы парой слов'); return; }
  const btn = variant ? $('[data-again]') : $('[data-go]');
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = 'Собираю…';
  try {
    const res = await generate(prompt, variant);
    current = { prompt, variant };
    show(res);
    current.prompt = prompt; current.variant = variant;
    remember(prompt, variant, current.theme ? { ...res, theme: current.theme } : res);
  } finally { btn.disabled = false; btn.textContent = label; }
}

$('[data-form]').addEventListener('submit', (e) => { e.preventDefault(); run($('[data-prompt]').value, 0); });
$('[data-examples]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-example]');
  if (!b) return;
  $('[data-prompt]').value = b.dataset.example;
  run(b.dataset.example, 0);
});
$('[data-again]').addEventListener('click', () => { if (current?.prompt) run(current.prompt, (current.variant || 0) + 1); });
$('[data-history]').addEventListener('click', (e) => {
  const b = e.target.closest('[data-h]');
  if (!b) return;
  const h = history()[Number(b.dataset.h)];
  if (!h) return;
  $('[data-prompt]').value = h.prompt;
  show({ theme: normalize(h.theme), how: h.how, matched: h.matched });
  current.prompt = h.prompt; current.variant = h.variant || 0;
});
$('[data-clear]').addEventListener('click', () => { store.set(HIST, []); drawHistory(); });
document.querySelector('[data-result]').addEventListener('click', async (e) => {
  const sw = e.target.closest('[data-hex]');
  if (sw) { await copyText(sw.dataset.hex); toast(`Скопировал ${sw.dataset.hex}`); return; }
  const b = e.target.closest('[data-act]');
  if (!b || !current?.theme) return;
  if (b.dataset.act === 'apply') { setSiteTheme(current.theme); toast('Поставил тему на сайт'); }
  if (b.dataset.act === 'download') { downloadTheme(current.theme); toast('Скачал файл темы'); }
  if (b.dataset.act === 'code') { await copyText(themeCode(current.theme)); toast('Скопировал код темы'); }
});

drawHistory();
const m = /^#p=(.+)$/.exec(location.hash);
if (m) { const p = decodeURIComponent(m[1]); $('[data-prompt]').value = p; run(p, 0); }
