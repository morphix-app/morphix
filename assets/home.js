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

// Что сейчас на экране: анимации за его пределами ставятся на паузу.
const vis = new Map();
const watch = (el, cb) => new IntersectionObserver(([e]) => { vis.set(el, e.isIntersecting); el.classList.toggle('paused', !e.isIntersecting); cb && cb(e.isIntersecting); }, {rootMargin:'100px'}).observe(el);
const shown = el => vis.get(el) !== false && !document.hidden;

/* ---------- темы ---------- */
const scenes=Object.fromEntries(['morphix','neon','vinyl','forest','paper','sleep','wine','aurora'].map((key,i)=>[key,["md002","md004","ma033","mw070","cloudbay","nimbus","md052","halo"][i]]));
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
  paintDesk(t.id);
  const r = document.documentElement.style;
  r.setProperty('--t-bg',t.bg); r.setProperty('--t-sf',t.sf); r.setProperty('--t-tx',t.tx); r.setProperty('--t-mu',t.mu);
  r.setProperty('--t-ac',t.ac); r.setProperty('--t-ac2',t.ac2); r.setProperty('--t-on', lum(t.ac) > .45 ? '#111' : '#fff');
  r.setProperty('--t-fh',`'${t.fh}'`); r.setProperty('--t-fb',`'${t.fb}'`);
  $$('.chip,.tcard').forEach(c => c.setAttribute('aria-pressed', c.dataset.t === t.id));
  $('.pick-note').textContent = 'В примере выбрана тема «' + t.n + '»';
  $('#sceneName').textContent=t.n;
  $('#inkName').textContent=t.n;
  $('#inkFont').textContent=t.fh+' · '+t.fb;
  $('#sampleName').textContent=t.n;
  $('#sampleFace').textContent=t.fh+' · '+t.fb;
  hero.dataset.t=t.id;
  const active=$('#pick [aria-pressed=true]');
  const gallery=$('#pick');
  if(gallery.scrollWidth>gallery.clientWidth){
    gallery.scrollTo({left:active.offsetLeft-(gallery.clientWidth-active.offsetWidth)/2,behavior:reduce?'instant':'smooth'});
  }
  if ($('#wall').closest('.pane').classList.contains('on')) drawWall();
}
for (const box of ['#pick','#pick2']) {
  const host = $(box);
  THEMES.forEach(t => {
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.t = t.id; b.setAttribute('aria-pressed', t.id === 'morphix');
    b.innerHTML = `<i style="background:linear-gradient(135deg,${t.ac} 0 50%,${t.bg} 50%)"></i>${t.n}`;
    if(box==='#pick'){
      b.title=t.n;
      b.setAttribute('aria-label',t.n);
      const thumb=new Image();
      thumb.alt='';thumb.decoding='async';thumb.fetchPriority='low';
      const tile=b.firstElementChild;
      tile.textContent='';
      b.replaceChildren(tile);
      if(!conn.saveData){
        thumb.onload=()=>tile.append(thumb);
        thumb.src='./assets/skyline/'+scenes[t.id]+'-thumb.webp';
      }
    }
    b.onclick = () => { applyTheme(t); click(); }; host.append(b);
  });
}
// Use the same selection for keys, touch, theme cards and the desktop.
function stepTheme(offset,group){
  const pos=THEMES.findIndex(t=>t.id===$('#pick [aria-pressed=true]')?.dataset.t);
  const target=THEMES[(pos+offset+THEMES.length)%THEMES.length];
  applyTheme(target);
  group?.querySelector('[data-t="'+target.id+'"]')?.focus({preventScroll:true});
}
for(const group of $$('.themes-pick'))group.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();stepTheme(e.key==='ArrowRight'?1:-1,group);
});
let swipe;
$('#stage').addEventListener('touchstart',e=>{
  swipe=!e.target.closest('button,input')&&e.touches.length===1?e.touches[0]:null;
},{passive:true});
$('#stage').addEventListener('touchend',e=>{
  const end=e.changedTouches[0],start=swipe;swipe=null;
  if(!start||!end||start.identifier!==end.identifier)return;
  const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy))stepTheme(dx<0?1:-1);
},{passive:true});
$('#stage').addEventListener('touchcancel',()=>{swipe=null},{passive:true});
const tg = $('#tgrid');
THEMES.forEach(t => {
  const b = document.createElement('button'); b.className = 'tcard'; b.style.background = t.bg; b.title = t.n;
  b.innerHTML = `<span style="color:${t.tx}" data-ff="${t.fh}">${t.n}</span><i style="background:linear-gradient(to right,${t.ac} 25%,${t.ac2} 25% 50%,${t.sf} 50% 75%,${t.tx} 75%)"></i>`;
  b.dataset.t = t.id;
  b.setAttribute('aria-pressed', t.id === 'morphix');
  b.onclick = () => {applyTheme(t);click();};
  tg.append(b);
});
$('#tryDesk').onclick=()=>{
  const target=$('#pick [aria-pressed=true]')||$('.pick-note');
  target.focus({preventScroll:true});
  $('.hero__controls').scrollIntoView({block:'end',behavior:reduce?'instant':'smooth'});
};
// шрифты карточек тем подгружаем, только когда сетка подъехала к экрану (иначе ~100 КБ шрифтов уходят зря)
if (!conn.saveData) new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); $$('[data-ff]', tg).forEach(e => e.style.fontFamily = `'${e.dataset.ff}'`); }, {rootMargin:'400px'}).observe(tg);

/* ---------- часы, календарь ---------- */
const days = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function tick(){
  const d = new Date(), hm = d.toTimeString().slice(0,5);
  $('#clk').textContent = hm; $('#trayTime').textContent = hm; $('#islClock').textContent = hm; $('#wtime').textContent = hm;
  $('#clkd').textContent = `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
  $('#wextra').textContent = $('#clkd').textContent;
  $('#sharedTime').textContent=hm;
  $('#sharedDate').textContent=$('#clkd').textContent;
  if ($('#cal').dataset.day !== d.toDateString()) calendar(d);
}
let clockTimer;
function syncClock(){
  clearTimeout(clockTimer);
  if (document.hidden) return;
  tick();
  clockTimer = setTimeout(syncClock, 60020 - Date.now() % 60000);
}
syncClock();
document.addEventListener('visibilitychange', syncClock);
function calendar(d){
  const cal = $('#cal'), first = (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7, n = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate();
  cal.dataset.day = d.toDateString();
  const month = d.toLocaleDateString('ru-RU',{month:'long'});
  $('.w--cal .w__k').textContent = month[0].toUpperCase()+month.slice(1);
  let h = 'ПВСЧПСВ'.split('').map(x => `<span>${x}</span>`).join('');
  for (let i = 0; i < first; i++) h += '<span></span>';
  for (let i = 1; i <= n; i++) h += `<span class="${i === d.getDate() ? 'on' : ''}">${i}</span>`;
  cal.innerHTML = h;
}
const eq = $('#eq'); for (let i = 0; i < 6; i++) { const e = document.createElement('i'); e.style.animationDelay = (-Math.random()).toFixed(2)+'s'; e.style.animationDuration = (.4+Math.random()*.5).toFixed(2)+'s'; eq.append(e); }

/* Each example is an illustration, never a request to change the desktop. */
const desk=$('#desk'), hero=$('.hero'), wallArt=hero.querySelector('.desk__wall');
let paintNumber=0;
function paintDesk(id){
  const revision=++paintNumber;
  const old=wallArt.querySelector('.active');
  if(old?.dataset.scene===id)return;
  function show(next){
    if(revision!==paintNumber)return;
    document.documentElement.style.setProperty('--preview-img','url("'+(next.currentSrc||next.src)+'")');
    for(const node of wallArt.querySelectorAll('.vista'))if(node!==old && node!==next && node.dataset.scene!=='morphix')node.remove();
    if(!next.isConnected)wallArt.append(next);
    next.getBoundingClientRect();
    next.classList.add('active');
    if(old)old.classList.remove('active');
    if(old&&old.dataset.scene!=='morphix')setTimeout(()=>{if(!old.classList.contains('active'))old.remove()},660);
  }
  if(id==='morphix'){show(wallArt.querySelector('[data-scene=morphix]'));return}
  const file='./assets/skyline/'+scenes[id];
  const img=new Image();
  img.className='vista';img.alt='';img.dataset.scene=id;
  img.sizes='100vw';img.srcset=file+'-small.webp 860w, '+file+'.webp 1672w';img.src=file+'.webp';
  img.decode().then(()=>show(img)).catch(()=>{
    if(revision!==paintNumber)return;
    show(wallArt.querySelector('[data-scene=morphix]'));
    $('.pick-note').textContent='Не удалось загрузить обои. Нажми на тему ещё раз.';
  });
}
document.documentElement.style.setProperty('--preview-img','url("'+(wallArt.querySelector('.vista').currentSrc||wallArt.querySelector('.vista').src)+'")');
const deck = $('#miniIsl'), shownTrack=$('#trackName'), activeCover=$('#songArt');
const seek=$('#scrub'), demo=$('#playDemo'), tickLabel=$('#elapsed');
const playlist=[
  ['Ночной проспект','night-drive',198],
  ['Тёплый винил','md005',172],
  ['Под кольцами','md002',215],
  ['Край лета','cloudbay',189]
];
const fmt=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
let playing=!reduce, track=0, mark=74, start=0, ticker;
const waveform=$('#bars');
for(let i=0;i<60;i++){
  const bar=document.createElement('i');
  const mod=Math.abs(Math.sin(.361*i+1)*Math.cos(.42*i+.6));
  bar.style.height=(16+54*mod+25*Math.sin(i*7.26)**2)+'%';
  bar.style.animationDelay=(-((i*97)%43)*.048)+'s';
  bar.style.animationDuration=(.52+((i*41)%8)*.1)+'s';
  waveform.append(bar);
}
function displayTime(){
  const v=Math.floor(mark);
  tickLabel.textContent=fmt(v);
  seek.value=v;
  const fraction=mark/Number(seek.max);
  waveform.style.setProperty('--pos',(fraction*100)+'%');
  seek.setAttribute('aria-valuetext',fmt(v)+' из '+fmt(Number(seek.max)));
}
function reschedule(){
  clearInterval(ticker);
  const run=playing && shown(hero) && !deck.hidden;
  deck.classList.toggle('still',!run);
  demo.setAttribute('aria-label',playing?'Приостановить анимацию плеера':'Запустить анимацию плеера');
  demo.setAttribute('data-playing',String(playing));
  if(!run)return;
  start=performance.now();
  ticker=setInterval(()=>{
    const now=performance.now();
    mark+=(now-start)/1000;start=now;
    if(mark>=Number(seek.max))changeTrack(1);
    else displayTime();
  },500);
}
function changeTrack(by){
  track=(track+by+playlist.length)%playlist.length;
  const [name,art,seconds]=playlist[track];
  shownTrack.textContent=name;
  activeCover.src='./assets/skyline/'+art+'-thumb.webp';
  mark=0;seek.max=seconds;
  $('#length').textContent=fmt(seconds); displayTime();reschedule();
  if(!reduce)activeCover.animate([{opacity:.55,transform:'scale(.89)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'ease-out'});
}
demo.onclick=()=>{playing=!playing;reschedule()};
for(const b of $$('[data-skip]'))b.onclick=()=>changeTrack(Number(b.dataset.skip));
seek.addEventListener('input',()=>{mark=Number(seek.value);start=performance.now();displayTime()});
displayTime();
watch(hero,reschedule);
document.addEventListener('visibilitychange',reschedule);

const extras=$('#showWidgets'), pair=$('.pair');
function swapWidgets(more){
  desk.classList.toggle('extras',more);
  extras.setAttribute('aria-pressed',String(more));
  extras.querySelector('span').textContent=more?'Часы и музыка':'Другие виджеты';
  $('.w--clock').hidden=deck.hidden=more;pair.hidden=!more;
  $('[data-open-music]').setAttribute('aria-pressed',String(!more));
  reschedule();
  if(!reduce) for(const node of more?[pair]:[deck,$('.w--clock')]){
    node.animate([{opacity:0,transform:'translateY(7px) scale(.97)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.15,.83,.3,1)'});
  }
}
extras.onclick=()=>swapWidgets(pair.hidden);
const musicShortcut=$('[data-open-music]');
musicShortcut.setAttribute('aria-pressed','true');
musicShortcut.onclick=()=>swapWidgets(pair.hidden);
for(const button of $$('[data-open-tool]'))button.onclick=()=>{
  const i=Number(button.dataset.openTool);
  selectFeature(i);
  tabs[i].focus({preventScroll:true});
  if(orientation.matches)tabs[i].scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  $('#windows').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
};
let spriteIndex=0;
const pet=$('#pet'), pets=['02','03','04','06'];
pet.onclick=()=>{
  spriteIndex=(spriteIndex+1)%pets.length;
  $('img',pet).src='./assets/skyline/sprite-'+pets[spriteIndex]+'.svg';
  if(!reduce)pet.animate([{transform:'translateY(0)'},{transform:'translateY(-13px)',offset:.42},{transform:'translateY(1px)',offset:.8},{transform:'translateY(0)'}],{duration:430,easing:'ease-out'});
};

/* ---------- шапка ---------- */
const nav = $('#nav'), toggle = $('.nav__toggle');
const landmarks=$$('a[href^="#"]',nav).map(a=>[a,$(a.hash)]).filter(([,section])=>section&&section.id!=='top');
let currentLink;
const solidNav = () => {
  nav.classList.toggle('is-solid', scrollY > 20);
  let current;
  for(const [a,section] of landmarks)if(section.getBoundingClientRect().top<=Math.min(190,innerHeight*.29))current=a;
  if(currentLink!==current){
    currentLink?.removeAttribute('aria-current');
    current?.setAttribute('aria-current','location');
    currentLink=current;
  }
};
for(const item of $$('.checksums div')){
  if(!navigator.clipboard?.writeText)break;
  const copy=document.createElement('button');
  copy.type='button';copy.textContent='Копировать';
  const label=$('dt',item).textContent, code=$('code',item).textContent;
  copy.setAttribute('aria-label','Копировать SHA-256 · '+label);
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(code);
      $('.copy-feedback').textContent='Скопирована сумма для «'+label+'»';
    }catch{
      const range=document.createRange();range.selectNodeContents($('code',item));
      const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
      $('.copy-feedback').textContent='Сумма выделена. Скопируй её вручную.';
    }
  };
  $('dd',item).append(copy);
}
solidNav();
addEventListener('scroll', solidNav, {passive:true});
function setMenu(open){ toggle.setAttribute('aria-expanded', open); }
toggle.onclick = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!toggle.contains(e.target)) setMenu(false); });
document.addEventListener('focusin', e => { if (!nav.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(max-width:820px)').addEventListener('change', () => setMenu(false));

/* ---------- появление и счётчики ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.remove('pending');
  io.unobserve(e.target);
  $$('[data-count]', e.target).forEach(b => { const to = +b.dataset.count, t0 = performance.now();
    const st = n => { const k = Math.min(1, (n - t0)/1100); b.textContent = Math.round(to * (1 - (1-k)**3)); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
}), {rootMargin:'60px'});
if (!reduce) $$('.reveal').forEach(el => { el.classList.add('pending'); io.observe(el); });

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
const orientation = matchMedia('(max-width:900px)');
function syncOrientation() {
  $('#flist').setAttribute('aria-orientation', orientation.matches ? 'horizontal' : 'vertical');
}
syncOrientation();
orientation.addEventListener('change', syncOrientation);
function selectFeature(index) {
  tabs.forEach((tab,i) => {
    tab.setAttribute('aria-selected', i === index);
    tab.tabIndex = i === index ? 0 : -1;
    panes[i].classList.toggle('on', i === index);
    panes[i].inert = i !== index;
  });
  $('#featureDescription').textContent = $('em', tabs[index]).textContent;
  if (index === 2) drawWall();
}
tabs.forEach((tab,i) => {
  tab.parentElement.setAttribute('role','presentation');
  tab.id = 'feature-'+i;
  tab.setAttribute('aria-label', $('b',tab).textContent);
  $('em',tab).id = 'detail-'+i;
  tab.setAttribute('aria-describedby', 'detail-'+i);
  const pane = panes[i];
  pane.setAttribute('role','tabpanel');
  pane.id = 'preview-'+i;
  pane.setAttribute('aria-labelledby',tab.id);
  tab.setAttribute('aria-controls',pane.id);
  tab.onclick = () => selectFeature(i);
  tab.onkeydown = e => {
    const next = {ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = (next + tabs.length) % tabs.length;
    selectFeature(target);
    tabs[target].focus();
  };
});
selectFeature(0);

// виджет: размеры
const SZ = { s:[150,90,26,0], m:[240,130,46,1], l:[320,190,66,1] };
$$('#sizes button').forEach(b => b.onclick = () => { $$('#sizes button').forEach(x => x.setAttribute('aria-pressed', x === b)); const [w,h,f,e] = SZ[b.dataset.s];
  const c = $('#wcard'); c.style.width = w+'px'; c.style.height = h+'px'; $('#wtime').style.setProperty('--clock-size', f+'px'); $('#wtime').style.fontSize = f+'px'; $('#wextra').style.display = e ? '' : 'none'; click(); });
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
$$('.key').forEach(k => k.addEventListener('click', () => play()));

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
let cur = 'idle', auto = !reduce, volT;
function setIsl(s, user){
  cur = s; const [w,h,r] = DIM[s]; isl.style.width = w+'px'; isl.style.height = h+'px'; isl.style.borderRadius = r+'px';
  $$('.s', isl).forEach(e => {
    e.classList.toggle('on', e.dataset.s === s);
    e.setAttribute('aria-hidden', e.dataset.s !== s);
  });
  isl.setAttribute('aria-label', s === 'vol' ? 'Громкость примера '+vol+'%. Вернуть часы' : s === 'idle' ? 'Показать музыку' : 'Вернуть часы');
  $$('#islCtl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
  if (user) { clearTimeout(volT); auto = false; play('bubble'); }
  syncIsland();
  if (s === 'shelf' && !reduce) { const f = $('.file', isl); f.style.animation = 'none'; f.offsetWidth; f.style.animation = ''; }
}
$$('#islCtl button').forEach(b => b.onclick = () => setIsl(b.dataset.s, true));
const order = ['idle','music','timer','idle','note','shelf'];
let oi = 0, cycleTimer, countdownTimer;
function syncIsland() {
  clearInterval(cycleTimer);
  clearInterval(countdownTimer);
  if (!shown($('#screen'))) return;
  if (auto) cycleTimer = setInterval(() => setIsl(order[++oi % order.length]), 3000);
  if (cur === 'timer') countdownTimer = setInterval(countdown, 1000);
}
setIsl('idle');
document.addEventListener('visibilitychange',syncIsland);
watch($('#screen'),syncIsland);
let vol = 62, before = 'idle';
function changeVolume(by){
  auto = false; if (cur !== 'vol') before = cur; vol = Math.max(0, Math.min(100, vol + by));
  $('#volI').style.width = vol+'%'; $('#volT').textContent = vol+'%'; setIsl('vol'); play('soft'); clearTimeout(volT); volT = setTimeout(() => setIsl(before), 1400);
}
isl.addEventListener('wheel', e => {
  if(e.ctrlKey||!e.deltaY||drag)return;
  e.preventDefault();changeVolume(e.deltaY<0?4:-4);
}, {passive:false});
isl.addEventListener('click', e => {
  if (e.detail && ignoreDragClick) return;
  setIsl(cur === 'idle' ? 'music' : 'idle', true);
});
isl.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp'||e.key === 'ArrowDown') {
    e.preventDefault();changeVolume(e.key==='ArrowUp'?4:-4);return;
  }
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  if (!e.repeat) isl.click();
});
// таймер-помидор
let left = 25*60 - 1;
function countdown(){
  left = left > 0 ? left - 1 : 25*60;
  $('#tmr').textContent = String(Math.floor(left/60)).padStart(2,'0') + ':' + String(left%60).padStart(2,'0');
  $('#ringC').style.strokeDashoffset = (75.4 * (1 - left/1500)).toFixed(2);
}
// перетаскивание острова, как в приложении (и возврат на место)
let drag = null,ignoreDragClick=false;
isl.addEventListener('pointerdown', e => {
  if(!e.isPrimary||e.button!==0||drag)return;
  ignoreDragClick=false;
  auto=false;clearInterval(cycleTimer);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  isl.setPointerCapture(e.pointerId);isl.style.cursor='grabbing';
});
isl.addEventListener('pointermove', e => {
  if (!drag||drag.id!==e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.abs(dx)+Math.abs(dy)<=4) return;
  if (!drag.moved) $('#screen').setAttribute('data-drag','');
  drag.moved=true;
  const limit = Math.max(0, ($('#screen').clientWidth - isl.offsetWidth)/2 - 4);
  const bottom = $('#islCtl').offsetTop - isl.offsetTop - isl.offsetHeight - 8;
  isl.style.transition = 'none';
  isl.style.transform = `translate(${Math.min(limit,Math.max(-limit,dx))}px,${Math.max(0,Math.min(bottom,dy))}px)`;
});
function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  ignoreDragClick=drag.moved;
  if(drag.moved&&e.type==='pointerup')play('wood');
  drag=null;isl.style.cursor=isl.style.transition=isl.style.transform='';
  $('#screen').removeAttribute('data-drag');
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])isl.addEventListener(type,endDrag);
})();
