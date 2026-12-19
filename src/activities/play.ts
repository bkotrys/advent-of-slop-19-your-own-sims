import type { Life } from '../life.ts';
import { type Point, clamp, say } from '../atlas.ts';
import { type Event, event, missions } from './course.ts';
import { beginDisc, discTap, discAction, discStep } from './disc.ts';
import { beginBrook, brookTap, brookAction, brookStep } from './brook.ts';
import { beginPlayground, playgroundTap, playgroundAction, playgroundStep } from './playground.ts';
import { beginOrchard, orchardTap, orchardAction, orchardStep } from './orchard.ts';
import { beginEcho, echoTap, echoAction, echoStep } from './echo.ts';
import { beginConcert, concertAction, concertStep } from './concert.ts';
import { beginBeacon, beaconTap, beaconAction, beaconStep } from './beacon.ts';
import { beginStargaze, stargazeTap, stargazeAction, stargazeStep } from './stargaze.ts';
import { beginFlutter, flutterTap, flutterAction, flutterStep } from './flutter.ts';
import { beginRelic, relicTap, relicAction, relicStep } from './relic.ts';
import { beginRegatta, regattaTap, regattaAction, regattaStep } from './regatta.ts';
import { beginSand, sandTap, sandAction, sandStep } from './sand.ts';
import { beginHatch, hatchTap, hatchAction, hatchStep } from './hatch.ts';
import { beginHerd, herdTap, herdAction, herdStep } from './herding.ts';

export function createEvent(g: Life) {
  switch (g.here) {
    case 15:
      return beginDisc(g);
    case 10:
      return beginBrook(g);
    case 17:
      return beginPlayground(g);
    case 14:
      return beginOrchard(g);
    case 9:
      return beginEcho(g);
    case 21:
      return beginConcert(g);
    case 23:
      return beginBeacon(g);
    case 11:
      return beginStargaze(g);
    case 18:
      return beginFlutter(g);
    case 19:
      return beginRelic(g);
    case 20:
      return beginRegatta(g);
    case 22:
      return beginSand(g);
    case 24:
      return beginHatch(g);
    case 12:
      return beginHerd(g);
  }
}
export function eventInput(g: Life, key: string, n = -1) {
  const e = event(g);
  if (!e || e.result) return;
  const m = e.game;
  switch (m.kind) {
    case 'disc':
      discAction(g, e, m, key);
      return;
    case 'brook':
      brookAction(g, e, m, key, n);
      return;
    case 'playground':
      playgroundAction(g, e, m, key, n);
      return;
    case 'orchard':
      orchardAction(g, e, m, key, n);
      return;
    case 'echo':
      echoAction(g, e, m, key, n);
      return;
    case 'concert':
      concertAction(e, m, key, n);
      return;
    case 'beacon':
      beaconAction(g, e, m, key);
      return;
    case 'stargaze':
      stargazeAction(e, m, key);
      return;
    case 'flutter':
      flutterAction(g, e, m, key, n);
      return;
    case 'relic':
      relicAction(g, e, m, key, n);
      return;
    case 'regatta':
      regattaAction(g, e, m, key);
      return;
    case 'sand':
      sandAction(g, e, m, key, n);
      return;
    case 'hatch':
      hatchAction(g, e, m, key, n);
      return;
    case 'herd':
      herdAction(g, e, m, key, n);
      return;
  }
}
export function eventPoint(g: Life, q: Point, drag = false) {
  const e = event(g);
  if (!e || e.result) return;
  const m = e.game;
  switch (m.kind) {
    case 'disc':
      discTap(g, e, m, q, drag);
      return;
    case 'brook':
      brookTap(g, e, m, q, drag);
      return;
    case 'playground':
      playgroundTap(g, e, m, q, drag);
      return;
    case 'orchard':
      orchardTap(g, e, m, q, drag);
      return;
    case 'echo':
      echoTap(g, e, m, q, drag);
      return;
    case 'concert':
      if (!drag) concertAction(e, m, 'rhythm');
      return;
    case 'beacon':
      beaconTap(m, q);
      return;
    case 'stargaze':
      stargazeTap(e, m, q, drag);
      return;
    case 'flutter':
      flutterTap(g, e, m, q, drag);
      return;
    case 'relic':
      relicTap(g, e, m, q, drag);
      return;
    case 'regatta':
      regattaTap(g, e, m, q);
      return;
    case 'sand':
      sandTap(g, e, m, q, drag);
      return;
    case 'hatch':
      hatchTap(g, e, m, q, drag);
      return;
    case 'herd':
      herdTap(e, m, q, drag);
      return;
  }
}
export function eventKey(g: Life, key: string) {
  const e = event(g);
  if (!e || e.result) return false;
  const m = e.game;
  if (m.kind === 'disc' && key === ' ') {
    eventInput(g, 'cast');
    return true;
  }
  if (m.kind === 'brook') {
    const lane = ['a', 'arrowleft', '1'].includes(key)
      ? 0
      : ['d', 'arrowright', '2'].includes(key)
        ? 1
        : key === ' '
          ? -1
          : undefined;
    if (lane !== undefined) {
      eventInput(g, 'leap', lane);
      return true;
    }
  }
  if (m.kind === 'playground' && (key === ' ' || /^[1-3]$/.test(key))) {
    eventInput(g, 'play', key === ' ' ? -1 : Number(key) - 1);
    return true;
  }
  if (m.kind === 'orchard' && key === ' ') {
    eventInput(g, 'basket');
    return true;
  }
  if (m.kind === 'echo') {
    if (key === ' ') {
      eventInput(g, 'sing');
      return true;
    }
    if (/^[1-3]$/.test(key)) {
      eventInput(g, 'sing', Number(key) - 1);
      return true;
    }
    if (key === 'arrowleft' || key === 'arrowright') {
      eventInput(g, 'pick', key === 'arrowleft' ? 0 : 1);
      return true;
    }
    if (key === 'r' || key === 'h') {
      eventInput(g, key === 'r' ? 'listen' : 'help');
      return true;
    }
  }
  if (m.kind === 'concert') {
    if (key === ' ') {
      eventInput(g, 'rhythm');
      return true;
    }
    if (key === 'arrowleft' || key === 'arrowright') {
      eventInput(g, 'track', key === 'arrowleft' ? 0 : 1);
      return true;
    }
  }
  if (m.kind === 'beacon' && (key === ' ' || key === 'f')) {
    eventInput(g, key === ' ' ? 'signal' : 'follow');
    return true;
  }
  if (m.kind === 'stargaze' && (key === ' ' || key === 'h')) {
    eventInput(g, key === ' ' ? 'trace' : 'guide');
    return true;
  }
  if (m.kind === 'flutter' && (key === ' ' || /^[1-3]$/.test(key))) {
    eventInput(g, 'shutter', key === ' ' ? -1 : Number(key) - 1);
    return true;
  }
  if (m.kind === 'relic') {
    const d = ['arrowup', 'arrowright', 'arrowdown', 'arrowleft', 'w', 'd', 's', 'a'].indexOf(key);
    if (d >= 0) {
      eventInput(g, 'push', d % 4);
      return true;
    }
    if ([' ', 'z', 'backspace', 'h'].includes(key)) {
      eventInput(g, key === 'z' || key === 'backspace' ? 'undo' : 'solve');
      return true;
    }
  }
  if (m.kind === 'regatta' && (key === ' ' || key === 'h')) {
    eventInput(g, key === ' ' ? 'speed' : 'pilot');
    return true;
  }
  if (m.kind === 'sand') {
    if (/^[1-6]$/.test(key)) {
      eventInput(g, 'tool', Number(key) % 6);
      return true;
    }
    const d = ['arrowup', 'arrowright', 'arrowdown', 'arrowleft', 'w', 'd', 's', 'a'].indexOf(key);
    if (d >= 0) {
      eventInput(g, 'cursor', d % 4);
      return true;
    }
    if ([' ', 'z', 'backspace', 'c'].includes(key)) {
      eventInput(g, key === ' ' ? 'cast' : key === 'c' ? 'dye' : 'undo');
      return true;
    }
  }
  if (m.kind === 'hatch' && (key === ' ' || /^[1-3]$/.test(key))) {
    eventInput(g, 'protect', key === ' ' ? -1 : Number(key) - 1);
    return true;
  }
  if (m.kind === 'herd') {
    if (key === ' ' || key === 'b') {
      eventInput(g, 'woof');
      return true;
    }
    if (/^[1-4]$/.test(key)) {
      eventInput(g, 'lead', Number(key) - 1);
      return true;
    }
  }
  return false;
}
function pay(g: Life, e: Event) {
  const v = e.result!;
  if (v.paid !== undefined) return;
  const s = g.s;
  const book = (s.passport ??= {}),
    day = Math.floor(s.minutes / 1440) + 1;
  const prior = book[e.place],
    old = prior?.play;
  const first = !prior,
    newRecord = !old || v.score > old.best;
  const paid = (first ? 37 : !old ? 28 : old.day === day ? 7 : 17) + v.stars * 6;
  v.personal = !!old && newRecord;
  v.paid = paid;
  const dog = g.pup;
  book[e.place] = {
    visits: 1 + (prior?.visits ?? 0),
    stars: Math.max(v.stars, prior?.stars ?? 0),
    best: prior?.best ?? 0,
    dog: prior?.dog ?? dog.name,
    day,
    play: {
      visits: 1 + (old?.visits ?? 0),
      day,
      stars: Math.max(v.stars, old?.stars ?? 0),
      best: newRecord ? v.score : old.best,
      dog: newRecord ? dog.name : old.dog,
    },
  };
  s.cash += paid;
  dog.energy = clamp(dog.energy - (dog.trait === 1 ? 2 : 4));
  dog.joy = clamp(dog.joy + 21);
  dog.bond = clamp(dog.bond + 5);
  dog.clean = clamp(dog.clean - 2);
  dog.lastCare = s.minutes;
  dog.jealous = 0;
  if ((e.game.kind === 'herd' || e.game.kind === 'disc') && !old) dog.speed = clamp(dog.speed + 1, 0, 10);
  g.mark('expedition');
  g.mark(e.game.kind);
  if (first) g.mark('stamp');
  g.remember(dog, 'outing', g.human.name);
  g.emit(say('Brawo!', 'Well done!'), 'coin', s.buddy, missions[e.place]!.icon);
  g.addTime(11);
  g.reward();
}
export function eventStep(g: Life, e: Event, dt: number, steer?: Point) {
  if (e.result) {
    pay(g, e);
    return;
  }
  e.timer += dt;
  if (e.note && e.timer > e.note.until) delete e.note;
  const m = e.game;
  switch (m.kind) {
    case 'disc':
      discStep(g, e, m, dt, steer);
      break;
    case 'brook':
      brookStep(g, e, m, dt);
      break;
    case 'playground':
      playgroundStep(g, e, m, dt);
      break;
    case 'orchard':
      orchardStep(g, e, m, dt, steer);
      break;
    case 'echo':
      echoStep(g, e, m, dt);
      break;
    case 'concert':
      concertStep(e, m, dt);
      break;
    case 'beacon':
      beaconStep(e, m, dt, steer);
      break;
    case 'stargaze':
      stargazeStep(e, m, dt);
      break;
    case 'flutter':
      flutterStep(e, m, dt);
      break;
    case 'relic':
      relicStep(g, e, m, dt);
      break;
    case 'regatta':
      regattaStep(g, e, m, dt, steer);
      break;
    case 'sand':
      sandStep(g, e, m, dt);
      break;
    case 'hatch':
      hatchStep(g, e, m, dt);
      break;
    case 'herd':
      herdStep(g, e, m, dt, steer);
      break;
  }
  if (e.result) pay(g, e);
}
