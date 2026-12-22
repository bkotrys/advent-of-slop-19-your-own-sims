import {
  type Life,
  day,
  time,
  weather,
  weatherNames,
  actions,
  mood,
  needs,
  needNames,
  dog,
  dailyTask,
  type Act,
  tricks,
} from './life.ts';
import { winterHud } from './winter/hud.ts';
import { homeUi, homeProject, homeKey } from './hobbies/hud.ts';
import { walkKey } from './visit-hud.ts';
import { requests } from './wishes.ts';
import { entrance, roomPad, roomProject } from './rooms/hud.ts';
import { hikeMarkers, startKey, outingPad } from './outings/hud.ts';
import { minimap, radar } from './radar.ts';
import type { View } from './view.ts';
import { type Decor, places, distance, decor } from './town.ts';
import {
  $,
  txt,
  tr,
  l,
  button,
  enterButton,
  circle,
  icon,
  esc,
  actIcons,
  cash,
  face,
  percent,
} from './common.ts';
import { swatches } from './start.ts';
import { type Photo, poses, sets, greeting } from './photos.ts';

const needIcons = ['meal', 'energy', 'smile', 'drop'];
const tones = ['#f2a344', '#64b77d', '#ed8189', '#4bb2cc'];

export const hints: Record<number, string> = {
  0: 'search',
  1: 'ball',
  2: 'flag',
  3: 'vet',
  5: 'shop',
  6: 'paw',
  7: 'work',
  8: 'water',
};
const set = (el: HTMLElement, v: string) => {
  if (el.dataset.value !== v) {
    el.innerHTML = v;
    el.dataset.value = v;
  }
};
// The same controls stay in place on desktop and fold into two panels on phones.
export function togglePanel(id?: 'tools' | 'squad') {
  const opening = id && $(id + 'Toggle').getAttribute('aria-expanded') !== 'true';
  const expanded = $('hud').querySelector<HTMLButtonElement>('.panelToggle[aria-expanded="true"]');
  expanded?.setAttribute('aria-expanded', 'false');
  if (opening) $(id + 'Toggle').setAttribute('aria-expanded', 'true');
  return !!expanded;
}

export function buildHud(g: Life) {
  const s = g.s;
  $('hud').innerHTML = `${button('tools', icon('menu') + icon('close'), 'circle panelToggle', l('Menu gry', 'Game menu'), 'id="toolsToggle" aria-expanded="false" aria-controls="tools"')}
 <div id="tools"><div class="topbar"><div class="box timeBox">
 ${circle('pause', 'pause', l('Pauza', 'Pause'))}<div><small id="day"></small><b id="time"></b></div>
 ${button('speed', '1×', 'timeSpeed', l('Tempo gry', 'Game speed'), 'id="speed"')}<i id="sky"></i></div>
 ${button('wallet', cash(s.cash), 'pill funds', l('Portfel', 'Wallet'), 'id="funds"')}
 </div>
 <div id="rightbar">${circle('shot:0', 'camera', l('Zrób zdjęcie', 'Take a photo'), 'snapKey')}${circle('settings', 'gear', l('Ustawienia', 'Settings'))}</div>
 <div id="quick">
 ${button('map', icon('map') + '<span>' + l('Mapa', 'Map') + '</span>', 'quick mapkey')}
 ${button('journal:0', icon('book') + '<span>' + l('Dziennik', 'Journal') + '</span>', 'quick')}
 ${button('decor', icon('furnish') + '<span>' + l('Wystrój', 'Decor') + '</span>', 'quick')}
 </div>
 <div id="goal"></div>
 <div id="camera">${circle('zoom:1', 'plus', l('Przybliż', 'Zoom in'))}${circle('zoom:-1', 'less', l('Oddal', 'Zoom out'))}${circle('rotate:-1', 'retry', l('Obróć w lewo', 'Turn left'))}${circle('rotate:1', 'turn', l('Obróć w prawo', 'Turn right'))}${circle('follow', 'center', l('Wróć do postaci', 'Find character'))}</div>
 </div>
 <div id="context"></div>
 <div id="scent"></div>
 <div id="controls">
 ${button('squad', '', 'panelToggle', l('Rodzina i potrzeby', 'Family and needs'), 'id="squadToggle" aria-expanded="false" aria-controls="squad"')}
 <div id="dock"></div>${minimap()}
 </div>
 <div id="squad"><div id="portraits"></div>${button('current', `<span class="who"><b id="who"></b><span id="feeling"></span>${icon('right')}</span><span class="meters">${needs.map((n, k) => `<span class="need" title="${tr(needNames[n])}" style="color:${tones[k]}">${icon(needIcons[k]!)}${percent(0, tones[k]!)}</span>`).join('')}</span>`, 'box current', l('Karta postaci', 'Character profile'))}</div>
 <div id="busy"></div>`;
  $('pins').innerHTML =
    `<div id="marker"></div><div id="target"></div><div id="locals"></div><div id="thoughts"></div><div id="heartCall"></div>`;
  $('arrange').innerHTML = '';
  $('minigame').innerHTML = '';
  $('minigame').dataset.key = '';
}
function move(el: HTMLElement, v: { x: number; y: number }) {
  el.style.transform = `translate(${Math.round(v.x)}px,${Math.round(v.y)}px) translate(-50%,-100%)`;
}
export function project(g: Life, view: View, placement?: Decor) {
  if (g.s.room) {
    roomProject(g, view);
    return;
  }
  if (g.s.sled) return;
  if (g.s.hobby) {
    homeProject(g, view);
    return;
  }
  if (g.s.outing) hikeMarkers(g, view);
  const hide = !!g.round || !!placement || !!(g.s.task?.romp && g.s.task.started);
  const a = g.active,
    el = $('marker');
  el.hidden = hide;
  if (!hide) {
    move(el, view.screen(view.actorPosition(a), dog(a) ? (a.pose === 'wash' ? 2.51 : 2.09) : 2.585));
    set(el, esc(a.name));
  }
  const dest = a.path.at(-1),
    q = $('target');
  q.hidden = hide || !dest;
  if (dest && !hide) move(q, view.screen(dest, 0.146));
  const thoughts = $('thoughts');
  thoughts.hidden = hide;
  if (!hide) {
    const list = g.s.family.map((f, i) => {
      if (i === g.s.active || distance(f, a) > 10 || g.s.wish?.who === i) return '';
      const [feeling, msg] = mood(f);
      const action =
        f.invite === 'bow' || ['pet', 'play', 'treat'].includes(f.pose)
          ? 'heart'
          : ['meal', 'rest', 'sleep', 'bark', 'train', 'sniff', 'dig', 'wash'].includes(f.pose)
            ? actIcons[f.pose]
            : undefined;
      const ic =
        action ??
        ((feeling !== 'smile' && f.joy < 82) ||
        f.sick ||
        f.jealous ||
        f.energy < 22 ||
        f.food < 24 ||
        f.clean < 25
          ? feeling
          : '');
      if (!ic) return '';
      const label = f.name + ' · ' + tr(action ? actions[f.pose] : msg);
      return button('select:' + i, icon(ic), 'thought ' + ic, label, `id="idea${i}"`);
    });
    set(thoughts, list.join(''));
    for (const [i, f] of g.s.family.entries())
      if (list[i]) {
        const v = view.screen(view.actorPosition(f), dog(f) ? 2.1 : 2.65);
        const label = view.screen(view.actorPosition(a), dog(a) ? 2.09 : 2.585);
        if (Math.abs(v.x - label.x) < 63 && Math.abs(v.y - label.y) < 38) v.y = label.y - 46;
        move($('idea' + i), v);
      }
  }
  const call = $('heartCall');
  const wish = g.s.wish;
  call.hidden = hide || !wish?.ready;
  if (wish?.ready && !hide) {
    const notice = $('notice');
    if (!notice.hidden && notice.dataset.priority !== 'save' && (innerHeight < 600 || innerWidth < 520))
      notice.hidden = true;
    const who = g.s.family[wish.who]!;
    const p = view.screen(view.actorPosition(who), 2.27);
    const anchor = view.screen(view.actorPosition(a), dog(a) ? 2.09 : 2.585);
    const origin = p.x;
    const dx = p.x - anchor.x;
    const dir = dx < 0 ? -1 : 1;
    const half = innerWidth < 620 || innerHeight < 530 ? 83 : 111;
    if (Math.abs(dx) < half + 41 && Math.abs(p.y - anchor.y) < 131) {
      const offset = anchor.x + dir * (half + 42);
      if (Math.abs(offset - p.x) < half - 26 && offset > half && offset < innerWidth - half) p.x = offset;
      else p.y = Math.min(p.y, anchor.y - 51);
    }
    p.x = Math.max(half, Math.min(innerWidth - half, p.x));
    const shift = Math.round(Math.max(-half * 0.5, Math.min(half * 0.5, origin - p.x)));
    if (call.dataset.shift !== String(shift)) {
      call.style.setProperty('--shift', shift + 'px');
      call.dataset.shift = String(shift);
    }
    p.y = Math.max(innerHeight < 490 ? 113 : 156, p.y);
    const key = $('scent').children.length ? 'R' : 'Enter';
    const question = tr(requests[wish.kind]);
    set(
      call,
      button(
        'respond',
        icon(actIcons[wish.kind]!) + esc(question) + `<kbd aria-hidden="true" class="enterHint">${key}</kbd>`,
        'please',
        who.name + ' · ' + question,
        `aria-keyshortcuts="${key}"`,
      ),
    );
    move(call, p);
  }
  const town = $('locals');
  town.hidden = hide;
  if (!hide) {
    const indices = g.s.town.map((n, i) => (distance(n, a) < 9 ? i : -1)).filter((i) => i >= 0);
    const label = indices.join(',') + ':' + g.s.together;
    if (town.dataset.key !== label) {
      town.dataset.key = label;
      town.innerHTML = indices
        .map((i) =>
          button(
            'neighbor:' + i,
            icon(i === g.s.together ? 'walk' : 'heart') + esc(g.s.town[i]!.name),
            i === g.s.together ? 'neighbor plusOne' : 'neighbor',
            '',
            `id="npc${i}"`,
          ),
        )
        .join('');
    }
    for (const i of indices) {
      const n = g.s.town[i]!;
      move($('npc' + i), view.screen(n, dog(n) ? 2.12 : 2.62));
    }
  }
}
export function hud(g: Life, speed: number, paused: boolean) {
  const s = g.s,
    a = g.active,
    h = g.here,
    d = day(s);
  if (s.room) return;
  if (!g.round) radar(g);
  txt('time', time(s.minutes));
  txt('day', l('Dzień ', 'Day ') + d);
  txt('speed', speed + '×');
  set(
    $('sky'),
    icon(s.minutes % 1440 > 1150 || s.minutes % 1440 < 360 ? 'moon' : ['sun', 'cloud', 'rain'][weather(d)]!),
  );
  $('sky').title = tr(weatherNames[weather(d)]!);
  set($('funds'), cash(s.cash));
  const needsCare = (f: typeof a) => f.sick || f.food < 24 || f.energy < 22;
  set(
    $('squadToggle'),
    face(a.portrait) + (s.family.some(needsCare) ? '<i>!</i>' : icon('down')),
  );
  set(
    $('portraits'),
    s.family
      .map((f, i) =>
        button(
          'select:' + i,
          face(f.portrait) + (needsCare(f) ? `<i>!</i>` : ''),
          'portrait' + (s.active === i ? ' sel' : ''),
          f.name,
          `aria-pressed="${i === s.active}"`,
        ),
      )
      .join(''),
  );
  txt('who', a.name);
  const [ic, msg] = mood(a);
  set($('feeling'), icon(ic) + tr(msg));
  document.querySelectorAll<HTMLElement>('.need .meter>i').forEach((el, i) => {
    const n = needs[i]!,
      v = Math.ceil(a[n]);
    el.style.width = v + '%';
    el.style.background = v < 25 ? '#d64431' : tones[i]!;
    el.closest<HTMLElement>('.need')!.title = tr(needNames[n]) + ' ' + v + '%';
  });
  const goal = g.currentGoal;
  set(
    $('goal'),
    walkKey(g) ||
      (s.hamper
        ? button(
            h === 6 ? 'act:volunteer' : 'dest:6',
            icon('gift') +
              `<span><small>${l('Paczka ciastek', 'Biscuit box')}</small><strong>${h === 6 ? l('Nakarm psy', 'Feed the dogs') : l('Zanieś do schroniska', 'Take to the shelter')}</strong></span>` +
              icon('right'),
            'box objective',
          )
        : '') ||
      button(
        'journal:0',
        icon('cup') +
          `<span><small>${l('Następny cel', 'Next goal')}</small><strong>${goal ? tr(goal.title) : tr(actions[dailyTask(s)])}</strong></span>` +
          icon('right'),
        'box objective',
      ),
  );
  const place = places[h]!;
  set(
    $('context'),
    button(
      'place',
      icon(place.icon) + '<span>' + tr(place.name) + '</span>' + icon('down'),
      'pill place',
      '',
      `style="--mark:${place.color}"`,
    ),
  );
  const primary: Act[] = dog(a)
    ? ['meal', 'pet', 'fetch', 'train', 'rest']
    : ['pet', 'meal', 'fetch', 'train', 'rest'];
  const options = primary
    .map((act) =>
      button('act:' + act, icon(actIcons[act]!) + `<span>${tr(actions[act])}</span>`, 'tool ' + act),
    )
    .join('');
  set(
    $('dock'),
    `<div class="box actionRow">${options}${button('care', icon('menu') + icon('add') + `<span>${l('Więcej', 'More')}</span>`, 'tool more')}</div>`,
  );
  const task = s.task;
  const track = g.scent;
  let text = '';
  if (h === 6 && s.hamper && !task && !a.path.length && s.travel === -1 && !g.round)
    text = enterButton('act:volunteer', icon('gift') + l('Dostarcz ciastka', 'Deliver biscuits'));
  if (!text && track && !task && !a.path.length && s.travel === -1) {
    const d = distance(track, a);
    text = enterButton(
      'scent',
      icon('search') +
        (!dog(a)
          ? l('Weź trop', 'Pick up scent')
          : d <= g.range
            ? tr(actions.hunt)
            : l('Trop', 'Scent') + ' · ' + Math.ceil(d) + ' m'),
      'pill sniffKey',
    );
  }
  if (!text && h >= 9 && !task && !a.path.length && s.travel === -1 && !g.round) text = startKey(g);
  if (!text && !task && !a.path.length && s.travel === -1 && !g.round) text = entrance(h);
  if (!text && h === 4 && !task && !a.path.length && s.travel === -1 && !g.round) text = homeKey(g);
  set($('scent'), text);
  const activity = task
    ? tr(actions[task.act]) +
      (task.waitingForBowl
        ? ' · ' + l('czeka na miskę', 'waiting for the bowl')
        : task.started
          ? ''
          : ' · ' + l('w drodze', 'on the way'))
    : s.travel >= 0
      ? tr(places[s.travel]!.name)
      : '';
  set(
    $('busy'),
    activity
      ? button('cancel', icon('clock') + activity + icon('close'), 'pill progress', l('Przerwij', 'Cancel'))
      : '',
  );
  $('hud').classList.toggle('freezing', paused);
}
export function gamepad(g: Life) {
  const r = g.round,
    el = $('minigame');
  if (g.s.sled) {
    winterHud(g, el);
    return;
  }
  if (g.s.hobby) {
    homeUi(g, el);
    return;
  }
  if (g.s.room) {
    roomPad(g, el);
    return;
  }
  if (!r) {
    if (el.childElementCount) el.replaceChildren();
    el.dataset.key = '';
    return;
  }
  if (g.s.outing) {
    outingPad(g, el);
    return;
  }
  if (r.kind === 'swim' && g.dip) {
    const d = g.dip;
    const finding = d.following.length < d.ducks.length;
    const back = d.headingBack || ['return', 'ashore'].includes(d.phase);
    const key = ['lake', d.following.length, back, d.assisted, d.delivered].join('-');
    if (el.dataset.key !== key) {
      const title = d.delivered
        ? l('Rodzina znów razem!', 'Together again!')
        : back
          ? l('Wracamy na pomost', 'Swimming back')
          : finding
            ? l('Dotknij kaczątek', 'Tap the ducklings')
            : l('Podpłyń do mamy', 'Swim to Mum');
      el.dataset.key = key;
      el.innerHTML = `<section class="swimGame">
        <div class="box rescue" role="status">${icon(d.delivered ? 'heart' : 'water')}<b>${title}</b><span>${d.following.length} / ${d.ducks.length}</span></div>
        ${
          back || d.delivered
            ? ''
            : `<div class="dockActions">${button('assistSwim', icon(d.assisted ? 'paw' : 'spark') + (d.assisted ? l('Przejmij stery', 'Take over') : l('Poprowadź mnie', 'Guide me')), d.assisted ? 'primary' : 'secondary', '', `aria-pressed="${d.assisted}"`)}
        ${button('toDock', icon('back') + l('Na pomost', 'Back to pier'), 'secondary')}</div>`
        }
        </section>`;
    }
    return;
  }
  if (r.kind === 'show') {
    const key = 'show' + r.index + ':' + r.pressed;
    if (el.dataset.key !== key) {
      const icons = ['chair', 'paw', 'turn', 'heart'];
      const idx = r.pattern[r.index]!;
      const correct = r.marks[r.index];
      const title = r.pressed
        ? correct
          ? l('Brawo!', 'Bravo!')
          : l('Spróbuj ponownie', 'Keep going')
        : tr(tricks[idx]!);
      el.dataset.key = key;
      el.innerHTML = `<section class="box challenge performance">
       <div class="line"><small>${r.index + 1} / 6</small><h3>${icon(r.pressed ? (correct ? 'check' : 'close') : icons[idx]!)} ${title}</h3>${circle('cancel', 'close', l('Zakończ', 'Quit'))}</div>
       ${percent(100, '#30af82')}
       <div class="moves">${tricks.map((t, i) => button('guess:' + i, icon(icons[i]!) + tr(t), 'secondary', '' + (i + 1), r.pressed ? 'disabled' : '')).join('')}</div>
      </section>`;
    }
    const bar = el.querySelector<HTMLElement>('.meter i')!;
    bar.style.width = 100 * (r.pressed ? 1 : 1 - r.elapsed / g.showLimit) + '%';
    bar.style.background = r.pressed ? (r.marks[r.index] ? '#32bb70' : '#f07762') : '#ffb535';
    return;
  }
  const key = [r.kind, r.index, r.hits, r.marks.length, +g.reveal, Math.floor(Math.min(4, r.elapsed))].join(
    ':',
  );
  if (key !== el.dataset.key) {
    el.dataset.key = key;
    const race = r.kind === 'race',
      icons = ['flower', 'bone', 'leaf', 'fish'];
    const title = race
      ? l('Skocz na zielonym polu!', 'Jump in the green zone!')
      : g.reveal
        ? l('Zapamiętaj trop', 'Memorize the trail')
        : l('Powtórz kolejność', 'Repeat the sequence');
    el.innerHTML = `<section class="box challenge ${race ? 'jumps' : 'tracking'}">
   <div class="line"><h3>${title}</h3>${circle('cancel', 'close', l('Zakończ', 'Quit'))}</div>
   <div class="sequence">${r.pattern.map((v, i) => `<i class="${r.marks[i] === 1 ? 'correct' : r.marks[i] === 0 ? 'wrong' : ''}">${icon(race ? (r.marks[i] === 1 ? 'check' : r.marks[i] === 0 ? 'close' : 'flag') : g.reveal || i < r.index ? icons[v]! : 'question')}</i>`).join('')}</div>
   ${race ? `<div class="racebar"><i style="left:${(0.51 - g.raceWindow) * 100}%;width:${g.raceWindow * 200}%"></i><b id="cursor">${icon('paw')}</b></div>${button('jump', l('Skok', 'Jump') + ' · ' + l('Spacja', 'Space'), 'primary', '', '' + (r.pressed ? 'disabled' : ''))}` : g.reveal ? `<h3>${Math.ceil(4.2 - r.elapsed)} s</h3>` : `<div class="sequence">${icons.map((ic, i) => circle('guess:' + i, ic, String(i + 1))).join('')}</div>`}
   </section>`;
  }
  if (r.kind === 'race') $('cursor').style.left = g.beat * 100 + '%';
}
export function placing(g: Life, p: Decor, index: number) {
  const item = decor[p.kind]!;
  $('arrange').innerHTML = `<div class="box placeItem">
 <div class="line"><h3>${tr(item.name)}</h3>${index < 0 ? cash(item.price) : ''}${circle('abort', 'close', l('Anuluj', 'Cancel'))}</div>
 <p class="tip">${g.canPlace(p, index) ? l('Dotknij ziemi, aby ustawić.', 'Tap a spot on the ground.') : l('Wybierz wolne miejsce w domu lub ogrodzie.', 'Choose a clear spot in your home or garden.')}</p>
 ${swatches('color', p.tint)}
 <div class="line">${circle('pivot', 'turn', l('Obróć', 'Rotate'))}${index >= 0 ? button('sell', icon('delete') + cash(Math.floor(item.price * 0.7)), 'secondary') : ''}${button('confirm', icon('check') + l('Ustaw', 'Place'), 'primary', '', g.canPlace(p, index) ? '' : 'disabled')}</div>
 </div>`;
}
export function photoTools(g: Life, photo: Photo) {
  const n = g.s.family.length + 1;
  const name =
    photo.guest !== undefined
      ? esc(photo.cast[2]!.name) + ' + ' + esc(photo.cast[1]!.name)
      : photo.index === 0
        ? l('Rodzina', 'Family')
        : esc(photo.cast[0]!.name);
  const choices = photo.keeper ? [poses[0]!, greeting] : photo.solo ? poses.slice(0, 6) : poses;
  const colors = ['#639660', '#197966', '#be5836', '#494580'];
  const icons = ['pin', 'flower', 'gift', 'moon'];
  $('gamepad').innerHTML = `<div class="photoSubject">
    ${circle('endphoto', 'close', l('Wróć do gry', 'Back to game'))}
    <div class="box">
      ${circle('shot:' + (photo.guest !== undefined ? 0 : (photo.index + n - 1) % n), 'left', l('Poprzednie', 'Previous'))}
      <b aria-live="polite">${name}</b>
      ${circle('shot:' + (photo.guest !== undefined ? 1 : (photo.index + 1) % n), 'right', l('Następne', 'Next'))}
    </div>
  </div>
  <div class="photoSettings">
    ${circle('pTurn:-1', 'retry', l('Obróć w lewo', 'Turn left'))}
    ${circle('pTurn:1', 'turn', l('Obróć w prawo', 'Turn right'))}
    ${circle('pZoom:1', 'plus', l('Przybliż', 'Zoom in'))}
    ${circle('pZoom:-1', 'less', l('Oddal', 'Zoom out'))}
    ${circle('pReset', 'center', l('Wyzeruj kadr', 'Reset framing'))}
  </div>
  <div class="photoFilm">
    <span class="grabTip">${icon('rotate')}${l('Przeciągnij, żeby obrócić lub zmienić wysokość kadru', 'Drag to rotate or adjust the height')}</span>
    <div class="photoControls box">
     <div role="group" class="photoSets" aria-label="${l('Sceneria', 'Setting')}">
     ${sets.map((set, i) => button('pSet:' + i, icon(icons[i]!) + `<span>${tr(set)}</span>`, '', tr(set), `style="--set:${colors[i]}" aria-pressed="${photo.set === i}"`)).join('')}
     </div>
     <label class="photoPose">
        <span>${l('Poza', 'Pose')}</span>
        <select id="pose">${choices.map((pose, i) => `<option value="${i}" ${i === photo.pose ? 'selected' : ''}>${tr(pose)}</option>`).join('')}</select>
     </label>
     ${button('download', icon('camera') + l('Zapisz', 'Save'), 'primary', l('Zapisz zdjęcie PNG', 'Save PNG photo'))}
    </div>
  </div>`;
  $<HTMLSelectElement>('pose').onchange = (evt) => {
    photo.pose = Number((evt.target as HTMLSelectElement).value);
  };
}
