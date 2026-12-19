import { type Life } from '../life.ts';
import { type Point, places, district, distance } from '../atlas.ts';
import { $, l, button, enterButton, circle, icon, esc, header, tr } from '../common.ts';
import type { View } from '../view.ts';
import { treats, nearestSpot, exit } from './hike.ts';
import { stamps } from './play.ts';
import { airRadar } from '../radar.ts';
import './expedition.css';
import { gameBoard, activityKey, eventLink, locateTargets } from '../activities/hud.ts';
const collection = (i: number) => tr(treats[i - 9]!);
const activity = (i: number) =>
  i === 13
    ? l('Lot balonem', 'Balloon ride')
    : i === 16
      ? l('Labirynt kości', 'Bone maze')
      : l('Na tropie', 'Treasure trail') + ' · ' + collection(i);
const iconFor = (i: number) => (i === 13 ? 'balloon' : i === 16 ? 'maze' : 'search');
export function mainOuting(g: Life) {
  const i = g.here;
  if (i < 9) return '';
  const o = g.s.passport?.[i];
  const d =
    i === 13
      ? l('Steruj balonem i wybierz, gdzie wylądujecie.', 'Steer your balloon and choose where you land.')
      : i === 16
        ? l('Zbierz trzy kości i znajdź czerwoną bramę.', 'Collect three bones and find the red gate.')
        : l(
            'Zbierz z psem trzy pamiątki. Co dzień kryją się gdzie indziej.',
            'Collect three souvenirs with your dog. The hiding places change daily.',
          );
  const best = o?.best ? (i === 13 ? '' : ` · ${l('Rekord', 'Best')} ${o.best.toFixed(1)} s`) : '';
  return (
    (i === 9
      ? button(
          'sled',
          icon('sleigh') +
            `<span><b>${l('Psi zaprzęg', 'Dog sledding')}</b><small>${l('Poprowadź całą drużynę przez śnieg.', 'Lead the whole pack through the snow.')}</small></span>` +
            icon('play'),
          'option journeyOption',
        )
      : '') +
    eventLink(g) +
    button(
      i === 13 ? 'outing:balloon' : 'outing:hike',
      icon(iconFor(i)) + `<span><b>${activity(i)}</b><small>${d}${best}</small></span>` + icon('play'),
      'option journeyOption',
    ) +
    passportLink(g)
  );
}
export function passportLink(g: Life) {
  return button(
    'passport',
    icon('medal') +
      `<span><b>${l('Paszport wypraw', 'Adventure passport')}</b><small>${l('Pieczątki', 'Stamps')} · ${stamps(g.s.passport)} / 16</small></span>` +
      icon('right'),
    'option',
  );
}
export function passport(g: Life) {
  const n = stamps(g.s.passport);
  return (
    header('medal', l('Paszport wypraw', 'Adventure passport'), true) +
    `<div class="body passport">
    <div><h3>${n} / 16</h3><p class="tip">${l('Zagraj z psem, zbierz pamiątki lub poleć balonem. Wybierz pieczątkę, by znaleźć miejsce.', 'Play a game, hunt for souvenirs or ride a balloon. Pick a stamp to find the place on the map.')}</p></div>
    <div class="stampBook">${places
      .slice(9)
      .map((q, k) => {
        const i = k + 9,
          stamp = g.s.passport?.[i];
        return button(
          'dest:' + i,
          `<i>${icon(q.icon)}</i><b>${tr(q.name)}</b>${
            stamp
              ? `<span>${Array.from({ length: 3 }, (_, j) => `<span class="${stamp.stars > j ? 'earned' : ''}">${icon('star')}</span>`).join('')}</span>
       <small>${stamp.play ? stamp.play.best + ' ' + l('pkt', 'pts') : i === 13 ? stamp.visits + ' ×' : stamp.best.toFixed(1) + ' s'}</small><small>${esc(stamp.play?.dog ?? stamp.dog)}</small>`
              : `<small>${icon('pin')}</small>`
          }`,
          stamp ? 'stamped' : '',
          tr(q.name) + ' · ' + activity(i),
          `style="--mark:${q.color}"`,
        );
      })
      .join('')}</div>
  </div>`
  );
}
export function startKey(g: Life) {
  const i = g.here;
  if (i < 9) return '';
  const label =
    i === 13
      ? l('Poleć balonem', 'Fly a balloon')
      : i === 16
        ? l('Wejdź do labiryntu', 'Enter the maze')
        : l('Szukaj', 'Search') + ' · ' + collection(i);
  return activityKey(i, label, iconFor(i));
}
const arrival = (dest: number) => tr(places[dest]!.name);
export function outingPad(g: Life, el: HTMLElement) {
  const o = g.s.outing!;
  if (o.kind === 'event') {
    gameBoard(o, el);
    return;
  }
  if (o.kind === 'balloon') {
    const touch = o.phase !== 'land';
    const title =
      o.phase === 'lift'
        ? l('Startujemy!', 'Takeoff!')
        : touch
          ? arrival(district(o))
          : l('Lądowanie', 'Landing');
    const dest = o.arrival >= 0 ? arrival(o.arrival) : l('Swobodny lot', 'Free flight');
    const key = ['flying', o.phase, district(o), o.arrival].join('-');
    if (el.dataset.key !== key) {
      el.dataset.key = key;
      el.innerHTML = `<section class="airTour">
      <div class="box excursionTitle">${icon('balloon')}<div><b>${title}</b><small>${o.arrival >= 0 ? l('Cel', 'Heading to') + ' · ' : ''}${dest}</small></div>${circle('cancel', 'close', l('Przerwij lot', 'Cancel flight'))}</div>
      ${
        touch
          ? `<div class="airTools">
       <p>${l('Wskaż kierunek na ziemi lub użyj strzałek.', 'Tap the ground to steer or use the arrow keys.')}</p>
       <div>${enterButton('survey', icon('map') + l('Wybierz cel', 'Set course'), 'primary')}${button('land', icon('pin') + l('Ląduj tutaj', 'Land here'), 'secondary')}</div>
      </div>${button('survey', '<canvas id="airCompass"></canvas>', 'flightMap', l('Ustal kurs', 'Set course'))}`
          : ''
      }
      </section>`;
    }
    if (touch) airRadar(g);
    return;
  }
  const end = o.stage === 'finish',
    last = o.place === 16 && o.taken.length === 3;
  const key = ['hike', o.taken.length, o.place, end].join('-');
  if (el.dataset.key !== key) {
    el.dataset.key = key;
    const title = end
      ? l('Brawo!', 'Well done!')
      : last
        ? l('Czerwona brama', 'Red gate')
        : collection(o.place);
    const detail = end
      ? l('Wyprawa zakończona', 'Adventure complete')
      : last
        ? l('Wyjdź przez bramę z kością.', 'Leave through the gate with the bone.')
        : o.place === 16
          ? l('Prowadź psa między żywopłotami.', 'Guide your dog between the hedges.')
          : l('Dotknij pamiątek lub podejdź do nich.', 'Tap the souvenirs or walk over to them.');
    el.innerHTML = `<section class="searchGame">
     <div class="box excursionTitle">${icon('search')}<div><b>${title} · ${o.taken.length}/3</b><small>${detail}</small></div>${circle('cancel', 'close', l('Zakończ', 'Quit'))}</div>
     <div id="trailMarkers">${o.spots.map((_, i) => (o.taken.includes(i) ? '' : button('findspot:' + i, icon('down'), 'findSpot', title + ' ' + (i + 1), `id="mark${i}"`))).join('')}${last ? button('findspot:3', icon('flag'), 'findSpot', title, 'id="mark3"') : ''}</div>
     <div class="hikeTools">${enterButton('sniffNext', icon('paw') + l('Weź trop', 'Pick up scent'), 'primary')}<span class="pill" id="hikeTime"></span></div>
   </section>`;
  }
  const clock = $('hikeTime');
  const value = o.time.toFixed(1) + ' s';
  if (clock.textContent !== value) clock.textContent = value;
}
export function hikeMarkers(g: Life, view: View) {
  const o = g.s.outing;
  if (o?.kind === 'event') {
    locateTargets(o, view);
    return;
  }
  if (o?.kind !== 'hike') return;
  const target = nearestSpot(o, g.pup);
  const project = (p: Point, i: number) => {
    const el = $('mark' + i);
    if (!el) return;
    const q = view.screen(p, 1.653);
    const pad = 26,
      min = innerHeight < 480 ? 87 : 117;
    let x = q.x,
      y = q.y;
    let onEdge = x < pad || x > innerWidth - pad || y < min || y > innerHeight - 107;
    el.hidden = onEdge && target !== p;
    if (onEdge) {
      const u = q.x - innerWidth * 0.5,
        v = q.y - innerHeight * 0.5;
      const r = Math.max(
        Math.abs(u) / (innerWidth * 0.5 - pad),
        Math.abs(v) / Math.max(33, innerHeight * 0.5 - min),
        1,
      );
      x = innerWidth * 0.5 + u / r;
      y = innerHeight * 0.5 + v / r;
    }
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
    el.classList.toggle('edge', onEdge);
    if (onEdge) {
      const a = Math.atan2(innerWidth * 0.5 - q.x, q.y - innerHeight * 0.5);
      el.style.setProperty('--tilt', a + 'rad');
    }
  };
  o.spots.forEach(project);
  if (o.place === 16) project(exit, 3);
}
export function pointSpot(g: Life, p: Point) {
  const o = g.s.outing;
  if (o?.kind !== 'hike') return p;
  return o.spots.find((m, i) => !o.taken.includes(i) && distance(m, p) < 1.296) ?? p;
}
