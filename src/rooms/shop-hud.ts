import { $, button, circle, enterButton, icon, esc, face, tr, l, cash } from '../common.ts';
import { type Life, tricks } from '../life.ts';
import type { View } from '../view.ts';
import { say } from '../atlas.ts';
import { shirt, breeds } from '../town.ts';
import { trail } from '../trail.ts';
import { styleNames, price, changed, locked } from './wardrobe.ts';
import { type Parcels, type Wardrobe, type Service } from './inside.ts';
import { folds, stock, stockIcons, shelves, following } from './orders.ts';
import { hinge } from './layout.ts';
import './shop.css';
export function shopKey(c?: Service) {
  if (c?.kind === 'pack')
    return [c.step, c.order, c.done, c.basket, c.flaps, c.person, c.grab?.item, c.foldTime > 0].join(':');
  if (c?.kind === 'fit') return [c.dog, c.pose, c.tint, c.accessory, c.neckwear].join(':');
  return '';
}
const shades = [
  say('Kolor rasy', 'Breed color'),
  say('Morski', 'Teal'),
  say('Niebieski', 'Blue'),
  say('Złoty', 'Gold'),
  say('Czerwony', 'Red'),
  say('Fioletowy', 'Purple'),
  say('Różowy', 'Pink'),
];
export function costumeGuide(g: Life, c: Wardrobe) {
  const dog = g.s.family[c.dog]!,
    fee = price(g, c),
    blocked = locked(g, c);
  const wrap = [l('Obroża', 'Collar'), l('Chusta', 'Scarf')];
  const options = wrap
    .map((name, i) => button('wrap:' + i, name, '', '', `aria-pressed="${i === c.neckwear}"`))
    .join('');
  const swatches = [breeds[dog.portrait]!.accent, ...shirt]
    .map((t, i) => {
      const tip = tr(shades[i]!);
      return button(
        'fabric:' + i,
        i === c.tint ? icon('check') : '',
        'dye',
        tip,
        `style="--dye:#${t.toString(16).padStart(6, '0')}" aria-pressed="${i === c.tint}"`,
      );
    })
    .join('');
  const chapter = trail.findIndex((ch) => ch.prize === c.accessory) + 1;
  const verb = changed(g, c)
    ? fee
      ? l('Kup i załóż', 'Buy & wear')
      : l('Załóż', 'Wear')
    : l('Gotowe', 'Done');
  const save = blocked
    ? button(
        'saveFit',
        icon('lock') + l('Rozdział ', 'Chapter ') + chapter,
        'secondary lockedFit',
        '',
        'disabled',
      )
    : enterButton('saveFit', (fee ? cash(fee) : icon('check')) + verb, 'primary');
  const pose = c.pose === 2 ? l('Wstań!', 'Stand!') : tr(tricks[c.pose]!);
  return `<div class="serveFlow box fittingTop">
  ${face(dog.portrait)}<b>${esc(dog.name)}</b>${cash(g.s.cash)}
  <span>${icon('rotate')}${l('Przeciągnij, by obrócić', 'Drag to rotate')}</span>
 </div>
 <section class="tailor box">
   <div class="fitSelector">
     ${circle('look:-1', 'left', l('Poprzedni dodatek', 'Previous accessory'))}
     <span>${blocked ? icon('lock') : ''}${tr(styleNames[c.accessory]!)}</span>
     ${circle('look:1', 'right', l('Następny dodatek', 'Next accessory'))}
   </div>
   <div class="fitSwatches"><div class="fitWrap">${options}</div>${swatches}</div>
   <div class="fitMoves">
     ${circle('original', 'retry', l('Przywróć strój', 'Reset outfit'))}
     ${circle('twirl:-0.69', 'turn', l('Obróć w lewo', 'Turn left'), 'spinBack')}
     ${circle('twirl:0.69', 'turn', l('Obróć w prawo', 'Turn right'))}
     ${button('fitPose', icon('paw') + pose, 'secondary')}
   </div>
   <div class="fitBuy">${save}</div>
 </section>`;
}
export function packGuide(g: Life, c: Parcels) {
  const client = g.s.town[c.person]!;
  const next = following(c);
  const collect = c.step === 'collect',
    sealed = c.step === 'sealed';
  const hint = collect
    ? next < 0
      ? l('Podejdź do stołu', 'Go to the packing table')
      : l('Zbierz produkty', 'Collect the items')
    : sealed
      ? l('Wysłane!', 'Shipped!')
      : l('Złóż pudełko', 'Fold the box');
  const top = `<div class="serveFlow box parcelTop">
    <div class="cafeCount">${icon('pack')}${c.done + 1} / 2</div>
    <b>${hint}</b> <span>${face(client.portrait)}${esc(client.name)}</span><small id="orderWatch"></small>
 </div>`;
  if (sealed) return top;
  if (collect) {
    const products = c.order
      .map((i) => {
        const picked = c.basket.includes(i),
          active = i === next;
        const item = icon(picked ? 'check' : stockIcons[i]!) + `<span>${tr(stock[i]!)}</span>`;
        return active
          ? enterButton('station:' + shelves[i], item, 'primary')
          : button(
              'station:' + shelves[i],
              item,
              'secondary' + (picked ? ' packed' : ''),
              '',
              picked ? 'disabled' : '',
            );
      })
      .join('');
    const pack =
      next < 0 ? enterButton('station:packing', icon('pack') + l('Zapakuj', 'Pack'), 'primary') : '';
    return top + `<div class="cafeActions parcelPick${next < 0 ? ' filled' : ''}">${products}${pack}</div>`;
  }
  const can = c.foldTime <= 0;
  const marks = folds
    .map((title, i) =>
      c.flaps.includes(i) || (i === 2 && c.flaps.length < 2)
        ? ''
        : button(
            'fold:' + i,
            icon(['right', 'left', 'down'][i]!),
            'foldHere',
            tr(title),
            `id="foldSpot${i}" ${can ? '' : 'disabled'}`,
          ),
    )
    .join('');
  const cue = c.nextFlap < 0 ? l('Zamykanie…', 'Sealing…') : tr(folds[c.nextFlap]!);
  return (
    top +
    marks +
    `<div class="cafeActions foldControls">
  <span>${[0, 1, 2].map((n) => `<i class="${c.flaps.includes(n) ? 'creased' : ''}">${icon(c.flaps.includes(n) ? 'check' : 'pack')}</i>`).join('')}</span>
  ${can ? enterButton('fold', icon('hand') + cue, 'primary') : button('fold', icon('hand') + cue, 'primary', '', 'disabled')}
 </div>`
  );
}
export function placeCreases(view: View) {
  for (let i = 0; i < 3; i++) {
    const el = $('foldSpot' + i);
    if (!el) continue;
    const h = hinge(i);
    const q = view.screen(h, h.y);
    el.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px) translate(-50%,-50%)`;
  }
}
