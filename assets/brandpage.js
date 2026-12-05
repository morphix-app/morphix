// Страница «Бренд»: оболочка сайта, копирование цветов и ряд спрайтов тем.
import { initShell, toast } from './shell.js';
import { copyText } from './core.js';
import { spriteTile } from './cards.js';

const catalog = await initShell('brand');
document.querySelector('[data-colors]').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-hex]');
  if (b) { await copyText(b.dataset.hex); toast(`Скопировал ${b.dataset.hex}`); }
});

// спрайты тем — по порядку каталога (редкость бывает только у спрайтов-дропов из Morphix для Windows)
const sp = document.querySelector('[data-sprites]');
if (sp) {
  const list = [...catalog.themes].sort((a, b) => a.order - b.order).slice(0, 12);
  sp.innerHTML = list.map((t) => `<a class="sprite-cell" href="./studio.html">${spriteTile(t, 120)}<b>${t.meta.name.replace(/[<>&"]/g, '')}</b></a>`).join('');
}