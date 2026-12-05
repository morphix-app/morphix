// Карточка темы для галерей (лендинг, Hub, Студия): крупный пиксельный спрайт темы, имя и номер.
import { esc, scopeTheme, favs, MATERIAL_RU, getSiteTheme, normalize } from './core.js';
import { icon } from './icons.js';
import { crystal, crystalCode } from '../vendor/morphix/morph.js';

// Редкости у тем больше нет (docs/SPRITES.md): знак темы всегда обычный, редкость бывает только у спрайтов-дропов.
/** Плитка со спрайтом темы: сам спрайт и номер. */
export function spriteTile(t, size = 160) {
  const bg = normalize(t).colors.background;
  return `<figure class="sprite-tile"><div class="sprite-tile__art" style="background:${esc(bg)}">${crystal(t, { size, label: false, transparent: true, look: 'soft' })}</div><figcaption><code class="px-code">${crystalCode(t)}</code></figcaption></figure>`;
}

export function cardHtml(t, { href = '', fav = true, meta = '' } = {}) {
  const id = esc(t.meta.id);
  const isFav = favs.has(t.meta.id);
  return `
  <article class="tcard ${getSiteTheme()?.meta?.id === t.meta.id ? 'is-current' : ''}${t.meta.authorCard?.plus ? ' is-live' : ''}" data-id="${id}">
    <div class="tcard__view tcard__view--cr" data-scope>${crystal(t, { size: 240, label: false, transparent: true, look: 'soft' })}</div>
    <div class="tcard__body"><span class="tcard__name">${esc(t.meta.name)}</span><span class="tcard__meta"><code class="px-code">${crystalCode(t)}</code>${meta ? ' · ' + esc(meta) : ' · ' + esc(MATERIAL_RU[t.material.type] || t.material.type)}</span></div>
    ${href ? `<a class="tcard__link" href="${esc(href)}" aria-label="Тема ${esc(t.meta.name)}"></a>` : `<button class="tcard__link" type="button" data-apply aria-label="Примерить тему ${esc(t.meta.name)} на сайт" style="background:none;border:0"></button>`}
    ${fav ? `<button class="tcard__fav" type="button" data-fav aria-pressed="${isFav}" aria-label="${isFav ? 'Убрать из избранного' : 'В избранное'}">${icon('star')}</button>` : ''}
  </article>`;
}

/** Применяет темы к отрисованным карточкам.  */
export function hydrateCards(root, byId) {
  const cards = [...root.querySelectorAll('.tcard')];
  const apply = (card) => {
    if (card.dataset.ready) return;
    card.dataset.ready = '1';
    const t = byId(card.dataset.id);
    if (t) scopeTheme(t, card.querySelector('[data-scope]'));
  };
  cards.forEach(apply);
}

export function bindFavs(root, onChange) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.closest('.tcard').dataset.id;
    const on = favs.toggle(id);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Убрать из избранного' : 'В избранное');
    onChange?.(id, on);
  });
}
