import { group, part, bar, shadow, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { cup, pot } from '../world/housewares.ts';
import { ivory, mint, walnut, brass, paw, heart, scarlet } from '../world/facade.ts';
import { seeded } from '../town.ts';
const { cos, sin, PI } = Math;
const vanilla = 0xfff7dc,
  teal = 0x19655c,
  sea = 0x53a99a;
function canister(g: Group, x: number, z: number, scale: number, c: number, lid: number) {
  const node = group(g, x, 0.006, z, x * 0.159);
  node.scale.setScalar(scale);
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0.267, 0.002, teal],
      [0.326, 0.024, c],
      [0.339, 0.079, c],
      [0.339, 0.119, vanilla],
      [0.34, 0.54, c],
      [0.303, 0.591, c],
      [0.324, 0.61, lid],
      [0.348, 0.622, brass],
      [0.347, 0.662, lid],
      [0.255, 0.713, lid],
      [0.092, 0.738, lid],
      [0, 0.738, lid],
    ],
    2,
    34,
  );
  part(node, 'ball', brass, 0, 0.776, 0, 0.181, 0.13, 0.181);
  part(node, 'ball', vanilla, 0, 0.338, 0.329, 0.33, 0.31, 0.043);
  paw(node, 0, 0.336, 0.359, 0.211, lid);
  j.finish(node);
  shadow(node, 0, 0, 1.278, 1.131);
}
function spoons(g: Group, x: number, z: number) {
  const j = new Joinery();
  const node = group(g, x, 0.002, z, 0.133);
  j.lathe(
    0,
    0,
    0,
    [
      [0.169, 0, teal],
      [0.226, 0.022, teal],
      [0.244, 0.306, sea],
      [0.244, 0.362, ivory],
      [0.248, 0.472, sea],
      [0.253, 0.494, brass],
      [0.224, 0.514, ivory],
      [0.207, 0.065, teal],
      [0, 0.061, teal],
    ],
    2,
    31,
  );
  heart(node, 0, 0.205, 0.251, 0.211, vanilla);
  for (let i = 0; i < 5; i++) {
    const h = 0.77 + cos(i * 3) * 0.131,
      x = (i - 2) * 0.191;
    const hnd = group(node, (i - 2) * 0.039, 0.061, cos(i * 3) * 0.094);
    hnd.rotation.z = -x;
    hnd.rotation.x = sin(i * 2) * 0.163;
    const c = [0xc17a39, 0xb35424, 0xe49743, 0xe16a56, 0xaa5028][i]!;
    part(hnd, 'cylinder', c, 0, h * 0.5, 0, 0.058, h, 0.058);
    if (i === 2) {
      for (let q = 0; q < 4; q++)
        part(hnd, 'ring', 0xdbd9ca, 0, h + 0.122, 0, 0.188, 0.35, 0.103, 0, (q * PI) / 4);
    } else if (i === 1 || i === 3) {
      part(hnd, 'soft', c, 0, h + 0.098, 0, 0.184, 0.284, 0.064);
      for (const k of [-1, 0, 1])
        part(hnd, 'soft', tint(c, 0.647), k * 0.039, h + 0.119, 0.031, 0.023, 0.185, 0.014);
    } else {
      part(hnd, 'ball', c, 0, h + 0.09, 0, 0.194, 0.274, 0.087);
      part(hnd, 'ball', tint(c, 0.749), 0, h + 0.094, 0.028, 0.147, 0.207, 0.043);
    }
  }
  shadow(node, 0, 0, 0.997, 1.113);
  j.finish(node);
}
function oatSack(g: Group, x: number, z: number) {
  const n = group(g, x, 0.02, z, 0.256);
  const j = new Joinery(),
    r = seeded(13);
  const burlap = 0xf5c184;
  j.lathe(
    0,
    0,
    0,
    [
      [0.289, 0.008, walnut],
      [0.434, 0.046, burlap],
      [0.491, 0.237, burlap],
      [0.369, 0.514, burlap],
      [0.433, 0.546, 0xc1894f],
      [0.414, 0.627, burlap],
      [0.337, 0.642, burlap],
      [0.337, 0.494, 0xcf884f],
      [0, 0.487, 0xeeb370],
    ],
    4,
    23,
    0.886,
  );
  for (let i = 0; i < 146; i++) {
    const a = 2.399 * i,
      d = 0.328 * Math.sqrt(r());
    const tone = [0xc27a31, 0xecac59, 0xffd989, 0xffefb4][i % 4]!;
    part(
      n,
      'bud',
      tone,
      d * cos(a),
      0.648 - d * d + 0.033 * r(),
      d * 0.841 * sin(a),
      0.068,
      0.037,
      0.042,
      r(),
      a,
    );
  }
  part(n, 'ball', vanilla, 0, 0.284, 0.409, 0.496, 0.318, 0.08);
  paw(n, 0, 0.279, 0.461, 0.269, 0x985434);
  const scoop = group(n, 0.081, 0.599, -0.068, 0.356);
  scoop.rotation.z = -0.856;
  bar(scoop, walnut, 0, 0, 0, 0, 0.489, 0, 0.086);
  part(scoop, 'ball', 0xecad58, 0, 0.482, 0, 0.106, 0.161, 0.106);
  shadow(n, 0, 0, 1.68, 1.26);
  j.finish(n);
}
function dishes(g: Group, x: number, z: number) {
  const j = new Joinery();
  const n = group(g, x, 0.063, z);
  for (let i = 0; i < 3; i++) {
    const c = i % 2 ? ivory : 0x5ca897;
    j.lathe(
      0,
      i * 0.083,
      0,
      [
        [0.28, 0, c],
        [0.336, 0.04, c],
        [0.579, 0.165, c],
        [0.571, 0.186, brass],
        [0.48, 0.16, vanilla],
        [0.32, 0.083, vanilla],
        [0, 0.073, vanilla],
      ],
      2,
      34,
    );
  }
  j.finish(n);
  shadow(n, 0, 0, 1.79, 1.633);
}
function runner(g: Group, x: number, z: number, a: number, color: number) {
  const n = group(g, x, 0.004, z, a);
  const j = new Joinery();
  j.padded(color, 0, 0.018, 0, 1.713, 0.047, 2.978, 0.018, 0, 8);
  for (const d of [-1, 1]) {
    for (const k of [0, 1]) j.block(0xffe6c6, d * (0.77 + 0.051 * k), 0.044, 0, 0.019, 0.012, 2.969, 4);
    for (let i = 0; i < 32; i++) j.block(color, (i - 15.5) * 0.052, 0.011, d * 1.516, 0.035, 0.021, 0.124, 4);
  }
  j.finish(n);
}
function whisk(g: Group) {
  const r = group(g, -2.678, 0.223, 1.03, -0.364);
  for (let i = 0; i < 5; i++) {
    const n = group(r);
    n.rotation.z = (i * PI) / 5;
    part(n, 'ring', 0xe8e5d7, 0, 0, -0.211, 0.414, 0.787, 0.094, PI / 2);
  }
  part(r, 'cylinder', scarlet, 0, 0, 0.468, 0.165, 0.764, 0.166, PI / 2);
  for (const z of [0.097, 0.173, 0.812]) part(r, 'cylinder', brass, 0, 0, z, 0.172, 0.037, 0.172, PI / 2);
  part(r, 'ring', walnut, 0, 0, 0.902, 0.153, 0.211, 0.174, PI / 2);
  shadow(r, 0, 0, 0.869, 2.165, -0.161);
}
function breadBoard(g: Group) {
  const n = group(g, 3.124, 0.083, 0.977, 0.328),
    j = new Joinery();
  j.padded(0xd38c48, 0, 0.049, 0, 1.261, 0.113, 1.778, 0.053, 0, 1);
  j.padded(0xd38c48, 0, 0.059, -1.013, 0.295, 0.088, 0.502, 0.044, 0, 1);
  part(n, 'cylinder', walnut, 0, 0.103, -1.146, 0.122, 0.009, 0.122);
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * 0.531;
    const loaf = group(n, x, 0.268, 0, 0.078);
    part(loaf, 'ball', 0xb46328, 0, -0.023, 0, 0.516, 0.39, 1.433);
    part(loaf, 'ball', 0xe59138, 0, 0.031, 0, 0.484, 0.396, 1.396);
    for (let q = 0; q < 5; q++) {
      const z = (q - 2) * 0.202;
      const rise = 0.217 - 0.227 * z * z;
      part(loaf, 'ball', 0x984817, 0, rise, z, 0.363, 0.041, 0.087, 0, 0.355);
      part(loaf, 'ball', 0xffda8b, 0, rise + 0.016, z + 0.02, 0.357, 0.034, 0.067, 0, 0.355);
    }
    shadow(n, x, 0, 0.985, 1.776, 0.107);
  }
  j.finish(n);
}
export function counter() {
  const g = group(),
    j = new Joinery();
  j.block(0x9bc7ba, 0, -1.579, -3, 32, 0.212, 22, 12);
  j.block(0xfde5c0, 0, 1.29, -4.953, 22, 6.1, 0.22, 12);
  const r = seeded(511);
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.251;
    j.block(teal, x, -0.752, -3.775, 1.25, 1.446, 1.215);
    j.padded(mint, x, -0.776, -3.159, 1.202, 1.224, 0.094, 0.035, 0, 1);
    j.padded(0x569989, x, -0.777, -3.101, 1.029, 1.07, 0.049, 0.024, 0, 1);
    j.padded(mint, x, -0.777, -3.079, 0.921, 0.983, 0.046, 0.023, 0, 1);
    part(g, 'ball', brass, x, -0.422, -2.987, 0.14, 0.121, 0.121);
  }
  j.block(0xab5e32, 0, -0.114, -3.771, 28, 0.188, 1.747);
  j.block(0xe4b177, 0, -0.022, -3.741, 28, 0.045, 1.719);
  for (let i = 0; i < 18; i++) {
    const c = [0xd38c53, 0xe5a863, 0xd78d4b, 0xdf9955, 0xe5a25e][i % 5]!;
    j.block(c, 0, -0.121, -1.024 + i * 0.547, 28, 0.241, 0.545);
    j.block(0x7b4220, 0, -0.175, -1.024 + i * 0.547, 28, 0.19, 0.551);
  }
  j.block(0x934626, 0, -0.146, -1.316, 28, 0.263, 0.083);
  // A well-used maple board with walnut binding surrounds the working area.
  j.padded(0x994924, 0, 0.036, 0.03, 3.189, 0.081, 2.238, 0.04, 0, 1);
  j.padded(0xffcb85, 0, 0.081, 0.03, 3.157, 0.068, 2.186, 0.033, 0, 1);
  for (const s of [-1, 1]) {
    j.block(0xbd713d, s * 1.473, 0.115, 0.03, 0.046, 0.006, 2.123);
    j.block(0xbb743e, 0, 0.115, 0.03 + s * 1.009, 3.119, 0.005, 0.023);
    for (const v of [-1, 1])
      part(g, 'cylinder', brass, s * 1.48, 0.122, 0.03 + v * 0.994, 0.053, 0.015, 0.053);
  }
  runner(g, -3.484, 0.319, -0.205, 0xde6048);
  runner(g, 3.484, 0.648, 0.255, 0x389487);
  runner(g, -0.469, 3.131, 1.486, 0x619c84);
  whisk(g);
  breadBoard(g);
  oatSack(g, -2.908, -0.601);
  dishes(g, 4.099, -0.078);
  canister(g, -3.842, -0.496, 1.363, 0xe7be65, 0xaf4730);
  canister(g, 2.887, -0.789, 1.383, 0xf6e2b6, mint);
  canister(g, 2.209, -0.731, 0.891, ivory, scarlet);
  canister(g, -2.122, -0.844, 0.763, mint, 0x2d594f);
  canister(g, -0.961, -3.427, 1.155, ivory, scarlet);
  canister(g, -1.865, -3.426, 0.935, ivory, teal);
  canister(g, 0.182, -3.572, 1.389, sea, teal);
  cup(g, -2.046, 0.009, 1.581, 0.833, scarlet);
  spoons(g, 3.65, -0.637);
  spoons(g, 2.273, -3.341);
  pot(g, 4.836, 0.009, 0.351, 1.143, false, scarlet);
  pot(g, -4.343, 0.02, 0.816, 1.006, true, teal);
  for (const d of [-1, 1]) {
    pot(g, d * 3.449, 0.015, -3.382, 1.283, true, d < 0 ? mint : scarlet);
    pot(g, d * 4.652, 0.008, -3.37, 1.129, false, mint);
  }
  // Flour, seeds and tiny crumbs remain on the table between batches.
  for (let i = 0; i < 319; i++) {
    const x = (r() - 0.5) * 6.257,
      z = -1.24 + r() * 3.761;
    if (Math.abs(x) < 1.405 && z > -0.967 && z < 0.977) continue;
    const y = Math.abs(x) < 1.556 && z > -0.999 && z < 1.089 ? 0.125 : 0.012;
    const rr = 0.019 + 0.027 * r();
    part(g, 'bud', i % 5 ? 0xffe9ad : 0xba6327, x, y, z, rr, 0.018, rr * 0.618, 0, 2.39 * i);
  }
  j.finish(g);
  return g;
}
