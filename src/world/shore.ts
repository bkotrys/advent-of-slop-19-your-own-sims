import { group, part, bar, type Group } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { pool } from '../swim.ts';
import { Sprigs } from './sprigs.ts';
import { deck, surface } from './water.ts';

const tau = Math.PI * 2;
const { sin, cos } = Math;
const randomBank = (a: number) => {
  const u = cos(a),
    v = sin(a);
  // Ray intersection with the rounded edge of the shallow shelf.
  let lo = 0,
    hi = 11;
  for (let i = 0; i < 10; i++) {
    const r = (lo + hi) * 0.5;
    const x = r * u,
      z = r * v;
    const dx = Math.abs(x) - 5.62,
      dz = Math.abs(z) - 2.088;
    const width =
      2.034 +
      0.179 * sin(0.79 * x + 1.822 * z) +
      0.117 * sin(2.346 * x + 0.696 * z) +
      0.076 * sin(3.289 * z - 0.278 * x);
    if (Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) > width) hi = r;
    else lo = r;
  }
  return { x: u * lo, z: v * lo };
};
function lily(s: Sprigs, x: number, z: number, r: number, angle: number, petals: number) {
  const y = surface - 0.002 + r * 0.042;
  const count = 21;
  const center = s.vertex(x, y, z, 0x498348);
  for (let j = 0; j <= count; j++) {
    const a = angle + (j / count) * tau * 0.91;
    const f = r * (1 + sin(a * 6) * 0.035);
    const outer = s.vertex(
      x + cos(a) * f,
      y + 0.022 + 0.014 * sin(3 * a),
      z + sin(a) * f * 0.94,
      0x8abc54,
      0.063,
      0.862 + (j % 3) * 0.116,
    );
    if (j) s.face(center, outer, outer - 1);
  }
  if (!petals) return;
  for (let j = 0; j < 12; j++) {
    const a = angle + (j / 12) * tau;
    s.leaf(
      x,
      y + 0.048,
      z,
      a,
      r * (j % 2 ? 0.469 : 0.282),
      r * (j % 2 ? 0.297 : 0.512),
      0.168 * r,
      -0.023,
      j % 3 ? petals : 0xfffbea,
      0.023,
      0.09,
    );
  }
  s.bud(x, y + 0.136, z, r * 0.194, r * 0.186, r * 0.19, 0xffbb29, 0.047, 0, 6, 3);
}

export function shore(g: Group) {
  const s = new Sprigs(),
    random = seeded(191000);
  const c = [0xb69274, 0xad8d76, 0xa59589, 0x827b76, 0xcac1a5];
  for (let i = 0; i < 158; i++) {
    const a = (tau * (i + random())) / 158;
    const o = randomBank(a);
    if (o.z > 0 && Math.abs(o.x + 1) < 1.36) continue;
    const cluster = sin(a * 5) * cos(a * 13) + 0.67 * sin(a * 7);
    const x = o.x + (random() - 0.317) * cos(a) * 0.936;
    const z = o.z + (random() - 0.317) * sin(a) * 0.782;
    const r = (0.061 + random() * 0.146) * (1 + Math.max(0, cluster) * 1.311);
    s.bud(
      x,
      0.052 + r * 0.216,
      z,
      r,
      r * (0.42 + 0.4 * random()),
      r * (0.618 + 0.446 * random()),
      c[i % c.length]!,
      0,
      0.173,
      8,
      4,
    );
    if (cluster < 0.036) continue;
    for (let j = 0; j < 5; j++) {
      const a2 = tau * random(),
        l = 0.27 + random() * 0.42;
      s.leaf(
        x - 0.325 * cos(a),
        0.128,
        z - 0.284 * sin(a),
        a2,
        l * 0.693,
        l * (0.523 + random()),
        l * 0.103,
        l * 0.212,
        j % 2 ? 0x73a336 : 0x569249,
        0,
        l * 0.924,
      );
    }
    if (i % 3 === 0) {
      const h = 0.68 + 0.436 * random();
      const xx = x - 0.269 * cos(a),
        zz = z - 0.25 * sin(a);
      s.rod(xx, 0.113, zz, xx, h, zz, 0.026, 0.014, 0x6a913b, 0, 0.387);
      s.bud(xx, h - 0.142, zz, 0.054, 0.181, 0.054, 0x9a5633, 0.367, 0, 7, 5);
    }
    if (i % 4 === 0) {
      for (let j = 0; j < 3; j++)
        s.flower(
          x + (random() - 0.5) * 0.51,
          0.067,
          z + (random() - 0.5) * 0.51,
          0.384 + random() * 0.358,
          0.139,
          j ? 0xffce36 : 0xfff9c2,
          a + j * 1.615,
        );
    }
  }
  for (const [x, z, r] of [
    [-6.536, -1.821, 0.371],
    [-6.832, -1.344, 0.259],
    [-6.567, -1.023, 0.147],
    [-2.814, -3.418, 0.32],
    [-3.344, -3.347, 0.253],
    [-3.216, -3.018, 0.151],
    [6.63, 1.52, 0.411],
    [6.687, 0.816, 0.281],
    [6.452, 0.49, 0.204],
    [6.154, 1.708, 0.199],
    [0.759, 3.073, 0.367],
    [1.351, 3.062, 0.224],
    [0.616, 3.421, 0.163],
    [3.521, -3.316, 0.291],
    [4.041, -3.241, 0.226],
    [-4.353, 3.197, 0.398],
    [-4.888, 3.269, 0.266],
  ] as const)
    lily(s, x, z, r, random() * tau, r > 0.285 ? (z > 0 ? 0xff9aaa : 0xffd5ec) : 0);
  g.add(s.mesh(true));
}

export function pier(g: Group) {
  const planks = [0xc88456, 0xbe7041, 0xd18d59, 0xb96c47];
  const y = deck - 0.016;
  for (let i = 0; i < 7; i++) {
    const z = 1.293 - 0.369 * i;
    part(g, 'soft', planks[i % 4]!, 0, y - 0.054, z, 2.1, 0.108, 0.352, 0, 0.008 * sin(i * 19));
    for (const s of [-1, 1]) {
      part(g, 'cylinder', 0x704734, s * 0.819, y + 0.003, z, 0.054, 0.012, 0.054);
      part(
        g,
        'ball',
        0xe8a26b,
        s * 0.47 + 0.133 * cos(i),
        y + 0.002,
        z + s * 0.082,
        0.935 - 0.357 * sin(i),
        0.006,
        0.026,
      );
    }
  }
  for (const s of [-1, 1]) {
    part(g, 'box', 0x633f32, 0.841 * s, 0.106, 0.183, 0.118, 0.181, 2.42);
    for (const z of [-0.805, 0.918]) {
      const x = s * 1.019;
      part(g, 'cylinder', 0x895139, x, 0.377, z, 0.219, 0.747, 0.219);
      part(g, 'cylinder', 0xf3bd7a, x, 0.754, z, 0.218, 0.019, 0.218);
      part(g, 'cylinder', 0xbb7650, x, 0.765, z, 0.131, 0.013, 0.131);
      for (let j = 0; j < 3; j++)
        part(g, 'ring', 0xf5dfaa, x, 0.596 + j * 0.032, z, 0.264, 0.264, 0.257, -Math.PI / 2);
    }
    for (let j = 0; j < 8; j++) {
      const z = (v: number) => -0.805 + 1.723 * v;
      const h = (v: number) => 0.629 - 0.216 * sin(Math.PI * v);
      bar(g, 0xffdf9a, s * 1.019, h(j / 8), z(j / 8), s * 1.019, h((j + 1) / 8), z((j + 1) / 8), 0.044);
    }
  }
  const buoy = group(g, 1.218, 0.326, 0.128, Math.PI * 0.5);
  buoy.rotation.z = 0.273;
  part(buoy, 'ring', 0xf65538, 0, 0, 0, 0.841, 0.841, 1.45);
  for (let i = 0; i < 4; i++) {
    const a = (tau * i) / 4;
    part(buoy, 'soft', 0xfff4df, 0.371 * sin(a), 0.371 * cos(a), 0, 0.136, 0.181, 0.187, 0, 0, -a);
  }
}
export function boardHeight(x: number, z: number) {
  if (Math.abs(x + 29.133) < 2.82 && Math.abs(z + 61.589) < 0.68)
    return (
      Math.max(0, Math.min(1, (2.82 - Math.abs(x + 29.133)) / 0.45, (0.68 - Math.abs(z + 61.589)) / 0.32)) *
      0.084
    );
  if (z > 63.98 && Math.abs(x + 61) < 1.674)
    return Math.max(0, Math.min(1, (z - 64.194) / 0.521, (1.67 - Math.abs(x + 61)) / 0.173)) * 0.147;
  const across = Math.abs(x - pool.deck.x);
  return (
    Math.max(0, Math.min(1, (1.24 - across) / 0.307, (25.775 - z) / 0.461, (z - 22.98) / 0.25)) *
    (deck - 0.069)
  );
}
