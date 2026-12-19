import type { Character } from '../cast.ts';
import { bar, group, part, shadow, type Group } from '../sculpt.ts';
import { brass, ivory, paw, bone } from '../world/facade.ts';
import { clamp } from '../atlas.ts';
import { frameSize } from '../album.ts';
import type { Viewpoint } from './course.ts';
import { type Relic, cell, tiles, tileSize } from './relic.ts';

const { sin, cos, PI } = Math;
const iron = 0x5e4d59;
const colors = [0xf64142, 0x2cbdd7, 0xa755ed];
const shades = [0x9d1535, 0x136b97, 0x5639ab];

function paving() {
  const g = group();
  for (const i of tiles) {
    const p = cell(i);
    const c = [0xc9a98b, 0xe5ccab, 0xe0c5ad, 0xd3b89e, 0xead6b9][i % 5]!;
    part(g, 'soft', c, p.x, 0.039, p.z, tileSize - 0.028, 0.182, tileSize - 0.028);
    for (const s of [-1, 1]) {
      part(g, 'box', 0xac846c, p.x + s * 0.656, 0.133, p.z + s * 0.656, 0.092, 0.008, 0.092, 0, 0.785);
    }
  }
  part(g, 'soft', 0x776157, 61, 0.045, 26.975, tileSize * 7 + 0.18, 0.092, tileSize * 5 + 0.198);
  return g;
}
function block() {
  const g = group();
  part(g, 'soft', 0x66576a, 0, 0.223, 0, 1.369, 0.207, 1.369);
  for (const s of [-1, 1])
    part(g, 'soft', s === 1 ? 0x89767a : 0x938588, s * 0.313, 0.517, 0, 0.611, 0.43, 1.161);
  part(g, 'soft', 0x736370, 0, 0.792, 0, 1.274, 0.177, 1.274);
  part(g, 'soft', 0xb7a3a2, 0, 0.94, 0, 1.344, 0.191, 1.344);
  part(g, 'soft', 0x738642, 0, 1.025, 0, 1.143, 0.087, 1.154);
  for (let j = 0; j < 7; j++) {
    part(
      g,
      'bud',
      j % 2 ? 0xa9bd4b : 0x78913b,
      0.483 * sin(4 * j),
      1.051,
      0.502 * cos(4 * j),
      0.421,
      0.225,
      0.354,
    );
  }
  shadow(g, 0, 0, 2.1, 2.1, 0.145);
  return g;
}
function gem(i: number) {
  const g = group(),
    c = colors[i]!;
  part(g, 'cone', shades[i]!, 0, -0.196, 0, 0.99, 0.549, 0.99, PI);
  part(g, 'cup', c, 0, 0.198, 0, 0.991, 0.287, 0.991, PI);
  part(g, 'cylinder', c, 0, 0.036, 0, 1.011, 0.036, 1.011);
  for (let j = 0; j < 8; j++) {
    const p = group(g, 0, 0, 0, j * PI * 0.25);
    bar(p, j % 2 ? shades[i]! : 0xffdf8a, 0, 0.346, 0.353, 0, 0.039, 0.505, 0.031);
    bar(p, j % 2 ? c : brass, 0, 0.038, 0.505, 0, -0.468, 0, 0.021);
  }
  part(g, 'soft', 0xffffd6, 0.107, 0.342, 0.083, 0.167, 0.016, 0.269, 0, 0.774);
  return g;
}
function lock(i: number) {
  const g = group();
  for (const [w, y, c] of [
    [1.483, 0.153, iron],
    [1.359, 0.204, brass],
    [1.147, 0.221, shades[i]!],
    [1.016, 0.246, colors[i]!],
  ] as const)
    part(g, 'cylinder', c, 0, y, 0, w, 0.063, w);
  const k = group(g, 0, 0.289, 0);
  k.rotation.x = -PI * 0.5;
  paw(k, 0, 0, 0, 0.768, ivory);
  return g;
}
function prize() {
  const root = group(),
    g = group(root, 0, 0.062, 0, -0.188),
    base = 0x793524,
    plank = 0x984528;
  shadow(g, 0, 0, 2.44, 1.77, 0.029);
  part(g, 'soft', base, 0, 0.351, 0, 1.424, 0.683, 0.911);
  for (let j = 0; j < 3; j++) part(g, 'soft', plank, 0, 0.158 + j * 0.182, 0, 1.446, 0.166, 0.927);
  const lid = group(g, 0, 0.68, -0.46);
  part(lid, 'soft', plank, 0, 0.149, 0.46, 1.456, 0.274, 0.926);
  part(lid, 'cylinder', base, 0, 0.254, 0.46, 0.474, 1.395, 0.885, 0, 0, PI * 0.5);
  part(lid, 'soft', 0x4c2632, 0, -0.002, 0.472, 1.246, 0.063, 0.707);
  for (const s of [-1, 1]) {
    const x = s * 0.534;
    part(lid, 'cylinder', brass, x, 0.245, 0.46, 0.52, 0.109, 0.928, 0, 0, PI * 0.5);
    part(lid, 'soft', brass, x, 0.116, 0.46, 0.116, 0.284, 0.968);
    part(g, 'soft', brass, x, 0.327, 0, 0.114, 0.664, 0.974);
    for (const y of [0.128, 0.558]) part(g, 'ball', ivory, x, y, 0.482, 0.063, 0.063, 0.042);
  }
  for (const y of [0.09, 0.647]) part(g, 'soft', brass, 0, y, 0, 1.489, 0.083, 0.969);
  part(g, 'soft', brass, 0, 0.574, 0.492, 0.301, 0.277, 0.089);
  part(g, 'ball', iron, 0, 0.609, 0.534, 0.097, 0.097, 0.033);
  part(g, 'box', iron, 0, 0.556, 0.539, 0.046, 0.091, 0.022);
  for (let i = 0; i < 34; i++) {
    const x = 0.551 * sin(i * 2.37),
      z = 0.283 * cos(i * 1.73);
    part(
      g,
      'cylinder',
      i % 2 ? brass : 0xffe571,
      x,
      0.703 + 0.052 * sin(i * 1.601),
      z,
      0.199,
      0.043,
      0.194,
      0.234 * cos(i),
      0,
      sin(i * 1.571) * 0.294,
    );
  }
  const trophy = group(g);
  bone(trophy, 0, 0, 0, 1.052, brass, 0.273);
  return { root, lid, trophy };
}
export function vaultCamera(m: Relic, aspect: number): Viewpoint {
  const n = clamp(m.step === 'treasure' ? m.age / 0.91 : 0, 0, 1),
    k = n * n * (3 - 2 * n);
  const h = Math.max(innerHeight < 535 ? 14.861 : 12.817, 13.967 / aspect);
  return {
    x: 61,
    z: 26.607 - 4.1 * k,
    h: h * (1 - k) + (3.931 / frameSize(aspect, 1)) * k,
    elevation: 0.909 - k * 0.617,
    eye: 0.601 + 0.349 * k,
    yaw: 0,
    steady: true,
  };
}
export class Vault {
  private floor = paving();
  private blocks = Array.from({ length: 6 }, block);
  private targets = colors.map((_, k) => lock(k));
  private gems = colors.map((_, k) => gem(k));
  private box = prize();
  private carry = group();
  private spark = Array.from({ length: 21 }, (_, i) => {
    const a = group();
    for (const sign of [-1, 1])
      part(a, 'soft', i % 2 ? 0xffd340 : 0xffffcd, 0, 0, 0, 0.144, 0.036, 0.039, 0, 0, sign * 0.785);
    return a;
  });
  constructor() {
    shadow(this.carry, 0, 0, 1.56, 1.41, 0.148);
    part(this.carry, 'cylinder', iron, 0, 0.227, 0, 1.013, 0.181, 1.013);
    part(this.carry, 'cup', brass, 0, 0.327, 0, 0.97, 0.135, 0.97);
    part(this.carry, 'cylinder', iron, 0, 0.389, 0, 0.764, 0.018, 0.764);
  }
  draw(m: Relic, dog: Character, t: number, items: Group[]) {
    const b = m.floor,
      stone = cell(b.stone),
      goal = cell(b.goal);
    const shift = m.moves.find((v) => v.d === m.direction);
    const p = m.slide && shift ? cell(shift.dest) : stone;
    const x = stone.x + (p.x - stone.x) * m.slide,
      z = stone.z + (p.z - stone.z) * m.slide;
    const open = m.step === 'unlock',
      final = m.step === 'treasure';
    const { root, lid, trophy } = this.box;
    const k = final ? clamp((m.age - 0.49) * 1.749, 0, 1) : 0;
    root.position.set(final ? 61.781 : 61, final ? 0 : 0.094, final ? 22.789 : 21.85);
    lid.rotation.x = -k * 1.836;
    trophy.position.y = 0.56 + k * (0.644 + 0.053 * cos(t * 4.116));
    trophy.rotation.y = t * 0.733;
    trophy.visible = k > 0.334;
    items.push(root);
    if (!final) {
      const pad = this.targets[m.level]!;
      items.push(this.floor, this.carry, pad);
      for (const [i, index] of b.walls.entries()) {
        const wall = this.blocks[i]!,
          q = cell(index);
        wall.position.set(q.x, 0, q.z);
        items.push(wall);
      }
      pad.position.set(goal.x, 0, goal.z);
      this.carry.position.set(x, open ? 0.104 : 0, z);
    }
    for (const [i, c] of this.gems.entries()) {
      if (!final && i > m.level) continue;
      const seated = i < m.level || final;
      const v = seated ? 1 : open ? clamp((m.age - 0.111) / 1.179, 0, 1) : 0;
      const s = v * v * (3 - 2 * v);
      const a = final ? 61.783 + (i - 1) * 0.349 : 61 + (i - 1) * 0.85;
      c.position.set(
        x + (a - x) * s,
        (1.011 + 0.061 * sin(t * 3.65)) * (1 - s) + (final ? 0.81 : 2.552) * s + sin(s * PI) * 2.051,
        z + ((final ? 23.048 : 21.438) - z) * s,
      );
      c.rotation.y = t * 1.351 + i;
      c.scale.setScalar(final ? 0.233 : 1 - s * 0.428);
      items.push(c);
    }
    if (open || final)
      for (const [i, q] of this.spark.entries()) {
        const u = (m.age * 1.131 + i * 0.391) % 1;
        const r = (0.222 + u) * 1.174;
        q.position.set(
          (final ? 61.689 : goal.x) + sin(i * 2.4) * r,
          u * 1.988 + 0.265,
          (final ? 22.738 : goal.z) + cos(i * 2.4) * r,
        );
        q.scale.setScalar(sin(u * PI));
        q.rotation.z = t + i;
        items.push(q);
      }
    dog.pose(t, 0, final ? { x: 61.187, y: 1.381, z: 24.77, portrait: true } : { x, y: 0.434, z });
    if (!final) dog.root.position.y += 0.078;
    return final ? 0 : 0.137;
  }
}
