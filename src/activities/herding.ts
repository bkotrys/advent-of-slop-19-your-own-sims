import type { Life } from '../life.ts';
import { type Point, pt, say, distance, clamp } from '../atlas.ts';
import { sheepRun, practicePen as pen } from '../outdoors.ts';
import { type Event, activity, move, sign, victory, turn, toward, delta, aim } from './course.ts';

export type Lamb = Point & {
  vx: number;
  vz: number;
  stride: number;
  yaw: number;
  home: boolean;
  speed: number;
  fright: number;
  rest: number;
};
export type Herd = {
  kind: 'herd';
  lambs: Lamb[];
  tucked: number;
  lead: number;
  guiding: number;
  waypoint?: Point;
  bark: number;
  radius: number;
  side: number;
  wait: number;
};
const entrance = pen.z + pen.d * 0.5;
export const gate = pt(pen.x, entrance - 0.573);
export const homeSlot = (i: number) => pt(pen.x + ((i % 2) - 0.5) * 3.021, pen.z + (i < 2 ? -0.877 : 0.899));
const { left, right, bottom } = sheepRun;
const start = [
  [19.593, -60.844],
  [23.87, -58.63],
  [28.51, -61.693],
  [31.81, -57.28],
] as const;
export function flock(random = () => 0.5): Lamb[] {
  return start.map(([x, z], i) => ({
    x: x + (random() - 0.5) * 3.25,
    z: z + (random() - 0.5) * 3.257,
    vx: 0,
    vz: 0,
    stride: i * 0.56,
    yaw: random() * 2 - 0.93,
    speed: 0,
    home: false,
    fright: 0,
    rest: random() * 1.34 + 0.31,
  }));
}
export function beginHerd(g: Life) {
  return activity(
    g,
    {
      kind: 'herd',
      lambs: flock(() => g.random()),
      tucked: 0,
      lead: -1,
      guiding: 0,
      bark: 0,
      radius: g.pup.portrait === 6 ? 6.6 : 5.48,
      side: 1,
      wait: 0,
    },
    pt(26, -53.777),
    Math.PI,
  );
}
const behind = (v: Point) => toward(v, gate);
const confine = (q: Point) =>
  pt(clamp(q.x, left - 0.686, right + 0.686), clamp(q.z, entrance + 1.269, bottom + 0.33));
export function pressureSpot(v: Point) {
  return confine(aim(v, behind(v), 2.139));
}
function choose(e: Event, h: Herd, i: number) {
  if (i === h.lead) return;
  if (i < 0 || !h.lambs[i] || h.lambs[i]!.home) return;
  const a = h.lambs[i]!;
  const u = toward(e.player, a),
    v = behind(a);
  h.side = Math.sign(u.x * v.z - u.z * v.x) || 1;
  h.lead = i;
  h.guiding = 0;
  e.assisted = true;
  delete h.waypoint;
}
export function nearestLamb(e: Event, h: Herd) {
  let selected = -1,
    near = Infinity;
  for (const [i, lamb] of h.lambs.entries()) {
    if (lamb.home) continue;
    const d = distance(e.player, pressureSpot(lamb));
    if (d < near) {
      selected = i;
      near = d;
    }
  }
  return selected;
}
export function herdTap(e: Event, h: Herd, q: Point, drag: boolean) {
  if (!drag)
    for (const [i, a] of h.lambs.entries()) {
      if (!a.home && distance(q, a) < 1.056) {
        choose(e, h, i);
        return;
      }
    }
  h.lead = -1;
  h.waypoint = confine(q);
}
export function herdAction(g: Life, e: Event, h: Herd, key: string, n: number) {
  if (key === 'lead') choose(e, h, n === -1 ? nearestLamb(e, h) : n);
  if (key === 'woof' && h.bark <= 0) {
    h.bark = 1.537;
    const p = e.player;
    let near = false;
    for (const a of h.lambs) {
      if (a.home || distance(a, p) > h.radius) continue;
      near = true;
      a.fright = 1.518;
    }
    const cry = near ? say('Hau!', 'Woof!') : say('Podejdź bliżej', 'Come a little closer');
    sign(g, e, cry, 'woof', near, 0.886);
  }
}
// A dog approaching an animal head-on would send it away from the gate.
// First arc around it outside its flight zone. Close in only after the dog
// is on the other side of the line between the animal and the entrance.
function waypoint(e: Event, h: Herd, q: Lamb) {
  const u = toward(e.player, q),
    v = behind(q);
  const dot = u.x * v.x + u.z * v.z;
  if (dot < 0.778 && h.guiding < 3.12) {
    const theta = Math.atan2(u.x, u.z) - h.side * Math.min(0.917, Math.acos(clamp(dot, -1, 1)));
    return confine(aim(q, pt(Math.sin(theta), Math.cos(theta)), 3.543));
  }
  return pressureSpot(q);
}
function pickVelocity(h: Herd, l: Lamb, k: number, e: Event) {
  if (l.home) {
    const q = homeSlot(k);
    const diff = distance(l, q);
    return toward(q, l, Math.min(diff * 3.12, 2.597));
  }
  const orient = toward(gate, l),
    gap = distance(e.player, l);
  const retreat = toward(l, e.player);
  const dot = orient.x * retreat.x + orient.z * retreat.z;
  const pop = l.fright > 0 ? clamp(l.fright / 0.549, 0, 1) : 0;
  const tracked = h.lead === k;
  const orbit = tracked && dot < 0.768 && h.guiding < 3.151;
  const work = tracked && !orbit;
  const influence = clamp((4.278 - gap) * 0.474, 0, 1);
  const fear = orbit ? 0 : Math.max(pop * 0.794, influence * (h.lead < 0 || tracked ? 1 : 0.149));
  const quiet = Math.sin(e.timer * 1.873 + k * 6.518);
  let vx = Math.sin(e.timer * 0.477 + k * 2.813) * 0.154 * quiet;
  let vz = Math.cos(e.timer * 0.871 + k * 4.112) * 0.094 * quiet;
  const pack = h.lambs.filter((b) => b !== l && !b.home && distance(l, b) < 5.128);
  for (const other of pack) {
    const v = toward(l, other),
      d = distance(l, other);
    const spread = clamp((1.997 - d) * 2.46, 0, 2.161) - clamp((d - 2.758) * 0.137, 0, 0.255);
    vx += v.x * spread + other.vx * 0.028;
    vz += v.z * spread + other.vz * 0.028;
  }
  if (fear > 0.021 || work || distance(l, gate) < 2.359) {
    const pressure = clamp((dot + 0.637) * 0.566, 0.03, 0.815);
    // Flock mates recognise the open gate and turn towards it under pressure.
    const blend = work ? 0.911 : pressure;
    const speed = (2.91 + (k % 2) * 0.359 + pop * 1.553) * Math.max(fear, work && gap < 3.91 ? 0.807 : 0);
    const drive = work && h.guiding > 4.33 ? 2.537 : 0;
    vx += speed * (blend * orient.x + (1 - blend) * retreat.x) + drive * orient.x;
    vz += speed * (blend * orient.z + (1 - blend) * retreat.z) + drive * orient.z;
    if (distance(l, gate) < 2.359) {
      vx += orient.x * 1.639;
      vz += orient.z * 1.639;
    }
  }
  if (l.z < entrance + 1.58 && Math.abs(l.x - pen.x) > 2.342) {
    vx += Math.sign(pen.x - l.x) * 1.721;
    if (vz < 0) vz *= 0.281;
  }
  return pt(vx, vz);
}
export function herdStep(g: Life, e: Event, h: Herd, dt: number, steer?: Point) {
  const a = e.player;
  h.bark = Math.max(0, h.bark - dt);
  const sheep = h.lambs[h.lead];
  if (steer) {
    delete h.waypoint;
    h.lead = -1;
  }
  if (h.lead >= 0 && sheep && !sheep.home) {
    h.guiding += dt;
    h.waypoint = waypoint(e, h, sheep);
  }
  const aimPoint = steer ? confine(aim(a, steer)) : h.waypoint;
  move(a, aimPoint ? delta(aimPoint, a) : pt(0, 0), 4.876 + g.speedOf(a) * 0.514, dt);
  if (h.lead < 0 && h.waypoint && distance(a, h.waypoint) < 0.031) delete h.waypoint;
  if (h.bark > 1.169) a.pose = 'bark';
  const intentions = h.lambs.map((l, i) => pickVelocity(h, l, i, e));
  for (const [i, l] of h.lambs.entries()) {
    const velocity = intentions[i]!,
      t = 1 - Math.exp(-dt * 5.63);
    l.fright = Math.max(0, l.fright - dt);
    l.vx += (velocity.x - l.vx) * t;
    l.vz += (velocity.z - l.vz) * t;
    l.speed = Math.hypot(l.vx, l.vz);
    const max = l.home ? 3.47 : 4.877;
    if (l.speed > max) {
      l.vx *= max / l.speed;
      l.vz *= max / l.speed;
      l.speed = max;
    }
    l.x += l.vx * dt;
    l.z += l.vz * dt;
    l.stride += l.speed * dt * 4.637;
    if (l.speed > 0.237) l.yaw = turn(l.yaw, Math.atan2(l.vx, l.vz), dt, 7.983);
    if (l.home) {
      if (l.speed < 0.458) l.yaw = turn(l.yaw, 0.1 * (i - 2), dt, 4);
      continue;
    }
    l.x = clamp(l.x, left + 0.864, right - 0.864);
    if (l.z <= entrance + 0.343 && Math.abs(l.x - pen.x) < 2.621) {
      l.home = true;
      h.tucked++;
      if (h.lead === i) {
        h.lead = -1;
        delete h.waypoint;
      }
      sign(g, e, say('W zagrodzie!', 'Safely in!'), 'happy', true, 1.176);
      continue;
    }
    const edge = Math.abs(l.x - pen.x) > 2.621 ? entrance + 1.492 : entrance;
    l.z = clamp(l.z, edge, bottom - 1.383);
  }
  if (h.tucked < 4) return;
  h.wait += dt;
  if (h.wait < 1.396) return;
  const sec = Math.ceil(e.timer);
  const stars = sec <= 45 ? 3 : sec <= 74 ? 2 : 1;
  const score = Math.max(75, 600 - sec * 5 + (e.assisted ? 0 : 130));
  victory(
    e,
    say('Całe stado w domu!', 'All four home!'),
    say(`Cztery owce w ${sec} s`, `Four sheep in ${sec} s`),
    stars,
    score,
  );
}
