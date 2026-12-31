// Плашка про куки + Яндекс Метрика только с согласия.
// Работает только на сайте morphix-app.ru: внутри приложений (Студия и т. п.) ничего не делает и никуда не ходит.
// Пока человек не нажал «Разрешить», к Яндексу не уходит ни одного запроса.
(() => {
  const METRIKA_ID = 114908314; // счётчик «Morphix — сайт» (аккаунт Метрики Раймонда); 0 — выключить Метрику и плашку
  const HOSTS = ['morphix-app.ru', 'www.morphix-app.ru', 'morphix-app.github.io'];
  const KEY = 'mx-consent';
  if (!HOSTS.includes(location.hostname)) return;

  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch {} };

  let loaded = false;
  function loadMetrika() {
    if (loaded || !METRIKA_ID) return;
    loaded = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(s);
    window.ym(METRIKA_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }

  // скачивания — отдельной целью «download» с названием приложения
  document.addEventListener('click', (e) => {
    if (!loaded || get() !== 'yes') return;
    const a = e.target.closest?.('a[download][href]');
    if (!a) return;
    const url = new URL(a.href);
    if (url.origin !== 'https://github.com') return;
    const match = url.pathname.match(/^\/morphix-app\/morphix\/releases\/(?:latest\/download|download\/[^/]+)\/Morphix-(Windows|Island|Studio)-Setup(?:-[0-9.]+)?\.exe$/);
    if (!match) return;
    const app = match[1];
    window.ym(METRIKA_ID, 'reachGoal', 'download', { app });
  }, true);

  function banner(trigger) {
    const current = document.getElementById('mx-consent');
    if (current) {
      if (trigger) current.querySelector('.n').focus();
      return;
    }
    const st = document.createElement('style');
    st.textContent = `
#mx-consent{position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translate(-50%,16px);opacity:0;z-index:2147483000;
  max-height:calc(100dvh - 40px);overflow:auto;width:min(640px,calc(100vw - 24px));box-sizing:border-box;display:flex;align-items:center;gap:16px;
  padding:14px 14px 14px 20px;border-radius:18px;background:rgba(18,16,17,.97);color:#F4F1EE;
  border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px rgba(0,0,0,.45);
  font-family:inherit;font-size:14px;line-height:1.45;
  transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s}
#mx-consent.on{transform:translate(-50%,0);opacity:1}
#mx-consent p{margin:0;flex:1;color:rgba(244,241,238,.82)}
#mx-consent a{color:#fff;text-decoration:underline;text-underline-offset:3px}
#mx-consent .b{display:flex;gap:8px;flex-shrink:0}
#mx-consent button{font:inherit;min-height:44px;font-weight:600;cursor:pointer;border-radius:12px;padding:10px 12px;border:1px solid rgba(255,255,255,.4);
  background:transparent;color:#fff;transition:background .2s,color .2s}
#mx-consent button:hover{background:rgba(255,255,255,.08)}


#mx-consent button:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (max-width:560px){#mx-consent{flex-direction:column;align-items:stretch;gap:12px;padding:16px}#mx-consent .b>*{flex:1}}
@media (prefers-reduced-motion:reduce){#mx-consent{transition:none}}`;
    document.head.appendChild(st);
    const el = document.createElement('div');
    el.id = 'mx-consent';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Куки и статистика');
    el.innerHTML = '<p>Разрешить куки Яндекс Метрики для подсчёта визитов и нажатий? <a href="./legal.html#site">Подробнее</a></p>'
      + '<div class="b"><button type="button" class="n">Отклонить</button><button type="button" class="y">Разрешить</button></div>';
    const close = (v) => {
      if (el.inert) return;
      el.inert = true;
      set(v);
      el.remove();
      st.remove();
      if (v === 'yes') loadMetrika();
      if (trigger) trigger.focus({ preventScroll: true });
    };
    el.querySelector('.y').addEventListener('click', () => close('yes'));
    el.querySelector('.n').addEventListener('click', () => close('no'));
    const hero=document.querySelector('main > .hero[aria-labelledby="headline"]');
    if(hero && !trigger)hero.append(el);
    else document.body.prepend(el);
    if (trigger) el.querySelector('.n').focus();
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  }

  // кнопка «Изменить выбор» на странице документов
  document.addEventListener('click', (e) => {
    if (!e.target.closest || !e.target.closest('[data-consent-reset]')) return;
    e.preventDefault();
    const was = get();
    try { localStorage.removeItem(KEY); } catch {}
    if (was === 'yes' || loaded) { location.reload(); return; } // выключить уже загруженный счётчик можно только перезагрузкой
    banner(e.target.closest('[data-consent-reset]'));
  });

  const start = () => {
    if (!METRIKA_ID) return;
    const v = get();
    if (v === 'yes') loadMetrika();
    else if (v !== 'no') banner();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
