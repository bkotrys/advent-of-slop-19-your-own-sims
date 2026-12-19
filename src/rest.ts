import type { Actor, State } from './life.ts';
import { type Point, type Navigation, pt, distance, district, fixtures, decor, clamp } from './town.ts';
import { floorHeight } from './home.ts';
import { frames } from './anatomy.ts';

type Support = 'cushion' | 'chair' | 'sofa' | 'bench' | 'kennel' | 'rug';
type Surface = Point & { type: Support; angle: number; top: number };
export type RestSpot = {
  item: Surface;
  step: Point;
  seat: Point;
  yaw: number;
};
const { PI, cos, sin } = Math;
export const sofaTop = 0.839;
export const mattress = 0.322;
export const benchTop = 0.794;
const heights: Record<Support, number> = {
  chair: sofaTop,
  sofa: sofaTop,
  cushion: mattress,
  bench: benchTop,
  kennel: 0.386,
  rug: 0.068,
};
function furniture(s: State) {
  const spots: Surface[] = [];
  for (const f of fixtures) {
    const type = (f.type === 'kennelyard' ? 'kennel' : f.type === 'log' ? 'bench' : f.type) as Support;
    if (f.type === 'kennel' || !heights[type] || f.type === 'rug') continue;
    spots.push({ type, x: f.x, z: f.z, angle: f.angle, top: 0.016 + heights[type] });
  }
  for (const piece of s.furnishings) {
    const type = decor[piece.kind]!.type as Support;
    if (!heights[type]) continue;
    spots.push({
      type,
      x: piece.x,
      z: piece.z,
      angle: piece.rot * PI * 0.5,
      top: 0.066 + (type === 'rug' ? 0.018 : heights[type]),
    });
  }
  return spots;
}
const local = (f: Surface, x: number, z: number) =>
  pt(f.x + cos(f.angle) * x + sin(f.angle) * z, f.z - sin(f.angle) * x + cos(f.angle) * z);

export function sitOnSeat(a: Actor) {
  return (
    (a.pose === 'rest' || a.pose === 'sleep') &&
    !!a.rest &&
    ['sofa', 'chair', 'bench'].includes(a.rest.item.type)
  );
}

// Keep navigation on the floor, including while sleeping. The mount point
// belongs to the drawn character and can be on the other side of a collision
// rectangle. A save is safe to resume, interrupt or move furniture around.
export function restSpot(s: State, nav: Navigation, a: Actor, where?: Point, night = false) {
  const who = s.family.indexOf(a),
    isDog = who > 0;
  if (!night && !where && district(a) !== 4) return;
  const priority: Support[] = isDog ? ['cushion', 'rug'] : ['sofa', 'chair'];
  const candidates = furniture(s)
    .filter((f) =>
      where
        ? distance(f, where) < 0.132
        : (night || district(f) === district(a)) && priority.includes(f.type),
    )
    .sort((x, y) => priority.indexOf(x.type) - priority.indexOf(y.type) || distance(a, x) - distance(a, y));
  // Leave places on the living-room rug for the whole family, even when
  // there is only one bed. Dogs still prefer a spare bed that the player buys.
  if (night || (!where && isDog && district(a) === 4)) {
    for (const [x, z, r] of [
      [-2.438, 0.633, 0.331],
      [-4.432, 0.646, -0.426],
      [-2.139, -1.882, 1.41],
      [0.996, 0.906, 0.569],
      [-0.643, 1.093, -0.584],
      [1.113, -0.873, 1.86],
    ] as const)
      candidates.push({ type: 'rug', x, z, angle: r, top: 0.083 });
  }
  for (const f of candidates) {
    const k = f.type;
    if (!isDog && (k === 'kennel' || k === 'cushion')) continue;
    if (s.family.some((other) => other !== a && other.rest && distance(other.rest.item, f) < 1.261)) continue;
    const high = k === 'chair' || k === 'bench' || k === 'sofa';
    const kennel = k === 'kennel';
    const wide = k === 'sofa' || k === 'bench';
    const turn = isDog ? (wide ? -PI * 0.5 : k === 'cushion' ? -PI * 0.448 : k === 'chair' ? -0.371 : 0) : 0;
    const long = frames[a.portrait]?.span ?? 0.81;
    const reach = clamp(0.171 + (long - 0.671) * 0.381, 0.185, 0.326) * (a.age < 3 ? 0.845 : 1);
    const across = isDog ? (wide ? 0.751 * reach : k === 'cushion' ? 0.743 * reach : 0) : 0;
    const depth = kennel
      ? 0.121
      : high
        ? isDog
          ? k === 'chair'
            ? 0.137
            : k === 'bench'
              ? 0.048
              : 0.304
          : k === 'bench'
            ? 0.098
            : 0.365
        : k === 'cushion'
          ? 0.017
          : 0;
    const seat = local(f, across, depth);
    const walk = approachDepth(k);
    const lanes = high ? [0, 0.251, -0.251, 0.571, -0.571] : [0];
    const step = lanes.map((u) => local(f, u, walk)).find((p) => nav.walkable(p) && nav.route(a, p).length);
    if (!step || (!high && !kennel && !nav.walkable(seat))) continue;
    const spot: RestSpot = { item: f, seat, step, yaw: f.angle + turn };
    return spot;
  }
}
function approachDepth(k: Support) {
  if (k === 'bench') return 0.974;
  if (k === 'kennel') return 1.329;
  if (k === 'sofa' || k === 'chair') return 1.136;
  if (k === 'cushion') return 0.323;
  return 0;
}
export function settling(age: number, left: number, a: Actor) {
  const rest = a.rest!;
  const dog = a.portrait < 8;
  const k = rest.item.type;
  const floor = k === 'rug' || k === 'cushion';
  const low = k === 'kennel';
  const u = clamp(Math.min(age, left) / (floor ? 0.333 : low ? 0.559 : 0.476), 0, 1);
  const t = u * u * (3 - 2 * u);
  const arc = dog && !floor && !low ? sin(PI * u) * 0.561 : 0;
  const dip = low ? Math.min(1, 2.77 * u) : t;
  return {
    x: a.x + (rest.seat.x - a.x) * t,
    z: a.z + (rest.seat.z - a.z) * t,
    floor: floorHeight + (rest.item.top - floorHeight) * dip,
    air: arc,
    t,
  };
}
