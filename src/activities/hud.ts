import type { Life } from '../life.ts';
import { $, button, icon, l, tr, enterButton, esc, circle, cash, txt, lang } from '../common.ts';
import type { View } from '../view.ts';
import { type Event, missions } from './course.ts';
import { type Disc, reachWindow, perfect, catchTime } from './disc.ts';
import { type Brook, stone, lastStone, openStone } from './brook.ts';
import { type Playground, names as stationNames, push, sweet, nextToy, toys } from './playground.ts';
import { type Orchard, picks, guided } from './orchard.ts';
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
  return `<div class="fieldChoice">${button1}${button2}</div>`;
}
export function eventScore(e: Event) {
  const v = e.result!;
  return `<section class="serviceScore box eventScore">
 <div>${[0, 1, 2].map((n) => `<i class="${n < v.stars ? 'earned' : ''}">${icon('star')}</i>`).join('')}</div>
 <h2>${esc(tr(v.title))}</h2>
 <p>${esc(tr(v.detail))}</p>
 <strong>${v.personal ? l('Nowy rekord!', 'Personal best!') + ' · ' : ''}${v.score} ${l('pkt', 'pts')}</strong>
 ${v.paid ? cash(v.paid) : ''}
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
