// Страница аккаунта Morphix (28.11).
// Вход и регистрация, восстановление пароля (#reset=…), подтверждение почты (#verify=…),
// подключение приложения по коду (#link=XXXX-XXXX), профиль, входы на устройствах, скачать приложения,
// выгрузка и удаление данных. Токен — localStorage 'mx-id-token' (тот же, что у спрайтов в Студии).
import { esc, serviceApi, studioLink } from './core.js';
import { spriteFromDrop, SPRITE_AURAS } from '../vendor/morphix/morph.js';
import { initShell, toast } from './shell.js';

await initShell('account');

const TOKEN = 'mx-id-token';
const tok = {
  get() { try { return localStorage.getItem(TOKEN) || ''; } catch { return ''; } },
  set(v) { try { v ? localStorage.setItem(TOKEN, v) : localStorage.removeItem(TOKEN); } catch { /* ничего */ } },
};
const root = document.querySelector('[data-acc-root]');
const api = await serviceApi();

async function call(method, path, body) {
  const t = tok.get();
  const r = await fetch(api + path, {
    method, cache: 'no-store',
    headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(t ? { authorization: 'Bearer ' + t } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error?.message || `Сервер ответил ${r.status}`); e.status = r.status; throw e; }
  return j;
}

// ---------- что пришло в адресе ----------
const hash = new URLSearchParams(location.hash.slice(1));
// Код подключения из адреса (#link=...) НЕ подставляем и не подтверждаем сами: ссылку может прислать кто угодно,
// и тогда «Подключить» отдало бы ему аккаунт. Адрес лишь открывает экран; код человек вводит с экрана своего устройства.
// want.link: null — режима подключения нет, '' — ждём ввода кода, строка — введённый код.
const want = { link: hash.has('link') ? '' : null, reset: hash.get('reset'), verify: hash.get('verify') };
const clearHash = () => history.replaceState(null, '', location.pathname);
if (hash.has('link')) clearHash(); // код из ссылки не нужен и в адресной строке не остаётся

let me = null, view = 'login', linkInfo = null, sessions = null, busy = false, subs = null;
// подписки (28.11): только визуал. Подписи и что в каждой — для витрины; цены и права — с сервера
const SUB_INFO = {
  windows: ['Windows+', 'Эффекты окон «Огонь», «Глитч», «Телепорт», 4 рамки виджетов, панель задач в такт музыке'],
  island: ['Остров+', 'Виды «Прогулка» и «Ретро-ЖК», визуализаторы «Кольцо», «Пиксельный», «Горы», свечения «Огонь», «Неон», «Голограмма», раскрытие «Желе» и «Жидкость»'],
  studio: ['Студия+', 'Живые темы, 6 декоративных шрифтов, узоры «Сетка», «Сканлайны», «Снежинки», «Соты», баннер и рамка аватара в Hub, живая обложка твоих тем, значок ✦, тема «Первый снег»'],
  all: ['Morphix Всё', 'Всё из трёх подписок дешевле, 5 аур и зимняя шапка для спрайта'],
};
const rub = (kop) => (kop / 100).toLocaleString('ru-RU') + ' ₽';
const HAT_DEMO = { id: 'demo', seed: 1732050807, rarity: 'rare', palette: { background: '#0D0B0C', accent: '#F2655F', accent2: '#D9473F', text: '#F5EFEE' } };
function subsCard() {
  if (!subs) return card('Подписки', '<p class="note">Загружаю…</p>');
  const s = subs, act = s.active || {};
  const plan = (id) => {
    const [name, what] = SUB_INFO[id], on = act[id], until = s.until?.[id];
    return `<li class="sub-plan${on ? ' is-on' : ''}${id === 'all' ? ' is-all' : ''}"><div><b>${name}</b><small>${what}</small>
      ${on ? `<small class="sub-on">Активна${until ? ' до ' + fmtDate(until) : ''}</small>` : ''}</div>
      <div class="sub-buy"><button class="btn btn--sm${id === 'all' ? ' btn--accent' : ''}" data-buy="${id}:month">${rub(s.plans[id].month.amount)} / мес</button><button class="btn btn--sm btn--ghost" data-buy="${id}:year">${rub(s.plans[id].year.amount)} / год</button></div></li>`;
  };
  // тема из Студии+ — открыть в Студии (сезонов больше нет, 30.11)
  const plusTheme = act.studio ? `<div class="sub-season"><ul class="acc-apps"><li><div><b>Тема «Первый снег»</b><small>Тёмная с холодными акцентами · Студия+</small></div><button class="btn btn--sm" data-item="first-snow">Открыть в Студии</button></li></ul></div>` : '';
  return card('Подписки', `<p class="note">Платно — только красота. Все функции Morphix бесплатны${s.any ? ', а с твоей подпиской ещё и без лимитов: любое число устройств и 100 версий в истории.' : `: без подписки — мягкие лимиты (синхронизация до ${s.limits?.syncDevices} устройств, история ${s.limits?.historyVersions} версий), с любой подпиской — без них.`} Harmonic Plus — отдельно, в самом плеере.</p>
    <ul class="sub-plans">${['all', 'windows', 'island', 'studio'].map(plan).join('')}</ul>${wardrobe(s)}${hubStyle(s)}${plusTheme}`);
}
// гардероб спрайта: что надето — в аккаунте, видно во всех приложениях
// профиль в Hub (Студия+): баннер и рамка аватара
function hubStyle(s) {
  if (!s.active?.studio) return '';
  const st = me?.profileStyle || {};
  const chip = (k, v, n) => `<button class="chip${(st[k] || '') === v ? ' is-on' : ''}" data-pstyle="${k}:${v}">${n}</button>`;
  return `<div class="sub-wear"><div><h3 class="h3">Профиль в Hub</h3>
    <div class="chips">${chip('banner', '', 'Без баннера')}${chip('banner', 'ember', 'Угли')}${chip('banner', 'aurora', 'Сияние')}${chip('banner', 'pixel', 'Пиксели')}${chip('banner', 'sunset', 'Закат')}</div>
    <div class="chips">${chip('frame', '', 'Без рамки')}${chip('frame', 'gold', 'Золото')}${chip('frame', 'pixel', 'Пиксель')}${chip('frame', 'neon', 'Неон')}</div>
    <p class="note">Видно рядом с твоими темами в Hub.</p></div></div>`;
}
function wardrobe(s) {
  const auras = (s.unlocked || []).filter((x) => x.kind === 'sprite-aura'), hats = (s.unlocked || []).filter((x) => x.kind === 'sprite-acc');
  if (!auras.length && !hats.length) return '';
  const w = s.wear || {};
  const pv = spriteFromDrop(HAT_DEMO, { size: 112, label: false, transparent: true, aura: w.aura || '', accessory: w.hat || '' });
  return `<div class="sub-wear"><div class="sub-wear-pv">${pv}</div><div><h3 class="h3">Гардероб спрайта</h3>
    ${auras.length ? `<div class="chips"><button class="chip${!w.aura ? ' is-on' : ''}" data-wear="aura:">Без ауры</button>${SPRITE_AURAS.filter((a) => auras.some((x) => x.ref === a.id)).map((a) => `<button class="chip${w.aura === a.id ? ' is-on' : ''}" data-wear="aura:${a.id}">${esc(a.name)}</button>`).join('')}</div>` : ''}
    ${hats.length ? `<div class="chips"><button class="chip${!w.hat ? ' is-on' : ''}" data-wear="hat:">Без шапки</button>${hats.map((h) => `<button class="chip${w.hat === h.ref ? ' is-on' : ''}" data-wear="hat:${esc(h.ref)}">${esc(h.name)}</button>`).join('')}</div>` : ''}
    <p class="note">Видно на спрайте в Windows, на острове и здесь.</p></div></div>`;
}
async function loadSubs() { try { subs = await call('GET', '/subs'); } catch { subs = null; } if (me && want.link === null) drawProfile(); }
const APPS = [
  ['windows', 'Morphix для Windows', 'Темы, виджеты, панель задач и Пуск'],
  ['island', 'Morphix Island', 'Динамический остров сверху экрана'],
  ['harmonic', 'Harmonic', 'Музыкальный плеер'],
  ['site', 'Morphix Студия', 'Редактор тем и Hub без браузера'],
];

const field = (name, label, type = 'text', extra = '') => `<label class="field"><span>${label}</span><input class="input" name="${name}" type="${type}" ${extra}></label>`;
const card = (title, body) => `<section class="panel acc-card"><h2 class="h3">${title}</h2>${body}</section>`;
const fmtDate = (s) => { try { return new Date(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; } };

function draw() {
  if (!api) {
    root.innerHTML = card('Сервер не отвечает', `<p class="lead">Аккаунт работает через сервер Morphix, а он сейчас недоступен. Темы, Студия и Hub работают и без него.</p>
      <p class="note">Если ты открыл сайт с компьютера, запусти Morphix Студию или Harmonic — в них есть свой сервер.</p>`);
    return;
  }
  if (want.reset) return drawReset();
  if (!me) return drawAuth();
  if (want.link !== null) return drawLink();
  drawProfile();
}

function drawAuth() {
  const linkNote = want.link !== null ? '<p class="note acc-hint">Войди, потом введи код, который показан в приложении на твоём устройстве.</p>' : '';
  const forms = {
    login: `<form data-f="login" class="acc-form">${field('email', 'Почта', 'email', 'autocomplete="email" required')}${field('password', 'Пароль', 'password', 'autocomplete="current-password" required minlength="8"')}
      <button class="btn btn--accent" type="submit">Войти</button>
      <div class="acc-alt"><button type="button" class="btn btn--sm btn--ghost" data-v="register">Создать аккаунт</button><button type="button" class="btn btn--sm btn--ghost" data-v="forgot">Забыл пароль</button></div></form>`,
    register: `<form data-f="register" class="acc-form">${field('name', 'Как тебя звать', 'text', 'autocomplete="nickname" maxlength="64"')}${field('email', 'Почта', 'email', 'autocomplete="email" required')}${field('password', 'Пароль — от 8 символов', 'password', 'autocomplete="new-password" required minlength="8"')}
      <p class="note">Создавая аккаунт, ты принимаешь <a href="./legal.html#terms">условия</a> и <a href="./legal.html#privacy">политику конфиденциальности</a>.</p>
      <button class="btn btn--accent" type="submit">Создать</button>
      <div class="acc-alt"><button type="button" class="btn btn--sm btn--ghost" data-v="login">У меня уже есть аккаунт</button></div></form>`,
    forgot: `<form data-f="forgot" class="acc-form">${field('email', 'Почта аккаунта', 'email', 'autocomplete="email" required')}
      <button class="btn btn--accent" type="submit">Прислать ссылку</button>
      <div class="acc-alt"><button type="button" class="btn btn--sm btn--ghost" data-v="login">Вспомнил — войти</button></div></form>`,
  };
  const title = { login: 'Вход', register: 'Новый аккаунт', forgot: 'Восстановить пароль' }[view];
  root.innerHTML = `<div class="acc-grid">${card(title, linkNote + forms[view])}${card('Зачем аккаунт', `<ul class="acc-list">
    <li>Тема меняется сразу во всех приложениях</li><li>Спрайты из Morphix для Windows видны везде</li><li>Свои темы и избранное — на любом компьютере</li><li>Без аккаунта всё тоже работает, просто отдельно</li></ul>`)}</div>`;
  root.querySelector('input')?.focus();
}

function drawReset() {
  root.innerHTML = card('Новый пароль', `<form data-f="reset" class="acc-form">${field('password', 'Новый пароль — от 8 символов', 'password', 'autocomplete="new-password" required minlength="8"')}
    <button class="btn btn--accent" type="submit">Сохранить</button></form>`);
}

function drawLink() {
  const i = linkInfo;
  root.innerHTML = card('Подключить приложение', i
    ? `<p class="lead">${esc(i.app)}${i.device ? ` на «${esc(i.device)}»` : ''} просит доступ к аккаунту <b>${esc(me.email)}</b>.</p>
       <p class="note">Код: <b class="acc-code">${esc(want.link)}</b>. Он должен совпадать с тем, что показано в приложении на твоём устройстве.</p>
       <p class="note acc-warn"><b>Внимание.</b> Подключение даёт приложению полный доступ к аккаунту: тема, библиотека, синхронизация. Подтверждай только своё устройство. Если тебе прислали эту ссылку или продиктовали код — нажми «Отмена».</p>
       <div class="acc-row"><button class="btn btn--accent" data-a="linkOk">Подключить</button><button class="btn btn--ghost" data-a="linkNo">Отмена</button></div>`
    : `<form data-f="linkCode" class="acc-form">${field('code', 'Код из приложения', 'text', `autocomplete="off" required placeholder="ABCD-EFGH"`)}
       <button class="btn btn--accent" type="submit">Дальше</button></form>`);
}

function drawProfile() {
  const verified = me.emailVerified;
  const sess = sessions ? sessions.map((s) => `<li class="acc-sess${s.current ? ' is-cur' : ''}"><div><b>${esc(s.app || (s.via === 'login' || s.via === 'register' ? 'Браузер или приложение' : 'Вход'))}</b>${s.device ? ` · ${esc(s.device)}` : ''}<small>с ${fmtDate(s.createdAt)}${s.current ? ' · этот вход' : ''}</small></div>${s.current ? '' : `<button class="btn btn--sm btn--ghost" data-end="${esc(s.id)}">Выйти</button>`}</li>`).join('') : '<li class="note">Загружаю…</li>';
  root.innerHTML = `<div class="acc-grid">
    ${card('Ты', `<p class="lead"><b>${esc(me.name || 'Без имени')}</b><br>${esc(me.email)} ${verified ? '<span class="chip is-on">почта подтверждена</span>' : '<span class="chip">почта не подтверждена</span>'}</p>
      ${verified ? '' : '<p class="note">Подтверди почту — так восстановишь пароль, если забудешь. <button class="btn btn--sm" data-a="verifySend">Прислать письмо</button></p>'}
      <form data-f="name" class="acc-form acc-inline">${field('name', 'Имя', 'text', `value="${esc(me.name || '')}" maxlength="64"`)}<button class="btn btn--sm" type="submit">Сохранить</button></form>
      <div class="acc-row"><button class="btn btn--sm btn--ghost" data-a="logout">Выйти</button></div>`)}
    ${card('Подключить приложение', `<p class="note">В приложении нажми «Войти через сайт» — откроется эта страница с кодом. Или введи код сам:</p>
      <form data-f="linkCode" class="acc-form acc-inline">${field('code', 'Код', 'text', 'autocomplete="off" required placeholder="ABCD-EFGH"')}<button class="btn btn--sm btn--accent" type="submit">Подключить</button></form>`)}
    ${card('Где ты вошёл', `<ul class="acc-sessions">${sess}</ul>${sessions && sessions.length > 1 ? '<button class="btn btn--sm btn--ghost" data-a="endOthers">Выйти везде, кроме этого браузера</button>' : ''}`)}
    ${subsCard()}
    ${card('Приложения', `<ul class="acc-apps">${APPS.map(([id, n, d]) => `<li><div><b>${n}</b><small>${d}</small></div><a class="btn btn--sm" href="${api}/updates/${id}/download">Скачать</a></li>`).join('')}</ul>
      <p class="note">Установщики пока без подписи — Windows может спросить «Запустить всё равно?».</p>`)}
    ${card('Пароль', `<form data-f="password" class="acc-form">${field('currentPassword', 'Текущий пароль', 'password', 'autocomplete="current-password" required')}${field('newPassword', 'Новый — от 8 символов', 'password', 'autocomplete="new-password" required minlength="8"')}<button class="btn btn--sm" type="submit">Сменить</button></form>`)}
    ${card('Твои данные', `<p class="note">Всё, что хранит Morphix о тебе, одним файлом. Удаление — навсегда, вместе с темами и спрайтами.</p>
      <div class="acc-row"><button class="btn btn--sm" data-a="export">Скачать мои данные</button><button class="btn btn--sm btn--ghost acc-danger" data-a="delete">Удалить аккаунт</button></div>`)}
  </div>`;
  if (!sessions) loadSessions();
  if (!subs) loadSubs();
}

async function loadSessions() {
  try { sessions = (await call('GET', '/id/sessions')).sessions; } catch { sessions = []; }
  if (me && want.link === null) drawProfile();
}

async function loadMe() {
  if (!tok.get()) { me = null; return; }
  try { me = (await call('GET', '/id/me')).user; } catch (e) { if (e.status === 401) tok.set(''); me = null; }
}

async function loadLink() {
  linkInfo = null;
  if (!want.link) return; // пусто — ждём, пока человек введёт код сам
  try { linkInfo = await call('GET', '/id/link/' + encodeURIComponent(want.link)); }
  catch (e) { toast(e.message); want.link = ''; }
}

// ---------- действия ----------
async function guard(fn) {
  if (busy) return; busy = true;
  try { await fn(); } catch (e) { toast(e.message || 'Не вышло'); } finally { busy = false; }
}
root.addEventListener('click', (e) => {
  const v = e.target.closest('[data-v]');
  if (v) { view = v.dataset.v; return draw(); }
  const buy = e.target.closest('[data-buy]');
  if (buy) return guard(async () => {
    const [app, period] = buy.dataset.buy.split(':');
    const r = await call('POST', '/subs/checkout', { app, period, returnTo: location.origin + location.pathname + '#subs' });
    if (r.payment?.status === 'succeeded') { subs = r.subs; toast('Готово, подписка активна'); return drawProfile(); }
    if (r.confirmationUrl) location.href = r.confirmationUrl;
  });
  const ps = e.target.closest('[data-pstyle]');
  if (ps) return guard(async () => { const [k, v] = ps.dataset.pstyle.split(':'); const j = await call('PATCH', '/id/me', { profileStyle: { ...(me.profileStyle || {}), [k]: v } }); me = j.user || me; drawProfile(); });
  const wr = e.target.closest('[data-wear]');
  if (wr) return guard(async () => { const [k, v] = wr.dataset.wear.split(':'); subs = await call('POST', '/subs/wear', { [k]: v }); drawProfile(); });
  const itm = e.target.closest('[data-item]');
  if (itm) return guard(async () => { const r = await call('GET', '/subs/theme/' + encodeURIComponent(itm.dataset.item)); if (r.theme) location.href = studioLink(r.theme); });
  const end = e.target.closest('[data-end]');
  if (end) return guard(async () => { await call('DELETE', '/id/sessions/' + end.dataset.end); sessions = null; toast('Вышел на том устройстве'); drawProfile(); });
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (!a) return;
  guard(async () => {
    if (a === 'logout') { await call('POST', '/id/logout').catch(() => {}); tok.set(''); me = null; sessions = null; view = 'login'; toast('Вышел'); return draw(); }
    if (a === 'verifySend') { await call('POST', '/id/verify/send'); return toast('Письмо отправлено — загляни в почту'); }
    if (a === 'endOthers') { const r = await call('POST', '/id/sessions/end-others'); sessions = null; toast(`Вышел на ${r.ended} устройствах`); return drawProfile(); }
    if (a === 'linkOk') { const r = await call('POST', '/id/link/confirm', { code: want.link }); want.link = null; clearHash(); sessions = null; toast(`Готово: ${r.app} подключено`); return draw(); }
    if (a === 'linkNo') { want.link = null; clearHash(); return draw(); }
    if (a === 'export') {
      const j = await call('GET', '/id/export');
      const url = URL.createObjectURL(new Blob([JSON.stringify(j, null, 2)], { type: 'application/json' }));
      const l = document.createElement('a'); l.href = url; l.download = 'morphix-data.json'; l.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      return;
    }
    if (a === 'delete') {
      const p = prompt('Удалить аккаунт навсегда? Темы, спрайты и подписки пропадут. Введи пароль, чтобы подтвердить:');
      if (!p) return;
      await call('DELETE', '/id/me', { password: p }); tok.set(''); me = null; toast('Аккаунт удалён'); view = 'login'; return draw();
    }
  });
});

root.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-f]'); if (!f) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  guard(async () => {
    switch (f.dataset.f) {
      case 'login': case 'register': {
        const j = await call('POST', f.dataset.f === 'login' ? '/id/login' : '/id/register', d);
        tok.set(j.token); me = j.user; sessions = null;
        if (f.dataset.f === 'register') toast('Аккаунт создан. Письмо для подтверждения почты — уже в пути');
        await loadLink(); return draw();
      }
      case 'forgot': await call('POST', '/id/password/forgot', { email: d.email }); toast('Если такой аккаунт есть — письмо со ссылкой уже в почте'); view = 'login'; return draw();
      case 'reset': await call('POST', '/id/password/reset', { token: want.reset, newPassword: d.password }); want.reset = null; clearHash(); toast('Пароль сменён — войди с новым'); view = 'login'; return draw();
      case 'name': { const j = await call('PATCH', '/id/me', { name: d.name }); me = j.user || me; return toast('Сохранил'); }
      case 'password': await call('POST', '/id/password', d); f.reset(); return toast('Пароль сменён');
      case 'linkCode': want.link = String(d.code || '').trim().toUpperCase(); await loadLink(); return draw();
    }
  });
});

// ---------- старт ----------
if (api) {
  if (want.verify) {
    try { await call('POST', '/id/verify', { token: want.verify }); toast('Почта подтверждена'); } catch (e) { toast(e.message); }
    want.verify = null; clearHash();
  }
  await loadMe();
  if (me && want.link) await loadLink();
}
draw();
