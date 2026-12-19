import { pt, places, clamp, distance, type Point } from '../atlas.ts';
export const venues = [3, 5, 6, 7] as const;
export type Venue = (typeof venues)[number];
export function hasDoor(i: number): i is Venue {
  return i === 3 || i === 5 || i === 6 || i === 7;
}
export function threshold(i: Venue) {
  const c = places[i].p;
  return pt(c.x, c.z - 1.42);
}
export const doorMat = pt(0, 4.87);
export const halfWidth = 7.85,
  halfDepth = 5.53;
export type Fixture = Point & { w: number; d: number; h: number; id: string; stand: Point };
const block = (
  id: string,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  sx = x,
  sz = z + d * 0.5 + 1,
): Fixture => ({ id, x, z, w, d, h, stand: pt(sx, sz) });
export const rooms: Record<Venue, Fixture[]> = {
  7: [
    // Each unit lines up with one of the three pickups on the serving bar.
    block('cake', -4.39, -2.16, 2.77, 1.22, 1.62),
    block('coffee', -1.62, -2.16, 2.77, 1.22, 1.86),
    block('juice', 1.15, -2.16, 2.77, 1.22, 1.76),
    block('barista', -1.62, -4.65, 7.88, 1.34, 2.66, -1.62, -0.51),
    block('pastries', 5.49, -4.64, 3.54, 1.25, 2.94, 5.49, -3.22),
    block('table0', -4.93, 1.75, 2.06, 2.11, 1.14, -3.25, 1.53),
    block('table1', 0, 1.78, 2.09, 2.08, 1.14, -1.72, 1.89),
    block('table2', 4.98, 1.75, 2.06, 2.11, 1.14, 3.31, 1.53),
    block('guest0', -6.44, 1.75, 1, 1.2, 1.89, -4.93, 0.055),
    block('guest1', 1.57, 1.78, 1.04, 1.22, 1.89, -1.72, 1.89),
    block('guest2', 6.44, 1.75, 1.06, 1.22, 1.89, 4.98, 0.055),
    block('treats', -6.58, -0.34, 1.25, 1.49, 1.06, -5.24, -0.31),
    block('plantL', -6.97, -4.57, 1.08, 1.05, 2.42),
    block('plantR', 6.98, 4.52, 1.06, 1.04, 2.03, 5.62, 4.4),
  ],
  3: [
    block('scale', -5.06, -2.08, 2.53, 1.81, 1.11, -4.91, -0.57),
    block('exam', 0, -0.96, 3.62, 1.84, 1.297, 0, 0.777),
    block('doctor', -1.78, -2.84, 0.93, 0.87, 2.46, -2.87, -1.98),
    block('monitor', 0.61, -4.68, 4.48, 1.28, 3.31, 2.03, -3.14),
    block('cabinet', 5.57, -4.64, 3.49, 1.27, 3.338, 5.24, -2.96),
    block('washbasin', -5.16, -4.567, 3.48, 1.36, 1.895, -3.24, -3.46),
    block('desk', 5.011, 0.393, 3.572, 1.368, 1.744, 4.135, 1.865),
    block('waiting', -5.95, 2.821, 3.129, 1.371, 1.531, -3.614, 2.733),
    block('reading', -3.618, 4.083, 1.017, 1.043, 1.121, -2.325, 4.022),
    block('plantL', -7.051, -4.508, 0.878, 0.884, 2.08, -7.069, -3.32),
    block('plantR', 6.897, 4.331, 1.129, 1.067, 2.08, 5.78, 3.95),
  ],
  6: [
    ...[-4.873, 0, 4.873].map((x, i) => block('bed' + i, x, -3.423, 4.377, 3.296, 1.376, x, -0.83)),
    block('basket', -6.862, 0.342, 1.16, 1.14, 0.794, -5.633, 0.56),
    block('books', 6.946, -0.288, 1.256, 1.629, 2.485, 5.531, 0.24),
    block('kibble', -5.136, 3.647, 3.935, 1.391, 1.489, -4.083, 2.206),
    block('brush', 4.866, 3.344, 3.342, 1.495, 1.009, 3.672, 1.826),
    block('host', 6.545, 2.316, 0.896, 0.926, 2.41, 5.364, 1.824),
  ],
  5: [
    block('food', -5.146, -4.425, 3.577, 1.606, 3.069, -5.013, -2.661),
    block('snack', 0, -4.425, 3.742, 1.606, 2.887, 0, -2.661),
    block('gear', 5.146, -4.425, 3.577, 1.606, 3.069, 5.013, -2.661),
    block('toys', -5.447, -0.21, 2.539, 1.638, 1.921, -3.493, 0.19),
    block('stand', -0.677, -0.344, 2.953, 1.54, 1.603, -0.65, 1.283),
    block('mirror', 6.471, -0.78, 1.312, 3.294, 3.742, 4.744, -0.41),
    block('packing', -5.475, 3.622, 3.037, 1.21, 1.47, -3.172, 3.358),
    block('checkout', 4.351, 3.473, 3.744, 1.38, 1.473, 3.12, 2.064),
    block('clerk', 5.295, 2.267, 1.014, 0.818, 2.41, 4.097, 1.812),
    block('plantR', 6.896, 4.21, 0.95, 1.068, 2.233, 6.953, 2.977),
  ],
};
export const piece = (place: Venue, id: string) => rooms[place].find((f) => f.id === id)!;
export const counterY = 1.147;
export function hinge(i: number) {
  const center = piece(5, 'packing'),
    base = counterY + 0.023;
  return {
    x: center.x + (i === 2 ? 0 : i === 0 ? -0.92 : 0.92),
    z: center.z + (i === 2 ? -0.705 : 0.172),
    y: base + (i === 2 ? 0.915 : 0.58),
  };
}
export function nearDoor(p: Point, i: Venue) {
  const t = threshold(i);
  return Math.abs(p.x - t.x) < 1.07 && p.z >= t.z - 0.55 && p.z <= t.z + 0.452;
}

// A visibility graph around expanded furniture corners is small enough to
// cache per room. It keeps both direct taps and diagonal movement off counters.
const margin = 0.391;
const xLimit = halfWidth - 0.545,
  zLimit = halfDepth - 0.455;
const bound = (p: Point) => pt(clamp(p.x, -xLimit, xLimit), clamp(p.z, -zLimit, zLimit));
type Rect = { left: number; right: number; top: number; bottom: number };
export class RoomPlan {
  private readonly blocks: Rect[];
  private nodes: Point[] = [];
  private links: number[][] = [];
  constructor(place: Venue) {
    this.blocks = rooms[place].map((f) => ({
      left: f.x - f.w * 0.5 - margin,
      right: f.x + f.w * 0.5 + margin,
      top: f.z - f.d * 0.5 - margin,
      bottom: f.z + f.d * 0.5 + margin,
    }));
    for (const box of this.blocks) {
      for (const x of [box.left - 0.024, box.right + 0.024]) {
        for (const z of [box.top - 0.024, box.bottom + 0.024]) {
          const q = pt(x, z);
          if (this.clear(q)) this.nodes.push(q);
        }
      }
    }
    this.links = this.nodes.map((p) => this.nodes.flatMap((q, i) => (p !== q && this.line(p, q) ? [i] : [])));
  }
  clear(p: Point) {
    if (Math.abs(p.x) > xLimit + 1e-6 || Math.abs(p.z) > zLimit + 1e-6) return false;
    return this.blocks.every((b) => p.x <= b.left || p.x >= b.right || p.z <= b.top || p.z >= b.bottom);
  }
  line(a: Point, b: Point) {
    if (!this.clear(b)) return false;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    for (const r of this.blocks) {
      if (
        Math.max(a.x, b.x) <= r.left ||
        Math.min(a.x, b.x) >= r.right ||
        Math.max(a.z, b.z) <= r.top ||
        Math.min(a.z, b.z) >= r.bottom
      )
        continue;
      const enterX = dx ? ((dx > 0 ? r.left : r.right) - a.x) / dx : -Infinity;
      const leaveX = dx ? ((dx > 0 ? r.right : r.left) - a.x) / dx : Infinity;
      const enterZ = dz ? ((dz > 0 ? r.top : r.bottom) - a.z) / dz : -Infinity;
      const leaveZ = dz ? ((dz > 0 ? r.bottom : r.top) - a.z) / dz : Infinity;
      if (Math.max(0, enterX, enterZ) + 1e-9 < Math.min(1, leaveX, leaveZ)) return false;
    }
    return true;
  }
  closest(target: Point) {
    const b = bound(target);
    if (this.clear(b)) return b;
    for (let j = 1; j <= 23; j++) {
      const r = j * 0.142;
      for (let i = 0; i < 32; i++) {
        const a = (i / 16) * Math.PI,
          q = pt(b.x + Math.sin(a) * r, b.z + Math.cos(a) * r);
        if (this.clear(q)) return q;
      }
    }
    return doorMat;
  }
  route(origin: Point, target: Point) {
    const b = this.closest(target);
    if (this.line(origin, b)) return [b];
    const nodes = this.nodes;
    const cost = nodes.map((p) => (this.line(origin, p) ? distance(origin, p) : Infinity));
    const from = nodes.map(() => -1);
    const visited = new Set<number>();
    let goal = -1,
      best = Infinity;
    while (true) {
      let i = -1,
        v = best;
      for (const [k, n] of cost.entries())
        if (n < v && !visited.has(k)) {
          i = k;
          v = n;
        }
      if (i === -1) break;
      visited.add(i);
      const p = nodes[i]!;
      if (this.line(p, b) && distance(p, b) + v < best) {
        best = distance(p, b) + v;
        goal = i;
      }
      for (const k of this.links[i]!) {
        if (visited.has(k)) continue;
        const next = distance(p, nodes[k]!) + v;
        if (next < cost[k]!) {
          cost[k] = next;
          from[k] = i;
        }
      }
    }
    if (goal < 0) return [];
    const path = [b];
    for (let k = goal; k >= 0; k = from[k]!) path.push(nodes[k]!);
    return path.reverse();
  }
}
const cached = new Map<Venue, RoomPlan>();
export const roomPlan = (i: Venue) => {
  if (!cached.has(i)) cached.set(i, new RoomPlan(i));
  return cached.get(i)!;
};
