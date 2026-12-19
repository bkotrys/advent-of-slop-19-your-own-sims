import { part, group, bar, type Group } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { ivory, dark, walnut, brass, mint, scarlet, sides, paw } from './facade.ts';
import { Sprigs } from './sprigs.ts';
import { benchTop } from '../rest.ts';
const { PI, cos, sin } = Math;
const amber = 0xe6a24d,
  hunter = 0x235f55,
  canvas = 0xee9842,
  linseed = 0xffbc56;
const tau = 2 * PI;
export function fallenTree(g: Group) {
  const r = seeded(191978);
  const j = new Joinery(),
    moss = new Sprigs();
  const radius = (benchTop + 0.028) / 2;
  const bark = [0x713c2b, 0x904935, 0xa3613c, 0x85482d, 0x693a2d];
  const point = (u: number, v: number, raise = 0): XYZ => {
    const a = (u * tau) / 26;
    const k = radius + raise + 0.017 * sin(7 * a + v * 0.241) + 0.009 * cos(a * 11);
    return [-1.912 + 3.824 * v, k * cos(a) + radius - 0.025, k * sin(a)];
  };
  for (let i = 0; i < 26; i++) {
    const tone = bark[Math.floor(r() * bark.length)]!;
    for (let k = 0; k < 6; k++) {
      const a = k / 6,
        b = (k + 1) / 6;
      j.facet(
        tone,
        1,
        [point(i, a), point(i + 1, a), point(i + 1, b), point(i, b)],
        [0.761, 1.08, 1.11, 0.733],
      );
      if (r() > 0.436) {
        const end = b - r() * 0.067;
        j.beam(dark, point(i + 0.18, a, 0.004), point(i + 0.23, end, 0.004), 0.013, 0.018);
        j.beam(walnut, point(i + 0.46, a, 0.012), point(i + 0.45, end, 0.012), 0.013, 0.016);
      }
    }
  }
  for (const sign of sides) {
    const x = sign * 1.911;
    j.place(
      x,
      radius - 0.026,
      0,
      0,
      () => {
        j.lathe(
          0,
          0,
          0,
          [
            [0.403, -0.033, walnut],
            [0.391, 0.012, walnut],
            [0.364, 0.017, dark],
            [0.323, 0.023, amber],
            [0.319, 0.024, walnut],
            [0.281, 0.025, 0xf1ba71],
            [0.276, 0.026, walnut],
            [0.211, 0.027, 0xe6a35c],
            [0.197, 0.028, 0xd18c52],
            [0.133, 0.029, 0xf3b568],
            [0.117, 0.03, 0xbc7741],
            [0.076, 0.031, 0xe8a454],
            [0.043, 0.032, 0xad6d43],
            [0, 0.032, 0xd18348],
          ],
          1,
          26,
        );
        for (let k = 0; k < 3; k++) {
          const a = (k * tau) / 3 + r() * 0.238;
          const u = 0.111 + r() * 0.138;
          j.beam(
            dark,
            [0.359 * cos(a), 0.035, 0.359 * sin(a)],
            [u * cos(a - 0.234), 0.035, u * sin(a - 0.234)],
            0.014,
          );
        }
      },
      0,
      -sign * PI * 0.5,
    );
    for (let i = 0; i < 14; i++) {
      const a = 0.39 + r() * 1.484,
        v = sign > 0 ? 0.894 + r() * 0.091 : 0.027 + r() * 0.112;
      const [x, y, z] = point((a * 26) / tau, v);
      moss.bud(x, y - 0.022, z, 0.136, 0.107, 0.116, 0x678e39, 0, 0.197, 6, 3);
      moss.leaf(x, y, z, a, 0.113, 0.085, 0.049, 0.043, 0x95b845, 0, 0.163);
    }
    for (let i = 0; i < 3; i++) {
      const x = sign * (1.446 + r() * 0.313),
        z = 0.379 + r() * 0.135;
      const h = 0.106 + 0.143 * r();
      moss.rod(x, 0, z, x, h, z, 0.027, 0.014, ivory);
      moss.bud(x, h, z, h * 0.6, h * 0.491, h * 0.584, 0xbf4f2e, 0, 0.061, 7, 5);
      for (let k = 0; k < 3; k++)
        moss.bud(
          x + 0.058 * cos(k * 2),
          h * 1.381,
          z + 0.058 * sin(k * 2),
          0.019,
          0.011,
          0.017,
          ivory,
          0,
          0,
          5,
          3,
        );
    }
  }
  bar(g, walnut, -1.676, 0.436, -0.267, -1.552, 0.836, -0.655, 0.208);
  bar(g, amber, -1.552, 0.836, -0.655, -1.546, 0.851, -0.666, 0.175);
  g.add(moss.mesh(true));
  j.finish(g);
}
export function hamper(j: Joinery, g: Group) {
  const x = 0,
    z = 0;
  j.place(x, 0.048, z, 0.218, () => {
    j.lathe(
      0,
      0,
      0,
      [
        [0.239, 0, dark],
        [0.268, 0.038, walnut],
        [0.322, 0.372, amber],
        [0.33, 0.429, dark],
        [0.287, 0.426, walnut],
        [0.276, 0.322, dark],
        [0, 0.244, dark],
      ],
      1,
      20,
      0.783,
    );
    for (let i = 0; i < 17; i++) {
      const a = (i * tau) / 17;
      j.beam(
        0xb8753b,
        [0.261 * cos(a), 0.029, 0.208 * sin(a)],
        [0.328 * cos(a), 0.441, 0.26 * sin(a)],
        0.029,
        0.025,
      );
    }
    for (let i = 0; i < 7; i++) {
      const y = 0.082 + i * 0.051,
        r = 0.274 + i * 0.0094;
      j.lathe(
        0,
        y,
        0,
        [
          [r - 0.007, 0, walnut],
          [r + 0.009, 0.012, 0xf1b25f],
          [r, 0.024, amber],
        ],
        1,
        22,
        0.786,
      );
    }
    j.arch(walnut, 0, 0.36, 0, 0.318, 0.424, 0.037, 0.053);
    j.arch(amber, 0, 0.36, 0.026, 0.316, 0.424, 0.017, 0.007);
    j.padded(scarlet, 0.073, 0.424, 0.072, 0.399, 0.104, 0.387, 0.052, 0.027, 8);
    j.place(
      0.057,
      0.307,
      0.277,
      0,
      () => {
        j.padded(scarlet, 0, 0, 0, 0.282, 0.242, 0.043, 0.017, 0, 8);
      },
      -0.233,
    );
  });
  part(g, 'ball', 0xffd84d, x - 0.074, 0.534, z + 0.047, 0.124, 0.076, 0.135);
}
function campLight(j: Joinery, x: number, z: number) {
  const iron = 0x344442;
  j.place(x, 0, z, 0.377, () => {
    j.lathe(
      0,
      0,
      0,
      [
        [0.208, 0.006, iron],
        [0.223, 0.066, iron],
        [0.211, 0.093, brass],
        [0.148, 0.177, mint],
        [0.163, 0.226, iron],
      ],
      5,
      16,
    );
    j.lathe(
      0,
      0,
      0,
      [
        [0.109, 0.184, ivory],
        [0.139, 0.295, 0xffdb63],
        [0.107, 0.488, 0xffe189],
        [0.061, 0.554, ivory],
      ],
      6,
      16,
    );
    for (const s of sides) {
      j.beam(iron, [0.176 * s, 0.125, 0], [0.151 * s, 0.589, 0], 0.033, 0.036, 5);
      j.beam(brass, [0.093 * s, 0.213, 0.109], [-0.091 * s, 0.482, 0.101], 0.009, 0.013, 5);
    }
    j.lathe(
      0,
      0,
      0,
      [
        [0.149, 0.473, iron],
        [0.191, 0.507, mint],
        [0.177, 0.546, iron],
        [0.083, 0.618, iron],
        [0.081, 0.674, brass],
        [0, 0.671, mint],
      ],
      5,
      15,
    );
    j.arch(iron, 0, 0.519, 0, 0.16, 0.297, 0.017, 0.021, 5);
  });
}
function fabric(j: Joinery, s: number) {
  const stitch = 0xfae7aa;
  const point = (u: number, v: number, h = 0): XYZ => {
    const panel = sin(v * PI),
      b = sin(u * PI);
    const fold = 0.059 * sin(6.283 * v) * b;
    return [
      s * (2.02 * u - 0.157 * b + 0.016 * panel + h + fold),
      2.594 - 2.418 * u - 0.165 * b - 0.141 * panel + 0.046 * sin(v * 4 * PI) * b + h,
      -1.691 + 3.369 * v,
    ];
  };
  for (let i = 0; i < 14; i++) {
    for (let k = 0; k < 16; k++) {
      const lo = k / 16,
        hi = (k + 1) / 16;
      const a = i / 14,
        b = (i + 1) / 14;
      const tone =
        i === 13 ? hunter : i === 12 ? mint : i === 0 ? linseed : k < 4 || k > 11 ? linseed : canvas;
      j.facet(tone, 4, [point(a, lo), point(b, lo), point(b, hi), point(a, hi)], [0.816, 0.836, 1.08, 1.04]);
      if (k === 0 || k === 4 || k === 12 || k === 15) {
        const edge = k === 15 ? 1 : lo;
        j.beam(
          k === 4 || k === 12 ? 0xbf682a : hunter,
          point(a, edge, 0.003),
          point(b, edge, 0.003),
          k === 0 || k === 15 ? 0.044 : 0.025,
          0.022,
          4,
        );
        j.beam(
          stitch,
          point(a, edge + (k === 15 ? -0.013 : 0.013), 0.009),
          point(a + 0.033, edge + (k === 15 ? -0.013 : 0.013), 0.009),
          0.012,
          0.013,
          4,
        );
      }
    }
  }
  // Tie the awning down with cotton cord through brass eyelets.
  for (const k of [0.053, 0.496, 0.956]) {
    const pin: [number, number, number] = [s * 2.176, 0.126, 3.55 * k - 1.785];
    const q = point(0.806, k, 0.03);
    j.beam(ivory, pin, q, 0.021, 0.023, 4);
    j.beam(dark, [pin[0] + s * 0.063, 0, pin[2]], [pin[0] - 0.041 * s, 0.224, pin[2]], 0.057, 0.069, 5);
    j.block(brass, ...q, 0.058, 0.056, 0.067, 5);
  }
}
export function campsite(g: Group) {
  const j = new Joinery();
  j.padded(0x414341, 0, 0.06, 0.02, 3.667, 0.11, 3.144, 0.063, 0.029, 4);
  j.block(hunter, 0, 0.134, -0.103, 3.496, 0.07, 2.748, 4);
  j.block(0xcb6832, 0, 0.178, 0.152, 2.282, 0.036, 2.052, 8);
  j.padded(mint, 0.326, 0.225, -0.262, 1.064, 0.176, 1.719, 0.071, 0.047, 4);
  for (let i = 0; i < 9; i++) {
    j.padded(i % 2 ? 0x338e83 : 0x419587, 0.321, 0.362, 0.626 - 0.154 * i, 1.024, 0.238, 0.188, 0.087, 0.031);
  }
  j.padded(ivory, 0.33, 0.396, -0.793, 0.962, 0.241, 0.496, 0.113, 0.044, 9);
  for (const sign of sides) {
    fabric(j, sign);
    const a = sign * 1.713;
    j.beam(walnut, [a, 0.015, 1.356], [0, 2.498, 1.356], 0.084, 0.092);
    j.beam(walnut, [a, 0.015, -1.373], [0, 2.498, -1.373], 0.084, 0.092);
    j.facet(
      0xc97732,
      4,
      [
        [0, 2.42, -1.379],
        [a, 0.084, -1.379],
        [0, 0.084, -1.379],
      ],
      [0.686, 0.437, 0.426],
    );
    j.facet(
      0xee8744,
      4,
      [
        [0, 2.49, 1.367],
        [a, 0.04, 1.367],
        [sign * 1.38, 0.054, 1.467],
        [sign * 0.822, 1.059, 1.567],
      ],
      [0.691, 0.823, 1.133, 1],
    );
    j.beam(linseed, [0, 2.406, 1.401], [sign * 0.852, 1.091, 1.595], 0.126, 0.134, 4);
    j.beam(canvas, [sign * 0.852, 1.091, 1.595], [sign * 1.29, 0.138, 1.52], 0.211, 0.219, 4);
    j.beam(hunter, [sign * 0.891, 1.107, 1.687], [sign * 1.142, 1.09, 1.418], 0.103, 0.091, 4);
    j.beam(dark, [sign * 1.647, 0, 1.563], [sign * 1.676, 0.275, 1.543], 0.114);
  }
  j.beam(hunter, [0, 2.567, -1.842], [0, 2.567, 1.899], 0.089, 0.1, 5);
  j.beam(walnut, [0, 2.499, -1.432], [0, 0.102, -1.397], 0.103);
  j.beam(walnut, [0, 2.538, -1.774], [0, 3.034, -1.774], 0.042);
  j.facet(scarlet, 4, [
    [0, 2.67, -1.773],
    [0, 3.042, -1.773],
    [0.694, 2.816, -1.697],
  ]);
  const cord = (u: number): XYZ => [(u - 0.5) * 2.133, 1.904 - 0.13 * sin(PI * u), 1.706];
  for (let i = 0; i < 7; i++) {
    const a = i / 7,
      b = (i + 1) / 7;
    const c = cord((i + 0.5) / 7);
    c[1] -= 0.278;
    j.beam(ivory, cord(a), cord(b), 0.016);
    j.facet([mint, scarlet, ivory][i % 3]!, 4, [cord(a + 0.011), cord(b - 0.011), c]);
    if (i === 3) paw(g, c[0], c[1] + 0.164, c[2] + 0.025, 0.163, ivory);
  }
  campLight(j, 0.997, 1.661);
  j.finish(g);
  const can = group(g, 1.463, 0.25, 1.296, 0.024);
  part(can, 'cylinder', hunter, 0, 0, 0, 0.368, 0.429, 0.362);
  part(can, 'cylinder', brass, 0, 0.222, 0, 0.383, 0.059, 0.386);
  part(can, 'ball', dark, 0, 0.275, 0, 0.129, 0.117, 0.127);
  part(can, 'ring', dark, 0.181, 0.036, 0, 0.308, 0.266, 1.14);
}
