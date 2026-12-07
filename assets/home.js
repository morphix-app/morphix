(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Слабое железо, тач-экран или режим экономии трафика — облегчённый режим: без слежения за мышью и с меньшим числом частиц.
const conn = navigator.connection || {};
// Слабое железо определяем заранее (ядра, память, медленная сеть, тач), а потом проверяем замером FPS: если кадры тяжёлые, уходим в lite на лету.
// 7.12: замер больше не запоминаем — один неудачный замер (вкладка в фоне, окно перекрыто, шрифты грузятся) выключал анимацию на ПК на 14 дней
let remembered = false; try { localStorage.removeItem('mx-perf'); } catch {}
let lite = reduce || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer: coarse)').matches || remembered;
if (lite) document.documentElement.classList.add('lite');
let goLite = () => {};   // подменяется ниже, когда есть что останавливать
// Что сейчас на экране: анимации за его пределами ставятся на паузу.
const vis = new Map();
const watch = (el, cb) => new IntersectionObserver(([e]) => { vis.set(el, e.isIntersecting); el.classList.toggle('paused', !e.isIntersecting); cb && cb(e.isIntersecting); }, {rootMargin:'100px'}).observe(el);
const shown = el => vis.get(el) !== false && !document.hidden;

/* ---------- темы ---------- */
const THEMES = [
  {id:'morphix',n:'Morphix',bg:'#0D0B0C',sf:'#171314',tx:'#F5EFEE',mu:'#A89B9C',ac:'#FFFFFF',ac2:'#BDB6B4',fh:'Unbounded',fb:'Manrope'},
  {id:'neon',n:'Неоновая ночь',bg:'#0E0F1A',sf:'#171933',tx:'#F3F1EC',mu:'#B8BCD6',ac:'#C8F560',ac2:'#7C5CFF',fh:'Unbounded',fb:'Manrope'},
  {id:'vinyl',n:'Закатный винил',bg:'#1C1416',sf:'#2A1E21',tx:'#F6EBDD',mu:'#B9A595',ac:'#EE8A5E',ac2:'#D97A93',fh:'Onest',fb:'Golos Text'},
  {id:'forest',n:'Хвоя',bg:'#0F1A14',sf:'#18271E',tx:'#EDF1E8',mu:'#A3B3A2',ac:'#9CC48A',ac2:'#D9B26A',fh:'Lora',fb:'Golos Text'},
  {id:'paper',n:'Бумага',bg:'#F3EEE4',sf:'#FBF8F1',tx:'#2A2520',mu:'#6B6257',ac:'#B0502A',ac2:'#3F6B5C',fh:'Lora',fb:'Golos Text'},
  {id:'sleep',n:'Спит',bg:'#0A0B12',sf:'#12141F',tx:'#ECEAF2',mu:'#9A9CB0',ac:'#E2615B',ac2:'#6E7BD8',fh:'Unbounded',fb:'Manrope'},
  {id:'wine',n:'Вино',bg:'#150C0F',sf:'#22141A',tx:'#F3E7EA',mu:'#AC939A',ac:'#E58BA0',ac2:'#B58A5C',fh:'Cormorant Garamond',fb:'Literata'},
  {id:'aurora',n:'Сияние',bg:'#090D12',sf:'#111821',tx:'#ECF4F3',mu:'#9DB0B0',ac:'#8FF0D2',ac2:'#7AA8F0',fh:'Unbounded',fb:'Manrope'},
];
const lum = h => { const n = parseInt(h.slice(1),16), c = [n>>16,(n>>8)&255,n&255].map(v => (v/=255) <= .03928 ? v/12.92 : ((v+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
function applyTheme(t){
  const r = document.documentElement.style;
  r.setProperty('--t-bg',t.bg); r.setProperty('--t-sf',t.sf); r.setProperty('--t-tx',t.tx); r.setProperty('--t-mu',t.mu);
  r.setProperty('--t-ac',t.ac); r.setProperty('--t-ac2',t.ac2); r.setProperty('--t-on', lum(t.ac) > .45 ? '#111' : '#fff');
  r.setProperty('--t-fh',`'${t.fh}'`); r.setProperty('--t-fb',`'${t.fb}'`);
  $$('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.t === t.id));
  const mi = $('#miniIsl'); mi.classList.add('wide'); $('#miniTxt').textContent = 'Тема: ' + t.n;
  clearTimeout(applyTheme.tm); applyTheme.tm = setTimeout(() => { mi.classList.remove('wide'); $('#miniTxt').textContent = 'Morphix'; }, 1800);
  drawWall();
}
for (const box of ['#pick','#pick2']) {
  const host = $(box);
  THEMES.slice(0, box === '#pick' ? 6 : 8).forEach(t => {
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.t = t.id; b.setAttribute('aria-pressed', t.id === 'morphix');
    b.innerHTML = `<i style="background:linear-gradient(135deg,${t.ac} 0 50%,${t.bg} 50%)"></i>${t.n}`;
    b.onclick = () => { applyTheme(t); click(); }; host.append(b);
  });
}
const tg = $('#tgrid');
THEMES.forEach(t => {
  const b = document.createElement('button'); b.className = 'tcard'; b.style.background = t.bg; b.title = t.n;
  b.innerHTML = `<span style="color:${t.tx}" data-ff="${t.fh}">${t.n}</span><i style="background:${t.sf}"></i><u style="background:${t.ac}"></u>`;
  b.onclick = () => { applyTheme(t); click(); document.getElementById('top').scrollIntoView({behavior:'smooth'}); };
  tg.append(b);
});
// шрифты карточек тем подгружаем, только когда сетка подъехала к экрану (иначе ~100 КБ шрифтов уходят зря)
new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); $$('[data-ff]', tg).forEach(e => e.style.fontFamily = `'${e.dataset.ff}'`); }, {rootMargin:'400px'}).observe(tg);

/* ---------- часы, календарь ---------- */
const days = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function tick(){
  const d = new Date(), hm = d.toTimeString().slice(0,5);
  $('#clk').textContent = hm; $('#islClock').textContent = hm; $('#wtime').textContent = hm;
  $('#clkd').textContent = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
}
tick(); setInterval(() => { if (!document.hidden) tick(); }, 5000);
(() => { const cal = $('#cal'), d = new Date(), first = (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7, n = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate();
  let h = 'ПВСЧПСВ'.split('').map(x => `<span>${x}</span>`).join('');
  for (let i = 0; i < first; i++) h += '<span></span>';
  for (let i = 1; i <= Math.min(n, 35 - first); i++) h += `<span class="${i === d.getDate() ? 'on' : ''}">${i}</span>`;
  cal.innerHTML = h; })();
const bars = $('#bars'); for (let i = 0; i < 14; i++) { const e = document.createElement('i'); e.style.animationDelay = (-Math.random()).toFixed(2)+'s'; e.style.animationDuration = (.5+Math.random()*.6).toFixed(2)+'s'; bars.append(e); }
const eq = $('#eq'); for (let i = 0; i < 6; i++) { const e = document.createElement('i'); e.style.animationDelay = (-Math.random()).toFixed(2)+'s'; e.style.animationDuration = (.4+Math.random()*.5).toFixed(2)+'s'; eq.append(e); }

/* ---------- 3D-стол следует за мышью ---------- */
const desk = $('#desk'), hero = $('.hero');
let mx = 0, my = 0, tx = 0, ty = 0, inHero = false;
let hr = hero.getBoundingClientRect(), hrT = 0, px = 0, py = 0;   // прямоугольник героя читаем редко, не на каждое движение мыши
const hrRead = () => { hr = hero.getBoundingClientRect(); };
addEventListener('scroll', () => { if (!hrT) hrT = setTimeout(() => { hrT = 0; hrRead(); }, 200); }, {passive:true});
addEventListener('resize', hrRead, {passive:true});
hero.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (performance.now() - lastAct > 400) wake(); lastAct = performance.now(); if (lite || e.pointerType === 'touch') return; mx = (px - hr.left) / hr.width - .5; my = (py - hr.top) / hr.height - .5; inHero = true; }, {passive:true});
hero.addEventListener('pointerleave', () => inHero = false, {passive:true});
const small = () => innerWidth <= 700;
let deskRaf = 0, isSmall = small(); addEventListener('resize', () => isSmall = small(), {passive:true});
let lastDesk = 0, lastAct = performance.now();
const wake = () => { lastAct = performance.now(); startDesk(); startField(); };
function loop(t){
  deskRaf = 0; if (lite || !shown(hero)) return;
  // в простое стол лишь чуть покачивается: хватит 30 кадров; за мышью — все 60
  if (t - lastAct > 9000) return;   // 9 с без мыши: стол замирает, пока не шевельнёшь мышью
  if (!inHero && t - lastDesk < 48) { deskRaf = requestAnimationFrame(loop); return; } lastDesk = t;
  const ix = inHero ? mx : Math.sin(t/3200)*.18, iy = inHero ? my : Math.cos(t/4100)*.12;
  const nx = tx + (ix - tx) * .06, ny = ty + (iy - ty) * .06;
  if (Math.abs(nx - tx) + Math.abs(ny - ty) > .0004) { tx = nx; ty = ny;
    desk.style.transform = `${isSmall ? 'scale(.56) ' : ''}rotateX(${(12 - ty*14).toFixed(2)}deg) rotateY(${(-14 + tx*22).toFixed(2)}deg) rotateZ(1deg)`; }
  deskRaf = requestAnimationFrame(loop);
}
const startDesk = () => { if (!lite && !deskRaf) deskRaf = requestAnimationFrame(loop); };
if (!lite) desk.style.transition = 'none';

/* ---------- пиксельное поле в герое ---------- */
const cv = $('#field'), cx = cv.getContext('2d'); let W, H, P = [], pm = {x:-999,y:-999};
const MARK = 'M6 9h27v3h-27ZM6 12h33v3h-33ZM6 15h6v3h-6ZM21 15h6v3h-6ZM33 15h9v3h-9ZM6 18h6v3h-6ZM21 18h6v3h-6ZM36 18h6v3h-6ZM6 21h6v3h-6ZM21 21h6v3h-6ZM36 21h6v3h-6ZM6 24h6v3h-6ZM21 24h6v3h-6ZM36 24h6v3h-6ZM6 27h6v3h-6ZM21 27h6v3h-6ZM36 27h6v3h-6ZM6 30h6v3h-6ZM21 30h6v3h-6ZM36 30h6v3h-6ZM6 33h6v3h-6ZM21 33h6v3h-6ZM36 33h6v3h-6ZM6 36h6v3h-6ZM21 36h6v3h-6ZM36 36h6v3h-6Z';
const cells = []; MARK.replace(/M(\d+) (\d+)h(\d+)/g, (_, x, y, w) => { for (let i = 0; i < +w; i += 3) cells.push([+x + i, +y]); });
function size(){
  // пиксели и так квадратные: высокая чёткость не нужна, а нагрузка на ретине выросла бы вчетверо, поэтому DPR = 1
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W; cv.height = H;
  const s = Math.max(5, Math.min(W, H) / 70), ox = W - 15*s, oy = H - 12*s;   // знак собирается в правом нижнем углу героя
  P = cells.map(([x, y]) => ({ hx: ox + x/3*s, hy: oy + y/3*s, x: Math.random()*W, y: Math.random()*H, vx: 0, vy: 0, s: s*.86 }));
  for (let i = 0, n = lite ? 50 : 70; i < n; i++) P.push({ hx: Math.random()*W, hy: Math.random()*H, x: Math.random()*W, y: Math.random()*H, vx: 0, vy: 0, s: 2 + Math.random()*2, dust: true, ph: Math.random()*6 });
}
let cvr = cv.getBoundingClientRect(); addEventListener('scroll', () => { cvr = cv.getBoundingClientRect(); }, {passive:true});
hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; pm.x = e.clientX - cvr.left; pm.y = e.clientY - cvr.top; }, {passive:true});
hero.addEventListener('pointerleave', () => { pm.x = pm.y = -999; });
let fieldRaf = 0, lastField = 0;
function draw(t){
  fieldRaf = 0;
  if (!lite && t - lastField < 45 && pm.x < -900) { if (shown(hero)) fieldRaf = requestAnimationFrame(draw); return; } lastField = t;   // без мыши рисуем ~20 кадров/с
  for (const p of P) {
    cx.clearRect(p.ox - 1, p.oy - 1, p.s + 2, p.s + 2);   // стираем только прошлое место частицы, а не весь холст
  }
  for (const p of P) {
    const dx = p.x - pm.x, dy = p.y - pm.y, d2 = dx*dx + dy*dy, R = 120;
    if (d2 < R*R) { const d = Math.sqrt(d2) + 1, f = (1 - d/R) * 2.2; p.vx += dx/d*f; p.vy += dy/d*f; }
    const hy = p.dust ? p.hy + Math.sin(t/1800 + p.ph)*8 : p.hy;
    p.vx += (p.hx - p.x) * .012; p.vy += (hy - p.y) * .012; p.vx *= .86; p.vy *= .86; p.x += p.vx; p.y += p.vy;
    const near = d2 < 160*160 ? 1 - Math.sqrt(d2)/160 : 0;
    cx.fillStyle = p.dust ? `rgba(255,255,255,${.08 + near*.5})` : `rgba(255,255,255,${.07 + near*.35})`;
    p.ox = Math.round(p.x); p.oy = Math.round(p.y); cx.fillRect(p.ox, p.oy, p.s, p.s);
  }
  if (!lite && shown(hero) && t - lastAct < 9000) fieldRaf = requestAnimationFrame(draw);
}
const startField = () => { if (!fieldRaf) fieldRaf = requestAnimationFrame(draw); };
let rsz; size(); addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { size(); cvr = cv.getBoundingClientRect(); if (lite) { for (const p of P) { p.x = p.hx; p.y = p.hy; } startField(); } }, 150); }, {passive:true});
if (lite) for (const p of P) { p.x = p.hx; p.y = p.hy; }   // в облегчённом режиме знак сразу собран и рисуется один раз
startField();
watch(hero, on => { if (on) { startDesk(); startField(); } });
// переход в облегчённый режим на лету
goLite = () => {
  if (lite) return; lite = true; document.documentElement.classList.add('lite');
  cancelAnimationFrame(deskRaf); deskRaf = 0; cancelAnimationFrame(fieldRaf); fieldRaf = 0; inHero = false;
  desk.style.transition = ''; desk.style.transform = ''; 
  for (const p of P) { p.x = p.hx; p.y = p.hy; } P.length = Math.min(P.length, cells.length + 50); startField();
};
// замер: после загрузки берём 90 кадров; если медиана хуже ~38 кадров/с, облегчаем сайт
if (!lite) addEventListener('load', () => setTimeout(() => {
  const d = []; let last = 0;
  const f = n => { if (document.hidden || !shown(hero) || !document.hasFocus()) { last = 0; if (d.length < 90) requestAnimationFrame(f); return; }
    const gap = last ? n - last : 0; last = n;
    if (gap && gap < 250) d.push(gap);   // провалы >250 мс — окно было перекрыто или вкладку душил браузер, это не про железо
    if (d.length < 90) return void requestAnimationFrame(f);
    d.sort((a, b) => a - b); if (d[45] > 34) goLite(); };   // медиана хуже ~30 кадров/с
  requestAnimationFrame(f);
}, 2500));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { startDesk(); startField(); } });

/* ---------- шапка ---------- */
const nav = $('#nav'); let solid = false; addEventListener('scroll', () => { const v = scrollY > 20; if (v !== solid) nav.classList.toggle('is-solid', solid = v); }, {passive:true});

/* ---------- появление и счётчики ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-count]', e.target).forEach(b => { const to = +b.dataset.count, t0 = performance.now();
    const st = n => { const k = Math.min(1, (n - t0)/1100); b.textContent = Math.round(to * (1 - (1-k)**3)); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
}), {threshold:.15});
$$('.reveal').forEach(el => io.observe(el));

/* ---------- звук (синтез, низкие мягкие) ---------- */
let AC, pack = 'keys';
function env(g, a, d, v){ const n = AC.currentTime; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(.0001, n + a + d); }
function noise(dur){ const b = AC.createBuffer(1, AC.sampleRate*dur, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; const s = AC.createBufferSource(); s.buffer = b; return s; }
function osc(type, f, f2, dur, v, a = .003){ const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + dur*.7); env(g, a, dur, v); o.connect(g).connect(AC.destination); o.start(); o.stop(n + dur + .05); }
function nz(fr, q, dur, v, type = 'lowpass'){ const s = noise(dur + .02), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = type; f.frequency.value = fr; f.Q.value = q; env(g, .002, dur, v); s.connect(f).connect(g).connect(AC.destination); s.start(); }
function play(p = pack){
  try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const j = 1 + (Math.random() - .5)*.08;
  if (p === 'keys') { nz(900*j, .7, .05, .5); osc('sine', 115*j, 80, .09, .35); }
  else if (p === 'bubble') { osc('sine', 240*j, 470*j, .13, .28, .006); setTimeout(() => osc('sine', 320*j, 560*j, .09, .12, .004), 45); }
  else if (p === 'wood') { osc('triangle', 190*j, 170, .12, .32); nz(720*j, 4, .03, .3, 'bandpass'); }
  else { osc('sine', 300*j, 260, .07, .2, .004); nz(1400, .5, .02, .12); }
}
const click = () => play('soft');

/* ---------- Windows: вкладки фич ---------- */
const tabs = $$('#flist button'), panes = $$('#panel .pane');
tabs.forEach(b => b.onclick = () => { tabs.forEach(x => x.setAttribute('aria-selected', x === b)); panes.forEach((p, i) => p.classList.toggle('on', i == b.dataset.p)); if (b.dataset.p == 2) drawWall(); });

// виджет: размеры
const SZ = { s:[150,90,26,0], m:[240,130,46,1], l:[320,190,66,1] };
$$('#sizes button').forEach(b => b.onclick = () => { $$('#sizes button').forEach(x => x.setAttribute('aria-pressed', x === b)); const [w,h,f,e] = SZ[b.dataset.s];
  const c = $('#wcard'); c.style.width = w+'px'; c.style.height = h+'px'; $('#wtime').style.fontSize = f+'px'; $('#wextra').style.display = e ? '' : 'none'; click(); });
$('#wcard').style.cssText = 'width:240px;height:130px';

// обои
let wallKind = 'grad', seed = 7;
const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
function drawWall(){
  const c = $('#wall'); if (!c.clientWidth) return; const g = c.getContext('2d'), k = lite ? 1 : 2, w = c.width = c.clientWidth*k, h = c.height = c.clientHeight*k;
  const cs = getComputedStyle(document.documentElement), bg = cs.getPropertyValue('--t-bg').trim(), ac = cs.getPropertyValue('--t-ac').trim(), ac2 = cs.getPropertyValue('--t-ac2').trim();
  const s0 = seed; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (wallKind === 'pix') { const s = 9*k; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const v = rnd(); const k = (x/w + (1-y/h))/2; if (v < k*.5) { g.globalAlpha = .15 + v; g.fillStyle = v < k*.2 ? ac : ac2; g.fillRect(x+1, y+1, s-2, s-2); } } g.globalAlpha = 1; }
  else { const n = wallKind === 'light' ? 2 : 3; for (let i = 0; i < n; i++) { const x = rnd()*w, y = rnd()*h*.8, r = (wallKind === 'light' ? .5 : .75)*w*(.6 + rnd()*.5);
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, (i%2 ? ac2 : ac) + (wallKind === 'light' ? 'aa' : '66')); gr.addColorStop(1, (i%2 ? ac2 : ac) + '00'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = (Math.random() - .5)*14; d[i] += v; d[i+1] += v; d[i+2] += v; } g.putImageData(im, 0, 0); }
  seed = s0;
}
$$('#wallKind button').forEach(b => b.onclick = () => { if (b.dataset.k === 'again') seed = (seed*48271 + 11) % 2147483647; else { wallKind = b.dataset.k; $$('#wallKind button').forEach(x => x.dataset.k !== 'again' && x.setAttribute('aria-pressed', x === b)); } drawWall(); click(); });

// курсоры
const CUR = {
  round: `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M6 4 L6 25 L11.5 20 L15.5 28.5 L19 27 L15 18.5 L23 18.5 Z' fill='%230D0B0C' stroke='white' stroke-width='2.4' stroke-linejoin='round'/></svg>`,
  thin:  `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M6 4 L6 24 L11 19.5 L14.8 27.5 L16.6 26.7 L12.9 18.6 L20.5 18.6 Z' fill='white' stroke='%230D0B0C' stroke-width='1'/></svg>`,
  sharp: `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M5 3 L5 26 L11 20.5 L15 29 L18.5 27.5 L14.6 19 L23.5 19 Z' fill='white' stroke='%230D0B0C' stroke-width='1.6' stroke-linejoin='miter'/></svg>`
};
function setCur(k){ const svg = CUR[k]; $('#curArea').style.cursor = `url("data:image/svg+xml,${svg.replace(/"/g,"'").replace(/#/g,'%23')}") 5 3, auto`;
  $('#curShow').innerHTML = ['round','thin','sharp'].map(x => `<span style="opacity:${x === k ? 1 : .25};display:inline-block;transition:opacity .3s">${decodeURIComponent(CUR[x]).replace(/width='32' height='32'/, "width='56' height='56'")}</span>`).join('');
  $$('#curKind button').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === k)); }
$$('#curKind button').forEach(b => b.onclick = () => { setCur(b.dataset.c); click(); }); setCur('round');

// звуки
$$('#sndKind button').forEach(b => b.onclick = () => { pack = b.dataset.s; $$('#sndKind button').forEach(x => x.setAttribute('aria-pressed', x === b)); play(); });
$$('.key').forEach(k => k.addEventListener('pointerdown', () => play()));

// профили
const PROF = {
  work:[[4,8,30,40],[4,54,30,38],[38,8,24,84],[66,8,30,30]],
  game:[[70,8,26,22],[70,34,26,22],[4,70,22,22],[30,70,22,22]],
  eve: [[30,20,40,40],[30,64,40,14],[4,8,14,20],[82,8,14,20]] };
function setProf(k){ $$('#map i').forEach((e, i) => { const [l,t,w,h] = PROF[k][i]; Object.assign(e.style, {left:l+'%', top:t+'%', width:w+'%', height:h+'%'}); }); $$('#prof button').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === k)); }
$$('#prof button').forEach(b => b.onclick = () => { setProf(b.dataset.p); click(); }); setProf('work');

$('#undoBtn').onclick = () => { applyTheme(THEMES[0]); play('wood'); $('#undoBtn').textContent = 'Готово, всё как было'; setTimeout(() => $('#undoBtn').textContent = 'Вернуть как было', 1800); };

/* ---------- остров ---------- */
const isl = $('#isl');
const DIM = { idle:[230,44,22], music:[440,98,32], timer:[300,50,25], shelf:[400,64,26], note:[400,64,26], vol:[300,46,23] };
let cur = 'idle', auto = true, volT;
function setIsl(s, user){
  cur = s; const [w,h,r] = DIM[s]; isl.style.width = w+'px'; isl.style.height = h+'px'; isl.style.borderRadius = r+'px';
  $$('.s', isl).forEach(e => e.classList.toggle('on', e.dataset.s === s));
  $$('#islCtl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
  if (user) { auto = false; play('bubble'); }
  if (s === 'shelf') { const f = $('.file', isl); f.style.animation = 'none'; f.offsetWidth; f.style.animation = ''; }
}
$$('#islCtl button').forEach(b => b.onclick = () => setIsl(b.dataset.s, true));
const order = ['idle','music','timer','idle','note','shelf'];
let oi = 0; setInterval(() => { if (auto && inView) setIsl(order[++oi % order.length]); }, 3000);
let inView = false; watch($('#screen'), on => inView = on);
let vol = 62, before = 'idle';
isl.addEventListener('wheel', e => { e.preventDefault(); auto = false; if (cur !== 'vol') before = cur; vol = Math.max(0, Math.min(100, vol + (e.deltaY < 0 ? 4 : -4)));
  $('#volI').style.width = vol+'%'; $('#volT').textContent = vol+'%'; setIsl('vol'); play('soft'); clearTimeout(volT); volT = setTimeout(() => setIsl(before), 1400); }, {passive:false});
isl.addEventListener('click', () => setIsl(cur === 'idle' ? 'music' : 'idle', true));
// таймер-помидор
let left = 25*60 - 1;
setInterval(() => { if (!inView) return; left = left > 0 ? left - 1 : 25*60; $('#tmr').textContent = String(Math.floor(left/60)).padStart(2,'0') + ':' + String(left%60).padStart(2,'0'); $('#ringC').style.strokeDashoffset = (75.4 * (1 - left/1500)).toFixed(2); }, 1000);
// перетаскивание острова, как в приложении (и возврат на место)
let drag = null;
isl.addEventListener('pointerdown', e => { drag = {x:e.clientX, y:e.clientY, moved:false}; isl.setPointerCapture(e.pointerId); isl.style.cursor = 'grabbing'; });
isl.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; isl.style.transition = 'none'; isl.style.transform = `translate(${dx}px,${Math.max(0,dy)}px)`; });
isl.addEventListener('pointerup', () => { if (!drag) return; isl.style.cursor = ''; isl.style.transition = ''; isl.style.transform = ''; if (drag.moved) { play('wood'); isl.addEventListener('click', ev => ev.stopImmediatePropagation(), {once:true, capture:true}); } drag = null; });
})();
