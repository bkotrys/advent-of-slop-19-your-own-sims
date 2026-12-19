import { part, group, type Group } from '../sculpt.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { Sprigs } from './sprigs.ts';
import { brass, ivory, mint, scarlet, sides, walnut, dark, paw } from './facade.ts';
import { seeded } from '../town.ts';
import { cityBalloons } from '../outdoors.ts';
const { PI, cos, sin } = Math;
const tau = 2 * PI;
const sky = 0x5391b9,
  iron = 0x253e4a,
  cream = 0xfff9df,
  raspberry = 0xdf4752,
  clay = 0xbc4432;
export function windmill(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [2.324, 0.02, walnut],
      [2.429, 0.204, dark],
      [2.304, 0.429, walnut],
      [2.241, 0.471, 0xbc845c],
      [1.693, 4.997, ivory],
      [1.791, 5.103, 0xe9a46e],
      [1.874, 5.146, walnut],
    ],
    0,
    18,
  );
  for (let i = 0; i < 13; i++) {
    const a = (tau * i) / 13;
    j.place(0, 0, 0, a, () => {
      j.beam(0xf3c89d, [0, 0.519, 2.214], [0, 5.054, 1.676], 0.078, 0.116);
      j.block(walnut, 0, 2.814, 2.099, 0.071, 0.586, 0.084);
    });
  }
  j.lathe(
    0,
    0,
    0,
    [
      [1.81, 5.087, dark],
      [2.016, 5.249, clay],
      [2.051, 5.348, scarlet],
      [1.952, 5.379, clay],
      [1.729, 5.99, scarlet],
      [1.732, 6.12, clay],
      [1.221, 6.561, scarlet],
      [1.16, 6.671, clay],
      [0.14, 7.166, scarlet],
      [0, 7.313, brass],
    ],
    2,
    24,
  );
  j.block(walnut, 0, 1.131, 2.16, 1.373, 1.843, 0.131);
  j.block(0x48979a, 0, 1.181, 2.249, 1.122, 1.661, 0.083);
  for (const sign of sides)
    j.beam(ivory, [sign * 0.476, 0.451, 2.297], [-sign * 0.476, 1.916, 2.297], 0.136, 0.069);
  j.block(dark, 0, 2.109, 2.21, 1.428, 0.108, 0.249);
  for (const yaw of [-1.57, 0, 1.57, 3.142])
    j.place(0, 0, 0, yaw, () => {
      j.block(walnut, 0, 3.848, 1.894, 0.963, 1.211, 0.162);
      j.block(0x6bb2b4, 0, 3.862, 1.957, 0.844, 1.046, 0.151, 3);
      j.block(ivory, 0, 3.855, 2.071, 0.063, 1.082, 0.071);
      j.block(ivory, 0, 3.855, 2.074, 0.909, 0.082, 0.071);
      j.block(walnut, 0, 3.207, 1.996, 1.106, 0.108, 0.438);
    });
  j.finish(g);
  const blades = group(g, 0, 5.17, 2.661);
  const rotor = new Joinery();
  for (let side = 0; side < 4; side++) {
    rotor.place(
      0,
      0,
      0,
      0,
      () => {
        rotor.block(walnut, 0, 2.184, 0, 0.181, 4.311, 0.128);
        rotor.block(dark, 0.881, 2.658, -0.007, 0.086, 3.287, 0.081);
        rotor.block(ivory, 0.433, 2.698, 0.018, 0.821, 3.131, 0.047, 4);
        rotor.block(scarlet, 0.45, 4.003, 0.036, 0.822, 0.445, 0.069, 4);
        for (let k = 0; k < 8; k++) rotor.block(0xd19a5e, 0.446, 1.138 + 0.445 * k, 0.074, 1, 0.069, 0.083);
      },
      0,
      side * PI * 0.5,
    );
  }
  rotor.finish(blades).userData.motion = 'windmill';
  part(g, 'cylinder', dark, 0, 5.17, 2.248, 0.569, 0.992, 0.569, PI * 0.5);
  part(g, 'ball', brass, 0, 5.17, 2.789, 0.391, 0.393, 0.383);
}
export function paddock(g: Group, len: number) {
  const j = new Joinery();
  const n = Math.ceil(len / 2.366);
  for (let i = 0; i <= n; i++) {
    const x = len * (i / n - 0.5);
    j.block(walnut, x, 0.558, 0, 0.184, 1.114, 0.199);
    j.block(0xdf9d55, x, 1.101, 0, 0.218, 0.088, 0.231);
    for (const z of [0.122, -0.122]) j.block(iron, x, 0.946, z, 0.063, 0.071, 0.022, 5);
  }
  for (let k = 0; k < 2; k++) {
    j.block(0xcc804d, 0, 0.472 + 0.463 * k, 0, len, 0.174, 0.15);
    j.block(0xeeb26e, 0, 0.554 + 0.463 * k, 0, len, 0.031, 0.168);
  }
  j.finish(g);
}
export function hay(g: Group) {
  const j = new Joinery();
  for (let i = 0; i < 3; i++) {
    const x = i === 2 ? 0 : (i - 0.5) * 1.58,
      y = i === 2 ? 1.286 : 0.453;
    j.padded(0xd8952d, x, y, 0, 1.624, 0.873, 1.25, 0.126, 0.024, 10);
    for (let k = -2; k <= 2; k++)
      j.block(k % 2 ? 0xe9b337 : 0xebbb52, x, y + k * 0.146, 0, 1.581, 0.124, 1.271, 10);
    for (const s of sides) j.padded(0xa3672c, x + s * 0.441, y, 0, 0.087, 0.917, 1.318, 0.038, 0, 4);
  }
  j.finish(g);
}
export function hotAir(g: Group) {
  const i = cityBalloons.findIndex(([x]) => Math.abs(g.position.x - 61 - x) < 0.05);
  const scale = cityBalloons[i]![2];
  const j = new Joinery();
  const bank = [
    [scarlet, 0xf26445, 0xffac43, cream],
    [mint, 0x52aca1, 0x57caba, ivory],
    [0x785498, 0x9d75c1, 0xe68493, ivory],
  ][i]!;
  j.padded(0x98603d, 0, 0.682, 0, 2.432, 1.146, 1.996, 0.13, 0, 10);
  for (let k = 0; k < 13; k++)
    j.padded(k % 2 ? 0xc2874a : 0xdfa457, 0, 0.163 + k * 0.087, 0, 2.486, 0.084, 2.043, 0.038, 0, 10);
  j.padded(walnut, 0, 1.286, 0, 2.611, 0.221, 2.208, 0.108, 0, 1);
  j.padded(dark, 0, 1.384, 0, 2.274, 0.061, 1.88, 0.028, 0, 1);
  for (const s of sides)
    for (const d of sides) {
      const foot: XYZ = [s * 1.065, 1.229, d * 0.865];
      j.beam(iron, foot, [s * 0.624, 3.033, d * 0.6], 0.081, 0.084, 5);
      j.beam(0x976440, [s * 1.18, 0.042, d * 0.948], foot, 0.109, 0.106, 4);
      j.beam(dark, [s * 0.621, 2.97, d * 0.597], [s * 1.463, 4.498, d * 1.462], 0.037, 0.039, 4);
    }
  j.lathe(
    0,
    2.849,
    0,
    [
      [0.281, 0, iron],
      [0.309, 0.065, brass],
      [0.321, 0.335, iron],
      [0.267, 0.491, brass],
      [0.091, 0.926, 0xff9812],
      [0, 1.163, cream],
    ],
    6,
    14,
  );
  j.padded(bank[0]!, 0, 0.776, 1.097, 0.661, 0.576, 0.103, 0.051, 0, 4);
  for (const s of sides) j.padded(0xc3986f, s * 0.817, 0.804, 1.037, 0.396, 0.666, 0.388, 0.162, 0.061, 4);
  // Twelve stitched gores form a rippled envelope rather than a sphere.
  const shape = [
    [0.893, 3.12],
    [1.281, 3.521],
    [1.888, 4.246],
    [2.711, 5.54],
    [3.109, 6.565],
    [3.16, 7.328],
    [3.053, 8.34],
    [2.769, 9.054],
    [2.182, 9.776],
    [1.564, 10.204],
    [0.728, 10.49],
    [0.151, 10.624],
    [0, 10.633],
  ];
  const at = (k: number, t: number): XYZ => {
    const a = (tau * k) / 48,
      [r, y] = shape[t]!;
    const puff = 1 + 0.046 * (1 - cos((k * PI) / 2));
    return [r! * cos(a) * puff, y!, r! * sin(a) * puff];
  };
  for (let k = 0; k < 48; k++) {
    const stripe = Math.floor(k / 4) % 2;
    for (let v = 0; v < shape.length - 1; v++) {
      const middle = v === 5 || v === 6;
      const c = v === 0 || v === 10 ? bank[0]! : middle ? bank[2 + stripe]! : bank[stripe]!;
      const a = k % 4 === 0 ? 0.655 : 1.021,
        b = k % 4 === 3 ? 0.648 : 1.062;
      j.facet(c, 4, [at(k, v), at(k, v + 1), at(k + 1, v + 1), at(k + 1, v)], [a, a, b, b]);
    }
  }
  j.finish(g).userData.motion = 'balloon';
  g.scale.setScalar(scale);
}
export function fruitTree(g: Group) {
  const r = seeded(Math.abs(Math.floor(g.position.x * 78 + g.position.z * 47)) + 3);
  const s = new Sprigs(),
    h = 2.215 + r() * 0.481;
  s.rod(0, -0.045, 0, 0.063, h * 0.62, 0.082, 0.226, 0.166, walnut, 0, 0.04, 9);
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6 + r() * 0.611;
    const x = cos(a) * (i === 5 ? 0.09 : 0.746),
      z = sin(a) * (i === 5 ? 0.091 : 0.756);
    const y = h + (i === 5 ? 0.912 : r() * 0.266);
    const c = [0x67963c, 0x559739, 0x6daa3a, 0x81b635][i % 4]!;
    s.rod(0.063, h * 0.492, 0.082, x, y, z, 0.134, 0.082, dark, 0.034, 0.206, 6);
    s.bud(x, y, z, 1.017, 0.956, 0.961, c, 0.219, 0.152, 9, 5);
    for (let j = 0; j < 21; j++) {
      const w = j * 2.399;
      const dy = -0.883 + j * 0.09,
        side = Math.sqrt(1 - dy * dy);
      const u = x + 0.93 * side * cos(w),
        v = z + 0.94 * side * sin(w);
      const yy = y + dy * 0.822;
      s.leaf(u, yy, v, w, 0.319, 0.316 * dy, 0.147, 0.089, j % 2 ? 0x9ec737 : 0x72aa4a, 0.213, 0.318);
      if (j % 5 === 1) {
        const ax = u + 0.143 * cos(w),
          az = v + 0.143 * sin(w);
        s.bud(ax, yy - 0.104, az, 0.161, 0.14, 0.155, i % 2 ? 0xde3231 : 0xef5127, 0.26, 0.064, 7, 5);
        s.leaf(ax, yy + 0.033, az, w + 0.9, 0.159, 0.079, 0.084, 0.071, 0x427b32, 0.236, 0.361);
      }
    }
  }
  g.add(s.mesh(true));
}
export function crate(g: Group) {
  const j = new Joinery();
  for (let i = 0; i < 3; i++)
    for (const s of sides) {
      const y = 0.174 + i * 0.242;
      j.block(i === 1 ? walnut : 0xd08e52, 0, y, s * 0.536, 1.79, 0.208, 0.073);
      j.block(i === 1 ? walnut : 0xd08e52, s * 0.813, y, 0, 0.107, 0.208, 1.036);
      j.block(dark, s * 0.713, 0.436, s * 0.436, 0.132, 0.832, 0.126);
    }
  j.block(walnut, 0, 0.541, 0, 1.619, 0.122, 1.082);
  j.block(scarlet, 0, 0.466, 0.611, 0.539, 0.429, 0.073);
  paw(g, 0, 0.451, 0.67, 0.324, ivory);
  j.finish(g);
  const s = new Sprigs();
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 3; k++) {
      const x = (i - 2) * 0.314,
        z = (k - 1) * 0.324;
      const y = i === 0 || i === 4 ? 0.726 : 0.788;
      s.bud(x, y, z, 0.157, 0.151, 0.157, (i + k) % 3 ? 0xff4924 : 0xf5b52c, 0.01, 0.054, 8, 6);
      s.rod(x, y + 0.122, z, x + 0.022, y + 0.188, z, 0.014, 0.011, dark);
      s.leaf(x, y + 0.184, z, (i + 2 * k) * 2.399, 0.143, 0.044, 0.068, 0.071, 0x6c9a32, 0, 0.033);
    }
  g.add(s.mesh(true));
}
export function throwing(g: Group) {
  const j = new Joinery();
  for (const x of [-0.94, 0.94]) {
    j.block(iron, x, 0.884, 0, 0.117, 1.763, 0.132, 5);
    j.block(iron, x, 0.077, 0, 0.276, 0.153, 0.763, 5);
    j.block(brass, x, 1.725, 0, 0.126, 0.053, 0.141, 5);
  }
  for (let k = 0; k < 2; k++) {
    const y = 0.253 + 0.789 * k;
    j.padded(iron, 0, y, 0, 2.079, 0.077, 0.641, 0.036, 0, 5);
    for (let i = 0; i < 3; i++) {
      const hue = [0x37bba1, 0xf15341, 0xffc124, 0x5388cb, 0xfa6b91, 0x8252a4][k * 3 + i]!;
      j.place(
        (i - 1) * 0.593,
        y + 0.337,
        0,
        0,
        () => {
          j.lathe(
            0,
            0,
            0,
            [
              [0.212, -0.037, ivory],
              [0.267, -0.05, hue],
              [0.291, -0.018, hue],
              [0.289, 0.019, hue],
              [0.247, 0.034, hue],
              [0.224, 0.043, cream],
              [0.212, 0.049, hue],
              [0.078, 0.064, hue],
              [0, 0.076, cream],
            ],
            0,
            18,
          );
        },
        1.318,
      );
    }
    j.block(0x5782ac, 0, y + 0.147, 0.242, 1.863, 0.066, 0.059, 5);
  }
  j.finish(g);
}
export function beehive(g: Group) {
  const j = new Joinery();
  for (const s of sides) {
    for (const d of sides) j.block(walnut, s * 0.439, 0.327, d * 0.422, 0.123, 0.612, 0.127);
    j.beam(dark, [s * 0.447, 0.221, -0.434], [s * 0.447, 0.483, 0.431], 0.068);
  }
  const blue = g.position.x < -61;
  const hue = blue ? sky : raspberry;
  for (let i = 0; i < 4; i++) {
    const y = 0.549 + i * 0.286;
    j.block([hue, brass, cream, hue][i]!, 0, y, 0, 1.156, 0.289, 1.016);
    j.block(dark, 0, y, 0.517, 0.362, 0.063, 0.029);
    j.block(ivory, 0, y - 0.053, 0.577, 0.517, 0.056, 0.126);
  }
  for (const s of sides) {
    j.facet(cream, 1, [
      [0, 1.982, 0.52 * s],
      [0.552, 1.548, 0.52 * s],
      [-0.552, 1.548, 0.52 * s],
    ]);
    j.beam(hue, [0, 1.957, 0], [0.677 * s, 1.507, 0], 0.119, 1.26);
  }
  j.block(brass, 0, 2.012, 0, 0.104, 0.057, 1.313, 5);
  j.finish(g);
  const p = new Sprigs();
  for (let i = 0; i < 23; i++) {
    const a = 2.3993 * i;
    p.flower(
      1.271 * sin(a),
      0.019,
      1.27 * cos(a),
      0.276 + 0.282 * cos(a * 3.1) ** 2,
      0.129,
      i % 3 ? ivory : 0xffac23,
      a,
      6,
    );
  }
  g.add(p.mesh(true));
}
