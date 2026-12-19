import type { Life } from '../life.ts';
import { type Point, pt, say, distance } from '../atlas.ts';
import { activity, type Event, delta, move, victory, turn, sign } from './course.ts';
import { sing } from './melody.ts';

export const site = pt(-3.847, 65.526);
export const unit = 1.496;
export const plots = Array.from({ length: 12 }, (_, i) =>
  pt(site.x + (1.5 - (i % 4)) * unit, site.z + (1 - Math.floor(i / 4)) * unit),
);
const plan = [4, 2, 2, 4, 2, 5, 5, 2, 1, 3, 3, 1];
const order = [0, 3, 9, 8, 11, 1, 2, 10, 5, 6, 4, 7];
export const names = [
  say('Usuń', 'Erase'),
  say('Baszta', 'Tower'),
  say('Mur', 'Wall'),
  say('Brama', 'Gate'),
  say('Flaga', 'Flag'),
  say('Muszla', 'Shell'),
];
export type Sandwork = { tiles: number[]; theme: number };
export type Sand = {
  kind: 'sand';
  step: 'build' | 'photo';
  age: number;
  work: Sandwork;
  past: Sandwork[];
  brush: number;
  marker: number;
  next: number;
  dogTarget: Point;
  last: number;
  hasPrevious: boolean;
};
export function beginSand(g: Life) {
  const e = activity(
    g,
    {
      kind: 'sand',
      step: 'build',
      age: 1,
      work: { tiles: plots.map(() => 0), theme: 0 },
      past: [],
      brush: 1,
      marker: -1,
      next: order[0]!,
      last: -1,
      dogTarget: pt(site.x, site.z - 3.27),
      hasPrevious: !!g.s.sandwork,
    },
    pt(site.x, site.z - 3.27),
    0.287,
  );
  Object.assign(e.helper, pt(site.x + 4.124, site.z - 0.348), { yaw: -1.788 });
  return e;
}
export function filled(m: Sand) {
  return m.work.tiles.filter(Boolean).length;
}
export function forms(m: Sand) {
  return new Set(m.work.tiles.filter(Boolean)).size;
}
export function sandStars(m: Sand) {
  return filled(m) >= 10 && forms(m) >= 4 ? 3 : filled(m) >= 7 && forms(m) >= 3 ? 2 : 1;
}
const clone = (w: Sandwork) => ({ tiles: w.tiles.slice(), theme: w.theme });
function remember(m: Sand) {
  m.past.push(clone(m.work));
  if (m.past.length > 32) m.past.shift();
}
function changed(e: Event, m: Sand, k = -1) {
  m.next = order.find((i) => !m.work.tiles[i]) ?? -1;
  m.last = k;
  m.age = 0;
  if (k >= 0) m.dogTarget = pt(plots[k]!.x, site.z - 3.194);
  e.helper.pose = k >= 0 ? 'garden' : 'idle';
  sing(e, 'pluck', 3 + filled(m), 0.398, 0.774);
}
export function sandAction(g: Life, e: Event, m: Sand, key: string, n: number) {
  if (m.step !== 'build') return;
  if (key === 'tool' && names[n]) {
    m.brush = n;
    sing(e, 'pluck', 6 + n, 0.193, 0.475);
    return;
  }
  if (key === 'cursor') {
    const k = m.marker >= 0 ? m.marker : m.next >= 0 ? m.next : 0;
    if (m.marker < 0) m.marker = k;
    else if (n === 0 || n === 2) m.marker = (k + (n === 0 ? 8 : 4)) % 12;
    else m.marker = 4 * Math.floor(k / 4) + ((k + (n === 1 ? 1 : 3)) % 4);
    return;
  }
  if (key === 'undo') {
    const old = m.past.pop();
    if (old) {
      m.work = old;
      changed(e, m);
    }
    return;
  }
  if (key === 'dye') {
    remember(m);
    m.work.theme = (m.work.theme + 1) % 4;
    changed(e, m);
    return;
  }
  if (key === 'copy' && g.s.sandwork) {
    remember(m);
    m.work = clone(g.s.sandwork);
    changed(e, m);
    return;
  }
  if (key === 'done') {
    if (filled(m) < 5) {
      sign(g, e, say('Postaw co najmniej 5 elementów.', 'Place at least five pieces.'), 'click', false);
      return;
    }
    m.step = 'photo';
    m.age = 0;
    m.dogTarget = pt(site.x - 1.328, site.z - 3.151);
    e.helper.pose = 'social';
    for (const [i, p] of [0, 5, 7, 12, 17].entries()) sing(e, 'chime', p, 0.561, 0.822, 0.148 * i);
    return;
  }
  if (key !== 'cast' && key !== 'suggest') return;
  const k = key === 'suggest' ? m.next : n >= 0 ? n : m.marker >= 0 ? m.marker : m.next;
  if (!plots[k]) return;
  const piece = key === 'suggest' ? plan[k]! : m.brush;
  if (m.work.tiles[k] === piece) return;
  remember(m);
  m.work.tiles[k] = piece;
  changed(e, m, k);
}
export function sandTap(g: Life, e: Event, m: Sand, q: Point, drag: boolean) {
  const k = plots.findIndex((p) => Math.max(Math.abs(p.x - q.x), Math.abs(p.z - q.z)) < unit * 0.5);
  if (k < 0 || m.step !== 'build' || (drag && k === m.last)) return;
  m.marker = -1;
  sandAction(g, e, m, 'cast', k);
}
export function sandStep(g: Life, e: Event, m: Sand, dt: number) {
  const a = e.player;
  m.age += dt;
  if (distance(a, m.dogTarget) > 0.016) move(a, delta(m.dogTarget, a), 4.082, dt);
  else {
    a.move = 0;
    a.pose = m.step === 'build' && m.last >= 0 && m.age < 1.339 ? 'dig' : 'idle';
    a.yaw = turn(a.yaw, m.step === 'photo' ? Math.PI + 0.296 : 0.161, dt, 9.957);
  }
  if (m.step === 'build') {
    if (m.age > 1.087) e.helper.pose = 'idle';
    return;
  }
  e.helper.yaw = turn(e.helper.yaw, -2.681, dt, 6.873);
  if (m.age >= 1.694 && m.age - dt < 1.694) e.snapshot = { slot: 4, stars: sandStars(m) };
  if (m.age < 2.937) return;
  g.s.sandwork = clone(m.work);
  const n = filled(m),
    f = forms(m);
  victory(
    e,
    say('Zamek na plaży', 'A castle on the beach'),
    say(`Elementy ${n}/12 · Rodzaje ${f}/5`, `Pieces ${n}/12 · Types ${f}/5`),
    sandStars(m),
    n * 27 + f * 33,
  );
}
