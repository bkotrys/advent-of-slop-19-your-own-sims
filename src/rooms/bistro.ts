import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery } from '../world/joinery.ts';
import { dark, walnut, brass, ivory, mint, paw, heart, sides, scarlet } from '../world/facade.ts';
import { cup, pot } from '../world/housewares.ts';
import { linen, sand, steel, pendant } from './shell.ts';
import { cabinetry, cupboard, jar, register, pendantBoard, stool } from './fittings.ts';
import { piece } from './layout.ts';
import type { CafeDay } from './inside.ts';
import type { Character } from '../cast.ts';
import { recipeNeedle } from './service.ts';

const { PI, sin, cos } = Math;
export const cherry = 0xcd352e,
  orange = 0xf99522,
  cacao = 0x5c2a22,
  tea = 0x427a80;
function pie(g: Group, x: number, y: number, z: number, r = 0.41, c = 0xdf8a39) {
  const u = group(g, x, y, z);
  u.scale.setScalar(r);
  part(u, 'cup', 0xae5024, 0, 0.172, 0, 1.975, 0.299, 1.975);
  part(u, 'cylinder', c, 0, 0.313, 0, 1.915, 0.22, 1.915);
  part(u, 'ball', 0xffb94d, 0, 0.399, 0, 1.694, 0.176, 1.681);
  for (let k = 0; k < 23; k++) {
    const a = (k * 2 * PI) / 23;
    part(u, 'ball', k % 2 ? c : 0xed9d51, 0.873 * sin(a), 0.432, 0.873 * cos(a), 0.261, 0.167, 0.262);
  }
  for (let i = -2; i <= 2; i++) {
    const step = i * 0.318,
      len = Math.sqrt(0.744 - step * step);
    bar(u, linen, step, 0.531, -len, step, 0.531, len, 0.116);
    bar(u, 0xffdda2, -len, 0.564, step, len, 0.564, step, 0.101);
  }
  for (const s of sides) part(u, 'ball', cherry, 0.128 * s, 0.654, 0, 0.273, 0.272, 0.261);
  part(u, 'ball', 0x328639, -0.171, 0.744, 0.088, 0.393, 0.071, 0.195, 0.22, 0.33, -0.26);
}
export function juice(g: Group, x: number, y: number, z: number, shade = orange) {
  const m = group(g, x, y, z);
  part(m, 'cup', ivory, 0, 0.073, 0, 0.332, 0.146, 0.332);
  part(m, 'cup', shade, 0, 0.287, 0, 0.445, 0.419, 0.445);
  part(m, 'cylinder', linen, 0, 0.494, 0, 0.463, 0.041, 0.464);
  part(m, 'cylinder', 0xffb218, 0, 0.521, 0, 0.415, 0.03, 0.415);
  part(m, 'cylinder', 0xffdd59, -0.163, 0.606, 0.059, 0.286, 0.043, 0.286, PI * 0.514, 0.265);
  part(m, 'cylinder', 0xff9f14, -0.157, 0.606, 0.083, 0.237, 0.033, 0.237, PI * 0.514, 0.265);
  bar(m, 0x1d7d79, 0.063, 0.527, 0.092, 0.183, 0.825, 0.079, 0.049);
  bar(m, cherry, 0.144, 0.735, 0.081, 0.186, 0.832, 0.079, 0.054);
  bar(m, cherry, 0.1, 0.614, 0.084, 0.127, 0.676, 0.08, 0.054);
}
export function plated(g: Group, x: number, y: number, z: number, kind: number, factor = 1) {
  const n = group(g, x, y, z);
  n.scale.setScalar(factor);
  const c = [cherry, tea, orange][kind]!;
  part(n, 'cup', c, 0, 0.038, 0, 0.896, 0.083, 0.896);
  part(n, 'cylinder', linen, 0, 0.089, 0, 0.899, 0.038, 0.899);
  part(n, 'ring', c, 0, 0.107, 0, 0.863, 0.86, 0.216, PI / 2);
  if (kind === 0) pie(n, 0, 0.106, 0, 0.316);
  else if (kind === 1) {
    part(n, 'cup', tea, 0, 0.299, 0, 0.571, 0.386, 0.571);
    part(n, 'cylinder', linen, 0, 0.489, 0, 0.573, 0.045, 0.573);
    part(n, 'cylinder', cacao, 0, 0.519, 0, 0.501, 0.021, 0.51);
    part(n, 'ring', tea, 0.323, 0.311, 0, 0.281, 0.267, 0.56);
    heart(n, 0, 0.533, 0, 0.279, 0xffd489).rotation.x = -PI / 2;
    paw(n, 0, 0.32, 0.249, 0.251, linen);
  } else juice(n, 0, 0.107, 0);
  return n;
}
export function cafeTable(g: Group, k: number) {
  const q = piece(7, 'table' + k),
    seat = piece(7, 'guest' + k);
  const c = [cherry, tea, orange][k]!;
  const n = group(g, q.x, 0.061, q.z);
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0.439, 0.018, dark],
      [0.517, 0.048, dark],
      [0.501, 0.093, brass],
      [0.373, 0.142, dark],
      [0.238, 0.177, dark],
      [0.137, 0.239, dark],
      [0.101, 0.306, dark],
      [0.094, 0.824, dark],
      [0.154, 0.903, brass],
      [0.334, 0.939, dark],
      [0.481, 0.964, dark],
    ],
    5,
    18,
  );
  j.lathe(
    0,
    0,
    0,
    [
      [0.146, 0.957, walnut],
      [0.887, 0.957, dark],
      [0.957, 0.971, walnut],
      [0.994, 1.027, walnut],
      [0.982, 1.081, brass],
      [0.96, 1.092, sand],
      [0, 1.092, sand],
    ],
    1,
    40,
  );
  j.place(0, 1.093, 0.009, k * 0.332 + 0.216, () => {
    j.block(c, 0, 0.009, 0, 1.241, 0.016, 1.19, 8);
    for (const s of sides) j.block(linen, 0, 0.019, 0.545 * s, 1.146, 0.006, 0.02, 4);
  });
  const sign = k === 0 ? -1 : 1;
  j.place(0.603 * sign, 1.102, 0, 0.287 * sign, () => {
    j.block(ivory, 0, 0.031, 0, 0.162, 0.061, 0.551, 4);
    j.block(steel, 0, 0.078, 0, 0.045, 0.033, 0.397, 5);
    j.block(steel, 0, 0.088, -0.192, 0.076, 0.041, 0.116, 5);
  });
  pot(n, -0.254, 1.107, -0.597, 0.328, true, linen);
  part(n, 'cup', mint, 0.153, 1.192, -0.674, 0.162, 0.183, 0.163);
  part(n, 'ball', linen, 0.153, 1.289, -0.674, 0.155, 0.069, 0.154);
  j.finish(n);
  stool(g, seat.x, seat.z, c, k === 0 ? 1.378 : -1.373);
}
function espresso(g: Group, x: number, y: number, z: number) {
  const n = group(g, x, y, z),
    j = new Joinery();
  for (const s of sides) {
    j.block(dark, s * 0.603, 0.061, 0, 0.115, 0.118, 0.673);
    j.block(steel, s * 0.632, 0.457, -0.104, 0.141, 0.679, 0.651, 5);
    j.beam(dark, [s * 0.207, 0.589, 0.258], [s * 0.337, 0.579, 0.687], 0.084);
    part(n, 'cylinder', steel, s * 0.207, 0.573, 0.203, 0.179, 0.14, 0.181);
    part(n, 'cylinder', brass, s * 0.207, 0.489, 0.203, 0.106, 0.039, 0.106);
    cup(n, s * 0.205, 0.201, 0.198, s * 0.381, s > 0 ? linen : mint);
  }
  j.padded(0x263531, 0, 0.159, 0, 1.492, 0.117, 0.962, 0.059, 0, 5);
  j.block(steel, 0, 0.219, 0.164, 1.272, 0.017, 0.552, 5);
  for (let k = 0; k < 15; k++) j.block(dark, (k - 7) * 0.078, 0.228, 0.176, 0.025, 0.004, 0.499, 5);
  j.block(0x364952, 0, 0.5, -0.28, 1.28, 0.766, 0.221, 5);
  j.padded(cherry, 0, 0.859, 0.009, 1.553, 0.432, 1, 0.126, 0, 5);
  j.block(steel, 0, 0.694, 0.377, 1.38, 0.064, 0.276, 5);
  j.block(dark, 0, 1.102, 0, 1.271, 0.066, 0.813, 5);
  for (const s of sides) {
    part(n, 'cylinder', brass, s * 0.526, 0.856, 0.497, 0.236, 0.065, 0.241, PI / 2);
    part(n, 'cylinder', linen, s * 0.526, 0.856, 0.535, 0.184, 0.023, 0.184, PI / 2);
    bar(n, dark, s * 0.526, 0.856, 0.556, s * 0.526 + 0.044, 0.911, 0.556, 0.016);
    for (let k = 0; k < 3; k++)
      part(
        n,
        'cylinder',
        [0x60ce70, 0xffda73, 0x6da2ed][k]!,
        s * (0.184 + 0.088 * k),
        0.841,
        0.505,
        0.071,
        0.036,
        0.071,
        PI / 2,
      );
    part(n, 'cylinder', brass, s * 0.67, 0.837, -0.444, 0.157, 0.181, 0.159);
  }
  for (let k = 0; k < 3; k++) cup(n, (k - 1) * 0.425, 1.131, -0.057, 0, k % 2 ? mint : linen);
  j.finish(n);
}
function counter(g: Group, j: Joinery) {
  cabinetry(g, j, -1.62, -2.16, 8.314, 1.211, 1.176, mint, 0xffde9d, 7);
  const front = group(g, -1.62, 0.581, -1.493);
  part(front, 'soft', walnut, 0, 0, 0, 1.763, 0.681, 0.083);
  part(front, 'soft', 0xffd792, 0, 0, 0.054, 1.676, 0.604, 0.044);
  paw(front, 0, 0, 0.112, 0.573, mint);
  for (const s of sides) heart(front, s * 0.578, 0, 0.133, 0.281, cherry);
  espresso(g, -1.587, 1.179, -2.222);
  part(g, 'cylinder', dark, -4.393, 1.233, -2.16, 1.211, 0.119, 1.179);
  part(g, 'cylinder', brass, -4.393, 1.333, -2.16, 0.33, 0.238, 0.322);
  part(g, 'cylinder', linen, -4.393, 1.458, -2.16, 1.223, 0.134, 1.242);
  pie(g, -4.393, 1.538, -2.16, 0.521);
  for (let n = 0; n < 3; n++)
    part(g, 'cup', n % 2 ? ivory : mint, -5.398, 1.246 + n * 0.066, -2.017, 0.554, 0.136, 0.558);
  jar(g, j, -3.3, 1.179, -2.43, 0.182, 0.592, cacao);
  jar(g, j, -2.983, 1.179, -2.108, 0.188, 0.494, cherry);
  const platter = group(g, 0.668, 1.188, -2.24);
  part(platter, 'cup', linen, 0, 0.159, 0, 0.913, 0.308, 0.926);
  for (let k = 0; k < 7; k++) {
    const a = k * 2.39;
    part(
      platter,
      'ball',
      k % 3 ? orange : 0xf25927,
      0.279 * sin(a),
      0.268 + 0.164 * (k > 4 ? 1 : 0),
      0.269 * cos(a),
      0.253,
      0.267,
      0.241,
    );
    part(
      platter,
      'ball',
      0x44813e,
      0.279 * sin(a) + 0.045,
      0.384 + 0.164 * (k > 4 ? 1 : 0),
      0.269 * cos(a),
      0.163,
      0.044,
      0.061,
      0.16,
      0.34,
      0.489,
    );
  }
  juice(g, 1.421, 1.183, -2.174);
  juice(g, 1.952, 1.183, -2.214, 0xf45836);
  for (const [x, color] of [
    [-4.927, cherry],
    [-0.117, mint],
    [2.37, orange],
  ] as const)
    pendant(g, j, x, 3.737, -2.357, color);
  const back = group(g, -1.62, 0, -4.827);
  const b = new Joinery();
  cabinetry(back, b, 0, 0, 7.764, 0.917, 1.238, walnut, linen, 6, false);
  for (let q = 0; q < 7; q++)
    jar(
      back,
      b,
      q * 0.421 - 3.397,
      1.242,
      0.042,
      0.156,
      0.56 + 0.301 * cos(q * 3.86),
      [cherry, tea, orange][q % 3]!,
    );
  register(back, b, 1.188, 1.246, 0, -0.214);
  pot(back, 3.334, 1.196, -0.006, 0.671, false, cherry);
  b.finish(back);
}
function chalkboard(g: Group, j: Joinery) {
  pendantBoard(j, -0.361, 3.015, -5.385, 3.383, 2.214, 0x203c39);
  for (let i = 0; i < 3; i++) {
    const y = 3.463 - i * 0.463;
    const node = group(g, -1.553, y, -5.219);
    const icon = [cherry, tea, orange][i]!;
    if (i === 1) {
      part(node, 'cup', linen, 0, 0, 0, 0.359, 0.278, 0.241);
      part(node, 'ring', linen, 0.163, 0.052, 0.034, 0.156, 0.15, 0.227);
      for (const s of sides)
        part(node, 'ball', ivory, s * 0.067, 0.201, 0.01, 0.054, 0.096, 0.043, 0, 0, s * 0.341);
    } else if (!i) heart(node, 0, 0, 0, 0.341, 0xf98876);
    else part(node, 'cup', icon, 0, 0, 0, 0.286, 0.311, 0.234);
    for (let k = 0; k < 8; k++) {
      const x = -1.173 + k * 0.191;
      if (k !== i + 2)
        bar(g, linen, x, y + 0.027, -5.227, x + 0.109, y + sin(k * 4.44) * 0.046, -5.227, 0.038);
    }
    for (let k = 0; k <= i; k++) part(g, 'ball', brass, 0.824 - k * 0.179, y, -5.222, 0.123, 0.123, 0.033);
  }
}
export function bistro(g: Group) {
  const j = new Joinery();
  for (let i = 0; i < 3; i++) cafeTable(g, i);
  counter(g, j);
  chalkboard(g, j);
  cupboard(j, 5.519, -4.641, 3.526, 1.148, 2.872, 0x914932, 3);
  for (let row = 0; row < 3; row++) {
    const y = 0.238 + ((2.872 - 0.24) * row) / 3;
    for (let k = 0; k < 3; k++) {
      const x = 4.52 + k * 0.997;
      if (row === 0) {
        j.block(sand, x, y + 0.139, -4.537, 0.897, 0.276, 0.736);
        j.block(walnut, x, y + 0.162, -4.164, 0.669, 0.071, 0.036);
        for (let l = 0; l < 3; l++)
          part(
            g,
            'ball',
            l === 1 ? 0xe58136 : 0xf7b752,
            x + 0.214 * (l - 1),
            y + 0.38,
            -4.493,
            0.19,
            0.834,
            0.221,
            -0.231,
            0,
            (1 - l) * 0.175,
          );
      } else if (row === 1) pie(g, x, y, -4.515, 0.419, k % 2 ? cherry : sand);
      else {
        for (let l = 0; l < 2; l++)
          jar(
            g,
            j,
            x + 0.419 * (l - 0.5),
            y,
            -4.449,
            0.191,
            0.54 + ((k + l) % 2) * 0.145,
            [mint, cherry, cacao][k]!,
          );
      }
    }
  }
  j.block(0x653a2b, -6.638, 0.092, -0.356, 1.054, 0.093, 1.089);
  for (const x of [-6.993, -6.352]) {
    part(g, 'cup', x < -6.5 ? mint : scarlet, x, 0.279, -0.364, 0.603, 0.241, 0.603, PI);
    part(g, 'cylinder', x < -6.5 ? 0x79c6d6 : cacao, x, 0.406, -0.364, 0.426, 0.032, 0.426);
  }
  j.finish(g);
}
export class BistroMotion {
  private dishes = [0, 1, 2].map((k) => plated(group(), 0, 0, 0, k));
  private steam = group();
  private knife = group();
  private drip = group();
  private drink = group();
  constructor() {
    for (let i = 0; i < 13; i++) part(this.steam, 'ball', 0xfff8ea, 0, 0, 0, 0.043, 0.046, 0.048);
    part(this.knife, 'soft', 0xc6ceca, 0, 0, 0, 0.067, 0.117, 0.923);
    part(this.knife, 'soft', dark, 0, 0, 0.581, 0.121, 0.113, 0.461);
    for (let i = 0; i < 2; i++)
      part(this.drip, 'cylinder', cacao, i * 0.414 - 0.207, 0, 0, 0.026, 0.29, 0.026);
    part(this.drink, 'cup', orange, 0, 0.13, 0, 0.557, 0.596, 0.557);
    part(this.drink, 'cylinder', linen, 0, 0.462, 0, 0.557, 0.162, 0.563);
    part(this.drink, 'ring', tea, 0.327, 0.137, 0, 0.352, 0.387, 0.619);
  }
  draw(c: CafeDay | undefined, model: Character, t: number, items: Group[]) {
    if (!c) {
      this.mist(t, -1.337, 2.52, -2.14, 0.47, items);
      return;
    }
    const m = c.making;
    if (m) {
      const u = recipeNeedle(c);
      if (m.kind === 0) {
        this.knife.position.set(-4.914 + u, -0.117 * sin(u * PI) + 2.11, -2.033);
        this.knife.rotation.set(-0.244 + 0.086 * sin(t * 4.3), -0.236 + 0.443 * u, 0);
        items.push(this.knife);
      } else if (m.kind === 1) {
        this.drip.position.set(-1.587, 1.59, -2.019);
        this.drip.scale.y = 0.64 + 0.172 * sin(t * 16.481);
        items.push(this.drip);
        this.mist(t, -1.99, 1.71, -1.764, 0.8, items);
      } else {
        this.drink.position.set(1.776 + 0.136 * sin(t * 6.023), 2.394, -2.186);
        this.drink.rotation.z = 0.87 + sin(t * 3.419) * 0.315;
        items.push(this.drink);
        for (let i = 0; i < this.steam.children.length; i++) {
          const a = this.steam.children[i]!,
            u = (i / 13 + t * 2.452) % 1;
          a.position.set(1.416 + 0.124 * (1 - u), 2.548 - u * 0.954, -2.218);
          a.scale.setScalar(0.067);
          a.userData.ink = orange;
        }
        items.push(this.steam);
      }
    }
    for (const [k, dish] of this.dishes.entries()) {
      const table = c.orders.indexOf(k);
      const target = piece(7, 'table' + table);
      if (c.done.includes(table)) dish.position.set(target.x, 1.178, target.z);
      else if (c.held === k) {
        const left = model.at('palm')!,
          right = model.at('otherHand')!;
        const u = (c.handoff?.time ?? 0) / 0.52;
        const w = u * u * (3 - 2 * u);
        const x = (left.x + right.x) * 0.5,
          z = (left.z + right.z) * 0.5;
        dish.position.set(
          x * (1 - w) + target.x * w,
          (Math.max(left.y, right.y) + 0.043) * (1 - w) + 1.178 * w + 0.223 * sin(PI * u),
          z * (1 - w) + target.z * w,
        );
      } else continue;
      dish.rotation.y = 0.118;
      items.push(dish);
      if (k === 1 && (!m || m.kind === 0))
        this.mist(t, dish.position.x, dish.position.y + 0.591, dish.position.z, 0.654, items);
    }
  }
  private mist(t: number, x: number, y: number, z: number, scale: number, items: Group[]) {
    for (const [i, n] of this.steam.children.entries()) {
      const u = (i * 0.081 + t * 0.714) % 1;
      const r = 0.067 * sin(PI * u);
      n.scale.set(r * scale, r * scale * 1.12, r * scale);
      n.position.set(
        x + 0.094 * sin(t * 4.23 + u * 5) + 0.058 * sin(i * 10.6),
        y + u * 0.863 * scale,
        z + 0.051 * cos(i * 0.516),
      );
      n.userData.ink = 0xfff2d6;
    }
    items.push(this.steam);
  }
}
