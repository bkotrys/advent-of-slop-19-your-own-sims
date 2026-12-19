import { sofaTop } from '../rest.ts';
import { group, part, type Group } from '../sculpt.ts';
import { Joinery, tint, finish, type XYZ } from './joinery.ts';
import { ivory, dark, brass, bone, paw, sides } from './facade.ts';

const { PI, sin, cos } = Math;
const vanilla = 0xfff0d7,
  teal = 0x218979,
  gold = 0xf5a639;

function piping(
  j: Joinery,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  r: number,
  c: number,
  thread = 0.026,
) {
  function outline(i: number, k: number): XYZ {
    const a = PI * 0.5 * (i + k / 4);
    const u = i === 0 || i === 3 ? 1 : -1,
      v = i < 2 ? 1 : -1;
    return [x + u * (w * 0.5 - r) + cos(a) * r, y, z + v * (d * 0.5 - r) + sin(a) * r];
  }
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 4; k++) j.beam(c, outline(i, k), outline(i, k + 1), thread, thread, 4);
    j.beam(c, outline(i, 4), outline((i + 1) % 4, 0), thread, thread, 4);
  }
}
function cushion(
  j: Joinery,
  g: Group,
  x: number,
  y: number,
  z: number,
  c: number,
  angle: number,
  pattern: number,
) {
  const turn = -angle * 0.519;
  j.place(
    x,
    y,
    z,
    turn,
    () => {
      j.padded(c, 0, 0, 0, 0.673, 0.654, 0.244, 0.114, 0.071, pattern);
      for (const s of sides) {
        j.block(tint(c, 1.176), s * 0.321, 0, 0, 0.019, 0.443, 0.026);
        j.block(tint(c, 1.176), 0, s * 0.312, 0, 0.431, 0.027, 0.026);
      }
    },
    -0.167,
    angle,
  );
  const a = group(g, x, y, z, turn);
  a.rotation.order = 'YXZ';
  a.rotation.x = -0.167;
  a.rotation.z = angle;
  if (pattern === finish.gingham) {
    for (const u of sides)
      for (const v of sides) part(a, 'ball', ivory, u * 0.259, v * 0.269, 0.013, 0.124, 0.123, 0.123);
  } else {
    part(a, 'ball', teal, 0, 0, 0.181, 0.423, 0.433, 0.075);
    paw(a, 0, -0.013, 0.219, 0.324, ivory);
  }
}

export function seat(g: Group, long: boolean, tone?: number) {
  const j = new Joinery();
  const c = tone ?? teal;
  const w = long ? 3.594 : 1.336;
  const low = tint(c, 0.647),
    bright = tint(c, 1.327);
  for (const s of sides)
    for (const k of sides) {
      const x = s * (w * 0.5 - 0.226);
      j.beam(dark, [x + s * 0.047, 0.031, k * 0.504], [x, 0.38, k * 0.426], 0.126, 0.139);
      part(g, 'cylinder', brass, x + s * 0.036, 0.087, k * 0.496, 0.171, 0.071, 0.172);
    }
  j.padded(low, 0, 0.431, 0, w, 0.381, 1.286, 0.103, 0.015);
  piping(j, 0, 0.477, 0, w + 0.006, 1.307, 0.109, tint(c, 0.927), 0.027);
  j.place(
    0,
    1.021,
    -0.513,
    0,
    () => {
      j.padded(c, 0, 0, 0, w, 1.032, 0.384, 0.156, 0.036, 10);
    },
    -0.156,
  );
  const inner = w - 0.478;
  const n = long ? 3 : 1;
  for (let k = 0; k < n; k++) {
    const x = ((k - (n - 1) * 0.5) * inner) / n;
    const ww = inner / n - 0.011;
    j.padded(bright, x, sofaTop - 0.157, 0.147, ww, 0.287, 1.059, 0.121, 0.023, 10);
    piping(j, x, sofaTop - 0.134, 0.149, ww, 1.056, 0.116, tint(c, 1.814), 0.019);
    j.place(
      x,
      1.136,
      -0.256,
      0,
      () => {
        j.padded(c, 0, 0, 0, ww, 0.816, 0.26, 0.113, 0.043, 9);
      },
      -0.209,
    );
    for (const s of sides) part(g, 'ball', low, x + s * 0.183, 1.178, -0.102, 0.067, 0.067, 0.048);
  }
  for (const s of sides) {
    const x = s * (w * 0.5 - 0.133);
    j.padded(c, x, 0.86, 0.023, 0.319, 0.731, 1.306, 0.123, 0.066, 10);
    j.padded(bright, x, 1.148, 0.019, 0.356, 0.273, 1.316, 0.11, 0.016, 4);
    piping(j, x, 1.16, 0.019, 0.354, 1.315, 0.1, tint(c, 1.722), 0.021);
    for (let i = 0; i < 4; i++) part(g, 'ball', brass, x, 0.654 + i * 0.106, 0.683, 0.043, 0.039, 0.037);
    if (long) cushion(j, g, s * 1.092, 1.107, 0.127, s < 0 ? vanilla : gold, -s * 0.229, s > 0 ? 8 : 4);
  }
  if (!long) {
    j.padded(0xfbc45d, 0, 1.038, -0.015, 0.532, 0.314, 0.265, 0.122, 0.069, 8);
  }
  j.finish(g);
}

export function dogBed(g: Group, tone?: number) {
  const j = new Joinery();
  const c = tone ?? 0x427494,
    soft = tint(c, 1.371);
  j.padded(tint(c, 0.747), 0, 0.136, 0, 2.127, 0.254, 1.587, 0.118, 0.023, 10);
  piping(j, 0, 0.14, 0, 2.121, 1.588, 0.122, soft);
  j.padded(0xffdf9a, 0, 0.237, 0.048, 1.861, 0.133, 1.292, 0.063, 0.029, 9);
  for (const sign of sides) {
    j.padded(c, sign * 0.934, 0.326, 0, 0.329, 0.401, 1.546, 0.148, 0.037, 10);
    j.block(soft, sign * 1.102, 0.343, 0, 0.016, 0.034, 1.294, 4);
    for (let k = 0; k < 11; k++)
      j.block(ivory, sign * 1.116, 0.315, k * 0.108 - 0.534, 0.014, 0.009, 0.057, 4);
  }
  j.padded(soft, 0, 0.397, -0.618, 2.137, 0.448, 0.371, 0.159, 0.036, 10);
  j.padded(c, 0, 0.228, 0.717, 1.893, 0.228, 0.238, 0.094, 0.023, 10);
  j.block(vanilla, 0, 0.235, 0.841, 1.612, 0.021, 0.022, 10);
  for (const s of sides)
    for (let k = 0; k < 5; k++) j.block(soft, s * (0.317 + k * 0.101), 0.197, 0.84, 0.062, 0.013, 0.018, 10);
  j.padded(gold, 0.532, 0.426, -0.241, 0.568, 0.181, 0.361, 0.086, 0.041, 8);
  part(g, 'soft', tint(c, 0.579), 0, 0.201, 0.849, 0.639, 0.198, 0.056);
  bone(g, 0, 0.213, 0.886, 0.447, ivory);
  j.finish(g);
}
function motif(j: Joinery, x: number, y: number, z: number, w: number, h: number, c: number, angle = 0) {
  j.place(x, y, z, angle, () => {
    j.facet(c, 4, [
      [-w, 0, 0],
      [0, 0, h],
      [w, 0, 0],
      [0, 0, -h],
    ]);
  });
}
export function carpet(g: Group, tone?: number) {
  const j = new Joinery(),
    c = tone ?? 0xcb593e,
    shade = tint(c, 0.628);
  const w = tone ? 2.395 : 3.969,
    d = tone ? 1.556 : 4.458;
  const trim = tone ? ivory : 0xffdd9d;
  const y = tone ? 0.018 : 0.062;
  j.block(shade, 0, y - 0.017, 0, w, 0.022, d, 10);
  j.facet(c, 10, [
    [-w * 0.5, y, -d * 0.5],
    [-w * 0.5, y, d * 0.5],
    [w * 0.5, y, d * 0.5],
    [w * 0.5, y, -d * 0.5],
  ]);
  for (const s of sides) {
    for (const [u, l, c2] of [
      [0.06, 0.051, trim],
      [0.121, 0.018, ivory],
      [0.332, 0.079, trim],
      [0.408, 0.03, shade],
    ] as const) {
      j.block(c2, s * (w * 0.5 - u), y + 0.002, 0, l, 0.007, d - 2 * u + 0.007, 4);
      j.block(c2, 0, y + 0.002, s * (d * 0.5 - u), w - 2 * u, 0.007, l, 4);
    }
    const a = Math.floor((d - 0.349) / 0.253),
      b = Math.floor((w - 0.347) / 0.269);
    for (let k = 0; k <= a; k++) {
      const z = (d - 0.46) * (k / a - 0.5);
      motif(j, s * (w * 0.5 - 0.221), y + 0.004, z, 0.064, 0.084, k % 3 ? trim : gold);
    }
    for (let k = 0; k < b; k++) {
      const x = (w - 0.543) * ((k + 0.5) / b - 0.5);
      motif(j, x, y + 0.002, s * (d * 0.5 - 0.221), 0.072, 0.053, k % 3 ? trim : gold);
    }
    const n = Math.floor(w / 0.078);
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5);
      j.beam(
        i % 3 ? ivory : trim,
        [x, y - 0.006, s * d * 0.5],
        [x + 0.032 * cos(i * 13.4), y - 0.014, s * (d * 0.5 + 0.116 + 0.051 * sin(i))],
        0.016,
        0.053,
        10,
      );
    }
  }
  if (!tone) {
    for (const u of sides)
      for (const v of sides) {
        const x = u * 0.989,
          z = v * 1.318;
        motif(j, x, y + 0.002, z, 0.389, 0.39, tint(c, 1.378));
        motif(j, x, y + 0.004, z, 0.346, 0.34, trim);
        motif(j, x, y + 0.006, z, 0.272, 0.261, shade);
        for (const k of [-1, 0, 1, 2]) {
          const a = k * PI * 0.5;
          motif(j, x + 0.119 * cos(a), y + 0.01, z + 0.119 * sin(a), 0.101, 0.065, ivory, a);
        }
      }
    motif(j, 0, y + 0.002, 0, 1.286, 1.529, tint(c, 1.169));
    motif(j, 0, y + 0.004, 0, 1.19, 1.415, c);
    motif(j, 0, y + 0.006, 0, 0.976, 1.177, trim);
    motif(j, 0, y + 0.008, 0, 0.856, 1.039, shade);
  } else {
    for (let i = -1; i <= 1; i++) motif(j, i * 0.39, y + 0.002, 0, 0.137, 0.263, trim);
  }
  j.finish(g);
}
