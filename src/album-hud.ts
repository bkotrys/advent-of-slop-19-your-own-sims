import type { Life } from './life.ts';
import { type Postcard, photoURL } from './album.ts';
import { flowerTalk } from './activities/flutter.ts';
import { l, tr, icon, esc, button, header, tip } from './common.ts';
import { places } from './town.ts';
import './album.css';

const title = () => l('Album ze spacerów', 'Walks with my dog');
const cards = (g: Life) => Object.entries(g.s.album ?? {}).filter(([, v]) => v && photoURL(v.data));
const caption = (c: Postcard, i: number) =>
  i === 5
    ? l('Wielkie pływanie', 'The big swim')
    : i === 4
      ? l('Nasz zamek', 'Our sandcastle')
      : i === 3
        ? l('Skarb z ruin', 'Treasure of the ruins')
        : tr(flowerTalk[i] ?? places[c.place]?.name ?? ['Pocztówka', 'Postcard']);
const day = (c: Postcard) => l('Dzień ', 'Day ') + c.day;
const stars = (c: Postcard) =>
  `<span class="albumStars" role="img" aria-label="${c.stars}/3">${[1, 2, 3].map((n) => (n > c.stars ? '☆' : '★')).join('')}</span>`;
export function albumLink(g: Life) {
  const total = cards(g).length;
  return total
    ? button(
        'album',
        icon('camera') +
          `<span><b>${title()}</b><small>${l('Zdjęcia', 'Photos')} · ${total}</small></span>` +
          icon('right'),
        'option albumLink',
      )
    : '';
}
export function album(g: Life) {
  return (
    header('camera', title(), true) +
    `<div class="body">
 <div class="albumGrid">${cards(g)
   .map(([k, c]) =>
     button(
       'postcard:' + Number(k),
       `<img src="${c.data}" alt="${esc(c.dog)}"><b>${esc(caption(c, Number(k)))}</b>${stars(c)}<small>${esc(c.dog)} · ${day(c)}</small>`,
       'postcard',
     ),
   )
   .join('')}</div>
 ${tip(l('Zachowujesz najlepsze ujęcia i ostatni zamek. Otwórz zdjęcie, żeby je pobrać.', 'The album keeps your best photos and your latest sandcastle. Open a photo to download it.'))}</div>`
  );
}
export function postcard(g: Life, i: number) {
  const c = g.s.album?.[i];
  if (!c || !photoURL(c.data)) return album(g);
  const place = places[c.place];
  return (
    header('camera', esc(caption(c, i)), true) +
    `<div class="body bigPrint"><img src="${c.data}" alt="${esc(c.dog)}"><strong>${esc(c.dog)} ${stars(c)}</strong>
  <span>${place ? esc(tr(place.name)) + ' · ' : ''}${day(c)}</span></div>
  <footer><a class="primary" href="${c.data}" download="paw-haven-${i + 1}.${c.data.startsWith('data:image/webp') ? 'webp' : 'jpg'}">${icon('camera')}${l('Pobierz zdjęcie', 'Download photo')}</a></footer>`
  );
}
