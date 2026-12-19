import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { ivory, brass, dark, walnut, paw, bone, sides } from '../world/facade.ts';
import { tennis } from '../props.ts';
import { linen } from './shell.ts';

const { PI, cos, sin } = Math;
export const cherry = 0xe2693e,
  pepper = 0x75b29a,
  lilac = 0x997099,
  ocean = 0x397d99;
export function plush(
  g: Group,
  x: number,
  y: number,
  z: number,
  r: number,
  c = 0xdb834c,
  angle = 0,
  rabbit = false,
) {
  const u = group(g, x, y, z, angle);
  u.scale.setScalar(r);
  part(u, 'ball', c, 0, 0.331, 0, 0.604, 0.642, 0.492);
  part(u, 'ball', linen, 0, 0.321, 0.126, 0.447, 0.519, 0.313);
  part(u, 'ball', c, 0, 0.794, 0, 0.832, 0.749, 0.678);
  part(u, 'ball', linen, 0, 0.69, 0.27, 0.431, 0.273, 0.241);
  part(u, 'ball', 0x563732, 0, 0.733, 0.391, 0.114, 0.076, 0.064);
  part(u, 'ball', 0xffe6ca, -0.023, 0.748, 0.416, 0.033, 0.021, 0.027);
  bar(u, dark, 0, 0.724, 0.401, 0, 0.673, 0.401, 0.016);
  for (const s of sides) {
    part(u, 'ball', c, s * 0.299, 0.559, 0.031, 0.216, 0.373, 0.192, -0.341, 0, s * 0.341);
    part(u, 'ball', c, s * 0.226, 0.159, 0.217, 0.254, 0.239, 0.31, -0.508);
    part(u, 'ball', linen, s * 0.225, 0.16, 0.34, 0.184, 0.174, 0.079, -0.509);
    paw(u, s * 0.225, 0.16, 0.38, 0.119, c).rotation.x = -0.416;
    part(
      u,
      'ball',
      c,
      s * 0.271,
      rabbit ? 1.289 : 1.04,
      -0.04,
      0.318,
      rabbit ? 0.787 : 0.344,
      0.182,
      0,
      0,
      -s * 0.286,
    );
    part(
      u,
      'ball',
      rabbit ? 0xf78e89 : linen,
      s * 0.276,
      rabbit ? 1.315 : 1.055,
      0.022,
      0.184,
      rabbit ? 0.581 : 0.211,
      0.103,
      0,
      0,
      -s * 0.286,
    );
    part(u, 'ball', dark, s * 0.153, 0.841, 0.307, 0.084, 0.093, 0.083);
    part(u, 'ball', 0xffffff, s * 0.153 - 0.011, 0.862, 0.339, 0.032, 0.031, 0.028);
    bar(u, dark, 0, 0.674, 0.401, s * 0.052, 0.655, 0.387, 0.019);
    bar(u, dark, s * 0.052, 0.655, 0.387, s * 0.102, 0.683, 0.37, 0.017);
    part(u, 'ball', cherry, s * 0.08, 0.504, 0.227, 0.122, 0.094, 0.064, 0, 0, -s * 0.438);
  }
  part(u, 'ball', brass, 0, 0.502, 0.257, 0.081, 0.079, 0.062);
  return u;
}
export function flyingDisc(c = 0x3da1b3) {
  const g = group();
  part(g, 'cylinder', c, 0, 0.016, 0, 0.411, 0.052, 0.411);
  part(g, 'ring', c, 0, 0, 0, 0.476, 0.476, 0.607, PI / 2);
  part(g, 'ring', linen, 0, 0.041, 0, 0.327, 0.327, 0.224, PI / 2);
  paw(g, 0, 0.046, 0, 0.163, ivory).rotation.x = -PI / 2;
  return g;
}
export function toy(i: number) {
  if (i === 0) return tennis();
  if (i === 1) return flyingDisc(0xdc4b42);
  const u = group();
  bone(u, 0, 0, 0, 0.422, 0xffcb77);
  for (let k = 0; k < 5; k++)
    part(u, 'cylinder', k % 2 ? ivory : cherry, (k - 2) * 0.034, 0, 0, 0.099, 0.037, 0.099, 0, 0, PI / 2);
  return u;
}
export function ration(g: Group, j: Joinery, x: number, y: number, z: number, r: number, c: number) {
  const w = 0.728 * r,
    d = 0.487 * r;
  const f = z + d * 0.5;
  j.padded(tint(c, 0.72), x, y + 0.091 * r, z, w * 0.97, 0.139 * r, d, 0.086 * r, 0.003, 4);
  j.padded(c, x, y + 0.489 * r, z, w, 0.822 * r, d, 0.087 * r, 0.017, 4);
  j.padded(tint(c, 0.876), x, y + 0.846 * r, z, w, 0.214 * r, d * 0.738, 0.091 * r, 0, 4);
  j.block(c, x, y + 0.942 * r, z, w * 0.947, 0.132 * r, d * 0.388, 4);
  j.block(ivory, x, y + 0.953 * r, z, w * 0.986, 0.041 * r, d * 0.478, 4);
  part(g, 'cylinder', linen, x, y + 0.556 * r, f + 0.013, 0.461 * r, 0.033, 0.469 * r, PI / 2);
  paw(g, x, y + 0.556 * r, f + 0.047, 0.336 * r, c);
  j.padded(ivory, x, y + 0.233 * r, f + 0.012, w * 0.684, 0.085 * r, 0.042, 0.037, 0, 4);
  j.block(tint(c, 0.618), x, y + 0.232 * r, f + 0.038, w * 0.51, 0.027, 0.02);
}
export function wicker(g: Group, j: Joinery, x: number, y: number, z: number, r: number, c: number) {
  for (let k = 0; k < 8; k++) {
    const h = 0.062 + k * 0.086;
    const radius = 0.392 + h * 0.188;
    j.lathe(
      x,
      y,
      z,
      [
        [radius * r, h * r, k % 2 ? walnut : c],
        [r * (radius + 0.031), r * (h + 0.029), c],
        [r * (radius + 0.037), r * (h + 0.078), tint(c, 0.882)],
        [r * (radius + 0.011), r * (h + 0.092), walnut],
      ],
      4,
      23,
    );
  }
  for (let k = 0; k < 14; k++) {
    const t = (k * PI) / 7;
    bar(
      g,
      walnut,
      x + 0.426 * r * cos(t),
      y + 0.066 * r,
      z + 0.426 * r * sin(t),
      x + 0.579 * r * cos(t),
      y + 0.734 * r,
      z + 0.579 * r * sin(t),
      0.046 * r,
    );
  }
  part(g, 'ring', 0xf3d08e, x, y + 0.784 * r, z, 1.235 * r, 1.235 * r, 1.216 * r, PI / 2);
  part(g, 'cylinder', dark, x, y + 0.646 * r, z, 1.031 * r, 0.16 * r, 1.031 * r);
}
export function groomingBrush() {
  const u = group();
  part(u, 'ball', walnut, 0, 0.046, 0, 0.282, 0.076, 0.391);
  part(u, 'ball', 0xdf9b5b, 0, 0.066, 0.247, 0.111, 0.087, 0.366, -0.133);
  part(u, 'ball', 0x4c3b39, 0, 0.024, 0, 0.251, 0.061, 0.356);
  for (let k = 0; k < 6; k++)
    for (let n = 0; n < 6; n++) {
      const x = (k - 2.5) * 0.041,
        z = (n - 2.5) * 0.055;
      if (x * x + z * z * 0.561 > 0.014) continue;
      part(u, 'cylinder', linen, x, -0.036, z, 0.026, 0.097, 0.022, 0, 0, x * 0.349);
    }
  part(u, 'ring', brass, 0, 0.101, 0.379, 0.052, 0.052, 0.066, PI / 2);
  paw(u, 0, 0.083, 0, 0.146, linen).rotation.x = -PI / 2;
  return u;
}
