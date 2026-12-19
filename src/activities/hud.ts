import type { Life } from '../life.ts';
import { $, button, icon, l, tr, enterButton, esc, circle, cash, txt, lang } from '../common.ts';
import type { View } from '../view.ts';
import { type Event, missions } from './course.ts';
import { type Disc, reachWindow, perfect, catchTime } from './disc.ts';
import { type Brook, stone, lastStone, openStone } from './brook.ts';
import { type Playground, names as stationNames, push, sweet, nextToy, toys } from './playground.ts';
import { type Orchard, picks, guided } from './orchard.ts';
import { type Echo, peaks, shelf, foxColor } from './echo.ts';
import { type Concert, song, sheet, timing, range, hitOffset } from './concert.ts';
import { type Beacon, fleet, ready, aligned } from './beacon.ts';
import { type Stargaze, constellation } from './stargaze.ts';
import { starlight } from './skylens.ts';
import { type Flutter, blossoms, flowerTalk, missing, progress, wingScore } from './flutter.ts';
import { type Relic, cell } from './relic.ts';
import { type Regatta, gates, checkpoint, coursePos } from './regatta.ts';
import { type Sand, names as molds, filled, sandStars } from './sand.ts';
import { type Hatch, baby, litter, turtleNames, shadowLane, flightCount, warningTime } from './hatch.ts';
import type { Herd } from './herding.ts';
import './field.css';

export function eventLink(g: Life) {
  const m = missions[g.here];
  if (!m) return '';
  const progress = g.s.passport?.[g.here]?.play;
  const best = progress ? ' · ' + l('Rekord', 'Best') + ' ' + progress.best + ' ' + l('pkt', 'pts') : '';
  return button(
    'outing:event',
    icon(m.icon) + `<span><b>${tr(m.name)}</b><small>${tr(m.hint)}${best}</small></span>` + icon('play'),
    'option journeyOption',
  );
}
export function activityKey(i: number, hunt: string, symbol: string) {
  const m = missions[i];
  const search = i === 13 ? 'outing:balloon' : 'outing:hike';
  const first = i === 14 || !m;
  const button1 = first
    ? enterButton(search, icon(symbol) + hunt)
    : enterButton('outing:event', icon(m.icon) + tr(m.button));
  if (!m) return button1;
  const button2 = first
    ? button('outing:event', icon(m.icon) + tr(m.button), 'secondary briefAction')
    : button(search, icon(symbol) + l('Szukaj', 'Search'), 'secondary briefAction', hunt);
  const winter =
    i === 9
      ? button(
          'sled',
          icon('sleigh') + l('Zaprzęg', 'Sled'),
          'secondary briefAction',
          l('Psi zaprzęg · Z', 'Dog sledding · Z'),
        )
      : '';
  return `<div class="fieldChoice ${i === 9 ? 'skiTrips' : ''}">${button1}${winter}${button2}</div>`;
}
export function eventScore(e: Event) {
  const v = e.result!;
  return `<section class="serviceScore box eventScore">
 <div>${[0, 1, 2].map((n) => `<i class="${n < v.stars ? 'earned' : ''}">${icon('star')}</i>`).join('')}</div>
 <h2>${esc(tr(v.title))}</h2>
 <p>${esc(tr(v.detail))}</p>
 <strong>${v.personal ? l('Nowy rekord!', 'Personal best!') + ' · ' : ''}${v.score} ${l('pkt', 'pts')}</strong>
 ${v.paid ? cash(v.paid) : ''}
   ${['flutter', 'relic', 'sand', 'hatch'].includes(e.game.kind) ? button('album', icon('camera') + l('Obejrzyj zdjęcia', 'View photos'), 'secondary albumPrize') : ''}
 <div>${button('cancel', l('Wróć', 'Back'), 'secondary')}${enterButton('again', icon('retry') + l('Jeszcze raz', 'Play again'), 'primary')}</div>
 </section>`;
}
export function headline(e: Event, count: string, label?: string, timed = true) {
  const m = missions[e.place]!;
  return `<div class="fieldTitle box">${circle('cancel', 'close', l('Wyjdź', 'Leave'))}<strong>${icon(m.icon)}${count}</strong><b>${esc(label ?? tr(m.name))}</b>${timed ? '<small id="fieldWatch"></small>' : ''}</div>`;
}
export function instructions(text: string, keys: string, extra = '') {
  return `<div class="fieldKeys ${extra}">${text ? `<p>${esc(text)}</p>` : ''}<div>${keys}</div></div>`;
}
export const fieldButton = (key: string, name: string, label: string, lead = false) =>
  lead
    ? enterButton('field:' + key, icon(name) + label, 'primary')
    : button('field:' + key, icon(name) + label, 'secondary');
export type Display = { key: string; html: () => string; tick?: () => void };
export function timingBar(id: string, x: number, span: number) {
  return `<div class="fieldMeter"><i style="left:${100 * (x - span)}%;width:${span * 200}%"></i><b id="${id}"></b></div>`;
}
function discBoard(e: Event, m: Disc): Display {
  const aim = m.step === 'aim',
    flight = m.step === 'fly';
  const counts = Math.min(3, m.round + 1) + ' / 3';
  return {
    key: [m.step, m.round, m.auto].join('/'),
    html: () => {
      const heading = headline(
        e,
        counts,
        l('Frisbee', 'Flying disc') + ' · ' + m.points + ' ' + l('pkt', 'pts'),
        false,
      );
      if (!aim && !flight) return heading;
      const tip = aim
        ? l('Wskaż cel na trawie lub użyj strzałek.', 'Aim on the grass or use the arrow keys.')
        : l('Skocz, gdy znacznik trafi na zielone pole.', 'Jump when the marker reaches the green zone.');
      const keys =
        fieldButton('cast', aim ? 'disc' : 'run', aim ? l('Rzuć', 'Throw') : l('Skocz!', 'Jump!'), true) +
        (aim
          ? button(
              'field:assist',
              icon(m.auto ? 'check' : 'friend') + l('Pomoc', 'Assist'),
              'secondary' + (m.auto ? ' aided' : ''),
              '',
              `aria-pressed="${m.auto}"`,
            )
          : '');
      const wind =
        m.wind > 0
          ? l('W stronę ławki', 'Toward the bench')
          : m.wind < 0
            ? l('W stronę tablicy', 'Toward the sign')
            : l('Cisza', 'Calm');
      const bar = flight
        ? timingBar('leapWhen', perfect(m) / catchTime(m), reachWindow(m) / catchTime(m))
        : `<span class="throwWind pill">${icon('wind')}${wind}</span>`;
      return (
        heading +
        `<div class="fieldKeys discControls"><p>${m.auto ? l('Pomoc włączona. Pies skoczy sam.', 'Assist on. Your dog jumps automatically.') : tip}</p><div>${bar}${keys}</div></div>`
      );
    },
    tick: () => {
      const el = $('leapWhen');
      if (el) el.style.left = 100 * Math.min(1, m.age / catchTime(m)) + '%';
    },
  };
}
function brookBoard(e: Event, m: Brook): Display {
  return {
    key: [m.index, m.step].join('/'),
    html: () => {
      const heading = headline(e, m.index + ' / ' + lastStone, l('Świetliki', 'Fireflies') + ' · ' + m.light);
      const controls =
        fieldButton('leap/0', 'left', l('Lewo', 'Left')) +
        fieldButton('leap', 'run', l('Skocz', 'Jump'), true) +
        fieldButton('leap/1', 'right', l('Prawo', 'Right'));
      const arrows = [0, 1]
        .map((k) =>
          button(
            'field:leap/' + k,
            icon('down'),
            'stoneArrow',
            k ? l('Na prawy kamień', 'Hop right') : l('Na lewy kamień', 'Hop left'),
            `id="stoneJump${k}"`,
          ),
        )
        .join('');
      return (
        heading +
        (m.index < lastStone
          ? instructions(
              l(
                'Skacz po świetliki, gdy żabka zejdzie z kamienia.',
                'Catch the firefly when the frog hops away.',
              ),
              controls,
              'brookKeys',
            ) + (m.step === 'choose' ? arrows : '')
          : '')
      );
    },
  };
}
function playgroundBoard(e: Event, m: Playground): Display {
  return {
    key: [m.step, m.toy, m.hops, m.hits, m.done.length].join('/'),
    html: () => {
      const heading = headline(
        e,
        m.done.length + ' / 3',
        l('W punkt', 'Perfect timing') + ' · ' + m.hits + '/5',
        false,
      );
      if (m.step === 'choose') {
        const buttons = toys
          .map((_, i) =>
            m.done.includes(i)
              ? ''
              : button(
                  'field:play/' + i,
                  '<b>' + (i + 1) + '</b>' + tr(stationNames[i]!),
                  'parkStation',
                  '',
                  `id="playAt${i}"`,
                ),
          )
          .join('');
        const next = nextToy(m);
        return (
          heading +
          buttons +
          instructions(
            l('Wybierz zabawę na placu.', 'Pick a playground game.'),
            fieldButton('play', 'run', tr(stationNames[next]!), true),
          )
        );
      }
      if (m.step !== 'ready') return heading;
      const tip = [
        l('Zjedź na zielonym polu, żeby skoczyć przez obręcz.', 'Slide on green to leap through the hoop.'),
        l('Odbij się na zielonym polu, aby dosięgnąć gwiazdki.', 'Bounce on green to reach the star.'),
        l('Rzuć na zielonym polu, aby piłka trafiła w cel.', 'Roll on green to land on the target.'),
      ][m.toy]!;
      const label = [
        l('Zjedź', 'Slide'),
        l('Hop!', 'Bounce!') + ' ' + (1 + m.hops) + '/3',
        l('Rzuć', 'Roll'),
      ][m.toy]!;
      const action = fieldButton('play', m.toy === 2 ? 'ball' : m.toy ? 'run' : 'down', label, true);
      return heading + instructions(tip, timingBar('parkGo', 0.5, sweet(m)) + action, 'parkKeys');
    },
    tick: () => {
      const marker = $('parkGo');
      if (marker) marker.style.left = push(m) * 100 + '%';
    },
  };
}
function orchardBoard(e: Event, m: Orchard): Display {
  return {
    key: [m.step, m.called, m.round, m.held.length, m.points].join('/'),
    html: () => {
      const top = headline(
        e,
        m.held.length + ' / ' + picks,
        l('Zbiory', 'Harvest') + ' · ' + m.points + ' ' + l('pkt', 'pts'),
        false,
      );
      if (m.step === 'start')
        return (
          top +
          instructions(
            l(
              'Przesuwaj koszyk pod jabłka palcem lub strzałkami.',
              'Slide the basket under each apple with your finger or arrow keys.',
            ),
            fieldButton('basket', 'basket', l('Zacznij zbiory', 'Start picking'), true),
          )
        );
      if (!guided(m)) return top;
      const miss = m.step === 'miss';
      const action = miss
        ? l('Zawołaj psa, żeby uratować jabłko!', 'Call your dog to rescue the apple!')
        : l(
            'Dotknij jabłka lub przesuń koszyk na kółko.',
            'Tap the apple or slide your basket over the ring.',
          );
      const left = fieldButton('shift/0', 'left', l('Lewo', 'Left'));
      const right = fieldButton('shift/1', 'right', l('Prawo', 'Right'));
      const ask = m.called
        ? '<span class="pill waitingPet">' + icon('dog') + l('Czuwa', 'Ready') + '</span>'
        : fieldButton('basket', 'dog', l('Pomóż!', 'Help!'), true);
      return (
        top +
        instructions(
          m.called
            ? l('Pies pomoże, jeśli jabłko spadnie.', 'Your dog will rescue a dropped apple.')
            : action,
          miss ? ask : left + ask + right,
          'orchardKeys',
        )
      );
    },
  };
}
function echoBoard(e: Event, m: Echo): Display {
  const listen = m.step === 'listen',
    answer = m.step === 'reply';
  return {
    key: [m.step, m.round, m.selected, m.call, m.index, m.show, m.wrong, m.played, m.tone > 0.179].join('/'),
    html: () => {
      const heading = headline(e, m.round + 1 + ' / 4', l('Górskie echo', 'Mountain echo'), false);
      if (m.step === 'start')
        return (
          heading +
          instructions(
            l(
              'Zapamiętaj, które liski śpiewają. Potem powtórz melodię.',
              'Watch which foxes sing, then repeat their song.',
            ),
            fieldButton('sing', 'sound', l('Posłuchaj', 'Listen'), true),
          )
        );
      const current = listen ? m.played - 1 : m.index;
      const trail = m.pattern
        .map((n, k) => {
          const active = listen && current === k;
          const known = k < m.index || m.step === 'chorus' || active || (m.show && k === m.index);
          return `<i class="${known ? 'identified' : ''}${current === k ? ' thisNote' : ''}" style="--pitch:${foxColor[n]}">${known ? n + 1 : icon('music')}</i>`;
        })
        .join('');
      const prompts = `<div class="echoTrail">${trail}</div>`;
      const pads = peaks
        .map((_, k) => {
          const flash = m.call === k && m.tone > 0.179;
          const chosen = answer && m.selected === k;
          const c = 'foxPad' + (chosen ? ' picked' : '') + (flash ? ' singing' : '');
          return button(
            'field:sing/' + k,
            String(k + 1),
            c,
            l('Lisek ', 'Fox ') + (k + 1),
            `id="foxPad${k}" style="--pitch:${foxColor[k]}" ${answer ? '' : 'disabled'}`,
          );
        })
        .join('');
      if (!answer)
        return (
          heading +
          pads +
          instructions(
            listen ? l('Posłuchaj…', 'Listen…') : l('Brawo! Teraz razem!', 'Well done! Now together!'),
            prompts,
            'howlKeys',
          )
        );
      const repeat = circle('field:listen', 'retry', l('Powtórz • R', 'Repeat • R'), 'echoButton');
      const help = circle(
        'field:help',
        'question',
        l('Podpowiedź • H', 'Hint • H'),
        'echoButton' + (m.show ? ' showing' : ''),
      );
      const label = l('Zaśpiewaj', 'Sing') + ' ' + (m.selected + 1);
      const tip = l(
        'Dotknij lisków w tej samej kolejności lub użyj 1–3.',
        'Tap the foxes in the same order, or use 1–3.',
      );
      return (
        heading +
        pads +
        instructions(
          tip,
          prompts +
            '<div class="echoButtons">' +
            repeat +
            fieldButton('sing', 'music', label, true) +
            help +
            '</div>',
          'howlKeys',
        )
      );
    },
  };
}
function concertBoard(e: Event, m: Concert): Display {
  const start = m.step === 'ready',
    playing = m.step === 'playing',
    tune = song(m),
    notes = sheet(m);
  return {
    key: [m.step, m.track].join('/'),
    html: () => {
      const heading = headline(
        e,
        `<span id="musicCount">${m.hits} / ${notes.length}</span>`,
        tr(tune.name),
        false,
      );
      if (start) {
        const choose =
          circle('field:track/0', 'left', l('Poprzedni utwór', 'Previous song')) +
          `<span class="pill songTempo">${icon('music')}${tune.tempo} BPM</span>` +
          circle('field:track/1', 'right', l('Następny utwór', 'Next song'));
        const go = fieldButton('rhythm', 'play', l('Graj', 'Play'), true);
        return (
          heading +
          instructions(
            l(
              'Zmień utwór strzałkami. Śpiewaj, gdy nuta trafi na zielone pole.',
              'Switch songs with the arrows. Sing as each note reaches the green zone.',
            ),
            choose + go,
            'pickTrack',
          )
        );
      }
      if (!playing) return heading;
      const staff = notes
        .map(
          ({ note }, i) =>
            `<i id="beat${i}" class="pitch pitch${i % 3}" aria-hidden="true" style="--lift:${(6 - note) * 0.74}px">${icon('music')}</i>`,
        )
        .join('');
      return (
        heading +
        `<div class="fieldKeys singKeys"><p id="showCue"></p><div>
       <div class="staff"><div class="hitZone" id="beatGoal" style="width:${range(m) * 44}%"></div>${staff}</div>
       ${fieldButton('rhythm', 'music', l('Śpiewaj!', 'Sing!'), true)}
       </div></div>`
      );
    },
    tick: () => {
      if (!playing) return;
      const beat = timing(m),
        hit = hitOffset(m);
      const on = !!notes[m.next] && Math.abs(hit) <= range(m);
      const recent = m.time - m.last < 0.38;
      const cue =
        beat < -0.52
          ? l('Przygotuj się', 'Get ready') + '  ' + Math.ceil(-beat)
          : on
            ? l('Teraz!', 'Now!')
            : recent
              ? (m.grade === 2 ? l('Idealnie!', 'Perfect!') : l('Brawo!', 'Nice!')) + ' ×' + m.chain
              : m.time - m.stray < 0.39
                ? l('Za wcześnie', 'Too early')
                : m.grade < 0
                  ? l('Śpiewaj na zielonym', 'Sing on green')
                  : m.score + ' ' + l('pkt', 'pts');
      txt('showCue', cue);
      txt('musicCount', m.hits + ' / ' + notes.length);
      $('beatGoal')?.classList.toggle('onBeat', on);
      $('showCue')?.classList.toggle('onBeat', on);
      for (const [i, n] of notes.entries()) {
        const el = $('beat' + i);
        if (!el) continue;
        const x = 17 + (n.k - beat) * 22;
        const show = i >= m.next && x <= 108;
        if (el.hidden === show) el.hidden = !show;
        if (show) el.style.left = x + '%';
      }
    },
  };
}
function beaconBoard(e: Event, m: Beacon): Display {
  const lock = aligned(m),
    signal = ready(m);
  return {
    key: [m.step, m.ship, m.signals, m.auto, signal].join('/'),
    html: () => {
      const heading = headline(
        e,
        m.ship + 1 + ' / 3',
        tr(fleet[m.ship]!) + ' · ' + l('Sygnały', 'Signals') + ' ' + m.signals + '/3',
        false,
      );
      if (m.step === 'guided') return heading;
      const tip = m.auto
        ? l('Mrugnij, gdy zaświeci się przycisk.', 'Flash when the button lights up.')
        : l(
            'Dotknij łódki lub celuj strzałkami. Mrugnij na zielonym.',
            'Tap the boat or aim with the arrows. Flash on green.',
          );
      const flash = signal
        ? fieldButton('signal', 'light', l('Błysk', 'Flash'), true)
        : button('field:signal', icon('light') + l('Ładowanie', 'Charging'), 'primary', '', 'disabled');
      const follow = button(
        'field:follow',
        icon(m.auto ? 'check' : 'target') + l('Śledź', 'Track'),
        'secondary' + (m.auto ? ' aided' : ''),
        '',
        `aria-pressed="${m.auto}"`,
      );
      return heading + instructions(tip, flash + follow, 'nightKeys');
    },
    tick: () => {
      const signalKey = document.querySelector('.nightKeys .primary');
      signalKey?.classList.toggle('beamLock', lock && signal);
    },
  };
}
function stargazeBoard(e: Event, m: Stargaze): Display {
  const target = constellation(m),
    active = m.step === 'trace';
  return {
    key: [m.level, m.step, m.preview].join('/'),
    html: () => {
      const heading = headline(e, m.level + 1 + ' / 3', tr(target.name), false);
      const lens = `<div class="scopeFrame"><canvas id="skyLens" role="img" aria-label="${tr(target.name)}"></canvas><i><span id="starsSeen">${m.count}</span> / ${target.stars.length}</i></div>`;
      if (!active)
        return (
          heading + lens + instructions(l('Gwiazdozbiór gotowy!', 'Constellation complete!'), '', 'scopeKeys')
        );
      const record = fieldButton('trace', 'star', l('Połącz', 'Connect'), true);
      const scheme = button(
        'field:guide',
        icon(m.preview ? 'check' : 'scope') + l('Wzór', 'Outline'),
        'secondary' + (m.preview ? ' aided' : ''),
        '',
        `aria-pressed="${m.preview}"`,
      );
      const tip = l(
        'Dotykaj złotych gwiazd lub połącz je jednym ruchem.',
        'Tap each golden star or trace them in one stroke.',
      );
      return heading + lens + instructions(tip, record + scheme, 'scopeKeys');
    },
    tick: () => {
      const el = $<HTMLCanvasElement>('skyLens');
      if (el) starlight(el, m, e.timer);
      txt('starsSeen', m.count);
    },
  };
}
function flutterBoard(e: Event, m: Flutter): Display {
  const choose = m.step === 'choose',
    pose = m.step === 'pose',
    shot = m.step === 'shot';
  return {
    key: [m.bug, m.step, m.quality, progress(m)].join('/'),
    html: () => {
      const head = headline(e, progress(m) + ' / 3', m.bug >= 0 ? tr(flowerTalk[m.bug]!) : undefined, false);
      if (choose) {
        const picks = blossoms
          .map((_, k) =>
            m.album[k]
              ? ''
              : button(
                  'field:shutter/' + k,
                  '<b>' + (k + 1) + '</b>' + tr(flowerTalk[k]!),
                  'parkStation bugStation',
                  '',
                  `id="bugPin${k}"`,
                ),
          )
          .join('');
        return (
          head +
          picks +
          instructions(
            l('Wybierz motyla i podejdź z psem.', 'Choose a butterfly to approach with your dog.'),
            fieldButton('shutter', 'camera', tr(flowerTalk[missing(m)]!), true),
          )
        );
      }
      if (!pose && !shot) return head;
      const box = `<div id="viewfinder" class="${shot ? 'clicked' : ''}"><span id="rating" aria-hidden="true"></span></div>`;
      return (
        head +
        box +
        (pose
          ? instructions(
              l('Zrób zdjęcie, gdy motyl rozłoży skrzydła.', 'Take a photo as the wings open wide.'),
              fieldButton('shutter', 'camera', l('Zrób zdjęcie', 'Take photo'), true),
            )
          : '')
      );
    },
    tick: () => {
      if (!pose && !shot) return;
      const r = wingScore(m);
      $('viewfinder')?.classList.toggle('sharp', r === 3);
      txt('rating', '★'.repeat(r) + '☆'.repeat(3 - r));
    },
  };
}
function relicBoard(e: Event, m: Relic): Display {
  return {
    key: [m.level, m.step, m.cost, m.floor.stone, m.past.length].join('/'),
    html: () => {
      const head = headline(e, m.level + 1 + ' / 3', tr(missions[19]!.name) + ' · ' + m.cost, false);
      if (m.step !== 'plan') return head;
      const hint = m.stuck
        ? l('Kryształ utknął. Cofnij ostatni ruch.', 'The crystal is stuck. Undo the last push.')
        : l('Przesuń kryształ na łapkę. Użyj strzałek.', 'Push the crystal onto the paw. Use the arrows.');
      const arrows = m.stuck
        ? ''
        : m.moves
            .map(({ d }) =>
              button(
                'field:push/' + d,
                icon('right'),
                'vaultArrow' + (m.moves.find((v) => v.d === d)?.dest === m.floor.goal ? ' gemTarget' : ''),
                [l('W górę', 'Up'), l('W prawo', 'Right'), l('W dół', 'Down'), l('W lewo', 'Left')][d],
                `id="pushGem${d}" style="--spin:${(d - 1) * 90}deg"`,
              ),
            )
            .join('');
      const back = button(
        'field:undo',
        icon('retry') + l('Cofnij', 'Undo'),
        'secondary',
        '',
        m.past.length ? '' : 'disabled',
      );
      return (
        head +
        arrows +
        instructions(
          hint,
          m.stuck
            ? fieldButton('solve', 'retry', l('Cofnij', 'Undo'), true)
            : back + fieldButton('solve', 'paw', l('Pomóż', 'Help me'), true),
        )
      );
    },
  };
}
function regattaBoard(e: Event, m: Regatta): Display {
  const start = m.step === 'ready',
    riding = m.step === 'ride';
  return {
    key: [m.step, m.pilot, m.passed, m.cool > 0].join('/'),
    html: () => {
      const head = headline(
        e,
        m.passed - m.bumps + ' / ' + gates,
        start ? undefined : l('Bramki', 'Gates'),
        false,
      );
      if (!start && !riding) return head;
      const hint = start
        ? l(
            'Przesuwaj palcem lub używaj strzałek. Płyń między bojami.',
            'Drag or use the arrow keys to pass between the buoys.',
          )
        : m.pilot
          ? l('Autopilot włączony. Steruj, żeby przejąć kurs.', 'Autopilot on. Steer to take over.')
          : '';
      const target = riding
        ? `<div class="rudder"><div class="crossingLine">${timingBar('wheel', (checkpoint(m) + 8) / 16, 0.142)}<b id="leg"></b></div><strong id="knots"></strong></div>`
        : '';
      const boost =
        m.cool > 0
          ? button(
              'field:speed',
              icon('speed') + '<span id="boostWait"></span>',
              'primary refill',
              '',
              'disabled',
            )
          : fieldButton(
              'speed',
              start ? 'play' : 'speed',
              start ? l('Start', 'Start') : l('Przyspiesz', 'Boost'),
              true,
            );
      const auto = button(
        'field:pilot',
        icon(m.pilot ? 'check' : 'compass') + l('Autopilot', 'Autopilot'),
        'secondary' + (m.pilot ? ' enabled' : ''),
        '',
        `aria-pressed="${m.pilot}"`,
      );
      return head + target + instructions(hint, boost + auto, 'raceKeys');
    },
    tick: () => {
      if (!riding) return;
      const wheel = $('wheel');
      if (wheel) {
        wheel.style.left = ((m.lane + 8) * 100) / 16 + '%';
        $('leg').style.width = 100 * coursePos(m) + '%';
        txt('knots', Math.round(m.speed * 3.6) + ' km/h');
      }
      if (m.cool > 0) txt('boostWait', m.cool.toFixed(1) + ' s');
    },
  };
}
function sandBoard(e: Event, m: Sand): Display {
  const n = filled(m),
    done = n >= 5;
  return {
    key: [n, m.brush, m.marker, m.past.length, m.work.theme, m.step, sandStars(m)].join('/'),
    html: () => {
      if (m.step === 'photo') return headline(e, n + ' / 12', l('Zdjęcie do albumu', 'Album photo'), false);
      const r = sandStars(m),
        mark = done ? '★'.repeat(r) + '☆'.repeat(3 - r) : l('Cel 5', 'Goal 5');
      const head = headline(e, n + ' / 12', l('Zamek', 'Castle') + ' · ' + mark, false);
      const tools = [1, 2, 3, 4, 5, 0]
        .map((k, i) =>
          button(
            'field:tool/' + k,
            icon(['delete', 'castle', 'parcel', 'door', 'flag', 'shell'][k]!) +
              `<small>${tr(molds[k]!)}</small>`,
            'mold' + (k === m.brush ? ' chosen' : ''),
            tr(molds[k]!) + ' (' + (i + 1) + ')',
            `aria-pressed="${m.brush === k}"`,
          ),
        )
        .join('');
      const action = done
        ? fieldButton('done', 'camera', l('Gotowe', 'Finish'), true)
        : fieldButton('suggest', 'paw', l('Dobuduj', 'Add a piece'), true);
      const prompt =
        m.marker >= 0
          ? l(
              'Strzałki wybierają pole, spacja stawia element.',
              'Pick a tile with the arrows and place with Space.',
            )
          : done
            ? l('Zbuduj więcej lub zrób zdjęcie.', 'Add more pieces or take a photo.')
            : l('Wybierz element i dotknij piasku.', 'Pick a piece and tap the sand.');
      const dye = circle('field:dye', 'paint', l('Zmień barwy', 'Change colors'), 'shade' + m.work.theme);
      const undo = button(
        'field:undo',
        icon('retry'),
        'circle',
        l('Cofnij', 'Undo'),
        m.past.length ? '' : 'disabled',
      );
      const clone = m.hasPrevious && n === 0 ? button('field:copy', l('Wczytaj', 'Load'), 'secondary') : '';
      return (
        head +
        `<div class="fieldKeys sandKeys"><p>${prompt}</p><div class="molds">${tools}</div><div class="sandOps">${undo}${dye}${action}${clone}</div></div>`
      );
    },
  };
}
function hatchBoard(e: Event, m: Hatch): Display {
  const first = m.step === 'clean' || m.step === 'collect',
    watch = m.step === 'guard',
    k = shadowLane(m);
  return {
    key: [m.step, m.goal, m.swept.join(''), m.wave, m.bark > 0].join('/'),
    html: () => {
      if (m.step === 'hatching') return headline(e, '3 / 3', l('Wykluwają się!', 'They’re hatching!'), false);
      if (m.step === 'sea') return headline(e, '3 / 3', l('Wszystkie w wodzie!', 'All in the water!'), false);
      const head = headline(
        e,
        first ? m.swept.filter(Boolean).length + ' / 3' : m.rescued + ' / ' + flightCount,
        first ? l('Czysta plaża', 'Beach cleanup') : l('Odpędzone mewy', 'Gulls chased away'),
        false,
      );
      if (m.step !== 'clean' && !watch) return head;
      const targets = turtleNames
        .map((name, i) => {
          if (first && m.swept[i]) return '';
          const help = first ? l('Posprzątaj', 'Clean up') : tr(name);
          const cls = 'hatchTarget' + (!first && i === k ? ' danger' : '');
          return button(
            'field:protect/' + i,
            '<b>' + (i + 1) + '</b>' + icon(first ? 'delete' : i === k ? 'wind' : 'turtle'),
            cls,
            help,
            `id="guardLane${i}"`,
          );
        })
        .join('');
      const hint = first
        ? l('Wskaż śmieci. Opiekun je zbierze.', 'Point out the litter for your human to pick up.')
        : l(
            'Dotknij pomarańczowego znaku lub naciśnij 1, 2 albo 3.',
            'Tap the orange marker or press 1, 2 or 3.',
          );
      const field = fieldButton(
        'protect',
        first ? 'delete' : 'dog',
        first ? l('Posprzątaj', 'Clean up') : l('Odgoń mewę', 'Chase away'),
        true,
      );
      const countdown = watch ? '<div class="gullClock"><i id="gullSpan"></i></div>' : '';
      return head + targets + instructions(hint, countdown + field, 'hatchKeys');
    },
    tick: () => {
      const q = $('gullSpan');
      if (q) q.style.width = 100 * Math.max(0, 1 - m.age / warningTime(m)) + '%';
    },
  };
}
function herdBoard(e: Event, h: Herd): Display {
  return {
    key: [h.tucked, h.lead, h.bark > 0].join(':'),
    html: () => {
      const guide = h.lead < 0;
      const controls =
        fieldButton('lead', 'walk', l('Zagoń owcę', 'Guide a sheep'), true) +
        button(
          'field:woof',
          icon('sound') + l('Szczekaj', 'Bark'),
          'secondary shepherdBark',
          '',
          h.bark > 0 ? 'disabled' : '',
        );
      const tip = guide
        ? l(
            'Biegnij za owcami lub dotknij jednej, żeby ją zagonić.',
            'Move behind the sheep, or tap one to guide it.',
          )
        : l(
            'Dotknij trawy, aby przejąć stery. Spacja to szczekanie.',
            'Tap the grass to steer. Space makes your dog bark.',
          );
      return headline(e, h.tucked + ' / 4') + (h.tucked === 4 ? '' : instructions(tip, controls));
    },
  };
}
function panel(e: Event): Display {
  const m = e.game;
  if (e.result) return { key: 'result' + e.result.paid, html: () => eventScore(e) };
  switch (m.kind) {
    case 'disc':
      return discBoard(e, m);
    case 'brook':
      return brookBoard(e, m);
    case 'playground':
      return playgroundBoard(e, m);
    case 'orchard':
      return orchardBoard(e, m);
    case 'echo':
      return echoBoard(e, m);
    case 'concert':
      return concertBoard(e, m);
    case 'beacon':
      return beaconBoard(e, m);
    case 'stargaze':
      return stargazeBoard(e, m);
    case 'flutter':
      return flutterBoard(e, m);
    case 'relic':
      return relicBoard(e, m);
    case 'regatta':
      return regattaBoard(e, m);
    case 'sand':
      return sandBoard(e, m);
    case 'hatch':
      return hatchBoard(e, m);
    case 'herd':
      return herdBoard(e, m);
  }
}
export function gameBoard(e: Event, el: HTMLElement) {
  const d = panel(e);
  const key = ['field', lang, e.place, d.key, e.note?.until].join('-');
  if (key !== el.dataset.key) {
    el.dataset.key = key;
    el.innerHTML = `<section class="outdoor game-${e.game.kind}">${d.html()}${e.note ? `<div role="status" class="fieldNote${e.note.ok ? '' : ' warn'}">${icon(e.note.ok ? 'check' : 'question')}${esc(tr(e.note.msg))}</div>` : ''}</section>`;
  }
  txt('fieldWatch', Math.floor(e.timer) + ' s');
  d.tick?.();
}
export function locateTargets(e: Event, view: View) {
  if (e.result) return;
  const m = e.game;

  if (m.kind === 'echo') {
    for (const [k, p] of peaks.entries()) {
      const el = $('foxPad' + k);
      if (!el) continue;
      const pos = view.screen(p, shelf[k]! + 2.251);
      el.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-100%)`;
    }
  }

  if (m.kind === 'flutter' && m.step === 'choose') {
    for (const [k, p] of blossoms.entries()) {
      const el = $('bugPin' + k);
      if (!el) continue;
      const pos = view.screen(p, 1.951);
      el.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-100%)`;
    }
  }
  if (m.kind === 'relic' && m.step === 'plan') {
    for (const opt of m.moves) {
      const el = $('pushGem' + opt.d);
      if (!el) continue;
      const q = cell(opt.dest);
      if (opt.dest === m.floor.dog) {
        // Leave the dog visible after a push, especially on narrow screens.
        if (opt.d % 2 === 0) q.x += 0.828;
        else q.z += 0.766;
      }
      const pos = view.screen(q, 0.232);
      el.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-50%)`;
    }
  }

  if (m.kind === 'hatch' && (m.step === 'clean' || m.step === 'guard')) {
    for (let i = 0; i < 3; i++) {
      const el = $('guardLane' + i);
      if (!el) continue;
      const q = m.step === 'clean' ? litter[i]! : baby(m, i);
      const pos = view.screen({ x: q.x, z: q.z + 0.811 }, 0.76);
      el.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-100%)`;
    }
  }
  if (m.kind === 'brook' && m.step === 'choose') {
    for (let k = 0; k < 2; k++) {
      const el = $('stoneJump' + k);
      if (!el) continue;
      const pos = stone(m.index + 1, k);
      const q = view.screen({ x: pos.x, z: pos.z + 0.645 }, 0.312);
      el.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px) translate(-50%,0)`;
      el.classList.toggle('freeStep', openStone(m) === k);
    }
  }
  if (m.kind === 'playground' && m.step === 'choose') {
    for (const [i, p] of toys.entries()) {
      const el = $('playAt' + i);
      if (!el) continue;
      const pos = view.screen(p, i === 0 ? 2.151 : 1.415);
      el.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translate(-50%,-100%)`;
    }
  }
}
