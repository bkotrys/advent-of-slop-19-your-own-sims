import { walkPoint } from '../locator.ts';
import { type Life } from '../life.ts';
import { pt, say, distance, clamp, district, type Point } from '../town.ts';
import { type Balloon, chart, takeOff, fly, manual } from './balloon.ts';
import { type Hike, barrier, hikePath, hikeStart, makeHike, nudge, collect } from './hike.ts';

import { type Event, type FieldRecord, missionAt } from '../activities/course.ts';
import { createEvent, eventStep, eventPoint } from '../activities/play.ts';
export type Outing = Hike | Balloon | Event;
export type Stamp = {
  day: number;
  best: number;
  visits: number;
  stars: number;
  dog: string;
  play?: FieldRecord;
};
export type Passport = Record<number, Stamp>;
export const stamps = (p?: Passport) => Object.keys(p ?? {}).length;
export const openRound = () => ({
  kind: 'outing' as const,
  hits: 0,
  index: 0,
  elapsed: 0,
  marks: [],
  pressed: false,
  pattern: [],
  jump: 0,
});
export const dateOf = (g: Life) => Math.floor(g.s.minutes / 1440) + 1;
export function beginOuting(g: Life, kind: string) {
  if (g.round || g.here < 9) return false;
  const s = g.s,
    site = g.here,
    dog = g.pup;
  if (kind === 'event') {
    if (!missionAt(g)) return false;
  } else if ((kind !== 'hike' && kind !== 'balloon') || (kind === 'balloon') !== (site === 13)) return false;
  if (kind !== 'balloon' && (dog.sick || dog.energy < 9)) {
    g.emit(
      dog.sick
        ? say('Najpierw odwiedź weterynarza.', 'Visit the vet first.')
        : say('Najpierw czas na drzemkę.', 'Time for a nap first.'),
      'bell',
      s.buddy,
      'moon',
    );
    return false;
  }
  g.cancel();
  for (const a of s.family) g.stop(a);
  if (kind === 'event') {
    const e = createEvent(g);
    if (!e) return false;
    s.outing = e;
  } else if (kind === 'balloon') {
    s.outing = takeOff();
    g.emit(say('W górę!', 'Up we go!'), 'jump', s.buddy, 'balloon');
  } else {
    g.select(s.buddy);
    const p = hikeStart(site);
    Object.assign(dog, p);
    dog.yaw = site === 16 ? -Math.PI * 0.5 : 0;
    dog.move = 0;
    s.outing = makeHike(site, dateOf(g));
  }
  g.round = openRound();
  return true;
}
export function pointAt(g: Life, p: Point, drag = false) {
  const o = g.s.outing;
  if (!o) return;
  if (o.kind === 'event') {
    eventPoint(g, p, drag);
    return;
  }
  if (o.kind === 'balloon') {
    manual(o, p);
    return;
  }
  if (o.stage !== 'run') return;
  const path = hikePath(o, p, g.pup, g.nav);
  if (!path.length) return;
  delete o.hint;
  g.stop(g.pup);
  g.pup.path = path;
}
export function suggest(g: Life) {
  const h = g.s.outing;
  if (h?.kind !== 'hike' || h.stage !== 'run') return;
  const a = g.pup;
  const q = nudge(h, a, g.nav);
  g.stop(a);
  a.path = [q];
}
export function chooseLanding(g: Life, p?: Point) {
  const f = g.s.outing;
  if (f?.kind !== 'balloon' || f.phase === 'land') return;
  const target = walkPoint(g.nav, p ?? f);
  chart(f, district(target));
  f.course = target;
}
function visit(g: Life, i: number, time: number, stars: number) {
  const s = g.s,
    dog = g.pup;
  const book = (s.passport ??= {}),
    today = dateOf(g);
  const prev = book[i];
  const first = !prev,
    improved = first || !prev.best || prev.best > time;
  const reward = (first ? 32 : prev.day === today ? 2 : 11) + stars * (i === 16 ? 8 : 4);
  book[i] = {
    day: today,
    best: improved ? time : prev.best,
    stars: Math.max(stars, prev?.stars ?? 0),
    dog: improved ? dog.name : prev.dog,
    visits: 1 + (prev?.visits ?? 0),
    ...(prev?.play ? { play: prev.play } : {}),
  };
  s.cash += reward;
  dog.joy = clamp(dog.joy + 17);
  dog.bond = clamp(dog.bond + 4);
  dog.lastCare = s.minutes;
  dog.jealous = 0;
  g.mark('expedition');
  if (first) g.mark('stamp');
  g.remember(dog, 'outing', g.human.name);
  const timing = i === 13 ? '' : ` · ${time.toFixed(1)} s`;
  const title = first
    ? say('Nowa pieczątka', 'New stamp')
    : improved && i !== 13
      ? say('Nowy rekord!', 'Personal best!')
      : say('Brawo!', 'Well done!');
  const score = `${timing} · +${reward}`;
  g.emit(say(title[0] + score, title[1] + score), 'coin', s.buddy, first ? 'medal' : 'cup');
  g.reward();
}
export function outingStep(g: Life, dt: number, steering?: Point) {
  const o = g.s.outing!,
    s = g.s;
  if (o.kind === 'event') {
    eventStep(g, o, dt, steering);
    return;
  }
  if (o.kind === 'balloon') {
    if (fly(o, dt, steering)) {
      g.cancel();
      g.navigate(o.course, true);
      if (o.arrival !== 13 || o.seen.length > 1) {
        visit(g, 13, o.elapsed, Math.min(3, Math.max(1, o.seen.length - 1)));
      }
    }
    return;
  }
  const a = g.pup;
  const count = o.taken.length;
  if (o.stage === 'run' && o.warmup <= 0) {
    const v = g.speedOf(a);
    if (steering) {
      delete o.hint;
      a.path = [];
      const start = pt(a.x, a.z);
      const target = barrier(pt(a.x + v * dt * steering.x, a.z + v * dt * steering.z), o);
      if (g.nav.line(a, pt(target.x, a.z))) a.x = target.x;
      if (g.nav.line(a, pt(a.x, target.z))) a.z = target.z;
      a.yaw = Math.atan2(steering.x, steering.z);
      a.move = distance(a, start) / dt;
      a.stride += a.move * dt * 4;
      a.pose = a.move > 0.01 ? 'walk' : 'idle';
    } else {
      a.pose = a.path.length ? 'walk' : 'idle';
      g.advance(a, dt);
    }
  }
  const range = 1.055 + (a.portrait === 1 ? 0.37 : 0) + (a.trait === 2 ? 0.18 : 0) + a.nose * 0.011;
  const done = collect(o, a, dt, range, g.nav);
  if (o.taken.length !== count) g.emit(say('Znalezione!', 'Found it!'), 'happy', s.buddy, 'star');
  if (o.stage === 'finish') {
    a.pose = 'bark';
    a.path = [];
    a.move = 0;
  }
  if (!done) return;
  const i = o.place;
  const fast = i === 16 ? 29 : 9;
  const stars = 1 + Number(o.time < fast * 2.15) + Number(o.time < fast && !o.assisted);
  a.nose = Math.min(10, a.nose + 0.417);
  a.energy = clamp(a.energy - (a.trait === 1 ? 2 : 4));
  a.clean = clamp(a.clean - 2);
  visit(g, i, o.time, stars);
  g.cancel();
}
