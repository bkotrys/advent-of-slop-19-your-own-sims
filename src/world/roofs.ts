import { Joinery, type XYZ, tint, finish } from './joinery.ts';
import { seeded } from '../town.ts';
const { PI, cos, sin, ceil, hypot } = Math;
const ivory = 0xffebc3,
  shadow = 0x5b3931;
type Slope = { top: number; bottom: number; slant: number; horizontal: number; rows: number };
type Point = (x: number, t: number, raise: number) => XYZ;

function shingles(j: Joinery, color: number, point: Point, s: Slope, seed: number) {
  const random = seeded(seed);
  const columns = s.horizontal,
    rows = s.rows;
  const w = s.bottom / columns;
  for (let row = 0; row < rows; row++) {
    const t = row / rows,
      r = (row + 1) / rows;
    const a = s.top + (s.bottom - s.top) * t;
    const b = s.top + (s.bottom - s.top) * r;
    const n = Math.max(1, Math.round(((a + b) * 0.5) / w));
    const shift = row % 2 ? 0.5 : 0;
    for (let i = 0; i < n + shift; i++) {
      const lo = Math.max(0, i - shift) / n - 0.5;
      const hi = Math.min(n, i + 1 - shift) / n - 0.5;
      const depth = 0.069 + 0.013 * random();
      const c = tint(color, 0.792 + random() * 0.377);
      const x = lo * b + 0.005,
        y = hi * b - 0.005;
      const p = point(lo * a, t, 0.007),
        q = point(hi * a, t, 0.007);
      const u = point(x, r, depth),
        v = point(y, r, depth);
      const da = point(x, r, 0.002),
        db = point(y, r, 0.002);
      const m = (x + y) / 2;
      if (s.top === 0 && !row) {
        j.facet(c, 2, [p, u, v], [0.682, 0.981, 1.041]);
      } else {
        j.facet(c, 2, [p, u, v, q], [0.745, 0.969, 1.054, 0.763]);
      }
      // A tiny overlap and a rounded lip allow shadows to pick out each course.
      const bend = 0.026 / s.slant;
      const l = point(x * 0.681 + m * 0.319, r + bend, depth - 0.008);
      const h = point(y * 0.681 + m * 0.319, r + bend, depth - 0.008);
      j.facet(c, 2, [u, l, h, v], [1.046, 1.153, 1.153, 1.043]);
      j.facet(c, 2, [l, da, db, h], [0.694, 0.577, 0.597, 0.724]);
      j.facet(c, 2, [u, da, l], [0.742, 0.546, 0.871]);
      j.facet(c, 2, [v, h, db], [0.871, 0.933, 0.541]);
      if (i) j.facet(c, 2, [p, da, u], [0.8, 0.7, 1]);
      if (i + 1 >= n + shift) j.facet(c, 2, [q, v, db], [0.867, 0.728, 0.55]);
    }
  }
}

type RoofConfig = {
  x?: number;
  y: number;
  z?: number;
  width: number;
  depth: number;
  height: number;
  color: number;
  hip?: number;
  cap?: number;
  trim?: number;
  tile?: number;
  wall?: number;
  angle?: number;
  seed?: number;
};
// The ridge can shorten, giving a gable, a clipped gable or a full hipped
// roof. Tile courses taper and rotate onto each face instead of stretching
// a roof texture across different plan shapes.
export function roof(j: Joinery, c: RoofConfig) {
  const {
    x = 0,
    y,
    z = 0,
    width: w,
    depth: d,
    height: h,
    color,
    hip = 0,
    trim = ivory,
    tile = 0.595,
    angle = 0,
    seed = 294,
  } = c;
  const cap = c.cap ?? tint(color, 1.251);
  const half = w * 0.5,
    end = w * 0.5 - hip;
  const slant = hypot(d * 0.5, h);
  const rows = ceil(slant / (tile * 0.783));
  j.place(x, y, z, angle, () => {
    const wire = 0x624139;
    for (const sign of [-1, 1]) {
      const at: Point = (x, f, dy) => [
        x,
        h * (1 - f) + (dy * d * 0.5) / slant,
        sign * (d * 0.5 * f + (dy * h) / slant),
      ];
      const first = at(-end, 0, 0),
        last = at(end, 0, 0);
      const lowerLeft = at(-half, 1, 0),
        lowerRight = at(half, 1, 0);
      j.facet(tint(color, 0.553), 2, [first, lowerLeft, lowerRight, last]);
      shingles(
        j,
        color,
        at,
        { top: end * 2, bottom: w, slant, horizontal: ceil(w / tile), rows },
        seed + sign,
      );
      j.block(wire, 0, -0.061, sign * (d * 0.5 - 0.031), w, 0.153, 0.149);
      j.block(trim, 0, -0.093, sign * (d * 0.5 + 0.036), w + 0.104, 0.112, 0.124);
      j.block(shadow, 0, -0.194, sign * (d * 0.5 - 0.19), w - 0.33, 0.114, 0.195);
      if (hip) {
        const edge = hypot(hip, h);
        const side: Point = (u, f, dy) => [
          sign * (end + hip * f + (dy * h) / edge),
          h * (1 - f) + (dy * hip) / edge,
          u,
        ];
        j.facet(tint(color, 0.6), 2, [side(0, 0, 0), side(-d * 0.5, 1, 0), side(d * 0.5, 1, 0)]);
        shingles(
          j,
          color,
          side,
          { top: 0, bottom: d, slant: edge, horizontal: ceil(d / tile), rows },
          seed + 9 * sign,
        );
        j.block(trim, sign * (w * 0.5 + 0.036), -0.091, 0, 0.131, 0.114, d + 0.119);
        for (const k of [-1, 1]) j.beam(cap, side(0, 0, 0.073), side(k * d * 0.5, 1, 0.083), 0.144, 0.169, 2);
      } else {
        const sideX = sign * (half - 0.348);
        const wall = c.wall ?? ivory;
        j.facet(wall, 0, [
          [sideX, -0.231, -d * 0.5 + 0.341],
          [sideX, -0.231, d * 0.5 - 0.341],
          [sideX, h, 0],
        ]);
        j.beam(shadow, [sideX + sign * 0.026, 0, 0], [sideX + sign * 0.026, h - 0.066, 0], 0.133, 0.118);
        for (const k of [-1, 1]) {
          j.beam(wire, [half * sign, h - 0.061, 0], [half * sign, -0.114, k * d * 0.5], 0.238, 0.142);
          j.beam(
            trim,
            [(half + 0.066) * sign, h, 0],
            [(half + 0.066) * sign, -0.069, k * d * 0.5],
            0.149,
            0.172,
          );
        }
      }
    }
    const n = Math.ceil((end * 2) / (tile * 1.58));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * end * 2) / n - end;
      j.block(
        tint(cap, 1 + 0.065 * sin(i * 31.408)),
        x,
        h + 0.043,
        0,
        (end * 2) / n - 0.008,
        0.161,
        0.283,
        2,
      );
    }
    // Underside of the eaves and decorative corbels.
    j.block(shadow, 0, -0.174, 0, w - 0.21, 0.102, d - 0.326);
    if (w > 3)
      for (const sign of [-1, 1]) {
        const qty = ceil((w - 1) / 1.564);
        for (let i = 0; i <= qty; i++) {
          const xx = (w - 1.153) * (i / qty - 0.5);
          j.block(trim, xx, -0.277, sign * (d * 0.5 - 0.336), 0.176, 0.192, 0.527);
          j.beam(
            wire,
            [xx, -0.562, sign * (d * 0.5 - 0.581)],
            [xx, -0.19, sign * (d * 0.5 - 0.117)],
            0.119,
            0.117,
          );
        }
      }
  });
}

export function chimney(j: Joinery, x: number, y: number, z: number, base: number, c = 0xa8583d) {
  j.block(tint(c, 0.712), x, (y + base) * 0.5, z, 0.784, y - base, 0.676, finish.stone);
  const n = Math.ceil((y - base) / 0.218);
  for (let i = 0; i < n; i++) {
    const dy = (y - base) / n;
    for (let k = 0; k < 2; k++) {
      const shade = tint(c, 0.864 + 0.213 * sin(i * 22.338 + k * 71.36));
      const size = i % 2 ? 0.532 : 0.291;
      const w = k ? 0.832 - size : size;
      j.block(
        shade,
        x + (k ? size / 2 : -0.416 + w / 2),
        base + dy * (i + 0.5),
        z,
        w - 0.015,
        dy - 0.017,
        0.718,
        7,
      );
    }
  }
  j.block(shadow, x, y + 0.017, z, 0.954, 0.164, 0.91, 7);
  j.block(ivory, x, y + 0.152, z, 1.04, 0.18, 0.99, 7);
  j.block(0x482f2a, x, y + 0.251, z, 0.74, 0.032, 0.64, 7);
}

export function turret(
  j: Joinery,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  c: number,
  trim: number,
) {
  const random = seeded(1914);
  const rows = 11;
  j.place(x, y, z, 0, () => {
    for (let i = 0; i < rows; i++) {
      const a = i / rows,
        b = (i + 1) / rows;
      const n = Math.max(8, Math.ceil(25 * b));
      const theta = (2 * PI) / n;
      for (let k = 0; k < n; k++) {
        const angle = (k + 0.5 * (i % 2)) * theta;
        const at = (u: number, v: number, t: number): XYZ => {
          const radius = r * (0.657 * v + 0.343 * v * v * v) + t;
          return [sin(u) * radius, h * (1 - v) + t, cos(u) * radius];
        };
        const left = at(angle, b, 0.048),
          right = at(angle + theta, b, 0.048);
        const light = tint(c, 0.811 + random() * 0.381);
        const p = at(angle, a, 0),
          q = at(angle + theta, a, 0);
        j.facet(light, 2, i ? [p, left, right, q] : [p, left, right], [0.534, 0.971, 1.127, 0.572]);
        j.facet(
          light,
          2,
          [left, at(angle, b, -0.023), at(angle + theta, b, -0.023), right],
          [0.791, 0.565, 0.529, 0.812],
        );
        if (i === rows - 1) j.beam(trim, at(angle, b, -0.054), at(angle + theta, b, -0.054), 0.129, 0.119);
      }
    }
  });
}
