import { tracks, type Levels } from './audio/synth.ts';
import { introduction, recap } from './visit-hud.ts';
import { displayPanel } from './display.ts';
import { styleNames, closet } from './rooms/wardrobe.ts';
import { venueOption } from './rooms/hud.ts';
import { albumLink } from './album-hud.ts';
import { mainOuting, passportLink } from './outings/hud.ts';
import { coats } from './coats.ts';
import { l, tr, button, icon, languages, face, esc, header, tip, cash, percent, actIcons } from './common.ts';
import {
  type Life,
  goals,
  progress,
  actions,
  traits,
  stage,
  mood,
  needs,
  needNames,
  dog,
  dailyTask,
  badge,
  ages,
  residents,
  biography,
  memoryNames,
  tricks,
  type Act,
} from './life.ts';
import { distance, places, breeds, decor, district } from './town.ts';
import { trail, gifts, epilogue } from './trail.ts';
import { swatches } from './start.ts';

function row(key: string, img: string, title: string, detail = '', right = '', disabled = false) {
  return button(
    key,
    `${img.startsWith('<') ? img : icon(img)}<span><b>${title}</b>${detail ? `<small>${detail}</small>` : ''}</span>${right || icon('right')}`,
    'option',
    '',
    disabled ? 'disabled' : '',
  );
}
function act(key: Act, detail = '', right = '', disabled = false) {
  return row('act:' + key, actIcons[key]!, tr(actions[key]), detail, right, disabled);
}
export const hereTitle = (g: Life) => tr(places[g.here]!.name);
export function details(g: Life, i: number) {
  const a = g.s.family[i]!,
    p = dog(a);
  const friends = Object.entries(a.friends);
  const siblings = Object.entries(a.pack).map(([id, n]) => [g.s.family[Number(id)]!.name, n] as const);
  friends.push(...siblings.map(([name, n]): [string, number] => [name, n]));
  const levels = p
    ? ([
        [l('Więź', 'Bond'), a.bond, '#e76869'],
        [l('Sztuczki', 'Tricks'), a.skill * 10, '#e4a330'],
        [l('Zwinność', 'Agility'), a.speed * 10, '#36ac80'],
        [l('Węch', 'Scent'), a.nose * 10, '#7c76d4'],
      ] as const)
    : [];
  const [ic, name] = mood(a);
  const b = breeds[a.portrait];
  return (
    header(p ? 'paw' : 'people', esc(a.name)) +
    `<div class="body rows">
 <div class="heroFace">${face(a.portrait)}<div>
 <h3>${b ? tr(b.name) : l('Opiekun', 'Human')}</h3>
 ${b ? tip(tr(ages[stage(a)]!) + ' · ' + tr((coats[a.portrait]![a.coat ?? 0] ?? coats[a.portrait]![0]!).name) + ' · ' + l('Razem dni', 'Days together') + ' ' + (a.age - (a.startAge ?? 0) + 1)) : ''}
 <b class="mood">${icon(ic)} ${tr(name)}</b>
 </div></div>
 ${p ? row('shot:' + i, 'camera', l('Portret psa', 'Dog portrait'), l('Zapisz zdjęcie na urządzeniu', 'Save a photo to your device')) : ''}
 ${b ? tip(tr(b.desc)) + `<div class="traitCard"><h4>${icon('heart')} ${tr(traits[a.trait]!.name)}</h4>${tip(tr(traits[a.trait]!.desc))}</div>` : ''}
 <div class="statsGrid">${needs.map((n, k) => stat(tr(needNames[n]), a[n], ['#e79449', '#6aba6e', '#e47388', '#5bb9cc'][k]!)).join('')}${levels.map(([label, n, c]) => stat(label, n, c)).join('')}</div>
 ${p ? `<section><h4>${l('Poznane sztuczki', 'Tricks learned')}</h4><div class="badges">${tricks.map((name, j) => `<span class="${a.skill >= [1, 3, 6, 10][j]! ? 'done' : ''}">${icon(a.skill >= [1, 3, 6, 10][j]! ? 'star' : 'lock')} ${tr(name)}</span>`).join('')}</div></section>` : ''}
 ${p ? `<div class="line"><h4>${icon('heart')} ${l('Spełnione życzenia', 'Wishes granted')}</h4><b>${a.wishes ?? 0}</b></div>` : ''}
 ${p && a.bestShow !== undefined ? tip(l('Rekord pokazu sztuczek', 'Best trick show') + ' · ' + a.bestShow + '/6') : ''}
 ${friends.length ? `<section><h4>${l('Znajomości', 'Friendships')}</h4>${friends.map(([key, n]) => stat(esc(key), n, '#2fb988')).join('')}</section>` : ''}
 ${
   a.checkups?.length
     ? `<section><h4>${icon('book')} ${l('Książeczka zdrowia', 'Pet health book')}</h4>
 ${a.checkups.map((v) => `<p class="memory"><small>${l('Dzień', 'Day')} ${v.day}</small> ${v.ill ? l('Powrót do zdrowia', 'Recovered') : l('Badanie', 'Checkup')} · ${String(v.weight).replace('.', l(',', '.'))} kg</p>`).join('')}</section>`
     : ''
 }
 <section><h4>${l('Wspomnienia', 'Memories')}</h4>
 ${a.memories.length ? a.memories.map((m) => `<p class="memory"><small>${l('Dzień', 'Day')} ${m.day}</small>${tr(memoryNames[m.what])} ${esc(m.who)}</p>`).join('') : tip(l('Pierwsze wspomnienie czeka na waszą wspólną przygodę.', 'Your first adventure will make a memory here.'))}</section></div>
 <footer>${button('select:' + i, icon('paw') + l('Steruj', 'Take control') + ' · ' + esc(a.name), 'primary')}</footer>`
  );
}
function stat(label: string, v: number, c: string) {
  return `<div class="stat"><div>${label} <small>${Math.floor(v)}%</small></div>${percent(v, c)}</div>`;
}
export function care(g: Life) {
  const a = g.active,
    f = g.pup,
    s = g.s;
  return (
    header('heart', esc(a.name)) +
    `<div class="body options">${tip(l('Potrzeby postaci', 'Personal needs'))}
 ${act('meal', dog(a) ? l('Karma', 'Food') + ' · ' + s.food : l('Posiłek w domu', 'A meal at home'), dog(a) && !s.food ? cash(4) : '')}
 ${act('rest', l('Odzyskaj energię w 30 minut gry', 'Restore energy in 30 in-game minutes'))}
 ${act('wash', l('Wanna w domu', 'At home'))}
 ${act('sleep', l('Cała rodzina odpocznie do 7:30', 'Everyone rests until 7:30 AM'))}
 <h4>${l('Z psem', 'With')} · ${esc(f.name)}</h4>
 ${act('pet', l('Wzmocnij więź', 'Build trust'))}${act('treat', l('W plecaku', 'In your bag') + ' · ' + s.snacks)}
 ${act('fetch', l('Poćwicz zwinność', 'Practice agility'))}${act('train', l('Poziom', 'Level') + ' ' + f.skill + '/10')}
 ${act('dig', l('Skarb w każdej dzielnicy raz dziennie', 'One treasure per district each day'))}
 ${act('bark')}
 ${s.family.length > 2 ? `<h4>${l('Zabawa z innym psem', 'Play with another dog')}</h4>` + s.family.map((other, i) => (i > 0 && i !== s.buddy ? row('playmate:' + i, face(other.portrait), esc(f.name) + ' + ' + esc(other.name), l('Przyjaźń', 'Friendship') + ' · ' + (f.pack[i] || 0) + '%') : '')).join('') : ''}
 ${row('profile:' + s.buddy, face(f.portrait), l('Karta psa', 'Dog profile'), l('Umiejętności i wspomnienia', 'Skills and memories'))}</div>`
  );
}
export function placePanel(g: Life) {
  const s = g.s,
    i = g.here,
    q = places[i]!,
    a = g.pup;
  let options = '';
  switch (i) {
    case 0:
      options =
        act('track', l('Zapamiętaj kolejność czterech zapachów.', 'Remember four scents in order.')) +
        act('dig', l('Co tu się kryje?', 'What’s hidden here?'));
      break;
    case 1:
      options =
        act('fetch', l('Piłka, pies i całe popołudnie', 'A ball, a dog and a whole afternoon')) +
        act(
          'show',
          a.skill === 0
            ? l('Najpierw poćwicz sztuczki', 'Practice a trick first')
            : l('Naśladuj 6 komend. Rekord ', 'Match 6 commands. Best ') + (a.bestShow || 0) + '/6',
          '',
          a.skill === 0,
        ) +
        act('train', l('Usiądź, podaj łapę, zrób obrót i ukłon', 'Sit, shake, spin and bow')) +
        act('dig');
      break;
    case 2:
      options =
        act(
          'race',
          l('Trzy przeszkody. Skocz na zielonym polu.', 'Clear three hurdles. Jump in the green zone.'),
        ) + act('fetch', l('Rozgrzewka zwiększa zwinność', 'Warm up to boost agility'));
      break;
    case 3:
      options = s.family
        .slice(1)
        .map((f, j) =>
          row(
            'checkup:' + (j + 1),
            face(f.portrait),
            esc(f.name),
            f.sick
              ? l('Wylecz przeziębienie', 'Treat a cold')
              : f.checkups?.[0]
                ? l('Ostatnia wizyta · Dzień ', 'Last checkup · Day ') +
                  f.checkups[0].day +
                  ' · ' +
                  String(f.checkups[0].weight).replace('.', l(',', '.')) +
                  ' kg'
                : l('Badanie kontrolne', 'Routine checkup'),
            `<small>${l('Gratis', 'Free')}</small>`,
          ),
        )
        .join('');
      break;
    case 4:
      options =
        row(
          'decor',
          'paint',
          l('Urządź dom', 'Decorate'),
          l('Meble, kolory i ogród', 'Furniture, colors and garden'),
        ) +
        row(
          'hobby:garden',
          'flower',
          l('Nasz ogródek', 'Our garden'),
          l('Siej, zbieraj i układaj bukiety.', 'Sow seeds, harvest and arrange bouquets.'),
        ) +
        row(
          'hobby:bake',
          'treat',
          l('Psia cukiernia', 'Biscuit kitchen'),
          l('Upiecz smaczki z własnych zbiorów.', 'Bake dog biscuits with your harvest.'),
        ) +
        act('garden', l('Szybkie podlewanie', 'Quick watering'), cash(16)) +
        (s.delivery < 0
          ? act('delivery', l('Odbierz zlecenie ze skrzynki', 'Check the mailbox for a job'), cash(58))
          : row(
              'dest:' + s.delivery,
              'pack',
              l('Cel dostawy', 'Destination'),
              tr(places[s.delivery]!.name),
            )) +
        act('sleep', l('Do następnego poranka', 'Until morning'));
      break;
    case 5:
      options =
        row(
          'market',
          'basket',
          l('Zrób zakupy', 'Go shopping'),
          l('Zapasy i akcesoria', 'Supplies and gear'),
        ) + row('decor', 'chair', l('Katalog mebli', 'Furniture catalog'));
      break;
    case 6:
      options =
        row(
          'newdog',
          'paw',
          l('Przygarnij psa', 'Adopt a dog'),
          s.family.length >= 5
            ? l('Dom jest pełny', 'Your home is full')
            : l('W domu może mieszkać do 4 psów', 'Room for up to 4 dogs'),
          cash(95),
          s.family.length >= 5,
        ) +
        act(
          'volunteer',
          l('Pomóż w schronisku. Dostaniesz też karmę.', 'Earn dog food by helping out.'),
          cash(32),
        );
      break;
    case 7:
      options =
        act(
          'work',
          l('Pomóż w kawiarni. Z czasem zarobisz więcej.', 'Help at the café. Earn more with experience.'),
          cash(52 + Math.min(s.count.work || 0, 8) * 4),
        ) +
        row(
          'picnic',
          'food',
          l('Podwieczorek', 'Afternoon snack'),
          l('Przekąska dla całej rodziny', 'A treat for everyone'),
          cash(14),
        );
      break;
    case 8:
      options =
        act('swim', l('Popływaj i odprowadź kaczątka do mamy', 'Swim the ducklings back to Mum')) +
        row(
          'picnic',
          'food',
          l('Piknik', 'Picnic'),
          l('Zjedzcie razem na pomoście', 'Share a snack on the pier'),
          cash(14),
        ) +
        act('dig');
      break;
    default:
      options =
        mainOuting(g) +
        act('dig') +
        act('train') +
        act('fetch') +
        row(
          'picnic',
          'food',
          l('Piknik', 'Picnic'),
          l('Zjedzcie razem w plenerze', 'Share a snack outside'),
          cash(14),
        );
  }
  if (!s.room) options = venueOption(i) + options;
  if (i === s.delivery)
    options = act('delivery', l('Przekaż przesyłkę', 'Hand over the parcel'), cash(58)) + options;
  return (
    header(q.icon, tr(q.name)) +
    `<div class="body options">
 <div class="line">${face(a.portrait)}<div><small>${l('Twój towarzysz', 'Your companion')}</small><h3>${esc(a.name)}</h3></div>${cash(s.cash)}</div>
 ${g.story?.place === i ? storyLink(g) : ''}${options}
 ${nearby(g)}${row('map', 'map', l('Inne miejsca', 'Other places'))}</div>`
  );
}
function nearby(g: Life) {
  const list = g.s.town
    .map((n, i) =>
      distance(g.active, n) < 13
        ? row('neighbor:' + i, face(n.portrait), esc(n.name), tr(biography(g.s, i).job))
        : '',
    )
    .join('');
  return list ? `<h4>${l('W pobliżu', 'Nearby')}</h4>${list}` : '';
}
export function journal(g: Life, tab: number) {
  const s = g.s,
    daily = dailyTask(s);
  const items = [
    l('Cele', 'Goals'),
    l('Sąsiedzi', 'Neighbors'),
    l('Rodzina', 'Family'),
    l('Przygoda', 'Story'),
  ];
  let body =
    storyLink(g) +
    passportLink(g) +
    albumLink(g) +
    `<div class="bonus">${icon('gift')}<div><small>${l('Zadanie dnia', 'Daily task')}${s.streak ? ' · ' + l('Seria ', 'Streak ') + s.streak : ''}</small><h3>${tr(actions[daily])}</h3></div>${s.daily ? icon('check') : cash(40)}</div>
 ${tip(l('Monety za wykonane zadania dostajesz od razu.', 'Rewards go straight into your wallet.'))}
 ${goals
   .map((q) => {
     const got = s.awards.includes(badge(q)),
       n = Math.min(q.n, progress(s, q));
     return `<div class="goalRow ${got ? 'won' : ''}">${icon(got ? 'check' : 'target')}<div><b>${tr(q.title)}</b> <small>${n}/${q.n}</small>${percent((n / q.n) * 100, '#39ad87')}</div>${cash(q.pay)}</div>`;
   })
   .join('')}`;
  if (tab === 3) body = storyBook(g);
  if (tab === 1)
    body =
      introduction(g) +
      s.town
        .map((a, i) =>
          row(
            'neighbor:' + i,
            face(a.portrait),
            esc(a.name),
            tr(biography(g.s, i).job) + ' · ' + tr(places[district(a)]!.name),
            recap(g, i),
          ),
        )
        .join('');
  if (tab === 2)
    body =
      row(
        'shot:0',
        'camera',
        l('Rodzinne zdjęcie', 'Family photo'),
        l('Zrób zdjęcie w obecnym miejscu', 'Take a picture at your current location'),
      ) +
      albumLink(g) +
      s.family.map((a, i) => row('profile:' + i, face(a.portrait), esc(a.name), tr(mood(a)[1]))).join('') +
      `<div class="badges"><span>${icon('cup')} ${s.count.trophy || 0}</span><span>${icon('medal')} ${s.count.ribbon || 0}</span><span>${icon('meal')} ${s.food}</span><span>${icon('treat')} ${s.snacks}</span><span>${icon('map')} ${s.visited.length}/${places.length}</span></div>`;
  return (
    header('book', l('Dziennik', 'Journal')) +
    `<div class="body options"><div class="tabs">${items.map((label, j) => button('journal:' + j, label, j === tab ? 'sel' : '')).join('')}</div>${body}</div>`
  );
}
export function market(g: Life) {
  const s = g.s,
    a = g.pup;
  return (
    header('shop', l('Psi sklep', 'Pet shop')) +
    `<div class="body options"><div class="line"><h3>${l('Portfel', 'Wallet')}</h3>${cash(s.cash)}</div>
 ${row('buy:0', 'meal', l('5 porcji karmy', '5 meals'), l('W plecaku', 'In your bag') + ' · ' + s.food, cash(14))}
 ${row('buy:1', 'treat', l('5 smaczków', '5 treats'), l('W plecaku', 'In your bag') + ' · ' + s.snacks, cash(12))}
 <div class="tabs">${button('neckwear:0', l('Obroża', 'Collar'), a.neckwear === 1 ? '' : 'sel')}${button('neckwear:1', l('Chusta', 'Bandana'), a.neckwear === 1 ? 'sel' : '')}</div>
 <div class="line">${face(a.portrait)}<div><h3>${a.neckwear === 1 ? l('Chusta', 'Bandana') : l('Obroża', 'Collar')} · ${esc(a.name)}</h3>${tip(l('Wybierz nowy kolor', 'Choose a new color'))}</div>${cash(15)}</div>
 ${swatches('collar', a.tint - 1)}
 <div class="line">${face(g.human.portrait)}<h3>${l('Ubranie', 'Outfit')}</h3>${cash(10)}</div>${swatches('outfit', g.human.tint)}</div>`
  );
}
export function decorator(g: Life) {
  const s = g.s;
  const icons = ['leaf', 'paint', 'moon', 'sun', 'chair', 'flower', 'home', 'ball'];
  return (
    header('paint', l('Urządź dom', 'Decorate')) +
    `<div class="body rows">
 <div class="line"><h3>${l('Wyposażenie', 'Furniture')}</h3>${cash(s.cash)}</div>
 ${tip(l('Wybierz przedmiot, potem wskaż miejsce w domu lub ogrodzie.', 'Choose an item, then pick a spot in your home or garden.'))}
 <div class="gridTwo">${decor.map((item, k) => row('placeitem:' + k, icons[k]!, tr(item.name), '', cash(item.price))).join('')}</div>
 <h4>${l('Podłoga', 'Flooring')}</h4>
 <div class="swatches">${['#edb973', '#b07858', '#eedbc0', '#9bc7bf'].map((v, i) => button('floor:' + i, s.floor === i ? icon('check') : '', '', l('Podłoga ', 'Floor ') + (i + 1), `style="background:${v}" aria-pressed="${s.floor === i}"`)).join('')}</div>
 ${s.furnishings.length ? `<h4>${l('Przestaw lub sprzedaj', 'Move or sell')}</h4>${s.furnishings.map((piece, i) => row('moveitem:' + i, icons[piece.kind]!, tr(decor[piece.kind]!.name) + ' · ' + (i + 1))).join('')}` : ''}
 </div>`
  );
}
export function pausePanel(g: Life | null, on: boolean, levels: Levels, temporary = false) {
  const part = {
    music: l('Muzyka', 'Music'),
    effects: l('Efekty', 'Effects'),
    nature: l('Otoczenie', 'Ambience'),
  };
  const mark = { music: 'music', effects: 'paw', nature: 'leaf' };
  return (
    header('gear', g ? l('Pauza', 'Paused') : l('Ustawienia', 'Settings')) +
    `<div class="body options">
 ${g && temporary ? tip(l('Ta gra jest dostępna tylko do zamknięcia karty.', 'This game is available only until you close this tab.')) : ''}
 ${g ? button('close', icon('play') + l('Wróć do gry', 'Resume'), 'primary') : ''}
 <div class="line"><b>${l('Język', 'Language')}</b>${languages()}</div>
 <section class="mixer">
 ${button('sound', icon(on ? 'sound' : 'mute') + l('Dźwięk', 'Sound') + '<span>' + (on ? l('Włączony', 'On') : l('Wyciszony', 'Muted')) + '</span>', 'masterAudio', '', `aria-pressed="${on}"`)}
 ${tracks
   .map(
     (k) => `<div class="volume">
 ${button(k, icon(mark[k]) + part[k], 'trackControl', l('Włącz lub wycisz', 'Toggle') + ' · ' + part[k], `aria-pressed="${levels[k] > 0}"`)}
 <input id="level-${k}" type="range" min="0" max="100" step="1" value="${levels[k]}" aria-label="${part[k]}" aria-valuetext="${levels[k]}%">
 <output id="value-${k}" for="level-${k}">${levels[k]}%</output>
 </div>`,
   )
   .join('')}</section>
 ${displayPanel()}
 ${row('full', 'full', l('Pełny ekran', 'Full screen'))}
 ${row('help', 'help', l('Jak grać', 'How to play'))}
 ${g ? row('shot:0', 'camera', l('Rodzinne zdjęcie', 'Family photo')) : ''}
 ${g ? row('families', 'home', temporary ? l('Zmień rodzinę', 'Switch family') : l('Zapisz i zmień rodzinę', 'Save and switch family')) : ''}
 ${g ? row('leave', 'save', temporary ? l('Wróć do menu', 'Return to menu') : l('Zapisz i wyjdź', 'Save and exit')) : ''}</div>`
  );
}
function storyLink(g: Life) {
  return row(
    'journal:3',
    'medal',
    l('Szlak Złotej Łapy', 'The Golden Paw Trail'),
    g.story
      ? tr(g.story.title) + ' · ' + (g.s.chapter + 1) + '/' + trail.length
      : l('Ukończono', 'Completed'),
  );
}
function storyBook(g: Life) {
  const c = g.story,
    s = g.s,
    who = g.pup;
  let content = `<div class="bonus">${icon('medal')}<div><small>${l('Szlak Złotej Łapy', 'The Golden Paw Trail')} · ${Math.min(s.chapter + 1, trail.length)}/${trail.length}</small><h3>${c ? tr(c.title) : l('Wielki festyn', 'The grand festival')}</h3></div></div>`;
  if (c) {
    const npc = residents[c.resident]!,
      where = places[c.place]!;
    content += `<div class="storyLine">${face(npc.portrait)}<div><b>${npc.name}</b>${tip(tr(c.line))}</div></div>
    <h4>${tr(c.goal)}</h4><div class="line"><small>${tr(where.name)}${c.prize ? ' · ' + tr(gifts[c.prize]!) : ''}</small>${cash(c.prize ? 100 : 30)}</div>`;
    if (g.here !== c.place)
      content += button('dest:' + c.place, icon('map') + l('Pokaż na mapie', 'Show on map'), 'primary');
    else if (c.spot) {
      content += tip(
        l(
          'Steruj psem. Idź w kierunku złotych śladów. Gdy poczujesz zapach z bliska, wybierz „Szukaj”.',
          'Play as a dog. Follow the golden trail and choose Search when the scent is close.',
        ),
      );
      content += button(
        'select:' + s.buddy,
        icon('paw') + l('Idź za tropem', 'Follow the scent') + ' · ' + esc(who.name),
        'primary',
      );
    } else content += button('act:' + c.act, icon(actIcons[c.act]!) + tr(actions[c.act]), 'primary');
  } else content += `<div class="bubble">${tr(epilogue)}</div>`;
  content += `<h4>${l('Pamiątki', 'Keepsakes')} · ${esc(who.name)}</h4>`;
  for (const [i, name] of styleNames.entries()) {
    if (i >= gifts.length && !closet(s, i)) continue;
    const locked = !closet(s, i);
    content += row(
      'wear:' + i,
      i === 0 ? 'paw' : i === 1 ? 'heart' : i === 2 ? 'flower' : i === 3 ? 'cup' : 'shirt',
      tr(name),
      locked ? l('Ukończ rozdział ', 'Complete chapter ') + (trail.findIndex((k) => k.prize === i) + 1) : '',
      icon(locked ? 'lock' : who.accessory === i ? 'check' : 'right'),
      locked,
    );
  }
  return content;
}
