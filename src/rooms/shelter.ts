import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { dark, walnut, brass, ivory, paw, bone, sides, heart } from '../world/facade.ts';
import { linen, sand, rug } from './shell.ts';
import { cabinetry, cupboard, jar } from './fittings.ts';
import { piece } from './layout.ts';
import { cherry, pepper, ocean, lilac, toy, plush, wicker, ration, groomingBrush } from './supplies.ts';

const { PI, sin, cos } = Math;
const colors = [0xe2814f, 0x498fa2, 0x81a052];
function bed(g: Group, j: Joinery, k: number) {
  const { x, z, w, d } = piece(6, 'bed' + k);
  const c = colors[k]!,
    trim = tint(c, 0.647);
  const back = z - d / 2 + 0.088,
    front = z + d / 2;
  j.padded(walnut, x, 0.201, z, w, 0.223, d, 0.136, 0, 1);
  j.padded(c, x, 0.271, z, w - 0.122, 0.134, d - 0.122, 0.084, 0.013, 4);
  j.padded(trim, x, 1.071, back, w, 1.881, 0.188, 0.09, 0, 1);
  j.padded(c, x, 1.071, back + 0.118, w - 0.201, 1.613, 0.131, 0.064, 0, 9);
  for (let row = 0; row < 3; row++)
    for (let m = 0; m < 8; m++) {
      const dx = (m - 3.5) * 0.484 + (row % 2) * 0.138;
      part(g, 'ball', trim, x + dx, 0.656 + row * 0.471, back + 0.201, 0.099, 0.098, 0.061);
      part(g, 'ball', brass, x + dx, 0.667 + row * 0.471, back + 0.217, 0.053, 0.041, 0.046);
    }
  const sign = group(g, x, 1.501, back + 0.197);
  part(sign, 'soft', trim, 0, 0, 0, 1.231, 0.659, 0.202);
  part(sign, 'soft', ivory, 0, 0, 0.057, 1.131, 0.577, 0.143);
  if (k === 1) bone(sign, 0, 0, 0.163, 0.834, trim, 0.124);
  else if (k === 0) heart(sign, 0, 0, 0.154, 0.452, trim);
  else paw(sign, 0, 0, 0.132, 0.481, trim);
  for (const s of sides) {
    const edge = x + s * (w * 0.5 - 0.119);
    j.padded(c, edge, 0.569, z, 0.312, 1.012, d, 0.152, 0.014, 4);
    j.padded(trim, edge, 0.992, z, 0.339, 0.183, d + 0.029, 0.091, 0, 4);
    j.block(ivory, edge, 0.663, front + 0.011, 0.286, 0.043, 0.027);
    j.block(dark, edge, 1.188, back, 0.247, 2.128, 0.301);
    part(g, 'ball', brass, edge, 2.287, back, 0.339, 0.319, 0.347);
    const pillow = group(g, x + s * 1.387, 0.781, z - 1.024, -s * 0.434);
    pillow.rotation.x = -0.312;
    pillow.rotation.z = -s * 0.074;
    const cloth = new Joinery();
    cloth.padded(s === 1 ? ivory : 0xffc460, 0, 0, 0, 1.089, 0.92, 0.418, 0.191, 0.059, 8);
    cloth.finish(pillow);
    if (k === 2 && s === 1) bone(pillow, 0, 0, 0.271, 0.598, c, 0.112);
    else if (k === 1 && s === -1) paw(pillow, 0, 0, 0.274, 0.464, c);
  }
  const blanket = k === 0 ? 0xffcd6b : k === 1 ? 0x9fe0c4 : 0xf9bd93;
  const mat = group(g, x, 0, z + 0.223);
  const cloth = new Joinery();
  cloth.padded(blanket, 0, 0.315, 0, w - 0.717, 0.041, d - 0.941, 0.144, 0.003, 8);
  for (const s of sides) {
    for (let n = 0; n < 3; n++)
      cloth.block(n === 1 ? ivory : c, 0, 0.338, s * (1.076 - 0.061 * n), w - 0.82, 0.012, 0.038, 4);
    for (let n = 0; n < 34; n++) {
      const px = (n - 16.5) * 0.103;
      cloth.beam(
        blanket,
        [px, 0.33, 1.128],
        [px + 0.016 * sin(n * 6.66), 0.308, 1.235 + 0.062 * cos(n * 14.63)],
        0.026,
        0.028,
        4,
      );
    }
  }
  cloth.finish(mat);
  plush(
    g,
    x + (k === 2 ? -1 : 1) * 1.451,
    0.331,
    z + 0.424,
    0.612,
    [0xf7dfb0, 0xbe7838, 0xffddb4][k]!,
    k === 2 ? 0.611 : -0.692,
    k === 0,
  );
  const b = toy(k);
  g.add(b);
  b.position.set(x + (k === 2 ? 1 : -1) * 1.472, k === 0 ? 0.522 : k === 1 ? 0.442 : 0.489, z + 0.745);
  b.rotation.y = 0.773;
  if (k === 2) b.rotation.x = -PI / 2;
  b.scale.setScalar(1.38);
}
function breakfast(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(6, 'kibble');
  cabinetry(g, j, x, z, w, d, 1.129, 0x4c8770, 0xf2bc74, 4, false);
  const a = group(g, x, 1.139, z);
  for (let k = 0; k < 3; k++) {
    const c = [cherry, lilac, ocean][k]!;
    ration(g, j, x + 1.414 - k * 0.642, 1.128, z - 0.043, 0.809, c);
  }
  for (let k = 0; k < 2; k++) {
    const px = -1.426 + 0.684 * k;
    part(a, 'cup', k ? ocean : cherry, px, 0.116, 0.066, 0.671, 0.254, 0.671, PI);
    part(a, 'ring', linen, px, 0.246, 0.066, 0.522, 0.528, 0.568, PI / 2);
    part(a, 'cylinder', k ? 0x99ccd9 : 0x9c5e33, px, 0.241, 0.066, 0.459, 0.018, 0.459);
    bone(a, px, 0.119, 0.377, 0.212, ivory);
    if (!k)
      for (let m = 0; m < 15; m++) {
        const r = 0.186 * Math.sqrt(m / 14);
        part(
          a,
          'bud',
          m % 2 ? walnut : sand,
          px + r * cos(m * 2.39),
          0.299 - r * 0.134,
          0.064 + r * sin(m * 2.39),
          0.081,
          0.067,
          0.079,
        );
      }
  }
}
function groom(g: Group, j: Joinery) {
  const { x, z, d, w } = piece(6, 'brush');
  cabinetry(g, j, x, z, w, d, 0.975, 0xd66a48, sand, 4);
  const sheet = group(g, x, 0.981, z, 0.021);
  const t = new Joinery();
  t.padded(pepper, 0, 0.014, 0, 2.181, 0.044, 1.198, 0.053, 0.002, 8);
  t.finish(sheet);
  const b = groomingBrush();
  sheet.add(b);
  b.position.set(-0.139, 0.246, -0.107);
  b.rotation.set(0.138, -1.073, 0.04);
  b.scale.setScalar(1.548);
  for (let k = 0; k < 3; k++) {
    const px = x - 0.979 - (k % 2) * 0.424;
    jar(g, j, px, 0.981, z - 0.231 + k * 0.236, 0.166, k === 1 ? 0.654 : 0.473, [ocean, lilac, cherry][k]!);
  }
  for (let i = 0; i < 4; i++) {
    const px = x + 1.102;
    const c = i % 2 ? ivory : ocean;
    j.padded(c, px, 1.059 + 0.132 * i, z, 0.849, 0.149, 0.917, 0.072, 0.034, 4);
    j.padded(tint(c, 0.733), px, 1.064 + 0.132 * i, z + 0.478, 0.75, 0.029, 0.019, 0.012, 0.007, 4);
  }
}
function storage(g: Group, j: Joinery) {
  const z = 0.342;
  wicker(g, j, -6.862, 0, z, 1.045, 0xdb9562);
  plush(g, -7.014, 0.683, z - 0.142, 0.716, 0xf8d382, 0.417);
  for (let i = 0; i < 3; i++) {
    const q = toy(i);
    g.add(q);
    q.position.set(-6.631 + 0.166 * cos(2 * i), 0.981 - i * 0.061, z + 0.117 + 0.254 * sin(i));
    q.scale.setScalar(1.342);
    q.rotation.set(i * 0.181, i * 0.731, i * 0.561);
  }
  const { x, z: b } = piece(6, 'books');
  const u = group(g, x, 0, b, -PI * 0.394);
  const a = new Joinery();
  cupboard(a, 0, 0, 1.463, 0.879, 2.463, 0x98633b);
  for (let k = 0; k < 6; k++) {
    const h = 0.63 + (k % 2) * 0.07;
    a.block([ocean, cherry, pepper][k % 3]!, k * 0.176 - 0.451, 0.231 + h * 0.5, 0.03, 0.163, h, 0.436);
    a.block(linen, k * 0.176 - 0.451, 0.539, 0.262, 0.111, 0.19, 0.031);
  }
  for (let k = 0; k < 2; k++) jar(u, a, (k - 0.5) * 0.527, 0.982, 0.042, 0.192, 0.611, k ? ocean : cherry);
  plush(u, 0, 1.74, 0, 0.489, 0xefaf7d, -0.053);
  a.finish(u);
}
function pennants(g: Group, j: Joinery) {
  const run = (x: number) => 4.397 - 0.362 * Math.cos(x * 1.23);
  let prev = -7.342;
  for (let k = 0; k < 26; k++) {
    const a = prev + 0.563;
    const mid = (prev + a) * 0.5;
    const y = run(mid);
    const c = [0xffb52b, 0xe05a44, 0x4ea489, linen][k % 4]!;
    bar(g, walnut, prev, run(prev), -5.041, a, run(a), -5.046, 0.029);
    j.facet(c, 4, [
      [prev + 0.037, run(prev), -5.041],
      [a - 0.042, run(a), -5.041],
      [mid, y - 0.52, -4.942],
    ]);
    if (k % 2 === 0) paw(g, mid, y - 0.154, -4.963, 0.177, ivory);
    prev = a;
  }
}
export function shelter(g: Group) {
  const j = new Joinery();
  pennants(g, j);
  for (let k = 0; k < 3; k++) bed(g, j, k);
  rug(g, 0.034, 0.343, 9.864, 3.319, 0x83a96e, ivory);
  breakfast(g, j);
  groom(g, j);
  storage(g, j);
  j.finish(g);
}
