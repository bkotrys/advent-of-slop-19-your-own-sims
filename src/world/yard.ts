import { part, bar, type Group } from '../sculpt.ts';
import { benchTop } from '../rest.ts';
import { seeded } from '../town.ts';
import { Joinery, tint, type XYZ } from './joinery.ts';
import { ivory, dark, brass, mint, scarlet, sides, walnut, paw, heart } from './facade.ts';
import { Sprigs } from './sprigs.ts';
const { PI, cos, sin } = Math;
const iron = 0x284f49,
  blue = 0x285461,
  black = 0x2d3e42,
  honey = 0xcb7842;
const shades = [0xc9753c, 0xd78c4a, 0xe49d51, 0xdb8a42];
export function bench(g: Group) {
  const j = new Joinery();
  const top = benchTop;
  for (const s of sides) {
    const x = s * 1.192;
    for (const k of sides) {
      j.beam(iron, [x, 0.096, k * 0.361], [x, top - 0.125, k * 0.196], 0.119, 0.116, 5);
      j.block(black, x, 0.075, k * 0.367, 0.187, 0.143, 0.242, 5);
      j.block(brass, x, 0.149, k * 0.332, 0.141, 0.032, 0.146, 5);
    }
    j.block(iron, x, top - 0.149, 0, 0.142, 0.159, 1.008, 5);
    j.beam(iron, [x, top - 0.22, -0.369], [x, 1.643, -0.553], 0.091, 0.122, 5);
    j.beam(iron, [0, 0.352, 0], [x, top - 0.21, 0], 0.066, 0.062, 5);
    j.place(s * 1.376, 0.829, 0.021, PI * 0.5, () => {
      j.arch(iron, 0, 0, 0, 0.417, 0.33, 0.06, 0.064, 5);
    });
    j.block(iron, x, 0.358, 0, 0.146, 0.094, 0.534, 5);
    j.padded(honey, s * 1.373, 1.163, -0.001, 0.171, 0.087, 0.705, 0.041, 0, 1);
    part(g, 'ball', brass, x, 1.663, -0.551, 0.123, 0.119, 0.133);
    for (let k = 0; k < 5; k++)
      part(g, 'ball', dark, x, top + 0.011, -0.361 + k * 0.189, 0.051, 0.023, 0.052);
  }
  j.block(iron, 0, 0.345, 0, 2.496, 0.077, 0.081, 5);
  for (let k = 0; k < 5; k++) {
    const c = shades[k % 4]!;
    j.block(c, 0, top - 0.063 + 0.008 * Math.abs(k - 2), -0.361 + k * 0.189, 3.126, 0.103, 0.179);
    j.block(
      tint(c, 1.189),
      0,
      top - 0.018 + 0.008 * Math.abs(k - 2),
      -0.277 + k * 0.189,
      3.129,
      0.018,
      0.026,
    );
  }
  j.place(
    0,
    top,
    -0.352,
    0,
    () => {
      for (let k = 0; k < 3; k++) {
        const c = shades[k]!;
        const y = 0.246 + k * 0.241;
        j.block(c, 0, y, 0, 3.172, 0.208, 0.089);
        j.block(tint(c, 1.211), 0, y + 0.088, 0.044, 3.16, 0.031, 0.023);
        for (const s of sides) j.block(black, s * 1.19, y, 0.047, 0.046, 0.048, 0.032, 5);
      }
    },
    -0.177,
  );
  j.block(iron, 0, 1.283, -0.379, 0.431, 0.223, 0.052, 5);
  paw(g, 0, 1.286, -0.341, 0.207, brass);
  j.finish(g);
}
export function mailbox(g: Group) {
  const j = new Joinery();
  j.block(iron, 0, 0.213, 0.012, 0.318, 0.438, 0.319, 5);
  j.block(walnut, 0, 0.74, 0.012, 0.199, 1.479, 0.213);
  j.block(iron, 0, 0.472, 0.014, 0.262, 0.064, 0.271, 5);
  j.block(walnut, 0, 1.211, 0.062, 0.741, 0.121, 1.066);
  j.beam(honey, [0, 0.792, 0.094], [0, 1.164, 0.448], 0.099, 0.136);
  j.block(0x9b4436, 0, 1.436, 0.019, 0.676, 0.371, 0.888, 5);
  j.block(scarlet, 0, 1.473, 0.012, 0.696, 0.357, 0.86, 5);
  j.arch(scarlet, 0, 1.642, 0.007, 0.346, 0.303, 0.066, 0.879, 5);
  for (const s of sides) {
    const z = 0.007 + s * 0.457;
    j.block(scarlet, 0, 1.471, z, 0.609, 0.376, 0.052, 5);
    j.fan(0xe45b3a, 0, 1.633, z, 0.313, 0.283, 5);
    j.arch(0xf79a52, 0, 1.637, z, 0.334, 0.296, 0.049, 0.107, 5);
    for (const k of sides) j.block(0xf79a52, k * 0.316, 1.447, z, 0.036, 0.392, 0.082, 5);
  }
  j.block(black, 0, 1.621, 0.503, 0.479, 0.081, 0.031, 5);
  j.block(dark, 0, 1.726, 0.51, 0.157, 0.046, 0.069, 5);
  j.block(ivory, 0.031, 1.561, 0.546, 0.323, 0.162, 0.024, 0);
  for (const s of sides)
    j.beam(0xdd9155, [0.031, 1.524, 0.563], [0.032 + s * 0.144, 1.629, 0.563], 0.016, 0.016, 0);
  heart(g, 0.027, 1.546, 0.571, 0.069, scarlet);
  j.block(brass, 0.392, 1.862, 0.147, 0.05, 0.582, 0.066, 5);
  j.block(0xf5c354, 0.393, 2.053, 0.258, 0.063, 0.193, 0.275, 5);
  part(g, 'cylinder', dark, 0.371, 1.574, 0.149, 0.124, 0.139, 0.124, 0, 0, PI * 0.5);
  const v = new Sprigs();
  for (let i = 0; i < 9; i++) {
    const a = 2.399 * i,
      x = 0.25 * cos(a),
      z = 0.22 * sin(a);
    v.leaf(x, 0.021, z, a, 0.283, 0.239, 0.094, 0.156, 0x679439, 0.016, 0.143);
    if (i % 3 === 0) v.flower(x, 0.021, z, 0.31, 0.088, ivory, a);
  }
  g.add(v.mesh(true));
  j.finish(g);
}
export function fence(g: Group, place: number) {
  const j = new Joinery();
  const c = [0xe8a264, 0xffffd6, 0xfbe9c2, 0xf2f9e3, 0xfff0ce, 0xffe6cd, 0xffdc92, 0xffedc4, 0xe49850][
    place
  ]!;
  const random = seeded(place + 704);
  const v = new Sprigs();
  for (const y of [0.29, 0.742]) j.block(walnut, 0, y, 0, 8.243, 0.166, 0.167);
  for (let i = 0; i < 17; i++) {
    const x = 0.486 * (i - 8);
    const y = 0.866 + 0.09 * cos(i * 0.781);
    const col = tint(c, 0.93 + 0.086 * random());
    j.block(col, x, y * 0.5 + 0.047, 0.116, 0.372, y - 0.082, 0.133);
    j.block(tint(col, 0.812), x - 0.174, y * 0.5, 0.186, 0.021, y - 0.051, 0.012);
    const peak = y + 0.179;
    for (const s of sides) {
      j.facet(col, 1, [
        [x - 0.186, y, 0.119 + s * 0.067],
        [x + 0.186, y, 0.119 + s * 0.067],
        [x, peak, 0.119 + s * 0.067],
      ]);
      j.facet(tint(col, 1.126), 1, [
        [x, peak, 0.052],
        [x, peak, 0.186],
        [x + s * 0.186, y, 0.186],
        [x + s * 0.186, y, 0.052],
      ]);
    }
    for (const h of [0.31, 0.736]) j.block(tint(walnut, 0.671), x, h, 0.186, 0.038, 0.038, 0.019, 5);
    if (random() < 0.527) {
      const seed = random();
      for (let k = 0; k < 6; k++) {
        const a = 2.39 * k + seed;
        const u = x + 0.217 * cos(a),
          z = 0.344 + 0.137 * sin(a);
        v.leaf(
          u,
          0.011,
          z,
          a,
          0.193 + random() * 0.23,
          0.111 + random() * 0.244,
          0.086,
          0.093,
          k % 2 ? 0x479344 : 0x83a339,
          0,
          0.216,
        );
        if (k === 3) v.flower(u, 0.016, z, 0.437, 0.116, i % 2 ? 0xfe763e : ivory, a);
      }
    }
  }
  for (const x of [-4.086, 0, 4.086]) {
    j.block(walnut, x, 0.589, -0.033, 0.259, 1.19, 0.259);
    j.block(0xb46538, x, 1.141, -0.031, 0.333, 0.111, 0.335);
    j.block(ivory, x, 1.236, -0.031, 0.366, 0.092, 0.369);
    part(g, 'ball', honey, x, 1.303, -0.031, 0.21, 0.176, 0.21);
  }
  g.add(v.mesh(true));
  j.finish(g);
}

export function streetLamp(g: Group) {
  const j = new Joinery();
  const c = iron;
  j.lathe(
    0,
    0,
    0,
    [
      [0.274, 0, black],
      [0.293, 0.084, black],
      [0.289, 0.154, c],
      [0.224, 0.183, brass],
      [0.199, 0.321, c],
      [0.177, 0.367, black],
      [0.141, 0.406, c],
      [0.108, 0.514, c],
      [0.112, 0.549, brass],
      [0.078, 0.584, black],
      [0.069, 2.197, c],
      [0.094, 2.236, c],
      [0.094, 2.307, brass],
      [0.151, 2.413, c],
      [0.293, 2.514, c],
      [0.331, 2.603, black],
      [0.303, 2.635, brass],
    ],
    5,
    13,
  );
  j.lathe(
    0,
    2.589,
    0,
    [
      [0.236, 0.015, ivory],
      [0.315, 0.643, 0xffcf72],
    ],
    6,
    6,
  );
  j.lathe(
    0,
    3.2,
    0,
    [
      [0.342, 0, c],
      [0.371, 0.053, brass],
      [0.467, 0.089, blue],
      [0.287, 0.165, c],
      [0.108, 0.334, iron],
      [0.061, 0.381, brass],
      [0, 0.409, iron],
    ],
    5,
    6,
  );
  for (let k = 0; k < 6; k++) {
    const a = (PI * k) / 3;
    j.beam(
      c,
      [0.242 * sin(a), 2.592, 0.242 * cos(a)],
      [0.322 * sin(a), 3.238, 0.322 * cos(a)],
      0.044,
      0.047,
      5,
    );
  }
  part(g, 'ball', brass, 0, 3.622, 0, 0.161, 0.181, 0.164);
  j.finish(g);
}
export function allotment(g: Group) {
  const j = new Joinery();
  j.block(0x653c2d, 0, 0.203, 0, 3.271, 0.402, 1.628, 7);
  const c = 0xe49951;
  for (const s of sides) {
    for (let i = 0; i < 2; i++) {
      const tone = i ? 0xc47138 : walnut;
      j.block(tone, 0, 0.159 + i * 0.199, s * 0.802, 3.383, 0.186, 0.121);
      j.block(tone, s * 1.629, 0.159 + i * 0.199, 0, 0.117, 0.185, 1.688);
    }
    j.block(c, 0, 0.487, s * 0.802, 3.426, 0.073, 0.15);
    j.block(c, s * 1.635, 0.487, 0, 0.151, 0.073, 1.724);
    j.block(honey, s * 0.534, 0.395, 0, 0.067, 0.102, 1.555);
    for (const k of sides) {
      j.block(dark, s * 1.553, 0.302, k * 0.817, 0.157, 0.603, 0.197);
      j.block(honey, s * 1.551, 0.617, k * 0.819, 0.209, 0.081, 0.224);
      for (const y of [0.188, 0.399]) part(g, 'ball', brass, s * 1.552, y, k * 0.917, 0.047, 0.072, 0.044);
    }
  }
  j.block(walnut, 0, 0.418, 0, 3.182, 0.089, 0.057);
  const random = seeded(5492);
  const v = new Sprigs();
  for (let i = 0; i < 117; i++) {
    const x = (random() - 0.5) * 3.073,
      z = (random() - 0.5) * 1.424,
      r = 0.017 + random() * 0.085;
    v.bud(x, 0.403, z, r, 0.038, r * 0.75, [0x905531, 0x6a3f20, 0x935135][i % 3]!, 0, 0.21, 5, 3);
  }
  for (const s of sides) {
    const x = s * 1.367;
    j.block(ivory, x, 0.655, -0.701, 0.066, 0.562, 0.051);
    j.block(0xf7dfae, x, 0.853, -0.709, 0.337, 0.216, 0.037);
    if (s > 0) heart(g, x, 0.854, -0.682, 0.188, scarlet);
    else paw(g, x, 0.854, -0.686, 0.177, mint);
  }
  // Small trowel against the outside edge.
  const a: XYZ = [1.296, 0.219, 0.891],
    b: XYZ = [1.683, 0.694, 0.985];
  bar(g, mint, ...a, ...b, 0.061);
  part(g, 'soft', 0x648887, 1.272, 0.191, 0.944, 0.197, 0.282, 0.043, 0, 0, -0.721);
  part(g, 'cylinder', honey, 1.678, 0.704, 0.982, 0.097, 0.284, 0.107, 0, 0, -0.723);
  g.add(v.mesh(true));
  j.finish(g);
}
