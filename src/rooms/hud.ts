import { $, button, circle, enterButton, icon, esc, face, tr, l, cash, txt, lang } from '../common.ts';
import { type Life, time } from '../life.ts';
import { type Point, places, clamp, say } from '../atlas.ts';
import type { View } from '../view.ts';
import { names, type Room, type CafeDay, staffName, enterLabel } from './inside.ts';
import { hasDoor, piece, type Venue } from './layout.ts';
import { picks, recipes, menuIds, servings, recipeNeedle, recipeRange } from './service.ts';
import { indoorRadar } from '../radar.ts';
import { fosterGuide, fosterKey, fosterPositions } from './foster-hud.ts';
import { examGuide, positionExam, updateExam } from './exam-hud.ts';
import './doors.css';
import { costumeGuide, shopKey, packGuide, placeCreases } from './shop-hud.ts';
import { stock, stockIcons, shelves, following } from './orders.ts';
export const entrance = (i: number) =>
  hasDoor(i) ? enterButton('enter', icon('door') + tr(enterLabel(i))) : '';
export const venueOption = (i: number) =>
  hasDoor(i)
    ? button(
        'enter',
        icon('door') +
          `<span><b>${tr(enterLabel(i))}</b><small>${tr(names[i])}</small></span>` +
          icon('right'),
        'option journeyOption',
      )
    : '';
export type Pin = {
  id: string;
  symbol: string;
  label: string;
  at: Point;
  h: number;
  cls: string;
  key?: string;
};
export function pin(i: Venue, id: string, symbol: string, label: string, cls = '', h?: number): Pin {
  const f = piece(i, id);
  return { id, symbol, label, at: f, h: h ?? f.h + 0.18, cls };
}
const tableNo = (i: number) => l('Stolik ', 'Table ') + (i + 1);
const homePin = (g: Life) => {
  const r = g.s.room!;
  switch (r.place) {
    case 7:
      return [
        pin(7, 'coffee', 'work', l('Praca', 'Work'), 'lead', 2.782),
        pin(7, 'pastries', 'pie', l('Ciasto', 'Cake')),
        pin(7, 'treats', 'water', l('Woda', 'Water')),
      ];
    case 3:
      return [
        pin(3, 'exam', 'vet', l('Badanie', 'Checkup'), 'lead'),
        pin(3, 'scale', 'scale', l('Waga', 'Scale'), '', 2.157),
        pin(3, 'desk', 'book', l('Kartoteka', 'Records'), '', 2.367),
      ];
    case 5:
      return [
        pin(5, 'food', 'basket', l('Zakupy', 'Shop'), 'lead'),
        pin(5, 'gear', 'shirt', l('Przymierz', 'Try on')),
        pin(5, 'packing', 'pack', l('Paczki', 'Parcels')),
      ];
    case 6:
      return [0, 1, 2].map((k) =>
        pin(6, 'bed' + k, 'paw', r.residents[k + 1]?.name ?? l('Poznaj psa', 'Meet a dog'), 'lead', 1.842),
      );
  }
};
const primary = (p: Venue) =>
  ({
    3: ['clinic', 'vet', l('Zbadaj psa', 'Examine dog')],
    5: ['fit', 'shirt', l('Przymierzalnia', 'Fitting room')],
    6: ['foster', 'heart', l('Poznaj psy', 'Meet the dogs')],
    7: ['cafe', 'work', l('Obsłuż stoliki', 'Wait tables')],
  })[p] as [string, string, string];
export function lobby(g: Life) {
  const r = g.s.room!,
    place = r.place;
  const [key, img, label] = primary(place);
  const extra =
    place === 7
      ? button('tea', icon('pie') + l('Podwieczorek', 'Snack'), 'secondary')
      : place === 5
        ? button('market', icon('basket') + l('Sklep', 'Shop'), 'secondary')
        : place === 6
          ? g.s.family.length >= 5
            ? button('familyAds', icon('book') + l('Schronisko', 'Shelter'), 'secondary')
            : button('newdog', icon('paw') + l('Adopcja', 'Adoption'), 'secondary')
          : button('patients', icon('dog') + esc(g.pup.name), 'secondary');
  return `<div class="roomRoster">${g.s.family.map((a, i) => button('insideSelect:' + i, face(a.portrait), 'portrait' + (i === g.s.active ? ' sel' : ''), a.name, `aria-pressed="${g.s.active === i}"`)).join('')}</div>
  <div class="roomActions">
   ${place === 5 ? button('job:pack', icon('pack') + l('Paczki', 'Parcels'), 'secondary') : button('greetHost', icon('people') + esc(staffName(g, place)), 'secondary meetHost')}
   ${enterButton('job:' + key, icon(img) + label, 'primary')}
   ${extra}
  </div>
  ${button('survey', '<canvas id="indoormap" aria-hidden="true"></canvas><i>N</i><b>' + icon('full') + '</b>', 'radar inMap', l('Mapa na żywo', 'Live map'))}`;
}
function buttonsForCafe(c: CafeDay) {
  const what = c.held < 0;
  return `<div class="cafeActions set-${what ? 'recipes' : 'tables'}">
  ${[0, 1, 2]
    .map((k) => {
      const type = what ? k : c.orders[k]!,
        table = what ? c.orders.indexOf(k) : k;
      const done = c.done.includes(table);
      const id = what ? menuIds[k] : servings[k];
      const title = what ? tr(recipes[k]!) : tableNo(k);
      const next = what ? c.orders.find((_r, i) => !c.done.includes(i)) === k : type === c.held;
      return button(
        'station:' + id,
        `<i>${k + 1}</i>${icon(done ? 'check' : picks[type]!)}<span>${title}</span>`,
        'secondary order-' + type + (c.held === type ? ' correctPick' : ''),
        '',
        done ? 'disabled' : next ? 'aria-keyshortcuts="Enter"' : '',
      );
    })
    .join('')}
 </div>`;
}
const timing = [
  say('Pokrój ciasto', 'Slice the pie'),
  say('Nalej kawę', 'Pour the coffee'),
  say('Wyciśnij sok', 'Squeeze the fruit'),
];
const cues = [say('Krój!', 'Slice!'), say('Wystarczy!', 'Stop!'), say('Gotowe!', 'Done!')];
function cafeGuide(c: CafeDay) {
  const m = c.making,
    carrying = c.held >= 0;
  const title = m
    ? tr(timing[m.kind]!)
    : c.waiting
      ? l('Dziękujemy!', 'Thank you!')
      : carrying
        ? l('Zanieś do stolika', 'Serve the right table') + ' · ' + tr(recipes[c.held]!)
        : l('Wybierz zamówienie przy barze', 'Choose an order at the counter');
  const meter = m
    ? `<section class="serveMeter box">
   <small>${l('Zatrzymaj w zielonym polu, żeby zdobyć napiwek.', 'Stop in the green zone for a tip.')}</small>
   <div class="recipeLine"><i style="left:${100 * (m.aim - recipeRange(c))}%;width:${200 * recipeRange(c)}%"></i><b id="needle"></b></div>
   ${enterButton('dish', icon(picks[m.kind]!) + tr(cues[m.kind]!), 'primary')}
  </section>`
    : c.waiting
      ? ''
      : buttonsForCafe(c);
  return `<div class="serveFlow box">
   <div class="cafeCount">${icon('cafe')}${c.done.length} / 3</div>
   <b>${title}</b><small id="orderWatch"></small>
 </div>${meter}`;
}
function cafePins(c: CafeDay) {
  const pins: Pin[] = [];
  if (c.making || c.waiting) return pins;
  for (let k = 0; k < 3; k++) {
    const recipe = c.orders[k]!;
    if (c.done.includes(k)) continue;
    if (c.held < 0)
      pins.push(
        pin(
          7,
          menuIds[recipe]!,
          picks[recipe]!,
          tr(recipes[recipe]!),
          'order-' + recipe + ' recipeKey',
          recipe === 1 ? 2.711 : 2.136,
        ),
      );
    pins.push(
      pin(
        7,
        servings[k]!,
        picks[recipe]!,
        tableNo(k),
        'order-' + recipe + ' guestKey' + (recipe === c.held ? ' lead' : ''),
        1.847,
      ),
    );
  }
  return pins;
}
function scoreCard(g: Life, r: Room) {
  const a = r.report!;
  const clinic = a.again === 'clinic';
  return `<section class="serviceScore box">
 <div>${[0, 1, 2].map((n) => `<i class="${n < a.stars ? 'earned' : ''}">${icon('star')}</i>`).join('')}</div>
 <h2>${tr(a.title)}</h2>
 <p>${esc(tr(a.detail))}</p>
 ${a.coins ? cash(a.coins) : ''}
 <div>${button('finishJob', l('Wróć', 'Back'), 'secondary')}${clinic ? enterButton(g.s.family.length > 2 ? 'patients' : 'leaveRoom', g.s.family.length > 2 ? icon('dog') + l('Inny pies', 'Another dog') : icon('door') + l('Wyjdź', 'Leave'), 'primary') : enterButton('job:' + a.again, a.again === 'foster' ? icon('paw') + l('Poznaj psy', 'Meet the dogs') : icon('retry') + l('Jeszcze raz', 'Again'), 'primary')}</div>
 </section>`;
}
const buttonsForPins = (pins: Pin[]) =>
  pins
    .map((q, i) =>
      button(
        q.key ?? 'station:' + q.id,
        icon(q.symbol) + `<span>${esc(q.label)}</span>`,
        'venuePin ' + q.cls,
        q.label,
        `id="rmPin${i}"`,
      ),
    )
    .join('');
function currentPins(g: Life) {
  const r = g.s.room!;
  if (r.report) return [];
  const c = r.working;
  if (c?.kind === 'pack' && c.step === 'collect') {
    const next = following(c);
    if (next === -1) return [pin(5, 'packing', 'pack', l('Zapakuj', 'Pack'), 'lead')];
    return shelves
      .map((id, i) =>
        pin(
          5,
          id,
          stockIcons[i]!,
          tr(stock[i]!),
          c.basket.includes(i) ? 'inBasket' : i === next ? 'lead' : '',
          i < 3 ? 2.36 : undefined,
        ),
      )
      .filter((p) => p.cls !== 'inBasket');
  }
  return c?.kind === 'cafe' ? cafePins(c) : c ? [] : homePin(g);
}
const serviceNav = (r: Room) =>
  r.report
    ? ''
    : `<div class="roomTools">
 ${circle('pause', 'pause', l('Pauza', 'Pause'))}
 ${circle('insideZoom:1', 'plus', l('Przybliż', 'Zoom in'))}
 ${circle('insideZoom:-1', 'less', l('Oddal', 'Zoom out'))}
 ${circle('roomFrame', r.zoomed ? 'center' : 'small', l('Zmień kadr', 'Change view'))}
 </div>`;
export function roomPad(g: Life, el: HTMLElement) {
  const r = g.s.room!,
    c = r.working;
  const isCafe = c?.kind === 'cafe';
  const note = r.last;
  const key = [
    'room',
    lang,
    r.place,
    g.s.active,
    g.s.buddy,
    g.s.family.length,
    g.s.cash,
    r.zoomed,
    r.report?.title[0],
    c?.kind,
    note?.until,
    shopKey(c),
    c?.kind === 'clinic' && [c.stage, c.marks, c.points].join(':'),
    c?.kind === 'foster' && fosterKey(c),
    isCafe && [c.orders, c.held, c.done.length, c.making?.kind, c.waiting !== undefined].join('/'),
  ].join('-');
  if (key !== el.dataset.key) {
    el.dataset.key = key;
    const content = r.report
      ? scoreCard(g, r)
      : c?.kind === 'fit'
        ? costumeGuide(g, c)
        : c?.kind === 'pack'
          ? packGuide(g, c)
          : c?.kind === 'foster'
            ? fosterGuide(g, c)
            : isCafe
              ? cafeGuide(c)
              : c?.kind === 'clinic'
                ? examGuide(g, c)
                : lobby(g);
    const name = tr(names[r.place]);
    const back = r.report
      ? ''
      : c
        ? circle('finishJob', 'close', l('Zakończ zadanie', 'End activity'), 'quitJob')
        : button('leaveRoom', icon('exit') + l('Wyjdź', 'Leave'), 'pill outKey');
    el.innerHTML = `<section class="venue venue-${r.place}${c ? ' playing' : ''}">
     <div class="roomTop">${back}${c || r.report ? '' : `<div class="pill venueLabel">${icon(places[r.place].icon)}<span>${name}</span></div>`}</div>
     ${c || r.report ? '' : `<div class="roomCash pill">${cash(g.s.cash)}<span id="insideTime"></span></div>`}
     ${buttonsForPins(currentPins(g))}
     ${serviceNav(r)}
     ${content}
     ${note ? `<div class="serviceNote${note.ok ? '' : ' other'}">${icon(note.ok ? 'check' : 'help')}${esc(tr(note.detail))}</div>` : ''}
   </section>`;
  }
  txt('insideTime', time(g.s.minutes));
  if (!c) indoorRadar(g);
  if (c?.kind === 'clinic') updateExam(c);
  if (isCafe || c?.kind === 'pack') txt('orderWatch', Math.floor(c.elapsed) + ' s');
  if (isCafe) {
    const n = $('needle');
    if (n) n.style.left = 100 * recipeNeedle(c) + '%';
  }
}
export function roomProject(g: Life, view: View) {
  const c = g.s.room?.working;
  if (c?.kind === 'pack' && c.step === 'fold') placeCreases(view);
  if (c?.kind === 'clinic') positionExam(g, c, view);
  if (c?.kind === 'foster') fosterPositions(g, c, view);
  const pins = currentPins(g);
  const w = innerWidth,
    h = innerHeight;
  for (const [i, p] of pins.entries()) {
    const el = $('rmPin' + i);
    if (!el) continue;
    const q = view.screen(p.at, p.h);
    const x = q.x,
      y = q.y;
    el.hidden = x < 7 || x > w - 7 || y < (h < 501 ? 69 : 102) || y > h - (h < 501 ? 42 : 88);
    if (el.hidden) continue;
    const half = el.offsetWidth * 0.5 + 4;
    el.style.transform = `translate(${Math.round(clamp(x, half, w - half))}px,${Math.round(y)}px) translate(-50%,-100%)`;
  }
}
