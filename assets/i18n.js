// Два языка сайта. Страницы написаны по-русски; на английском модуль заменяет фразы по словарю web/i18n/en.json —
// в тексте и атрибутах, включая то, что скрипты дорисуют позже (MutationObserver). Выбор хранится в localStorage 'mx-lang',
// при первом визите берётся язык браузера. Смена языка перезагружает страницу: русский — исходный текст, без обратного перевода.
const KEY = 'mx-lang';
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt', 'content'];
const CY = /[А-Яа-яЁё]/;
let dict = null;

export function lang() {
  try { const v = localStorage.getItem(KEY); if (v === 'ru' || v === 'en') return v; } catch {}
  return 'ru'; // сайт по-русски; английский только по кнопке (автовыбор по языку браузера давал полуанглийские условия)
}
export function setLang(v) { try { localStorage.setItem(KEY, v); } catch {} location.reload(); }
/** Перевод одной фразы для скриптов (тосты, подписи): t('Скопировано') */
export const t = (s) => (dict ? tr(s) ?? s : s);

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON3 = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const DAYS = { 'понедельник': 1, 'вторник': 2, 'среда': 3, 'четверг': 4, 'пятница': 5, 'суббота': 6, 'воскресенье': 0 };
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const name = (x) => dict[x] ?? x; // имя темы, группы, продукта
// фразы с подставленными именами и числами
const RULES = [
  [/^«(.+)» сохранена в «Мои темы»$/, (m) => `“${name(m[1])}” saved to My themes`],
  [/^Сохранил «(.+)» в «Мои темы»$/, (m) => `Saved “${name(m[1])}” to My themes`],
  [/^Открыл «(.+)»$/, (m) => `Opened “${name(m[1])}”`],
  [/^Готово, активный спрайт — (.+)$/, (m) => `Done — ${m[1]} is your active sprite now`],
  [/^Готово, теперь у тебя «(.+)»\. Подробности — в Hub\.$/, (m) => `Done — you’re on “${name(m[1])}” now. More in Hub.`],
  [/^Готово, теперь у тебя «(.+)»$/, (m) => `Done — you’re on “${name(m[1])}” now`],
  [/^Поставил шрифт «(.+)» в заголовки$/, (m) => `Font “${m[1]}” is on your headings now`],
  [/^Убрал шрифт «(.+)»$/, (m) => `Removed font “${m[1]}”`],
  [/^Скопировал (#[0-9A-Fa-f]{3,8})$/, (m) => `Copied ${m[1]}`],
  [/^Темы лежат прямо в сайте, плюс (\d+) тем сообщества из Hub$/, (m) => `Themes live right in the site, plus ${m[1]} community themes from Hub`],
  [/^Фон взял из (\d+) % снимка, акцент — из (\d+) %\. Фото никуда не улетело, оно только у тебя$/, (m) => `Took the background from ${m[1]}% of the photo and the accent from ${m[2]}%. The photo never left your device`],
  [/^Спрайт темы «(.+)» (MX-[0-9A-F]+)$/, (m) => `Sprite of “${name(m[1])}” ${m[2]}`],
  [/^Собрал в браузере · вариант (\d+)$/, (m) => `Built in your browser · take ${m[1]}`],
  [/^Мои: (.+)$/, (m) => `Mine: ${name(m[1])}`],
  [/^Открыта «(.+)»$/, (m) => `Opened “${name(m[1])}”`],
  [/^Сайт в теме «(.+)»\. Подробнее — в Hub\.$/, (m) => `The site is in “${name(m[1])}”. More in Hub.`],
  [/^Сайт в теме «(.+)»$/, (m) => `The site is in “${name(m[1])}”`],
  [/^Шрифт «(.+)» добавлен в заголовки$/, (m) => `Font “${m[1]}” added to headings`],
  [/^Шрифт «(.+)» удалён$/, (m) => `Font “${m[1]}” removed`],
  [/^Скопировано: (.+)$/, (m) => `Copied: ${m[1]}`],
  [/^Узнал слова: (.+)$/, (m) => `Recognized: ${m[1]}`],
  [/^Примерить тему (.+) на сайт$/, (m) => `Try ${name(m[1])} on this site`],
  [/^Тема (.+)$/, (m) => (m[1] in dict ? `${dict[m[1]]} theme` : null)],
  [/^Палитра (.+)$/, (m) => (m[1] in dict ? `${dict[m[1]]} palette` : null)],
  [/^Иконка: (.+)$/, (m) => `Icon: ${name(m[1])}`],
  [/^· (.+)$/, (m) => (m[1] in dict ? `· ${dict[m[1]]}` : null)],
  [/^([A-Za-z0-9 ]+) и ([A-Za-z0-9 ]+)$/, (m) => `${m[1]} & ${m[2]}`],
  [/^Morphix · (\d{4}) · (.+)$/, (m) => (m[2] in dict ? `Morphix · ${m[1]} · ${dict[m[2]]}` : null)],
  [/^(\d{1,2}) ([а-я]{3})$/, (m) => (MON3.includes(m[2]) ? `${EN_MON[MON3.indexOf(m[2])].slice(0, 3)} ${m[1]}` : null)],
  [/^([а-я]+), (\d{1,2}) ([а-я]+)$/, (m) => (m[1] in DAYS && MONTHS.includes(m[3]) ? `${EN_DAYS[DAYS[m[1]]]}, ${EN_MON[MONTHS.indexOf(m[3])]} ${m[2]}` : null)],
];
// клавиатура в макетах: ЙЦУКЕН → QWERTY по месту клавиши
const KEYS = Object.fromEntries([...'йцукенгшщзхфывапролджэячсмитьбю'].map((k, i) => [k, "qwertyuiop[asdfghjkl;'zxcvbnm,."[i]]));
function tr(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (!s || !CY.test(s)) return null;
  if (s.length === 1) return KEYS[s.toLowerCase()] ?? null;
  if (s in dict) return dict[s];
  for (const [re, fn] of RULES) { const m = s.match(re); if (m) { const r = fn(m); if (r != null) return r; } }
  for (const sep of [" · ", " — "]) if (s.includes(sep)) { const parts = s.split(sep).map((p) => (CY.test(p) ? tr(p) : p)); if (parts.every((p) => p != null)) return parts.join(sep); }
  return null;
}
function fixText(n) {
  const v = n.nodeValue; const r = tr(v); if (r == null) return;
  const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
  n.nodeValue = lead + r + tail;
}
function fixEl(el) {
  for (const a of ATTRS) { if (a === 'content' && el.tagName !== 'META') continue; const v = el.getAttribute(a); if (v) { const r = tr(v); if (r != null) el.setAttribute(a, r); } }
}
function walk(root) {
  if (root.nodeType === 3) return fixText(root);
  if (root.nodeType !== 1) return;
  if (root.closest?.('[data-no-i18n]')) return;
  fixEl(root);
  for (const el of root.querySelectorAll('*')) fixEl(el);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest('script,style,[data-no-i18n]') ? 2 : 1) });
  while (w.nextNode()) fixText(w.currentNode);
}

export async function initI18n() {
  const l = lang();
  document.documentElement.lang = l;
  if (l !== 'en') return;
  try { dict = await (await fetch(new URL('../i18n/en.json', import.meta.url))).json(); } catch { return; }
  const tt = tr(document.title); if (tt) document.title = tt;
  walk(document.head); walk(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixEl(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

/** Кнопка RU / EN для шапки */
export const langSwitch = () => `<div class="lang" role="group" aria-label="Язык">${['ru', 'en'].map((v) => `<button type="button" data-lang="${v}" aria-pressed="${lang() === v}">${v.toUpperCase()}</button>`).join('')}</div>`;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== lang()) setLang(b.dataset.lang); });
