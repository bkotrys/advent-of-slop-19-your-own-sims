import type { Life, Actor } from './life.ts';
import { frames } from './anatomy.ts';
import { pt, clamp, distance, type Point } from './town.ts';

type Pair = [Point[], Point[]];
export type Romp = {
  tracks: Pair;
  center: Point;
  length: number;
  first: number;
  second: number;
  slow: boolean;
};
export type Meet = { route: Romp; time: number; ready: boolean };
const { sin, cos, PI } = Math;
function nose(a: Actor) {
  const d = frames[a.portrait]!;
  return (d.span * 0.5 + d.reach + d.snout * 0.96) * d.scale * (a.age < 3 ? 0.827 : a.age >= 18 ? 0.95 : 1);
}
function stops(a: Actor) {
  return (
    a.wait > 0 || a.rest || a.routine || a.path.length || a.sick || a.food < 28 || a.energy < 29 || a.watching
  );
}
// A pair of rounded loops. On the way out the instigator bounds wide while
// the follower cuts inside. After stopping to bow they swap roles and race back.
// Sample the entire run against the same walls and furniture as walking.
function lanes(
  g: Life,
  center: Point,
  r: number,
  reach: number,
  yaw: number,
  sign: number,
): Pair | undefined {
  const tracks: Pair = [[], []];
  const count = reach === 0 ? 0 : 30;
  const dx = cos(yaw),
    dz = sin(yaw);
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1;
    const track = tracks[i]!;
    for (let k = 0; k <= count; k++) {
      const u = count ? k / count : 0;
      const t = PI * u;
      const wave = sin(t),
        surge = sin(t * 2);
      const q = t + side * wave * 0.641;
      const x = side * (r + 0.53 * reach * wave * wave) * cos(q);
      const z = side * sign * (r + reach * (0.82 + 0.14 * surge)) * sin(q);
      const next = pt(center.x + dx * x - dz * z, center.z + dz * x + dx * z);
      if (!g.nav.line(track[k - 1] ?? next, next)) return;
      track.push(next);
    }
  }
  return tracks;
}
// Task partners use positive family indices or -2 minus the town index.
export function playmate(g: Life, partner: number) {
  return partner >= 0 ? g.s.family[partner] : partner <= -2 ? g.s.town[-2 - partner] : undefined;
}
export function planRomp(
  g: Life,
  first: number,
  second: number,
  near: Point,
  automatic = false,
): Romp | undefined {
  const a = g.s.family[first]!,
    b = playmate(g, second)!;
  const space = Math.max(0.775, (nose(a) + nose(b)) * 0.5 + 0.03);
  const slow = a.sick || b.sick || a.energy < 24 || b.energy < 24 || a.age >= 18 || b.age >= 18;
  const length = slow ? 4.8 : 6.92;
  const sign = (first + second + (g.s.count.play ?? 0) + (g.s.count.tag ?? 0)) % 2 ? -1 : 1;
  const offset = Math.atan2(a.z - b.z, a.x - b.x);
  const other = g.s.family.filter(
    (f, i) => i !== first && i !== second && (i === g.s.active || f.rest || f.pose === 'meal'),
  );
  const close = automatic ? 2.54 : 3.26;
  for (const reach of slow ? [0] : [1.34, 0.66, 0]) {
    for (let k = 0; k < 29; k++) {
      const dist = k < 3 ? 0 : k < 13 ? 1.39 : close;
      const sweep = k * 2.39996;
      const center = pt(near.x + cos(sweep) * dist, near.z + sin(sweep) * dist);
      const angle = offset + PI * 0.25 * (k % 5) + (k < 3 ? 0 : 0.372 * sin(sweep));
      if (other.some((m) => distance(m, center) < (reach ? 2.54 : 1.75))) continue;
      const tracks = lanes(g, center, space, reach, angle, sign);
      if (!tracks || !g.nav.line(tracks[0][0]!, tracks[1][0]!)) continue;
      if (other.some((m) => tracks.some((path) => path.some((p) => distance(p, m) < 1.07)))) continue;
      if (automatic && (!g.nav.line(a, tracks[0][0]!) || !g.nav.line(b, tracks[1][0]!))) continue;
      return { tracks, center, first, second, slow: reach === 0, length: reach === 0 ? 4.8 : length };
    }
  }
}
function sample(path: Point[], t: number) {
  const pos = clamp(t, 0, 1) * (path.length - 1);
  const f = Math.floor(pos),
    start = path[f]!,
    end = path[f + 1] ?? start;
  return pt(start.x + (end.x - start.x) * (pos - f), start.z + (end.z - start.z) * (pos - f));
}
function ease(u: number) {
  const p = clamp(u, 0, 1);
  return p * p * (3 - 2 * p);
}
function face(a: Actor, q: Point) {
  a.yaw = Math.atan2(q.x - a.x, q.z - a.z);
}
function waiting(a: Actor, b: Actor, bow: boolean, sniff: boolean) {
  a.move = 0;
  face(a, b);
  a.pose = sniff ? 'sniff' : 'idle';
  a.invite = bow ? 'bow' : undefined;
}
export function runRomp(g: Life, plan: Romp, time: number, dt: number) {
  const first = g.s.family[plan.first]!,
    second = playmate(g, plan.second)!;
  if (plan.slow) {
    waiting(first, second, time > 0.38 && time < 1.38 && !first.sick, time > 2.66 && time < 3.96);
    waiting(second, first, time > 1.16 && time < 2.32 && !second.sick, time < 0.87 || time > 3.32);
    return;
  }
  const returning = time >= 3.29;
  const phase = time - (returning ? 3.29 : 0);
  for (const [k, pup] of [first, second].entries()) {
    const lead = returning ? k === 1 : k === 0;
    const run = phase - (lead ? 0.971 : 1.168);
    const duration = lead ? 2.16 : 2.021;
    const u = ease(run / duration);
    const q = sample(plan.tracks[k]!, returning ? 1 - u : u);
    const dx = q.x - pup.x,
      dz = q.z - pup.z;
    const moved = Math.hypot(dx, dz);
    // The animation's footfall phase follows ground distance in both directions.
    pup.x = q.x;
    pup.z = q.z;
    pup.stride += moved * 4;
    if (moved > 0.00025 && run < duration && run > 0) {
      pup.move = moved / dt;
      pup.pose = 'walk';
      pup.invite = undefined;
      pup.yaw = Math.atan2(dx, dz);
    } else {
      waiting(
        pup,
        k ? first : second,
        phase > (lead ? 0.08 : 0.408) && phase < (lead ? 0.848 : 1.084),
        time > 6.56,
      );
    }
  }
}

export function dismissPair(g: Life) {
  const s = g.s;
  if (!s.meet) return;
  const { first, second } = s.meet.route;
  for (const k of [first, second]) if (s.family[k]) g.stop(s.family[k]!);
  clearViewers(g);
  delete s.meet;
  s.playSoon = 12;
}
function startPair(g: Life) {
  const s = g.s;
  const pairs: { i: number; j: number; score: number }[] = [];
  for (let i = 1; i < s.family.length; i++)
    for (let j = i + 1; j < s.family.length; j++) {
      if (i === s.active || j === s.active) continue;
      const a = s.family[i]!,
        b = s.family[j]!;
      if (
        stops(a) ||
        stops(b) ||
        distance(a, b) > 6 ||
        distance(g.active, a) > 6.95 ||
        distance(g.active, b) > 6.95
      )
        continue;
      const shared = a.pack[j] ?? 0;
      const lively = [a, b].reduce(
        (r, d) =>
          r +
          (d.trait === 1 || d.trait === 3 ? 15 : d.trait === 4 ? -10 : 0) +
          (d.age < 3 ? 10 : d.age >= 18 ? -8 : 0) +
          Math.max(0, 66 - d.joy) * 0.7,
        0,
      );
      pairs.push({ i, j, score: shared * 0.34 + lively + g.random() * 44 });
    }
  for (const { i, j } of pairs.sort((a, b) => b.score - a.score)) {
    const a = s.family[i]!,
      b = s.family[j]!;
    const pivot = pt((a.x + b.x) * 0.5, (a.z + b.z) * 0.5);
    const route = planRomp(g, i, j, pivot, true);
    if (!route) continue;
    g.go(a, route.tracks[0][0]!);
    g.go(b, route.tracks[1][0]!);
    s.meet = { route, time: 0, ready: false };
    makeRoom(g, route);
    break;
  }
}
export function onSidelines(g: Life) {
  return (
    !g.s.family.some((a) => a.watching && a.path.length > 0) &&
    !g.s.town.some((a) => a.watching && a.path.length > 0)
  );
}
function rememberGame(g: Life, route: Romp) {
  const { first, second, slow } = route;
  const a = g.s.family[first]!,
    b = g.s.family[second]!;
  const before = a.pack[second] ?? 0;
  const after = clamp(before + (a.trait === 3 || b.trait === 3 ? 7 : 5));
  a.pack[second] = b.pack[first] = after;
  for (const [who, pal] of [
    [a, b],
    [b, a],
  ] as const) {
    who.joy = clamp(who.joy + (slow ? 6 : 11));
    who.energy = clamp(who.energy - (slow ? 0 : 1.8));
    who.jealous = Math.max(0, who.jealous - 9);
    if (!before || (before < 60 && after >= 60)) g.remember(who, before ? 'friend' : 'play', pal.name);
  }
  g.mark('tag');
}
export function spontaneousPlay(g: Life, dt: number) {
  const s = g.s;
  if (s.task || s.travel >= 0 || s.entry || s.family.length < 3 || s.wish) {
    if (s.meet) dismissPair(g);
    return;
  }
  if (!s.meet) {
    s.playSoon = (s.playSoon ?? 7.4) - dt;
    if (s.playSoon > 0) return;
    startPair(g);
    s.playSoon = s.meet ? 24 : 2.54;
    if (!s.meet) return;
  }
  const m = s.meet as Meet;
  const { first, second } = m.route;
  const a = s.family[first]!,
    b = s.family[second]!;
  if (
    !a ||
    !b ||
    s.active === first ||
    s.active === second ||
    distance(g.active, a) > 9 ||
    a.sick ||
    b.sick
  ) {
    dismissPair(g);
    return;
  }
  if (!m.ready) {
    g.advance(a, dt);
    g.advance(b, dt);
    if (!a.path.length) face(a, b);
    if (!b.path.length) face(b, a);
    m.ready = !a.path.length && !b.path.length && onSidelines(g);
    return;
  }
  m.time += dt;
  runRomp(g, m.route, m.time, dt);
  if (m.time >= m.route.length) {
    rememberGame(g, m.route);
    dismissPair(g);
    s.playSoon = 18 + g.random() * 15;
  }
}
// Dogs will sit down and watch their playmates run. Their chosen seats and
// the keeper's standing spot stay clear of both trails, even behind a gate.
export function makeRoom(g: Life, route: Romp) {
  const s = g.s;
  const { center, tracks, first, second } = route;
  const audience = [...s.family, ...s.town].filter(
    (b, k) => k !== first && b !== playmate(g, second) && distance(b, center) < 6.33,
  );
  const fixed = (a: Actor) =>
    a === g.active || a.routine || a.rest || a.pose === 'meal' || a.pose === 'rest' || a.owner !== undefined;
  const taken: Point[] = audience.filter(fixed);
  for (const a of audience) {
    if (fixed(a)) continue;
    const safe = (p: Point) =>
      !tracks.some((track) => track.some((v) => distance(v, p) < 1.531)) &&
      !taken.some((other) => distance(p, other) < 1.42);
    const clear = distance(a, center) > 2.94 && safe(a);
    let best: Point | undefined = clear ? a : undefined;
    let score = Infinity;
    if (!clear) {
      for (let k = 0; k < 36; k++) {
        const yaw = (PI * 2 * k) / 18;
        const span = k < 18 ? 3.29 : 3.98;
        const point = pt(center.x + sin(yaw) * span, center.z + cos(yaw) * span);
        const cost = distance(a, point) + 1.79 * cos(yaw);
        if (cost >= score || !safe(point) || !g.nav.line(a, point)) continue;
        score = cost;
        best = point;
      }
    }
    if (!best) continue;
    taken.push(best);
    if (best === a) g.stop(a);
    else g.go(a, best);
    a.watching = center;
  }
}
export function clearViewers(g: Life) {
  for (const a of [...g.s.family, ...g.s.town]) if (a.watching) g.stop(a);
}
