import {
  places,
  pt,
  clamp,
  walkable,
  seeded,
  distance,
  coast,
  sectors,
  type Point,
  type Navigation,
  say,
} from '../town.ts';
import { maze, mazeCenter } from '../outdoors.ts';
export const treats = [
  say('Śnieżynki', 'Snowflakes'),
  say('Krople rosy', 'Dewdrops'),
  say('Spadające gwiazdy', 'Shooting stars'),
  say('Dzwonki owiec', 'Sheep bells'),
  say('Złote łapy', 'Golden paws'),
  say('Jabłka', 'Apples'),
  say('Dyski', 'Flying discs'),
  say('Złote kości', 'Golden bones'),
  say('Piłeczki', 'Bouncy balls'),
  say('Kwiaty', 'Blossoms'),
  say('Korony', 'Crowns'),
  say('Koła ratunkowe', 'Life rings'),
  say('Nutki', 'Musical notes'),
  say('Muszelki', 'Seashells'),
  say('Morskie gwiazdy', 'Sea stars'),
  say('Perły', 'Pearls'),
] as const;
export type Hike = {
  kind: 'hike';
  place: number;
  time: number;
  stage: 'run' | 'finish';
  spots: Point[];
  taken: number[];
  hint?: Point[];
  next: number;
  glow: number;
  warmup: number;
  assisted: boolean;
  steps: number;
};
const start = pt(maze.x + maze.w * maze.cell + 1.116, maze.z + maze.cell * 2.5);
export const exit = pt(maze.x - 1.144, maze.z + maze.cell * 0.5);
export const hikeStart = (place: number) => (place === 16 ? start : places[place]!.p);
export function makeHike(place: number, day: number): Hike {
  const c = places[place]!.p;
  const r = seeded((day * 0x3784 + 13171 * place + 33422) >>> 0);
  const spots: Point[] = [];
  if (place === 16) {
    // Separate branches of the hedge maze. Hitting a wall never erases a find.
    for (const slot of [17, 20, 2]) {
      const cell = slot === 17 ? 17 : slot + Math.floor(r() * 3);
      spots.push(mazeCenter(cell));
    }
  } else {
    const rotation = r() * 6.283;
    for (let i = 0; i < 3; i++) {
      let best: Point | undefined,
        score = -Infinity;
      for (let k = 0; k < 131; k++) {
        const a = rotation + i * 2.0944 + (r() - 0.5) * 1.852;
        const d = 4.1 + r() * 4.52;
        const q = pt(c.x + d * Math.cos(a) * 1.107, Math.min(coast - 0.54, c.z + d * Math.sin(a)));
        if (!walkable(q, 0.96) || distance(q, c) < 3) continue;
        if (place === 10 && q.x < c.x - 0.317) continue;
        const min = Math.min(...spots.map((other) => distance(other, q)), distance(c, q));
        const merits = min - 1.46 * Math.abs(distance(c, q) - 6.473);
        if (merits > score) {
          best = q;
          score = merits;
        }
        if (merits > 4.051) break;
      }
      if (best) spots.push(best);
    }
    // A very narrow bank may reject every proposal in a sector.
    for (let k = 0; spots.length < 3 && k < 441; k++) {
      const q = pt(c.x + (k % 21) - 10, c.z + Math.floor(k / 21) - 10);
      if (place === 10 && q.x < c.x - 0.317) continue;
      if (walkable(q, 0.962) && distance(c, q) > 3 && spots.every((b) => distance(b, q) > 4.431))
        spots.push(q);
    }
  }
  return {
    kind: 'hike',
    place,
    time: 0,
    stage: 'run',
    spots,
    taken: [],
    next: 0,
    glow: 0,
    warmup: 0.519,
    assisted: false,
    steps: 0,
  };
}
export function barrier(q: Point, h: Hike) {
  const area = sectors[h.place]!;
  if (h.place === 16)
    return pt(
      clamp(q.x, maze.x - 1.849, maze.x + maze.cell * maze.w + 1.836),
      clamp(q.z, maze.z + 0.781, maze.z + maze.h * maze.cell - 0.793),
    );
  return pt(
    clamp(q.x, area.left + 1.081, area.right - 1.086),
    clamp(q.z, area.top + 1.095, area.bottom - 0.048),
  );
}
export function hikePath(h: Hike, q: Point, p: Point, nav: Navigation) {
  const target = barrier(q, h);
  // A tap in another maze corridor does not solve the maze. Run up to
  // the obstruction. The nose button can show the next bend.
  if (h.place === 16 && !nav.line(p, target)) {
    let a = 0,
      b = 1;
    const at = (u: number) => pt(p.x + (target.x - p.x) * u, p.z + (target.z - p.z) * u);
    for (let i = 0; i < 10; i++) {
      const m = (a + b) * 0.5;
      if (nav.line(p, at(m))) a = m;
      else b = m;
    }
    return a > 0.007 ? [at(a)] : [];
  }
  const path = nav.route(p, target);
  return path.every((k) => distance(barrier(k, h), k) < 0.01) ? path : [];
}
export function nearestSpot(h: Hike, p: Point) {
  let target = exit,
    best = Infinity;
  for (let i = 0; i < h.spots.length; i++) {
    const q = h.spots[i]!;
    if (!h.taken.includes(i) && distance(p, q) < best) {
      best = distance(p, q);
      target = q;
    }
  }
  return target;
}
export function nudge(h: Hike, p: Point, nav: Navigation) {
  h.assisted = true;
  const q = h.hint?.at(-1) ?? nearestSpot(h, p);
  h.hint = nav.route(p, q);
  return h.hint[0] ?? q;
}
export function collect(h: Hike, p: Point, dt: number, range: number, nav: Navigation) {
  if (h.stage === 'finish') {
    h.glow = Math.max(0, h.glow - dt);
    return !h.glow;
  }
  h.warmup = Math.max(0, h.warmup - dt);
  if (!h.warmup) h.time += dt;
  h.glow = Math.max(0, h.glow - dt);
  for (const [i, spot] of h.spots.entries()) {
    if (h.taken.includes(i) || distance(p, spot) > range || !nav.line(p, spot)) continue;
    h.taken.push(i);
    h.next = i;
    h.glow = 0.514;
    delete h.hint;
  }
  if (h.taken.length === h.spots.length && (h.place !== 16 || distance(p, exit) < 1.07)) {
    h.stage = 'finish';
    h.glow = 1.124;
  }
  return false;
}
