import { group, part, bar, type Group } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { Joinery, tint, finish, type XYZ } from './joinery.ts';
import {
  ivory,
  dark,
  brass,
  mint,
  walnut,
  scarlet,
  sides,
  windowFrame,
  vines,
  flowerBox,
  paw,
} from './facade.ts';
import { Sprigs } from './sprigs.ts';
const { PI, cos, sin } = Math;
const vanilla = 0xfff6d5,
  honey = 0xd79250;

// Keep the board direction and width when switching floors. Selecting a
// finish only changes the wood, including the nosing around the porch.
export function parquet(g: Group, floor: number) {
  const palette = [
    [0xebb474, 0xf1c480, 0xf5c990],
    [0xb07858, 0xbf865f, 0xb67e58],
    [0xeedbc0, 0xf9e4c5, 0xf2deb9],
    [0x9bc7bf, 0x90bfb8, 0xa0cec9],
  ][floor]!;
  const j = new Joinery(),
    random = seeded(161);
  const wood = palette[0]!;
  j.block(tint(wood, 0.48), 0, 0.014, -0.79, 14.18, 0.056, 10.01);
  const rows = 27,
    step = 9.699 / rows;
  for (let i = 0; i < rows; i++) {
    const z = -5.709 + (i + 0.5) * step;
    let x = -6.93;
    for (let k = 0; x < 6.929; k++) {
      const left = 6.93 - x;
      const length = k === 0 ? 0.73 + (i % 4) * 0.619 : 2.446 + random() * 1.516;
      const w = left < length + 0.29 ? left : length;
      const c = palette[Math.floor(3 * random())]!;
      j.block(tint(c, 0.953 + 0.102 * random()), x + w * 0.5, 0.047, z, w - 0.014, 0.019, step - 0.012);
      if (random() > 0.393)
        for (const side of sides)
          j.block(tint(c, 0.546), x + 0.046, 0.058, z + side * 0.109, 0.029, 0.003, 0.026, 7);
      x += w;
    }
  }
  for (const s of sides)
    j.place(s * 7.017, 0.043, -0.79, PI * 0.5, () =>
      j.block(tint(wood, 0.771), 0, 0, 0, 9.999, 0.063, 0.193),
    );
  j.block(tint(wood, 0.881), 0, 0.034, 4.104, 14.154, 0.065, 0.247);
  j.block(tint(wood, 0.569), 0, 0.064, 4.036, 14.144, 0.008, 0.025);
  j.block(tint(wood, 1.278), 0, 0.061, 4.179, 14.158, 0.013, 0.024);
  // One continuous checkerboard, clipped to meet the wooden planks in an L.
  function tiles(x1: number, z1: number, x2: number, z2: number) {
    const y = 0.063;
    j.facet(0xffffff, finish.tilework, [
      [x1, y, z1],
      [x1, y, z2],
      [x2, y, z2],
      [x2, y, z1],
    ]);
  }
  tiles(0.898, -5.653, 6.921, -2.841);
  tiles(4.899, -2.841, 6.921, -0.251);
  for (const [x, z, w, d] of [
    [0.897, -4.194, 0.047, 2.77],
    [2.927, -2.834, 4.115, 0.056],
    [4.896, -1.546, 0.067, 2.604],
    [5.917, -0.255, 2.111, 0.05],
  ] as const) {
    j.block(0xc18450, x, 0.063, z, w, 0.012, d, 5);
  }
  // Woven runner and a pair of boot-shaped paw prints at the door.
  j.block(0x875334, 0, 0.066, 3.586, 2.187, 0.018, 0.708, 10);
  j.block(0xd09750, 0, 0.076, 3.586, 2.091, 0.011, 0.619, 10);
  for (const s of sides) {
    const p = paw(g, s * 0.249, 0.087, 3.572 - s * 0.053, 0.361, 0x87502c);
    p.rotation.order = 'YXZ';
    p.rotation.x = -PI * 0.5;
    p.rotation.y = s * 0.416;
    for (const n of [0, 0.064]) {
      j.block(0x975932, s * (0.933 - n), 0.084, 3.586, 0.039, 0.006, 0.617, 10);
    }
  }
  j.finish(g);
}

function curtains(j: Joinery, g: Group, x: number, color: number) {
  const rodY = 3.352,
    z = 0.503;
  bar(g, dark, x - 1.534, rodY, z, x + 1.534, rodY, z, 0.051);
  for (const s of sides) {
    const sign = s;
    part(g, 'ball', brass, x + s * 1.564, rodY, z, 0.151, 0.146, 0.148);
    bar(g, walnut, x + s * 1.364, rodY, 0.096, x + s * 1.364, rodY, z, 0.07);
    for (let i = 0; i < 6; i++)
      part(g, 'ring', brass, x + s * (0.667 + 0.15 * i), rodY, z, 0.133, 0.154, 0.156, 0, PI * 0.5);
    function fold(u: number, t: number): XYZ {
      const swing = 0.5 + 0.5 * cos(u * PI * 8.39 + 0.718 * t);
      const gather = Math.max(0, 1 - Math.abs(t - 0.671) * 2.319);
      const inside = 0.481 + 0.598 * sin(t * 2.345) + 0.027 * swing;
      const width = 0.931 - 0.566 * sin(t * 2.441) - 0.115 * gather;
      const side = inside + width * u + 0.116 * gather;
      return [
        x + sign * side,
        3.302 - 1.999 * t - 0.06 * t * t * swing - 0.041 * sin(2 * t) * sin(u * PI),
        z + 0.099 * swing + 0.102 * sin(2 * PI * t) + 0.026 * t,
      ];
    }
    const bands = [
      0, 0.03, 0.063, 0.173, 0.287, 0.381, 0.497, 0.58, 0.624, 0.651, 0.68, 0.691, 0.739, 0.848, 0.96, 0.985,
      1,
    ];
    const n = 28;
    for (let f = 1; f < bands.length; f++) {
      const a = bands[f - 1]!,
        b = bands[f]!;
      for (let k = 0; k < n; k++) {
        const d = k / n,
          e = (k + 1) / n;
        const c = f === 10 ? brass : f === 9 || f === 11 || f === 15 || f === 1 || k === 0 ? ivory : color;
        const shade = (u: number) => 0.876 + 0.193 * cos(u * PI * 8.39 + 0.718 * a);
        j.facet(
          c,
          4,
          [fold(d, a), fold(d, b), fold(e, b), fold(e, a)],
          [shade(d), shade(d), shade(e), shade(e)],
        );
      }
    }
    const [tx, ty, tz] = fold(0.536, 0.674);
    bar(g, brass, tx, ty, tz + 0.089, tx - s * 0.072, ty - 0.226, tz + 0.118, 0.029);
    part(g, 'ball', brass, tx - 0.072 * s, ty - 0.236, tz + 0.12, 0.091, 0.092, 0.093);
    part(g, 'cone', brass, tx - 0.072 * s, ty - 0.311, tz + 0.12, 0.128, 0.176, 0.122);
  }
}
function picture(j: Joinery, g: Group, x: number, y: number) {
  const z = 0.227;
  const frame = (color: number, w: number, h: number, depth: number) =>
    j.block(color, x, y, z + depth, w, h, 0.073, 1);
  frame(walnut, 1.587, 1.286, -0.053);
  frame(brass, 1.444, 1.157, -0.012);
  frame(vanilla, 1.397, 1.109, 0.021);
  frame(0x77cabc, 1.247, 0.941, 0.039);
  // A miniature landscape painted on a few flat planes, with a pair of
  // silhouettes and the same lake that is visible from town.
  const scene = group(g, x, y, z + 0.089);
  part(scene, 'cylinder', 0xffe379, 0.274, 0.197, 0, 0.311, 0.018, 0.314, PI * 0.5);
  for (const [u, v, r, ink] of [
    [-0.36, 0.23, 0.141, 0xfffcdd],
    [-0.196, 0.201, 0.103, vanilla],
    [0.063, 0.341, 0.066, vanilla],
  ] as const)
    part(scene, 'ball', ink, u, v, -0.002, r * 1.963, r * 0.76, 0.019);
  const contour = (c: number, row: number[], dz: number) => {
    for (let k = 1; k < row.length; k++) {
      const l = x - 0.619 + ((k - 1) * 1.238) / (row.length - 1),
        r = x - 0.619 + (k * 1.238) / (row.length - 1),
        d = z + 0.089 + dz;
      j.facet(c, 0, [
        [l, y - 0.468, d],
        [r, y - 0.468, d],
        [r, y + row[k]!, d],
        [l, y + row[k - 1]!, d],
      ]);
    }
  };
  contour(0x438079, [0.066, 0.136, 0.038, 0.203, 0.044, 0.053, -0.067, 0.106, 0.024], 0.018);
  contour(0x357169, [-0.09, 0.033, -0.006, -0.066, -0.166, -0.098, 0.041], 0.028);
  contour(0x7ab5ad, [-0.111, -0.141, -0.105], 0.037);
  contour(0x647735, [-0.317, -0.214, -0.239, -0.31, -0.381], 0.043);
  for (const [u, w] of [
    [0.334, 0.184],
    [0.474, 0.096],
    [0.231, 0.194],
  ] as const) {
    part(scene, 'box', vanilla, u, -0.182 - u * 0.101, 0.041, w, 0.014, 0.014);
  }
  for (const u of [-0.533, -0.424, 0.519]) {
    const h = u < -0.51 ? 0.376 : 0.283;
    for (let k = 0; k < 3; k++) {
      const w = 0.074 - k * 0.012,
        t = y - 0.129 + 0.078 * k,
        d = z + 0.133;
      j.facet(0x204c3c, 0, [
        [x + u - w, t, d],
        [x + u + w, t, d],
        [x + u, t + h * 0.549, d],
      ]);
    }
  }
  for (const [u, scale] of [
    [-0.121, 1],
    [0.126, 0.816],
  ] as const) {
    const dog = group(scene, u, -0.231, 0.079);
    dog.scale.setScalar(scale);
    const c = u < 0 ? 0x3e3029 : 0xba6333;
    part(dog, 'ball', c, 0, 0.101, 0, 0.155, 0.224, 0.029);
    part(dog, 'ball', c, 0, 0.252, 0, 0.174, 0.159, 0.024);
    for (const s of sides)
      part(dog, 'cone', c, s * 0.053, 0.328, 0.001, 0.083, 0.101, 0.027, 0, 0, -s * 0.327);
    part(dog, 'soft', c, -0.097, 0.029, 0.003, 0.167, 0.044, 0.041, 0, 0, -0.214);
    part(dog, 'box', u < 0 ? scarlet : brass, 0, 0.183, 0.022, 0.129, 0.027, 0.014);
  }
  for (const s of sides)
    j.beam(brass, [x, y + 0.818, 0.134], [x + s * 0.439, y + 0.599, 0.147], 0.022, 0.023, 5);
  part(g, 'ball', brass, x, y + 0.831, 0.154, 0.092, 0.091, 0.081);
}
function panel(j: Joinery, w: number, h: number) {
  j.block(0xd89a62, 0, h * 0.5, 0.127, w, h, 0.085);
  const n = Math.floor(w / 0.519);
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5);
    j.block(i % 2 ? 0xf5c480 : 0xedb979, x, h * 0.5, 0.156, w / n - 0.016, h - 0.085, 0.076);
    j.block(0xffdb9c, x - (w / n) * 0.419, h * 0.5, 0.199, 0.021, h - 0.129, 0.013);
  }
  j.block(walnut, 0, 0.126, 0.184, w + 0.008, 0.177, 0.104);
  j.block(0xf6c48f, 0, 0.241, 0.193, w + 0.05, 0.044, 0.102);
  j.block(honey, 0, h - 0.097, 0.171, w + 0.076, 0.089, 0.136);
  j.block(walnut, 0, h, 0.17, w + 0.079, 0.109, 0.177);
  j.block(0xf5b373, 0, h + 0.053, 0.191, w + 0.083, 0.028, 0.177);
}
export function sideWall(g: Group) {
  const j = new Joinery();
  j.block(0xffdfad, 0, 0.419, 0, 0.273, 0.839, 9.787, 0);
  for (const s of sides) j.place(0, 0, 0.003, PI * s * 0.5, () => panel(j, 9.628, 0.794));
  j.block(walnut, 0, 0.873, 0, 0.519, 0.113, 9.853);
  j.block(honey, 0, 0.928, 0, 0.536, 0.063, 9.884);
  for (const s of sides) {
    j.block(walnut, 0, 0.553, s * 4.639, 0.491, 1.102, 0.479);
    j.block(honey, 0, 1.079, s * 4.639, 0.551, 0.109, 0.558);
    j.block(0xffdc9e, 0, 1.017, s * 4.639, 0.526, 0.046, 0.528);
    part(g, 'ball', brass, 0, 1.142, s * 4.639, 0.187, 0.178, 0.189);
  }
  j.finish(g);
}
export function backWall(g: Group) {
  const j = new Joinery();
  j.block(0xffdfb1, 0, 1.775, 0, 14, 3.549, 0.245, 11);
  panel(j, 14, 1.007);
  for (const [y, c, h, d] of [
    [3.46, honey, 0.173, 0.383],
    [3.396, ivory, 0.072, 0.399],
    [3.581, walnut, 0.142, 0.459],
    [3.656, honey, 0.036, 0.492],
  ] as const)
    j.block(c, 0, y, 0, 14.181, h, d);
  for (const x of [-2.3, 2.84]) {
    windowFrame(j, x, 1.296, 0.108, 2.387, 1.837, { trim: vanilla, frame: 0.083 });
    curtains(j, g, x, x < 0 ? 0xc86149 : 0x479886);
  }
  picture(j, g, 0.265, 2.272);
  const v = new Sprigs(),
    outer = group(g, 0, 0, 0, PI);
  j.place(0, 0, 0, PI, () => {
    for (let i = 0; i < 11; i++)
      j.block(i % 2 ? 0xefaa78 : 0xf2b27d, 0, 0.313 + i * 0.29, 0.131, 13.964, 0.274, 0.063);
    j.block(dark, 0, 0.225, 0.143, 14.031, 0.382, 0.121, 7);
    j.block(honey, 0, 0.37, 0.183, 14.106, 0.151, 0.124);
    for (const x of [2.3, -2.84]) {
      windowFrame(j, x, 1.273, 0.156, 2.318, 1.821, { trim: vanilla, shutters: mint, frame: 0.089 });
      flowerBox(j, v, x, 1.049, 0.453, 2.391, x < 0 ? scarlet : mint);
    }
    for (const s of sides) {
      j.block(walnut, s * 6.867, 1.764, 0.187, 0.281, 3.417, 0.181);
      vines(v, s * 6.124, 3.288, 0.237, 1.359, s > 0 ? 556 : 333);
    }
    vines(v, 0, 3.214, 0.274, 1.011, 523);
  });
  outer.add(v.mesh(true));
  j.finish(g);
}
