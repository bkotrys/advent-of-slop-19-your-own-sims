import { T, group, type Group } from '../sculpt.ts';
import { clamp, seeded, edge } from '../town.ts';
import { Sprigs } from './sprigs.ts';
import { Joinery } from './joinery.ts';
import { District } from './district.ts';
import { coldSpots, type Sight } from './visibility.ts';
const { sin, cos, PI, abs } = Math;
const border = edge + 0.846;
const tau = 2 * PI;
type Rand = () => number;
const firColors = [
  [0x205d56, 0x297460, 0x369162, 0x669e53, 0x98b952],
  [0x1d4e4b, 0x215b51, 0x2b7663, 0x458c67, 0x73ae6e],
  [0x285e4d, 0x387152, 0x558e53, 0x739f4b, 0x99b84b],
];
function slope(x: number, z: number) {
  const rise = Math.max(abs(x), abs(z)) - edge - 1.08;
  const roll = sin(0.273 * x + 0.069 * z) + cos(0.41 * z - 0.16 * x) + 0.479 * cos(0.661 * x + 0.31 * z);
  const distance = clamp(rise / 4.7, 0, 1);
  return (
    -0.072 +
    Math.max(0, rise) * 0.195 +
    distance * (1.297 + 0.443 * roll) +
    Math.max(0, rise - 6) * (0.162 + 0.132 * cos(x * 0.163 + z * 0.149) + 0.088 * sin(x * 0.368 - z * 0.184))
  );
}
// Axes rotate in quarter turns so adjacent hills meet at precisely the
// same sample on each corner, with matching lighting on both sides.
function hillside(s: Sprigs, angle: number, start: number, stop: number, from: number, to: number) {
  const c = cos(angle),
    v = sin(angle);
  const terrain = (x: number, z: number) => slope(x * c + z * v, z * c - x * v);
  const steps = from > edge + 9 ? 9 : 19;
  const rows = from > edge + 9 ? 12 : 9;
  for (let j = 0; j <= rows; j++) {
    const z = from + ((to - from) * j) / rows;
    for (let i = 0; i <= steps; i++) {
      const x = z * (start + ((stop - start) * i) / steps),
        y = terrain(x, z);
      const dx = (terrain(x - 0.17, z) - terrain(x + 0.17, z)) / 0.34,
        dz = (terrain(x, z - 0.17) - terrain(x, z + 0.17)) / 0.34;
      const h = Math.abs(dx) + Math.abs(dz);
      const tone = h > 0.919 ? 0xb5b39a : y > 8 ? 0x588f72 : y > 4 ? 0x70a662 : 0x91b85a;
      const l = 0.866 + 0.112 * sin(3.21 * x + z * 0.87) + 0.068 * cos(z * 1.56 - 0.611 * x);
      const k = s.vertex(x, y, z, tone, 0, l, dx, 1, dz);
      if (i && j) s.quad(k - steps - 2, k - 1, k, k - steps - 1);
    }
  }
  return terrain;
}
function fir(s: Sprigs, x: number, y: number, z: number, h: number, r: Rand, far = false) {
  const colors = firColors[Math.floor(r() * firColors.length)]!;
  const levels = 5;
  const w = h * (0.22 + 0.153 * r());
  const lean = r() * 0.29 - 0.146;
  s.rod(x, y - 0.561, z, x + lean, y + 0.67 * h, z, 0.047 * h, 0.018 * h, 0x784736, 0, 0.089, 5);
  for (let j = 0; j < levels; j++) {
    const t = j / (levels - 1);
    const c = colors[Math.round(t * (far ? 3 : 4))]!;
    const b = y + h * (0.182 + 0.561 * t);
    const radius = w * (1 - 0.661 * t);
    const n = far ? 14 : 20;
    const phase = r() * tau;
    const tip = s.vertex(x + lean, b + (far ? 0.263 : 0.291) * h, z, c, t * 0.27, 1.226);
    const base = s.vertex(x + lean, b + 0.05 * h, z, c, t * 0.211, 0.36, 0, -1, 0);
    for (let i = 0; i < n; i++) {
      const a = phase + (tau * i) / n;
      const dx = cos(a),
        dz = sin(a);
      const reach = radius * (0.986 + r() * 0.099 - (i % 2) * 0.247);
      const k = s.vertex(
        x + dx * reach + lean * t,
        b + h * (i % 2 ? 0.021 : -0.048) + (0.5 - r()) * 0.229,
        z + dz * reach,
        c,
        (t + 0.68) * 0.231,
        0.83 + r() * 0.331,
        dx,
        0.821,
        dz,
      );
      const next = base + 1 + ((i + 1) % n);
      s.face(tip, next, k);
      s.face(base, k, next);
    }
    if (!far)
      for (let k = 0; k < 8; k++) {
        const a = phase + (tau * k) / 8,
          u = radius * (0.52 + 0.116 * r());
        s.leaf(
          x + cos(a) * u + lean * t,
          b + 0.037 * h,
          z + sin(a) * u,
          a,
          radius * 0.491,
          -0.093 * h,
          radius * 0.201,
          0.086,
          c,
          0.128 + t * 0.139,
          0.211 + t * 0.19,
          1.026,
        );
      }
  }
}
function copse(s: Sprigs, x: number, y: number, z: number, r: Rand) {
  const h = 1.94 + 1.94 * r();
  const c = [0x539449, 0x7fae3c, 0x35844d, 0xa9ba42][Math.floor(r() * 4)]!;
  s.rod(x, y - 0.433, z, x, y + 0.764 * h, z, h * 0.058, h * 0.034, 0x78472f, 0, 0.148, 6);
  for (let k = 0; k < 5; k++) {
    const a = 2.399 * k;
    const reach = k === 4 ? 0 : 0.243 * h;
    const dx = cos(a) * reach,
      dz = sin(a) * reach;
    const l = h * (0.271 + 0.081 * r());
    s.bud(
      x + dx,
      y + h * (k === 4 ? 0.931 : 0.698),
      z + dz,
      l,
      l * 0.981,
      l,
      c,
      0.234,
      0.149,
      7,
      5,
      0.95 + 0.16 * r(),
    );
  }
}
function rail(g: Group, start: number, stop: number, r: Rand) {
  const j = new Joinery();
  for (let i = 0; i < 4; i++) {
    const x = start + ((stop - start) * i) / 4;
    const d = (stop - start) / 4;
    const y = 0.91 + 0.156 * r();
    j.block(0x92603b, x, y * 0.5, border, 0.183, y, 0.18);
    j.block(0xdca15c, x, y, border, 0.206, 0.076, 0.209);
    j.block(0x61513a, x, 0.142, border, 0.199, 0.28, 0.196, 5);
    for (const a of [0.351, 0.764]) {
      j.block(0xbd8045, x + d * 0.5, a, border + 0.097, d + 0.004, 0.143, 0.093);
      j.block(0xe4b266, x + d * 0.5, a + 0.065, border + 0.097, d + 0.004, 0.032, 0.102);
      j.block(0x4c4946, x, a, border - 0.094, 0.053, 0.052, 0.022, 5);
    }
  }
  j.finish(g);
}
function fringe(s: Sprigs, r: Rand, start: number, stop: number, y: (x: number, z: number) => number) {
  for (let k = 0; k < 73; k++) {
    const x = start + (stop - start) * r(),
      z = edge + 1.036 + Math.pow(r(), 1.789) * 2.272;
    const base = Math.max(0.006, y(x, z));
    const a = tau * r(),
      scale = r();
    const c = [0x96b846, 0x78a637, 0x5d9d4b, 0x559742][k % 4]!;
    if (k % 7 === 0) {
      const size = 0.239 + 0.638 * r();
      s.bud(
        x,
        base + 0.213 * size,
        z,
        size,
        size * 0.787,
        size * 0.848,
        k % 3 ? c : 0xa99e85,
        0.098,
        0.117,
        7,
        4,
      );
      for (let j = 0; j < 11; j++)
        s.leaf(
          x + 0.59 * size * cos(a + j),
          base + 0.48 * size,
          z + 0.59 * size * sin(a + j),
          a + j,
          size * 0.413,
          size * 0.128,
          size * 0.151,
          size * 0.195,
          c,
          0.094,
          0.283,
        );
    } else if (k % 5 === 0) {
      s.flower(
        x,
        base,
        z,
        0.184 + 0.33 * scale,
        0.097 + 0.052 * r(),
        [0xffbb29, 0xfffcdd, 0xde8fcd, 0xff8862][k % 4]!,
        a,
        6,
      );
    } else {
      for (let i = 0; i < 6; i++)
        s.grass(
          x + 0.092 * sin(i),
          z + 0.115 * cos(i),
          a + 2.399 * i,
          0.147 + 0.286 * scale,
          0.037 + 0.029 * r(),
          c,
        );
    }
  }
}

// Preserve the original treeline. These are the random generator states at
// four equal sections of each edge of the old continuous mountain mesh.
const treeline = [
  191966, 2064845166, 3332274430, 438713486, 208360478, 594460590, 1685159742, 3824456398, 1438186078,
  2629809646, 1531561342, 2195204366,
];
const horizons = treeline.map((seed, i) => {
  const yaw = PI * (1 + Math.floor(i / 4)) * 0.5;
  const start = 4 * (i % 4);
  const corners = [edge, edge + 45].flatMap((d) =>
    [start, start + 4].map((j) => {
      const x = (j / 8 - 1) * d;
      return { x: x * cos(yaw) + d * sin(yaw), z: d * cos(yaw) - x * sin(yaw) };
    }),
  );
  const xx = corners.map((v) => v.x),
    zz = corners.map((v) => v.z);
  return {
    start,
    yaw,
    seed,
    left: Math.min(...xx),
    right: Math.max(...xx),
    top: Math.min(...zz),
    bottom: Math.max(...zz),
  };
});
function hillsideSection(parent: Group, i: number) {
  const { start, yaw, seed } = horizons[i]!;
  const side = group(parent, 0, 0, 0, yaw),
    r = seeded(seed);
  for (let j = start; j < start + 4; j++) {
    const a = j / 8 - 1,
      b = a + 0.125;
    rail(side, a * border, b * border, r);
    for (const far of [false, true]) {
      const s = new Sprigs(),
        from = far ? edge + 10 : edge + 0.985,
        to = far ? edge + 45 : edge + 10;
      const shape = hillside(s, yaw, a, b, from, to);
      if (!far) fringe(s, r, a * border, b * border, shape);
      for (let k = 0; k < (far ? 29 : 12); k++) {
        const z = edge + (far ? 10 + Math.pow(r(), 1.684) * 23.8 : 3.681 + 6.32 * r());
        const x = (a + (b - a) * r()) * z;
        const y = shape(x, z);
        const h = far ? 3.437 + 4.971 * r() : (0.696 + 0.32 * r()) * (2.695 + 3.16 * r());
        if (!far && k % 3 === 0) copse(s, x, y, z, r);
        else fir(s, x, y, z, h, r, far);
      }
      side.add(s.mesh(!far));
    }
  }
}
export function ridge() {
  const root = group();
  for (let i = 0; i < horizons.length; i++) hillsideSection(root, i);
  return root;
}
export function ranges(scene: T.Scene) {
  let revision = -1;
  const visible = new Map<number, { rendered: number; land: District }>();
  return (sight: Sight) => {
    if (revision === sight.revision) return;
    revision = sight.revision;
    for (const [i, section] of horizons.entries()) {
      let row = visible.get(i);
      if (!sight.crosses(section, 28, 5.1)) {
        if (row) row.land.root.visible = false;
        continue;
      }
      if (!row) {
        const root = group();
        hillsideSection(root, i);
        row = { land: new District(scene), rendered: revision };
        row.land.update([root]);
        visible.set(i, row);
      }
      row.rendered = revision;
      row.land.root.visible = true;
      row.land.show(sight);
    }
    for (const i of coldSpots(visible, revision, 4)) {
      const { land } = visible.get(i)!;
      land.unload();
      land.dispose();
      visible.delete(i);
    }
  };
}
