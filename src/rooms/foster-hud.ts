import { $, button, circle, cash, icon, l, tr, esc, enterButton, percent } from '../common.ts';
import { type Life, ages, stage, traits } from '../life.ts';
import { breeds } from '../town.ts';
import type { View } from '../view.ts';
import type { Foster } from './inside.ts';
import { homes, bios, toys, toyIcons } from './rescue.ts';
import { careRibbon } from './exam-hud.ts';
import { profile, friend, sweeping, portion, sweep } from './foster.ts';
import './rescue.css';

function confirm(g: Life, c: Foster, who: number) {
  const us = who === -1;
  const care = us ? g.human : g.s.town[who]!;
  const b = profile(g, c);
  return `<section class="serviceScore placingPup box">
 ${icon('heart')}
 <h2>${esc(care.name)} + ${esc(b.name)}</h2>
 <p>${
   us
     ? l(
         'Ten pies zamieszka z twoją rodziną na stałe.',
         'This dog will become a permanent member of your family.',
       )
     : l(
         'Pies zamieszka u sąsiada. Spotkasz ich razem w mieście.',
         'This dog will live with a neighbour. You can meet them together in town.',
       )
 }</p>
 <div>${button('caregiver', l('Wróć', 'Back'), 'secondary')}
 ${enterButton('welcome', us ? l('Przygarnij', 'Adopt') + cash(95) : l('Potwierdź', 'Confirm'), 'primary')}</div>
 </section>`;
}
function welcome(g: Life, c: Foster) {
  if (c.confirm !== undefined) return confirm(g, c, c.confirm);
  const b = profile(g, c),
    a = friend(g.s.room!, c);
  const result = c.stage === 'result';
  const own = g.s.family.length < 5;
  const enough = g.s.cash >= 95;
  const choice = homes(g);
  const to = choice.length ? choice[b.id % choice.length] : undefined;
  const tag = tr(ages[stage(a)]!) + ' · ' + tr(traits[b.trait]!.name);
  const job = enterButton('invite', icon('pet') + l('Zaopiekuj się', 'Care for me'), 'primary');
  const again = enterButton(
    'candidates:' + ((c.dog + 1) % 3),
    l('Następny pies', 'Next dog') + icon('right'),
    'primary',
  );
  const human =
    to !== undefined && b.shifts
      ? button(
          'caregiver:' + to,
          icon('people') + l('Nowy dom · ', 'New home · ') + esc(g.s.town[to]!.name),
          'secondary',
        )
      : '';
  const adopt = own
    ? button(
        'caregiver:-1',
        icon('home') + l('Adoptuj', 'Adopt') + cash(95),
        'secondary',
        '',
        enough ? '' : 'disabled',
      )
    : '';
  const history = `<div class="rescueTrust">
    <i>${icon('heart')}</i>
    <div><small>${l('Zaufanie', 'Trust')} · ${b.trust}%</small>${percent(b.trust, '#d94f4c')}</div>
 </div>`;
  return `<div class="rescueWallet pill">${cash(g.s.cash)}</div>
 ${circle('candidates:' + ((c.dog + 2) % 3), 'left', l('Poprzedni pies', 'Previous dog'), 'cardLeft')}
 ${circle('candidates:' + ((c.dog + 1) % 3), 'right', l('Następny pies', 'Next dog'), 'cardRight')}
 <section class="fosterCard box">
 <header><div>
    <h2>${esc(b.name)}<small>${tr(breeds[b.breed]!.name)}</small></h2>
    <small>${tag}</small>
 </div>${history}</header>
 ${
   result
     ? `<div class="fosterReward"><b>${[0, 1, 2].map((n) => (n < c.stars ? icon('star') : '')).join('')} ${l('Dziękuję!', 'Thank you!')}</b>${cash(c.coins)}<span>${icon('meal')} +4</span></div>`
     : `<p>${tr(bios[b.id]!)}</p>`
 }
 <small class="fosterToy">${icon(toyIcons[b.toy]!)} ${l('Ulubiona zabawka', 'Favourite toy')} · ${tr(toys[b.toy]!)}${b.shifts ? l(' · Dyżury ', ' · Visits ') + b.shifts : ''}</small>
 <div class="fosterKeys">${human}${adopt}${result ? again : job}</div>
 ${!own && !human && !result ? `<small>${choice.length ? l('Dom pełny? Po dyżurze możesz znaleźć psu rodzinę.', 'Full house? Help this dog find a new family after your shift.') : l('Twój dom jest pełny. Możesz pomagać tutaj.', 'Your home is full. You can always help here.')}</small>` : ''}
 </section>`;
}
export function fosterGuide(g: Life, c: Foster) {
  const b = profile(g, c);
  if (c.stage === 'meet' || c.stage === 'result') return welcome(g, c);
  const count = (i: number, key: string, title: string) => careRibbon(b.name, key, title, i, 4);
  if (c.stage === 'greet') return count(1, 'hand', l('Przywitaj się', 'Say hello'));
  if (c.stage === 'brush') {
    const pins = sweeping
      .map((_, k) =>
        button(
          'sweep:' + k,
          icon('leaf'),
          'bodySpot sweepTarget',
          l('Wyczesz liść ', 'Brush away leaf ') + (k + 1),
          `id="leaf${k}"`,
        ),
      )
      .join('');
    return (
      count(2, 'brush', l('Wyczesz liście', 'Brush away the leaves')) +
      pins +
      `<div class="careBottom box"><small>${l('Przeciągnij po sierści lub dotknij liści.', 'Stroke the coat or tap the leaves.')}</small>
   ${enterButton('sweep', icon('brush') + l('Czesz', 'Brush') + `<span>${c.cleaned.length}/3</span>`, 'primary')}</div>`
    );
  }
  if (c.stage === 'feed') {
    return (
      count(
        3,
        'meal',
        g.s.hamper
          ? l('Obiad i domowe ciastka', 'Dinner and homemade biscuits')
          : l('Czas na obiad', 'Dinner time'),
      ) +
      `<section class="serveMeter box">
   <small>${l('Nasyp karmy. Zatrzymaj na zielonym polu.', 'Fill the bowl. Stop in the green zone.')}</small>
   <div class="recipeLine feedingLine"><i style="left:${100 * (c.aim - 0.131)}%;width:26.2%"></i><b id="fillPoint"></b></div>
   ${enterButton('pour', icon('meal') + (c.pouring ? l('Wystarczy!', 'Stop!') : l('Nasyp', 'Pour')), 'primary')}
   </section>`
    );
  }
  if (c.stage === 'eat')
    return count(
      3,
      'meal',
      c.donation
        ? l('Ciastka dostarczone! Zaufanie +10', 'Biscuits delivered! Trust +10')
        : portion(c)
          ? l('Idealna porcja!', 'Perfect portion!')
          : l('Smacznego!', 'Enjoy!'),
    );
  if (c.stage === 'return')
    return count(4, 'ball', c.flight?.picked ? l('Wracaj do mnie!', 'Come back!') : l('Aport!', 'Fetch!'));
  return (
    count(4, 'ball', l('Wybierz zabawkę', 'Choose a toy')) +
    `<div class="careBottom box toys">
 <div>${toys.map((v, k) => button('toy:' + k, icon(toyIcons[k]!) + tr(v) + (b.toy === k ? icon('heart') : ''), 'secondary' + (c.toy === k ? ' chosenToy' : ''), '', `aria-pressed="${c.toy === k}"`)).join('')}</div>
 <small>${l('Dotknij dywanu, żeby wycelować. Serce oznacza ulubioną zabawkę.', 'Tap the rug to aim. The heart marks a favourite.')}</small>
 ${enterButton('toss', icon('ball') + l('Rzuć', 'Throw') + ' · ' + tr(toys[c.toy < 0 ? b.toy : c.toy]!), 'primary')}
 </div>`
  );
}
export function fosterKey(c: Foster) {
  return [c.stage, c.dog, c.cleaned.length, c.pouring, c.confirm, c.toy, c.flight?.picked].join('/');
}
function spot(g: Life, c: Foster, v: View, k: number) {
  return v.roomMark(friend(g.s.room!, c), sweeping[k]!);
}
export function brushHere(g: Life, v: View, x: number, y: number) {
  const c = g.s.room?.working;
  if (c?.kind !== 'foster' || c.stage !== 'brush') return;
  for (let k = 0; k < 3; k++) {
    if (c.cleaned.includes(k)) continue;
    const q = spot(g, c, v, k);
    if (q && Math.hypot(x - q.x, y - q.y + 16) < Math.max(42, innerHeight * 0.113)) {
      sweep(g, k);
      return;
    }
  }
}
export function fosterPositions(g: Life, c: Foster, v: View) {
  if (c.stage === 'feed') {
    const mark = $('fillPoint');
    if (mark) mark.style.left = c.meter * 100 + '%';
  }
  if (c.stage !== 'brush') return;
  for (let k = 0; k < 3; k++) {
    const el = $('leaf' + k),
      q = spot(g, c, v, k);
    if (!el || !q) continue;
    el.hidden = c.cleaned.includes(k);
    el.style.left = Math.round(q.x + (1 - k) * 16) + 'px';
    el.style.top = Math.round(q.y - (k === 0 ? 36 : k === 1 ? 52 : 33)) + 'px';
  }
}
