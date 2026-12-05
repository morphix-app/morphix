// Локальный генератор темы по описанию — работает без сервиса и без интернета.
// Это не нейросеть: словарь слов → палитра из presets.json, материал, шрифты, форма, движение;
// всё, что словарь не задал, берётся из randomTheme движка по зерну текста. «Ещё вариант» меняет зерно.
import { normalize, mergeTheme, randomTheme, themeFromPalette, mixTheme, isDark, slug } from './core.js';

const DICT = [
  { re: /л[её]д|зим|снег|мороз|иней|холод/, word: 'лёд', palettes: ['ice', 'glacier', 'frost-light', 'arctic'], material: 'frost', pattern: 'frost' },
  { re: /сияни|аврор|север/, word: 'сияние', palettes: ['aurora', 'polar-night'], material: 'glass', wallpaper: 'mesh' },
  { re: /ноч|полноч|звёзд|звезд|космос/, word: 'ночь', palettes: ['midnight-ink', 'polar-night', 'slate'], scheme: 'dark' },
  { re: /город|улиц|асфальт|бетон/, word: 'город', palettes: ['slate', 'steel-blue', 'graphite'], pair: 'inter-tight' },
  { re: /дожд|туман|облак|пасмур|сер[ыоа]/, word: 'туман', palettes: ['steel-blue', 'fjord', 'slate', 'porcelain'], material: 'frost', motion: 'calm' },
  { re: /утр|рассвет|днев|днём|солн/, word: 'утро', palettes: ['arctic', 'porcelain', 'frost-light', 'linen'], scheme: 'light' },
  { re: /гор[аыуне ]|горн|скал|вершин/, word: 'горы', palettes: ['fjord', 'glacier', 'arctic'], pair: 'geologica-manrope' },
  { re: /лес|хво|зел[её]н|мох|трав|сад/, word: 'лес', palettes: ['forest', 'moss', 'sage'], motion: 'calm' },
  { re: /мор[еяю]|океан|волн|лагун|бирюз|пляж/, word: 'море', palettes: ['lagoon', 'fjord'], material: 'glass', shape: 'soft' },
  { re: /закат|оранж|персик|апельсин/, word: 'закат', palettes: ['sunset-vinyl', 'ember'], wallpaper: 'gradient' },
  { re: /огон|угл|костр|пламя/, word: 'огонь', palettes: ['ember', 'amber-lounge'] },
  { re: /кофе|шоколад|корич|уют|тёпл|тепл|осен/, word: 'тепло', palettes: ['amber-lounge', 'kraft', 'dune'], pair: 'lora-golos', motion: 'calm' },
  { re: /бумаг|книг|газет|печат|журнал/, word: 'бумага', palettes: ['paper', 'newsprint', 'linen'], material: 'paper', pair: 'cormorant-literata', pattern: 'grain' },
  { re: /ретро|винтаж|кассет|80-|восьмидес/, word: 'ретро', palettes: ['cassette', 'crt-amber'], pair: 'exo-onest', pattern: 'lines' },
  { re: /терминал|код|хакер|консол|программ/, word: 'терминал', palettes: ['crt-amber', 'mono'], pair: 'jetbrains-mono', shape: 'sharp', pattern: 'lines' },
  { re: /неон|кибер|клуб|рейв|кислот/, word: 'неон', palettes: ['lime', 'plum'], material: 'glass', motion: 'bouncy' },
  { re: /вин[оа]|бордо|ягод|вишн/, word: 'вино', palettes: ['wine', 'plum'], pair: 'playfair-manrope' },
  { re: /сакур|розов|нежн|весн|цвет[её]/, word: 'весна', palettes: ['sakura'], shape: 'round', motion: 'bouncy' },
  { re: /пустын|песок|дюн|сахар/, word: 'пустыня', palettes: ['dune', 'desert-night'] },
  { re: /металл|стал|хром|титан|графит/, word: 'металл', palettes: ['titanium', 'graphite', 'steel-blue'], material: 'metal', shape: 'crisp' },
  { re: /бронз|золот|роскош|премиум|люкс/, word: 'роскошь', palettes: ['bronze', 'amber-lounge'], material: 'metal', pair: 'playfair-manrope' },
  { re: /моно|ч[её]рно-бел|минимал|строг/, word: 'минимализм', palettes: ['mono', 'ink'], material: 'flat', pair: 'inter-tight', shape: 'crisp' },
  { re: /спокойн|тих|мягк|медитац|сон/, word: 'спокойно', motion: 'calm', shape: 'soft' },
  { re: /энерги|быстр|резк|спорт|драйв/, word: 'энергия', motion: 'snappy', shape: 'crisp' },
  { re: /игр|весел|детск|мульт/, word: 'игра', motion: 'bouncy', shape: 'round' },
  { re: /кругл|овал/, word: 'круглое', shape: 'round' },
  { re: /остр|брутал|угл/, word: 'острое', shape: 'sharp' }
];

const LIGHT = /светл|бел[ыоа]|днев|утр|солн/;
const DARK = /т[её]мн|ноч|ч[её]рн|мрач/;

function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function generateLocal(prompt, presets, variant = 0) {
  const text = String(prompt || '').toLowerCase().replace(/ё/g, 'е').trim() || 'morphix';
  const raw = String(prompt || '').toLowerCase();
  const hits = DICT.filter((d) => d.re.test(raw) || d.re.test(text));
  const want = DARK.test(raw) ? 'dark' : LIGHT.test(raw) ? 'light' : hits.find((h) => h.scheme)?.scheme || null;
  const pick = (key) => hits.map((h) => h[key]).find(Boolean);
  const seed = `${text}#${variant}`;
  const h = hash(seed);

  // палитра: из словаря (с учётом светлая/тёмная), иначе — случайная тема движка нужной схемы
  const pals = presets.palettes || [];
  let candidates = hits.flatMap((x) => x.palettes || []).map((id) => pals.find((p) => p.id === id)).filter(Boolean);
  if (want) { const f = candidates.filter((p) => p.scheme === want); if (f.length) candidates = f; }
  let theme;
  if (candidates.length) {
    const pal = candidates[h % candidates.length];
    theme = themeFromPalette(pal);
    // вариации: лёгкое смешивание с темой движка той же схемы — оттенки сдвигаются, контраст остаётся
    if (variant > 0) {
      let r = null;
      for (let i = 0; i < 24 && !r; i++) { const x = randomTheme(`${seed}:${i}`); if (isDark(x.colors.background) === isDark(theme.colors.background)) r = x; }
      if (r) theme = normalize({ ...theme, colors: mixTheme(theme, r, 0.12 + 0.05 * (variant % 4)).colors });
    }
  } else {
    let r = randomTheme(seed);
    for (let i = 0; i < 24 && want && (isDark(r.colors.background) ? 'dark' : 'light') !== want; i++) r = randomTheme(`${seed}:${i}`);
    theme = r;
  }

  const patch = { geometry: {}, typography: {}, motion: {}, material: {} };
  const mat = (presets.materials || []).find((m) => m.id === pick('material'));
  if (mat) patch.material = { ...mat.material };
  const pt = pick('pattern'); if (pt) patch.material.pattern = pt;
  const pair = (presets.fontPairs || []).find((p) => p.id === pick('pair'));
  if (pair) patch.typography = { pair: pair.id, display: pair.display, text: pair.text };
  const shape = (presets.shapes || []).find((s) => s.id === pick('shape'));
  if (shape) patch.geometry = { radius: shape.radius, iconShape: shape.iconShape };
  const ms = pick('motion');
  const msp = ms && (presets.motionStyles || {})[ms];
  if (msp) patch.motion = { style: ms, speed: msp.speed, easing: msp.easing, spring: msp.spring };
  const wp = pick('wallpaper');
  if (wp) patch.wallpaper = { type: wp, colors: [], angle: 160 };
  else if (!theme.wallpaper || theme.wallpaper.type === 'none') patch.wallpaper = { type: 'gradient', colors: [theme.colors.background, theme.colors.surface], angle: 160 + (h % 40) };

  const name = cap(String(prompt || 'Своя тема').trim().replace(/\s+/g, ' ')).slice(0, 40);
  const t = normalize(mergeTheme(theme, patch));
  t.meta = { id: `ai-${slug(name)}${variant ? `-${variant + 1}` : ''}`.slice(0, 48), name: variant ? `${name} · ${variant + 1}` : name, author: 'morphix-ai', description: `Собрана по описанию «${String(prompt || '').trim().slice(0, 200)}».`, tags: [isDark(t.colors.background) ? 'dark' : 'light', 'ai'] };
  if (t.material.type === 'solid' || t.material.type === 'flat') t.material.blur = 0;
  t.layout = {};
  return { theme: normalize(t), matched: hits.map((x) => x.word) };
}
