import { places, sectors, pt, distance, type Point } from './atlas.ts';
import type { Fixture } from './town.ts';

type Rand = () => number;
type Builder = (
  kind: string,
  i: number,
  x: number,
  z: number,
  w?: number,
  d?: number,
  angle?: number,
) => void;
export const scenic = [
  'summit',
  'cascade',
  'telescope',
  'mill',
  'aerostat',
  'crate',
  'diskRack',
  'hedge',
  'slide',
  'apiary',
  'tower',
  'mooring',
  'bandstand',
  'sandcastle',
  'beacon',
  'turtleNest',
] as const;
export type Landmark = (typeof scenic)[number];
export const landmarks = new Set<string>(scenic);
export const side = (i: number, x: number, z: number) => {
  const p = places[i]!.p;
  return pt(p.x + x, p.z + z);
};
export const riverCenter = -3.133;
export const riverWidth = 4.681;
export const practicePen = { x: 26, z: -69, w: 6.8, d: 4.2 };
export const sheepRun = { left: 16.5, right: 35.5, top: -71.18, bottom: -52.5 };
export const cityBalloons = [
  [-3.9, -4.8, 1],
  [9.6, -11.2, 0.806],
  [-12.7, -8.2, 0.721],
] as const;
export const slideTrack = (u: number): [number, number, number] => [
  -0.989 + u * 3.448,
  1.735 - 1.583 * (u * u * (3 - 2 * u)),
  0,
];
export const slideBase = side(17, -3.74, -3.11);
export const springBase = side(17, 3.735, -0.886);
export const tunnelBase = side(17, -4.327, 3.952);
export const orchard = Array.from({ length: 18 }, (_, i) =>
  side(14, ((i % 6) - 2.5) * 5.194, Math.floor(i / 6) * 6.37 - 7.12),
);
export const shores = [20, 21, 22, 23, 24] as const;
export const seasonal = (x: number, z: number) => Math.max(0, Math.min(1, (-x - 35) / 16, (-z - 43) / 14));
// The hedges follow a carved, connected rectangular maze. Each edge is a
// physical obstacle so the dog can solve it by hand or by following a path.
export const maze = { x: -78.5, z: -11.94, w: 6, h: 4, cell: 5 };
export const mazeCenter = (i: number) =>
  pt(maze.x + ((i % maze.w) + 0.5) * maze.cell, maze.z + (Math.floor(i / maze.w) + 0.5) * maze.cell);
export function labyrinth(r: Rand) {
  const { w, h, cell } = maze;
  const walls = new Set<string>();
  const seen = new Set<number>();
  const index = (x: number, z: number, d: string) => x + '/' + z + '/' + d;
  for (let z = 0; z <= h; z++)
    for (let x = 0; x <= w; x++) {
      if (x < w) walls.add(index(x, z, 'x'));
      if (z < h) walls.add(index(x, z, 'z'));
    }
  function visit(id: number) {
    const x = id % w,
      z = Math.floor(id / w);
    seen.add(id);
    const next = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;
    const queue = next.map((dir) => ({ dir, value: r() })).sort((a, b) => a.value - b.value);
    for (const {
      dir: [dx, dz],
    } of queue) {
      const u = x + dx,
        v = z + dz,
        k = v * w + u;
      if (u < 0 || u >= w || v < 0 || v >= h || seen.has(k)) continue;
      walls.delete(index(Math.max(x, u), Math.max(z, v), dx ? 'z' : 'x'));
      visit(k);
    }
  }
  visit(w * 3 - 1);
  walls.delete(index(w, 2, 'z'));
  walls.delete(index(0, 0, 'z'));
  return [...walls].map((code) => {
    const [u, v, d] = code.split('/');
    const across = d === 'x';
    return {
      x: maze.x + (Number(u) + +across * 0.5) * cell,
      z: maze.z + (Number(v) + +!across * 0.5) * cell,
      w: across ? cell + 0.44 : 0.768,
      d: across ? 0.768 : cell + 0.44,
    };
  });
}
export function outdoors(items: Fixture[], add: Builder, r: Rand) {
  add('summit', 9, -1, -8.5, 12, 6);
  add('summit', 9, -12.5, -4.8, 5.4, 6);
  add('summit', 9, 11.4, -12.1, 7.23, 9);
  add('signpost', 9, -2.16, -2.32, 0.366, 0.373);
  add('bench', 9, 4.18, -2.6, 3.2, 0.82);
  add('cascade', 10, riverCenter, -8.91, riverWidth, 14.881);
  add('stream', 10, riverCenter, 7.314, riverWidth, 14.16);
  add('crossing', 10, riverCenter, -0.589);
  add('telescope', 11, 0, -3.36, 2.1, 1.951);
  add('bench', 11, 4.9, 1.7, 3.2, 0.82);
  add('starmap', 11, -4.51, -3.2, 2.64, 0.52);
  add('mill', 12, -6.76, -13.68, 4.92, 4.417);
  for (let i = 0; i < 2; i++) {
    const s = i * 2 - 1;
    add('paddock', 12, s * 3.4, -8, 0.193, 4.186, PI * 0.5);
    add('hay', 12, s * 7.7, 10.45, 3.41, 1.647);
  }
  add('paddock', 12, 0, -10.07, 6.968, 0.193);
  for (const [x, z, k] of cityBalloons) add('aerostat', 13, x, z, 2.62 * k, 2.31 * k);
  add('signpost', 13, -1.724, 1.086, 0.366, 0.373);
  add('crate', 14, -4.212, -0.371, 1.853, 1.241);
  for (const p of orchard) add('apple', 14, p.x + 61, p.z + 26, 0.77, 0.77, r() * tau);
  add('diskRack', 15, 3.989, 3.219, 2.194, 0.711);
  add('bench', 15, -5.56, 6.812, 3.2, 0.82);
  add('signpost', 15, 9.3, -4.7, 0.366, 0.373);
  for (const wall of labyrinth(r)) add('hedge', 16, wall.x + 61, wall.z, wall.w, wall.d);
  add('arbour', 16, -17.5, maze.z + 2.5, 0, 0, PI * 0.5);
  add('arbour', 16, 12.5, maze.z + 12.5, 0, 0, PI * 0.5);
  add('signpost', 16, 14.116, -2.046, 0.366, 0.373);
  add('slide', 17, -3.74, -3.11, 4.94, 1.855);
  add('spring', 17, 3.735, -0.886, 2.64, 2.64);
  add('tunnel', 17, -4.327, 3.952, 2.75, 1.8);
  add('bench', 17, 6.177, 4.2, 3.2, 0.82);
  for (const s of [-1, 1]) add('apiary', 18, s * 4.317, -3.87, 1.172, 1.183);
  add('bench', 18, 5.847, 3.75, 3.2, 0.82);
  for (const s of [-1, 1]) {
    add('tower', 19, s * 6.534, -5.2, 3.669, 3.669);
    add('ruinWall', 19, s * 3.423, -5.2, 3.874, 0.987);
    add('pillar', 19, s * 8.116, 2.64, 1.2, 1.2);
  }
  add('archway', 19, 0, -5.2);
  add('mooring', 20, -1.372, 1.01, 0.433, 0.428);
  add('bench', 20, -5.66, -2.539, 3.2, 0.82);
  add('bandstand', 21, 0, -4.99, 8.312, 4.826);
  add('bench', 21, 4.342, 3.46, 3.2, 0.82);
  add('sandcastle', 22, -3.847, -1.474, 2.827, 2.116);
  add('beacon', 23, 0.317, -4.733, 4.678, 4.658);
  add('turtleNest', 24, 2.734, -1.739, 1.738, 1.173);
  for (const i of shores) {
    const offset = places[i].p.z - 59;
    for (let j = 0; j < 3; j++) {
      const x = -10.3 + 8.974 * j + r() * 1.571;
      const z = 8.52 + r() * 3.227 - offset;
      if (i === 22 || i === 21) add('parasol', i, x, i === 22 ? z - 4.348 : z, 0.373, 0.387);
    }
    for (let j = 0; j < (i === 20 ? 4 : 1); j++)
      add('sailboat', i, -9.44 + j * 6.66, 16.92 - offset + r() * 6.473, 0, 0, r() * 1.31);
    if (i !== 24) add('lantern', i, i === 20 ? -7.97 : -6.28, 5.6 - offset, 0.274, 0.274);
    if (i === 20) add('boardwalk', i, 0, 10.45 - offset);
  }
  for (const [i, x, z] of [
    [9, 2.117, -2.618],
    [11, -2.691, -2.83],
    [12, 4.458, -5.619],
    [13, 2.713, -1.634],
    [14, -5.734, 1.116],
    [15, 5.395, 5.44],
    [16, -18.483, -7.162],
    [16, 14.661, 2.739],
    [17, 4.027, 3.535],
    [18, -3.15, -3.15],
    [19, 4.261, 2.153],
  ] as const)
    add('lantern', i, x, z, 0.274, 0.274);
  // Use planted borders to frame the open play areas, but leave the
  // connecting trails and the path around each landmark walkable.
  for (let i = 9; i < places.length; i++) {
    const { p } = places[i]!,
      b = sectors[i]!;
    if (i === 16) continue;
    const group = items.filter((f) => f.place === i && f.w);
    const planted: Point[] = [];
    for (let n = 0; n < 71 && planted.length < (i === 9 ? 19 : i === 10 ? 16 : 12); n++) {
      const x = b.left + 3.281 + r() * (b.right - b.left - 6.56);
      const z = b.top + 3.281 + r() * (b.bottom - b.top - 6.56);
      const tx = x - p.x,
        tz = z - p.z;
      if (i >= 20 && z > 56.2) continue;
      if (i === 15 && Math.abs(tx) < 16.861 && Math.abs(tz) < 9.415) continue;
      if (Math.abs(tx) < 2.78 || Math.abs(tz) < 2.78) continue;
      const min = i === 12 || i === 15 ? 11.2 : i === 14 ? 8.7 : 7.91;
      if (Math.max(Math.abs(tx), Math.abs(tz)) < min) continue;
      if (planted.some((q) => distance(q, { x, z }) < 3.41)) continue;
      if (group.some((f) => Math.abs(x - f.x) < f.w * 0.5 + 2.6 && Math.abs(z - f.z) < f.d * 0.5 + 2.63))
        continue;
      planted.push(pt(x, z));
      add(
        i >= 20 ? 'palm' : i === 9 ? 'snowPine' : i === 10 || i === 11 ? 'pine' : 'tree',
        i,
        tx,
        tz,
        0.77,
        0.77,
        r() * tau,
      );
    }
  }
}
const PI = Math.PI,
  tau = PI * 2;
export function meetingPoints(
  i: number,
  count: number,
  leader: number,
  nav: { line: (a: Point, b: Point) => boolean },
) {
  const center = places[i]!.p;
  const marks = [pt(-1.718, 1.215), pt(1.718, 1.215), pt(-3.137, 0.795), pt(3.137, 0.795)];
  const spots: Point[] = [];
  for (let k = 0; k < count; k++) {
    if (k === leader) {
      spots.push(center);
      continue;
    }
    const prefer = marks[k > leader ? k - 1 : k]!;
    for (let n = 0; n < 64; n++) {
      const radius = n === 0 ? 0 : 1.814 + 0.41 * Math.floor(n / 18);
      const x = n === 0 ? prefer.x : radius * Math.cos(2.399 * n);
      const z = n === 0 ? prefer.z : radius * Math.sin(2.399 * n);
      const q = side(i, x, z);
      if (i === 10 && q.x < center.x - 0.689) continue;
      if (distance(q, center) < 1.279 || spots.some((p) => distance(p, q) < 1.246)) continue;
      if (nav.line(center, q)) {
        spots.push(q);
        break;
      }
    }
    if (!spots[k]) spots.push(center);
  }
  return spots;
}
