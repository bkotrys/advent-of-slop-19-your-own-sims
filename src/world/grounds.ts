import { part, type Group } from '../sculpt.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { Sprigs } from './sprigs.ts';
import { brass, ivory, mint, scarlet, sides, walnut, paw, bone, vines, lantern } from './facade.ts';
import { seeded } from '../town.ts';
const { PI, cos, sin } = Math,
  tau = 2 * PI;
const sky = 0x44a6da,
  iron = 0x294654,
  coral = 0xec563d,
  sun = 0xffbe29,
  pool = 0x2cb6a6;
export function hedge(g: Group, w: number, d: number) {
  const r = seeded(Math.abs(Math.round(g.position.x * 78 + g.position.z * 223)));
  const s = new Sprigs(),
    l = Math.max(w, d);
  if (w < d) g.rotation.y = PI / 2;
  const n = 19,
    c = r() > 0.48 ? 0x448749 : 0x468942;
  // Clip a length of boxwood to a slightly rounded profile. New shoots
  // are brighter at the tips, and bend without moving the underlying wall.
  const profile = [
    [-0.28, 0.032, -0.72, 0.1, 0.497],
    [-0.377, 0.59, -1, 0, 0.751],
    [-0.351, 1.261, -1, 0.15, 0.977],
    [-0.261, 1.458, -0.5, 0.87, 1.337],
    [0.049, 1.498, 0, 1, 1.466],
    [0.286, 1.457, 0.571, 0.831, 1.343],
    [0.362, 1.269, 1, 0.15, 1],
    [0.379, 0.629, 1, 0, 0.723],
    [0.297, 0.036, 1, -0.11, 0.496],
  ] as const;
  const m = profile.length;
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * l,
      wobble = r() * 0.058;
    for (const [k, [z, y, nz, ny, light]] of profile.entries()) {
      const a = s.vertex(
        x,
        y + wobble,
        z + (r() - 0.53) * 0.054,
        c,
        0.084 * y * y,
        light * (0.816 + 0.27 * r()),
        0,
        ny,
        nz,
      );
      if (i && k) s.quad(a - m - 1, a - m, a, a - 1);
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * l;
    for (let k = 0; k < 11; k++) {
      const side = k % 2 ? 1 : -1,
        top = k > 7;
      const z = top ? r() * 0.58 - 0.29 : 0.314 * side;
      const y = top ? 1.49 : 0.19 + 1.232 * r();
      const tone = y < 0.79 ? 0x4f9851 : r() > 0.4 ? 0x7db432 : 0x90ba43;
      s.leaf(
        x,
        y,
        z,
        side * 1.57 + (r() - 0.5) * 2.354,
        0.134 + r() * 0.115,
        0.189 * r() - 0.065,
        0.086,
        0.049,
        tone,
        0.051,
        0.23,
        0.893,
      );
    }
    if (i % 3 === 0 && r() < 0.44)
      s.flower(x, 1.446, 0.11 * sin(i), 0.123, 0.094, r() < 0.5 ? 0xffdb6a : 0xfff8cd, i * 2.39, 5);
  }
  for (const a of [-1, 1]) {
    const i = a < 0 ? 0 : n * m;
    const k = s.vertex(l * 0.5 * a, 0.784, 0, c, 0.047, 0.823, a, 0, 0);
    for (let j = 0; j < m - 1; j++) s.face(k, i + j + Number(a < 0), i + j + Number(a > 0));
  }
  g.add(s.mesh(true));
}
export function arbour(g: Group) {
  const start = g.position.x > -60,
    j = new Joinery();
  const c = start ? mint : coral;
  for (const a of sides) {
    const x = a * 2.267;
    j.block(c, x, 1.316, 0, 0.264, 2.644, 0.364);
    j.block(ivory, x, 0.222, 0, 0.372, 0.482, 0.455);
    j.block(brass, x, 2.339, 0, 0.32, 0.153, 0.391);
    j.block(brass, x, 0.462, 0, 0.423, 0.078, 0.494);
    j.beam(ivory, [x, 1.943, 0], [x - 0.774 * a, 2.558, 0], 0.111, 0.131);
    part(g, 'ball', brass, x, 2.831, 0, 0.332, 0.352, 0.332);
  }
  j.arch(c, 0, 2.544, 0.186, 2.41, 0.822, 0.21, 0.376);
  j.block(c, 0, 2.589, 0, 5.197, 0.187, 0.412);
  for (const a of sides) {
    j.padded(c, 0, 3.015, a * 0.252, 1.748, 1.161, 0.247, 0.111, 0, 1);
    j.padded(brass, 0, 3.025, a * 0.376, 1.594, 1.033, 0.061, 0.03, 0, 5);
    j.padded(c, 0, 3.025, a * 0.413, 1.471, 0.93, 0.051, 0.023, 0, 1);
    if (start) paw(g, 0, 3.02, a * 0.443, 0.867, ivory);
    else bone(g, 0, 3.025, a * 0.443, 0.934, ivory, 0.27);
  }
  const s = new Sprigs();
  for (let i = 0; i < 32; i++) {
    const a = (PI * i) / 31,
      x = cos(a) * 2.454,
      y = 2.58 + sin(a) * 0.874;
    s.leaf(x, y, 0, 2.399 * i, 0.317, 0.086, 0.175, 0.064, 0x68a743, 0.033, 0.32);
    if (i % 2) s.flower(x, y, 0.031, 0.206, 0.158, i % 3 === 1 ? ivory : start ? 0xffbf25 : 0xe65745, a, 5);
  }
  g.add(s.mesh(true));
  j.finish(g);
}

export const slideTrack = (u: number): XYZ => [-0.989 + u * 3.448, 1.735 - 1.583 * (u * u * (3 - 2 * u)), 0];
export function slide(g: Group) {
  const j = new Joinery();
  for (let k = 0; k < 22; k++) {
    const a = slideTrack(k / 22),
      b = slideTrack((k + 1) / 22);
    j.beam(sun, a, b, 0.146, 1.263, 0);
    for (const side of sides) {
      const f = (t: XYZ): XYZ => [t[0], t[1] + 0.077, t[2] + side * 0.651];
      j.beam(coral, f(a), f(b), 0.398, 0.159, 0);
      j.beam(
        scarlet,
        [a[0], a[1] + 0.266, side * 0.653],
        [b[0], b[1] + 0.266, side * 0.653],
        0.083,
        0.177,
        0,
      );
    }
  }
  j.padded(sun, -1.481, 1.73, 0, 1.056, 0.164, 1.666, 0.072, 0, 0);
  for (const side of sides) {
    const z = side * 0.712;
    for (const x of [-1.904, -1.043]) {
      j.block(pool, x, 1.7, z, 0.154, 3.396, 0.157, 5);
      j.block(iron, x, 0.117, z, 0.206, 0.239, 0.214, 5);
    }
    j.beam(sky, [-2.615, 0.046, z], [-1.954, 1.664, z], 0.12, 0.132, 5);
    j.beam(iron, [1.014, 0.633, z * 0.765], [1.014, 0.063, z * 0.765], 0.151, 0.114, 5);
    for (const k of [-1, 0, 1]) j.block(coral, -1.474 + 0.214 * k, 2.126, z, 0.076, 0.704, 0.094, 5);
    j.padded(sun, -1.472, 2.474, z, 0.856, 0.119, 0.149, 0.046, 0, 0);
    j.beam(side < 0 ? sky : pool, [-1.48, 3.826, 0], [-1.48, 3.21, side * 1.036], 0.144, 1.51);
    j.facet(sun, 1, [
      [-1.48 + side * 0.681, 3.816, 0],
      [-1.48 + side * 0.681, 3.201, -1.041],
      [-1.48 + side * 0.681, 3.201, 1.041],
    ]);
  }
  for (let i = 0; i < 6; i++)
    j.padded(i % 2 ? pool : sky, -2.548 + i * 0.117, 0.196 + i * 0.266, 0, 0.259, 0.122, 1.44, 0.05, 0, 0);
  j.block(sun, -1.48, 3.858, 0, 1.598, 0.118, 0.128);
  paw(g, -1.476, 2.224, 0.824, 0.56, ivory);
  j.finish(g);
}
export function spring(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [1.156, 0.583, iron],
      [1.39, 0.583, sky],
      [1.412, 0.79, pool],
      [1.347, 0.88, sky],
      [1.076, 0.88, sky],
      [1.024, 0.817, sun],
      [1.013, 0.762, iron],
      [0.862, 0.731, 0x28485f],
      [0.491, 0.719, 0x253e55],
      [0.479, 0.724, sun],
      [0.441, 0.719, iron],
      [0, 0.712, iron],
    ],
    0,
    44,
  );
  for (let i = 0; i < 15; i++) {
    j.place(0, 0, 0, (tau * i) / 15, () => {
      if (i % 3 === 0) {
        j.block(iron, 0, 0.354, 1.254, 0.111, 0.697, 0.121, 5);
        j.padded(sky, 0, 0.07, 1.243, 0.266, 0.143, 0.272, 0.062, 0, 0);
      }
      j.padded(i % 3 ? pool : sun, 0, 0.878, 1.226, 0.459, 0.093, 0.26, 0.043, 0, 4);
    });
  }
  paw(g, 0, 0.743, 0, 0.611, sun).rotation.x = -PI * 0.5;
  j.finish(g);
}
const stones = [0xa2968a, 0xb5a798, 0x948e87, 0x9ba093, 0x989d9e, 0x9a9092, 0xa4a69e];
const slate = 0x6a6774,
  cap = 0xcfbc91,
  royal = 0x71488f;
const stone = (r: () => number) => stones[Math.floor(r() * stones.length)]!;
export function tower(g: Group) {
  const high = g.position.x < 61;
  const r = seeded(high ? 5835 : 1963),
    j = new Joinery();
  const levels = high ? 12 : 8;
  const height = levels * 0.449;
  j.lathe(
    0,
    0,
    0,
    [
      [1.946, 0, slate],
      [1.952, 0.266, slate],
      [1.837, 0.472, 0xb2aaa9],
      [1.538, 0.51, slate],
      [1.53, height, slate],
      [1.85, height + 0.283, cap],
      [1.849, height + 0.472, stone(r)],
      [0, height + 0.482, slate],
    ],
    7,
    16,
  );
  for (let i = 0; i < levels; i++)
    for (let k = 0; k < 14; k++) {
      const a = (tau * (k + (i % 2) * 0.5)) / 14;
      const rad = i === 0 ? 1.783 : 1.591 + r() * 0.079;
      const y = 0.2245 + 0.449 * i;
      j.place(0, 0, 0, a, () => {
        j.block(i === 0 ? cap : stone(r), 0, y, rad, 0.754, 0.422, 0.226, 7);
      });
    }
  for (let k = 0; k < 12; k++)
    j.place(0, 0, 0, (tau * k) / 12, () => {
      if (high || k < 4 || k > 7) {
        const h = !high && (k === 3 || k === 8) ? 0.231 : 0.784;
        j.block(stone(r), 0, height + 0.463 + h * 0.5, 1.569, 0.489, h, 0.447, 7);
        j.block(cap, 0, height + 0.474 + h, 1.568, 0.504, 0.126, 0.462, 7);
      }
      if (k % 3 === 0) {
        const y = height - 0.951;
        j.block(slate, 0, y, 1.722, 0.611, 1.293, 0.164, 7);
        j.block(0x282630, 0, y, 1.812, 0.248, 1.107, 0.023, 7);
        j.block(cap, 0, y - 0.636, 1.774, 0.77, 0.13, 0.31, 7);
        j.arch(cap, 0, y + 0.61, 1.838, 0.434, 0.411, 0.166, 0.29, 7, 9);
      }
    });
  const a = height + 0.457;
  if (high) {
    j.lathe(
      0,
      a,
      0,
      [
        [0.09, 0, slate],
        [0.057, 3.586, walnut],
        [0.117, 3.617, brass],
        [0, 3.798, brass],
      ],
      1,
      10,
    );
    for (let i = 0; i < 12; i++) {
      const pt = (t: number, u: number): XYZ => [
        t * 2.03,
        a + 3.475 - u * 1.117 - 0.103 * sin(PI * t),
        0.236 * sin(t * 4.74),
      ];
      const left = i / 12,
        right = (i + 1) / 12;
      for (let k = 0; k < 3; k++) {
        const u = [0, 0.12, 0.88, 1][k]!,
          v = [0, 0.12, 0.88, 1][k + 1]!;
        j.facet(k === 1 ? royal : brass, 4, [pt(left, u), pt(left, v), pt(right, v), pt(right, u)]);
      }
    }
    paw(g, 0.997, a + 2.826, 0.253, 0.738, ivory);
  } else {
    j.lathe(
      0.047,
      a,
      0,
      [
        [0.893, 0, slate],
        [0.822, 0.159, 0x867976],
        [0.521, 0.654, slate],
        [0.229, 0.673, 0x968579],
        [0, 0.742, slate],
      ],
      7,
      8,
    );
  }
  const p = new Sprigs();
  vines(p, 0.697, height + 0.421, 1.609, 1.074, high ? 17189 : 1457);
  for (let k = 0; k < 39; k++) {
    const a = (tau * k) / 39;
    const w = 1.838 + 0.032 * r();
    p.leaf(
      cos(a) * w,
      0.014,
      sin(a) * w,
      a,
      0.282,
      0.237 * r(),
      0.116,
      0.153,
      r() < 0.5 ? 0x628432 : 0x9fb346,
      0.041,
      0.242,
    );
  }
  g.add(p.mesh(true));
  j.finish(g);
}
export function ruinWall(g: Group) {
  const s = g.position.x < 61 ? -1 : 1;
  const rand = seeded(19162 + s);
  const j = new Joinery();
  for (let k = 0; k < 5; k++) {
    const h = k === 0 ? 6 : k === 1 ? 5 : k === 2 ? 5 : 6;
    for (let m = 0; m < h; m++) {
      const x = s * (k - 2) * 0.771,
        y = 0.234 + 0.47 * m;
      j.block(stone(rand), x, y, 0, 0.757, 0.453, 0.943 + 0.044 * rand(), 7);
      if (m === h - 1) {
        j.block(cap, x, y + 0.256, 0, 0.765, 0.092, 1.047, 7);
        if (k === 0 || k === 4) j.block(stone(rand), x, y + 0.461, 0, 0.596, 0.417, 0.857, 7);
      }
    }
  }
  const p = new Sprigs();
  vines(p, 0, 2.38, 0.481, 1.514, 2021 + s);
  g.add(p.mesh(true));
  j.finish(g);
}
export function archway(g: Group) {
  const j = new Joinery();
  const r = seeded(3457);
  for (const a of sides) {
    const x = 1.651 * a;
    for (let i = 0; i < 7; i++)
      j.block(i === 0 || i === 6 ? cap : stone(r), x, 0.232 + 0.45 * i, 0, 0.484, 0.443, 1.094, 7);
    j.block(cap, x, 3.112, 0, 0.656, 0.137, 1.233, 7);
    lantern(g, x, 2.496, 0.539);
    j.block(royal, x, 1.44, 0.568, 0.485, 1.411, 0.038, 4);
    j.facet(royal, 4, [
      [x - 0.242, 0.748, 0.592],
      [x, 0.424, 0.592],
      [x + 0.242, 0.748, 0.592],
    ]);
    j.block(brass, x, 2.097, 0.598, 0.551, 0.084, 0.093, 5);
    paw(g, x, 1.481, 0.608, 0.444, brass);
  }
  j.arch(0xb9ac91, 0, 3.183, 0.536, 1.911, 1.618, 0.483, 1.077, 7, 17);
  for (let i = 0; i < 17; i++) {
    const a = (PI * (i + 0.5)) / 17;
    j.beam(
      i === 8 ? cap : stone(r),
      [1.396 * cos(a), 3.181 + 1.106 * sin(a), 0],
      [1.947 * cos(a), 3.183 + (i === 8 ? 1.792 : 1.644) * sin(a), 0],
      0.212 + 0.057 * sin(a),
      1.122,
      7,
    );
  }
  j.padded(royal, 0, 4.582, 0.584, 1.078, 1.064, 0.207, 0.097, 0, 0);
  paw(g, 0, 4.588, 0.68, 0.886, brass);
  j.finish(g);
}
export function pillar(g: Group) {
  const j = new Joinery();
  const h = g.position.x < 61 ? 1.636 : 2.477;
  j.block(slate, 0, 0.174, 0, 1.2, 0.346, 1.2, 7);
  j.lathe(
    0,
    0.309,
    0,
    [
      [0.543, 0, slate],
      [0.552, 0.127, cap],
      [0.394, 0.283, 0x9b9795],
      [0.384, h, 0xb1a599],
      [0.54, h + 0.119, cap],
      [0, h + 0.205, slate],
    ],
    7,
    10,
  );
  for (let k = 0; k < 10; k++)
    j.place(0, 0, 0, (tau * k) / 10, () =>
      j.block(cap, 0, h * 0.5 + 0.138, 0.377, 0.102, h - 0.271, 0.069, 7),
    );
  j.block(0xa6a09a, 0, h + 0.523, 0, 1.141, 0.215, 1.14, 7);
  const p = new Sprigs();
  vines(p, 0, h + 0.638, 0.584, 0.957, Math.round(h * 472));
  g.add(p.mesh(true));
  j.finish(g);
}
