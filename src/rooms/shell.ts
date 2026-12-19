import { group, part, shadow, bar, type Group } from '../sculpt.ts';
import { Joinery, tint, finish } from '../world/joinery.ts';
import { dark, walnut, brass, ivory, paw, bone, sides, windowFrame, lantern } from '../world/facade.ts';
import { pot } from '../world/housewares.ts';
import { growTree } from '../world/trees.ts';
import { Sprigs } from '../world/sprigs.ts';
import { seeded } from '../town.ts';
import { halfWidth as W, halfDepth as D, rooms, type Venue } from './layout.ts';

const { PI, sin, cos } = Math;
export const linen = 0xfff8de,
  sand = 0xe6b37b,
  steel = 0x5b7474;
const schemes = {
  3: { wall: 0xe6fff6, trim: 0x337f88, accent: 0xe9615c, base: 0xaccecb, floor: 0xdcf1e8 },
  5: { wall: 0xffe6c6, trim: 0x805183, accent: 0xffc33e, base: 0xb78d9c, floor: 0xf0c491 },
  6: { wall: 0xfcdf9a, trim: 0x318478, accent: 0xe67744, base: 0x72aa77, floor: 0xeeb370 },
  7: { wall: 0xffce98, trim: 0x844332, accent: 0xdf402e, base: 0x448474, floor: 0xd08c51 },
};
export function rug(g: Group, x: number, z: number, w: number, d: number, c: number, accent: number) {
  const a = group(g, x, 0, z);
  const j = new Joinery();
  j.padded(tint(c, 0.6), 0, 0.068, 0, w, 0.034, d, 0.08, 0, 10);
  j.block(c, 0, 0.088, 0, w - 0.048, 0.014, d - 0.048, 10);
  for (const sign of sides) {
    for (let i = 0; i < 2; i++) {
      j.block(accent, 0, 0.1, sign * (d * 0.5 - 0.138 - i * 0.107), w - 0.29, 0.008, 0.032, 4);
      j.block(accent, sign * (w * 0.5 - 0.138 - i * 0.107), 0.1, 0, 0.031, 0.008, d - 0.29, 4);
    }
    const n = Math.floor(d / 0.073);
    for (let k = 0; k < n; k++) {
      const dz = ((k + 0.5) * d) / n - d * 0.5;
      j.beam(
        k % 6 ? accent : c,
        [sign * (w * 0.5 - 0.017), 0.076, dz],
        [sign * (w * 0.5 + 0.086 + 0.061 * sin(k * 2)), 0.071, dz + 0.015 * sin(k * 0.61)],
        0.025,
        0.032,
        4,
      );
    }
  }
  j.finish(a);
}
function porch(g: Group, i: Venue, j: Joinery) {
  const palette = schemes[i];
  // A continuous stone footing, thin brass inlay and a painted front edge.
  j.block(tint(palette.trim, 0.7), 0, -0.353, 0, 16.407, 0.419, 11.774);
  j.block(walnut, 0, -0.19, 0, 16.484, 0.075, 11.851);
  j.block(0x9d6943, 0, -0.07, 0, 16.3, 0.207, 11.62);
  j.block(brass, 0, -0.108, 0, 16.475, 0.034, 11.784, 5);
  j.block(dark, 0, 0.027, 0, 15.92, 0.025, 11.32);
  for (const s of sides) {
    const x = s * 4.716;
    j.block(palette.trim, x, 0.186, D + 0.128, 6.94, 0.322, 0.371);
    j.block(0xefd8ab, x, 0.345, D + 0.128, 6.98, 0.079, 0.417);
    j.block(dark, x, 0.41, D + 0.128, 7.026, 0.061, 0.46);
    for (let k = 0; k < 8; k++)
      j.block(palette.base, s * (1.799 + k * 0.851), 0.178, D + 0.322, 0.745, 0.194, 0.024);
    const post = group(g, s * 1.418, 0, 5.697);
    part(post, 'soft', palette.trim, 0, 0.605, 0, 0.405, 1.175, 0.482);
    for (const y of [0.123, 1.047]) part(post, 'box', ivory, 0, y, 0, 0.5, 0.12, 0.554);
    part(post, 'ball', brass, 0, 1.247, 0, 0.234, 0.234, 0.234);
    lantern(g, s * 1.421, 1.13, D + 0.16);
    for (const t of sides) j.block(palette.trim, s * (W + 0.138), 0.44, t * (D + 0.14), 0.437, 1.016, 0.498);
  }
  for (let k = 0; k < 3; k++) {
    j.block(0xce9e7a, 0, -0.081 - k * 0.18, 5.928 + 0.385 * k, 2.911 + 0.322 * k, 0.172, 0.51, 7);
    j.block(0xffe8c1, 0, -0.021 - k * 0.18, 6.162 + 0.385 * k, 2.933 + 0.322 * k, 0.074, 0.067, 7);
  }
  rug(g, 0, 4.943, 2.504, 0.968, palette.base, ivory);
  const logo = paw(g, 0, 0.129, 4.93, 0.607, linen);
  logo.rotation.x = -PI / 2;
}
function flooring(i: Venue, j: Joinery) {
  const scheme = schemes[i],
    r = seeded(i * 417);
  const row = i === 3 ? 15 : 24,
    col = 21,
    d = (2 * D) / row;
  for (let k = 0; k < row; k++) {
    const z = -D + d * (k + 0.5);
    if (i === 3) {
      const w = (2 * W) / col;
      for (let m = 0; m < col; m++) {
        const c =
          k === 1 || k === row - 2 || m === 1 || m === col - 2
            ? scheme.base
            : (k + m) % 2
              ? scheme.floor
              : 0xc2ded8;
        j.block(tint(c, 0.958 + r() * 0.073), -W + w * (m + 0.5), 0.05, z, w - 0.009, 0.021, d - 0.009, 2);
      }
      continue;
    }
    if (i === 7 && z < -1.479) {
      j.block(0xeed6aa, 0, 0.05, z, W * 2, 0.021, d + 0.0001, 12);
      continue;
    }
    let x = -W;
    while (x < W - 0.001) {
      const length = x === -W ? 0.65 + (k % 4) * 0.673 : 2 + r() * 2.38;
      const w = W - x < length + 0.273 ? W - x : length;
      j.block(tint(scheme.floor, 0.847 + r() * 0.271), x + w * 0.5, 0.05, z, w - 0.012, 0.021, d - 0.011);
      x += w;
    }
  }
}
function mouldings(root: Group, j: Joinery, i: Venue) {
  const { wall, trim, base } = schemes[i];
  const h = 4.724;
  j.block(wall, 0, h * 0.5, -D - 0.127, 2 * W + 0.677, h, 0.263, finish.paper);
  j.block(trim, 0, h + 0.062, -D - 0.127, 2 * W + 0.72, 0.156, 0.438);
  j.block(brass, 0, h - 0.096, -D + 0.07, W * 2 + 0.24, 0.041, 0.093, 5);
  for (const y of [0.094, 1.223, 1.318, h - 0.279])
    j.block(y > 1.3 ? ivory : trim, 0, y, -D + 0.088, W * 2, 0.097, 0.192);
  for (let k = 0; k < 26; k++) {
    const w = (W * 2) / 26;
    const x = -W + w * (k + 0.5);
    j.block(base, x, 0.657, -D + 0.011, w - 0.011, 1.137, 0.128);
    j.block(tint(base, 0.773), x, 0.65, -D + 0.077, w - 0.126, 0.862, 0.027);
    j.block(base, x, 0.65, -D + 0.094, w - 0.17, 0.801, 0.036);
  }
  for (const s of sides) {
    const x = s * (W + 0.123);
    j.block(base, x, 0.501, 0, 0.276, 1.054, D * 2);
    j.block(creamTrim(i), x, 1.06, 0, 0.39, 0.122, 2 * D + 0.053);
    for (const z of [-D, -D + 0.225]) j.block(trim, x, h * 0.5, z, 0.393, h, 0.281);
    // Lower the front half of each wall to keep a tabletop view into every room.
    j.block(wall, x, h * 0.5, -D + 1.342, 0.278, h, 2.711, 11);
    j.block(trim, x, h + 0.037, -D + 1.333, 0.427, 0.151, 2.885);
    j.block(trim, x, h * 0.5, -D + 2.722, 0.327, h, 0.187);
    j.block(creamTrim(i), x, h * 0.5, -D + 2.841, 0.349, h, 0.063);
    for (let k = 0; k < 10; k++) {
      j.block(tint(base, 0.86), x - s * 0.137, 0.557, -2.36 + k * 0.789, 0.019, 0.693, 0.64);
      j.block(base, x - s * 0.171, 0.557, -2.36 + k * 0.789, 0.042, 0.634, 0.59);
    }
    j.block(dark, x, 1.096, 4.57, 0.412, 0.092, 2.204);
    j.block(trim, x, 0.642, D + 0.163, 0.475, 1.291, 0.446);
    part(root, 'soft', ivory, x, 1.337, D + 0.163, 0.568, 0.143, 0.528);
    part(root, 'ball', brass, x, 1.546, D + 0.163, 0.317, 0.312, 0.307);
  }
}
const creamTrim = (i: Venue) => (i === 3 ? 0xf9fffb : ivory);
function garden(g: Group, j: Joinery, i: Venue) {
  const r = seeded(2547 + i);
  const plant = new Sprigs(),
    { trim, accent } = schemes[i];
  j.block(0x7eaa55, 0, -0.643, 0, 85, 0.154, 79, 0);
  // Irregular slate pavers emerge below the threshold and meet the street.
  for (let k = 0; k < 16; k++) {
    let x = -1.569;
    while (x < 1.53) {
      const n = 0.593 + 0.73 * r(),
        w = x + n + 0.28 > 1.565 ? 1.569 - x : n;
      j.block(
        tint(0xe4c491, 0.8 + r() * 0.292),
        x + w * 0.5,
        -0.528,
        D + 1.53 + 0.624 * k,
        w - 0.018,
        0.087,
        0.608,
        7,
      );
      x += w;
    }
  }
  for (const s of sides) {
    for (let k = 0; k < 3; k++) {
      const tree = group(g, s * (11.46 + r() * 2.223), -0.549, -8.41 + k * 6.084);
      growTree(tree, false, i);
      tree.scale.multiplyScalar(0.892);
    }
    for (let k = 0; k < 5; k++)
      growTree(group(g, s * (1.9 + k * 4.2), -0.55, -11.97 - r() * 0.697), k % 2 === 0, i);
    for (let k = 0; k < 28; k++) {
      const x = s * (2.359 + 0.699 * (k % 13) + r() * 0.24);
      const z = 6.273 + Math.floor(k / 13) * 0.656;
      const c = [0x3f7b50, 0x688d36, 0x94ae36, 0x488744, 0x39703b][k % 5]!;
      plant.bud(x, -0.333, z, 0.69, 0.34 + r() * 0.29, 0.49, c, 0.13, 0.18);
      for (let b = 0; b < 5; b++) {
        const a = 2.394 * b;
        plant.bud(
          x + 0.462 * sin(a),
          -0.183 + r() * 0.224,
          z + 0.415 * cos(a),
          0.324,
          0.212,
          0.31,
          tint(c, 0.792 + r() * 0.887),
          0.13,
          0.14,
          6,
          3,
        );
        if (r() > 0.3)
          plant.flower(
            x + 0.485 * sin(a),
            -0.086,
            z + 0.368 * cos(a),
            0.141 + r() * 0.407,
            0.073 + r() * 0.103,
            [accent, linen, brass, 0xee8e88][k % 4]!,
            a,
            6,
          );
      }
    }
    for (let k = 0; k < 17; k++) {
      const z = -8.572 + k * 0.851,
        x = s * (8.897 + r() * 0.68);
      const c = tint(0x458155, 0.74 + r() * 0.63);
      plant.bud(x, -0.269, z, 0.843, 0.502 + r() * 0.33, 0.752, c, 0.144, 0.186);
      for (let n = 0; n < 10; n++) {
        const q = 2.394 * n;
        const a = x + 0.651 * sin(q),
          b = z + 0.406 * cos(q);
        plant.bud(
          a,
          0.2 + r() * 0.206,
          b,
          0.319,
          0.342,
          0.314,
          tint(c, 1.08 + r() * 0.607),
          0.16,
          0.19,
          7,
          5,
        );
        if (n % 2) plant.flower(a, 0.42, b, 0.389 * r() + 0.167, 0.161, n % 3 ? ivory : accent, q, 6);
      }
    }
    for (let k = 0; k < 41; k++) {
      const x = 2.117 + r() * 9.92,
        z = 7.95 + r() * 5.934;
      plant.flower(
        s * x,
        -0.511,
        z,
        0.174 + r() * 0.22,
        0.086 + r() * 0.082,
        r() > 0.566 ? linen : accent,
        r() * PI * 2,
        5,
      );
    }
    for (let k = 0; k < 13; k++) {
      const z = -6.684 + k * 1.117;
      j.block(walnut, s * 10.459, 0.205, z, 0.129, 1.507, 0.127);
      j.block(trim, s * 10.459, 0.982, z, 0.171, 0.112, 0.175);
    }
    for (const y of [0.23, 0.627]) j.block(sand, s * 10.474, y, 0.021, 0.129, 0.15, 13.859);
  }
  g.add(plant.mesh(true));
  shadow(g, 0, 0, 26, 17, -0.521);
}
export function pendant(g: Group, j: Joinery, x: number, y: number, z: number, c: number) {
  const top = 4.62;
  j.beam(dark, [x, top, -5.43], [x, top, z], 0.081);
  j.beam(dark, [x, top, z], [x, y + 0.293, z], 0.036);
  j.lathe(
    x,
    y,
    z,
    [
      [0.04, 0.474, dark],
      [0.096, 0.451, brass],
      [0.103, 0.343, dark],
      [0.272, 0.291, c],
      [0.387, 0.183, c],
      [0.501, -0.026, c],
      [0.482, -0.062, brass],
      [0.454, -0.052, brass],
      [0.241, 0.232, linen],
      [0.08, 0.285, linen],
    ],
    5,
    23,
  );
  j.lathe(
    x,
    y,
    z,
    [
      [0.038, 0.226, 0xfffaab],
      [0.202, 0.146, 0xffda73],
      [0.204, -0.061, 0xffe684],
      [0.114, -0.143, 0xffefb8],
      [0, -0.196, 0xfff8ec],
    ],
    6,
    16,
  );
  part(g, 'cylinder', brass, x, y + 0.347, z, 0.268, 0.067, 0.267);
}
export function clockwork(g: Group, j: Joinery, x: number, y: number, z: number, c: number) {
  part(g, 'cylinder', dark, x, y, z, 1.116, 0.104, 1.116, PI / 2);
  part(g, 'cylinder', linen, x, y, z + 0.064, 1.015, 0.043, 1.015, PI / 2);
  part(g, 'ring', c, x, y, z + 0.081, 1.116, 1.116, 1.118);
  for (let k = 0; k < 12; k++) {
    const a = (k * PI) / 6;
    j.beam(
      walnut,
      [x + 0.355 * cos(a), y + 0.355 * sin(a), z + 0.087],
      [x + 0.435 * cos(a), y + 0.435 * sin(a), z + 0.087],
      0.032,
      0.053,
    );
  }
  bar(g, dark, x, y, z + 0.105, x - 0.183, y + 0.168, z + 0.105, 0.047);
  bar(g, dark, x, y, z + 0.116, x + 0.291, y + 0.136, z + 0.116, 0.045);
  part(g, 'ball', brass, x, y, z + 0.119, 0.133, 0.131, 0.079);
}
export function shell(i: Venue) {
  const root = group(),
    j = new Joinery();
  const p = schemes[i];
  garden(root, j, i);
  porch(root, i, j);
  flooring(i, j);
  mouldings(root, j, i);
  // The service wall is different in each building.
  if (i === 7) {
    windowFrame(j, -4.593, 1.396, -5.454, 3.98, 2.273, { arch: 0.638, trim: linen });
    windowFrame(j, 3.046, 1.48, -5.454, 2.147, 2.231, { arch: 0.531, trim: linen });
    clockwork(root, j, 6.237, 3.834, -5.471, p.trim);
  } else if (i === 3) {
    windowFrame(j, -5.069, 1.657, -5.46, 3.255, 2.086, { trim: linen });
    clockwork(root, j, -2.61, 3.231, -5.429, p.trim);
  } else if (i === 5) {
    for (const s of sides)
      windowFrame(j, s * 2.568, 1.339, -5.442, 1.249, 2.414, { arch: 0.506, trim: linen, divisions: 2 });
  } else {
    for (const x of [-4.873, 0, 4.873])
      windowFrame(j, x, 2.29, -5.44, 2.878, 1.379, { arch: 0.646, trim: linen, half: 0 });
  }
  for (const f of rooms[i]) {
    if (f.id.startsWith('plant')) pot(root, f.x, 0.064, f.z, 1.331, false, p.accent);
    else if (f.id !== 'barista' && f.id !== 'host' && f.id !== 'doctor' && f.id !== 'clerk')
      shadow(root, f.x, f.z, f.w * 1.643, f.d * 1.885, 0.074);
  }
  for (const s of sides) {
    const a = group(root, s * 7.694, 0, -4.074, (-s * PI) / 2);
    part(a, 'soft', p.trim, 0, 2.834, 0.047, 1.562, 1.719, 0.087);
    part(a, 'soft', linen, 0, 2.834, 0.104, 1.396, 1.517, 0.109);
    part(a, 'soft', p.base, 0, 2.834, 0.165, 1.242, 1.369, 0.037);
    paw(a, 0, 2.989, 0.211, 0.726, linen);
    bone(a, 0, 2.431, 0.223, 0.656, brass);
    lantern(root, s * 7.424, 3.931, -5.442);
  }
  j.finish(root);
  return root;
}
