import type { Life } from '../life.ts';
import { type Point, clamp, say } from '../atlas.ts';
import { type Event, event, missions } from './course.ts';
import { beginDisc, discTap, discAction, discStep } from './disc.ts';
import { beginBrook, brookTap, brookAction, brookStep } from './brook.ts';
import { beginPlayground, playgroundTap, playgroundAction, playgroundStep } from './playground.ts';
import { beginOrchard, orchardTap, orchardAction, orchardStep } from './orchard.ts';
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
    case 'herd':
      herdStep(g, e, m, dt, steer);
      break;
  }
  if (e.result) pay(g, e);
}
