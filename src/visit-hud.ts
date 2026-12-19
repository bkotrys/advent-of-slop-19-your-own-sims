import { type Life, biography } from './life.ts';
import { itinerary, bonus, companion } from './visits.ts';
import { places, district, distance } from './town.ts';
import { cash, l, tr, button, icon, esc, header, tip, face, percent } from './common.ts';
import './visit.css';

export function walkKey(g: Life) {
  const i = g.s.together;
  if (i === undefined) return '';
  const { stage, next, guest } = itinerary(g, i);
  const title = next
    ? g.here === next.place
      ? tr(next.idea)
      : tr(places[next.place]!.name)
    : l('Wspólne zdjęcie', 'Our photo');
  const label = esc(guest.name) + (next ? ' · ' + (stage + 1) + '/2' : ' · ' + l('Gotowe!', 'Done!'));
  return button(
    'neighbor:' + i,
    face(guest.portrait) +
      `<span><small>${label}</small><strong>${title}</strong></span>` +
      icon(next ? 'right' : 'camera'),
    'box objective together',
  );
}
export function introduction(g: Life) {
  const a = companion(g);
  return `<section class="tripIntro">${icon('walk')}<div><h4>${l('Spacery z sąsiadami', 'Walks with neighbors')} · ${g.s.count.neighbors ?? 0}/${g.s.town.length}</h4>
  ${tip(a ? l('Na spacerze', 'Now walking') + ' · ' + esc(a.name) : l('Wybierz osobę albo psa i zaproś na spacer. Każda dwuczęściowa historia kończy się wspólną fotografią.', 'Choose a person or dog and invite them out. Each two-part story ends with a photo together.'))}</div></section>`;
}
export function recap(g: Life, i: number) {
  const v = itinerary(g, i);
  const tag = v.log?.completed ? icon('camera') : v.active ? icon('walk') : v.stage ? '1/2' : '';
  return `<span class="visitStar">${tag}<small>${g.active.friends[v.guest.name] || 0}%</small></span>`;
}
export function visitPanel(g: Life, id: number) {
  const { stage, next, walk, log, active, guest } = itinerary(g, id);
  const person = biography(g.s, id);
  const nearby = distance(g.active, guest) < 13;
  const bond = g.active.friends[guest.name] || 0;
  const completed = log?.completed ?? 0;
  const earned = bonus(g, id);
  const local = next?.place === g.here;
  const picture = `<div class="visitPhoto"><div class="familyPortrait" data-neighbor="${id}">${face(guest.portrait)}</div>
      <b>${completed ? icon('heart') + ' ' + l('Dzień ', 'Day ') + log!.day : esc(guest.name)}</b></div>`;
  const cover = completed
    ? button(
        'shot:' + (100 + id),
        picture + `<span>${icon('camera')}${l('Otwórz zdjęcie', 'Open photo')}</span>`,
        'souvenir',
      )
    : picture;
  const address = tr(places[district(guest)]!.name);
  const chat = stage === 2 ? walk.close : stage === 1 ? walk.midway : walk.hello;
  const route = walk.legs
    .map((leg, k) => {
      const done = k < stage;
      const p = places[leg.place]!;
      const body = `<em style="--stamp:${done ? '#357958' : p.color}">${done ? icon('check') : icon(p.icon)}</em>
       <span><small>${tr(p.name)}</small><b>${tr(leg.idea)}</b></span>`;
      return `<div class="walkStep ${done ? 'done' : k === stage ? 'pending' : ''}">${body}</div>`;
    })
    .join('');
  const pending = companion(g);
  const account = `<div class="visitPoints">${earned ? cash(earned) + `<b>${icon('bone')} × 2</b>` : ''}${icon('camera')}${l('Pamiątka', 'Keepsake')}</div>`;
  const nextKey = next
    ? local
      ? next.act === 'event'
        ? 'outing:event'
        : 'act:' + next.act
      : 'dest:' + next.place
    : '';
  const nextCaption = next ? (local ? tr(next.idea) : tr(places[next.place]!.name)) : '';
  const walkButton = !active
    ? button(
        'stroll:' + id,
        icon('walk') +
          (stage === 1
            ? l('Wznów spacer', 'Resume walk')
            : stage === 2
              ? l('Powtórz spacer', 'Walk again')
              : l('Zaproś na spacer', 'Invite for a walk')),
        'primary',
      )
    : next
      ? button(nextKey, icon(local ? 'play' : 'map') + nextCaption + icon('right'), 'primary')
      : button('shot:' + (100 + id), icon('camera') + l('Wspólne zdjęcie', 'Take a photo'), 'primary');
  return (
    header('friend', esc(guest.name), true) +
    `<div class="body playDate">
     <section class="partnerCard">
     ${cover}
     <div class="profileIntro"><h3>${tr(person.job)}</h3>
       <small>${icon('pin')}${address}</small>
       <div class="friendBand">${icon('heart')}<strong>${esc(g.active.name)}</strong> ${bond}%</div>
       ${percent(bond, '#40a786')}
       ${tip(bond >= 60 ? l('Przyjaciele!', 'Good friends!') : l('Przyjaźń od 60%', 'Friends at 60%'))}
     </div>
     ${!nearby && active ? button('joinMe', icon('center') + l('Zawołaj', 'Call over'), 'secondary compact') : nearby ? button('hello:' + id, icon('friend') + l('Przywitaj się', 'Say hello'), 'secondary compact') : button('dest:' + district(guest), icon('map') + l('Pokaż na mapie', 'Show on map'), 'secondary compact')}
     ${nearby && active && guest.portrait < 8 ? button('playmate:' + (-2 - id), icon('ball') + l('Pobawcie się w berka', 'Play tag together'), 'secondary compact') : ''}
     </section>
     <section class="travelStory">
       <small class="tripKicker">${icon('walk')}${l('Wspólny spacer', 'A walk together')}${completed ? ' · × ' + completed : ''}</small>
       <h2>${tr(walk.title)}</h2>
       <div class="storyQuote">${esc(tr(chat))}</div>
       <div class="steps">${route}</div>
       ${stage === 2 ? tip(l('Zdjęcie znajdziesz w dzienniku w zakładce Sąsiedzi.', 'Find your photo in the Neighbors tab of the journal.')) : account}
       ${!active && pending ? tip(l('Ten spacer zastąpi obecny. Zachowasz ukończone etapy.', 'This replaces the current walk. Completed steps stay saved.')) : ''}
     </section>
   </div><footer class="companionControls">${active ? button('partWays', icon('close') + l('Zakończ spacer', 'End walk'), 'secondary compact') : ''}${walkButton}</footer>`
  );
}
