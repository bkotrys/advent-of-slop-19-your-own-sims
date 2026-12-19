import { Joinery, type XYZ, tint, finish } from './joinery.ts';
import { group, part, bar, type Group } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { Sprigs } from './sprigs.ts';
const { PI, cos, sin } = Math;
export const ivory = 0xffecc8,
  dark = 0x5c3729,
  brass = 0xf5b54d,
  glass = 0x92d9e3,
  walnut = 0x935232,
  mint = 0x32766c,
  scarlet = 0xe05b43,
  cocoa = 0x673a37,
  purple = 0x754770;
const { boards, plaster, stone } = finish;
export const sides = [-1, 1];
export function paw(g: Group, x: number, y: number, z: number, r: number, ink: number) {
  const node = group(g, x, y, z);
  node.scale.setScalar(r);
  part(node, 'ball', ink, 0, -0.157, 0, 0.554, 0.471, 0.173);
  for (const s of sides) {
    part(node, 'ball', ink, s * 0.168, -0.224, 0, 0.307, 0.271, 0.153, 0, 0, s * 0.394);
    part(node, 'ball', ink, s * 0.137, 0.223, 0, 0.239, 0.323, 0.189, 0, 0, -s * 0.241);
    part(node, 'ball', ink, s * 0.392, 0.108, 0, 0.212, 0.301, 0.148, 0, 0, -s * 0.449);
  }
  return node;
}
export function heart(g: Group, x: number, y: number, z: number, r: number, c: number) {
  const a = group(g, x, y, z);
  a.scale.setScalar(r);
  for (const s of sides) part(a, 'ball', c, s * 0.153, 0.029, 0, 0.561, 0.891, 0.186, 0, 0, -s * 0.669);
  part(a, 'soft', c, 0, -0.123, 0.013, 0.484, 0.485, 0.129, 0, 0, PI * 0.25);
  return a;
}
export function bone(g: Group, x: number, y: number, z: number, r: number, c: number, angle = 0) {
  const a = group(g, x, y, z);
  a.scale.setScalar(r);
  a.rotation.z = angle;
  part(a, 'soft', c, 0, 0, 0, 0.93, 0.229, 0.173);
  for (const s of sides)
    for (const d of sides) part(a, 'ball', c, s * 0.441, d * 0.099, 0, 0.239, 0.251, 0.201);
  return a;
}

export function base(j: Joinery, w: number, h: number, d: number, c: number, bottom = 0, p: number = stone) {
  j.block(c, 0, bottom + h * 0.5, 0, w, h, d, p);
}
export function foundation(j: Joinery, h: number, c: number, w = 10, d = 7.2) {
  base(j, w, h, d, c, 0, plaster);
  base(j, w + 0.072, 0.424, d + 0.068, 0x806057);
  base(j, w + 0.213, 0.171, d + 0.172, ivory, 0.384);
  base(j, w + 0.253, 0.148, d + 0.214, tint(c, 0.788), h - 0.207);
  base(j, w + 0.342, 0.142, d + 0.321, ivory, h - 0.091);
}
export function cornerStones(j: Joinery, h: number, c: number, w = 10, d = 7.2) {
  const n = Math.floor((h - 0.7) / 0.369);
  const height = (h - 0.724) / n;
  for (const sx of sides)
    for (const sz of sides) {
      for (let i = 0; i < n; i++) {
        const len = i % 2 ? 0.547 : 0.778;
        j.block(
          tint(c, 0.943 + 0.097 * sin(i)),
          sx * (w * 0.5 - 0.5 * len + 0.059),
          0.584 + (i + 0.5) * height,
          sz * (d * 0.5 - (1.331 - len) * 0.5 + 0.05),
          len,
          height - 0.026,
          1.34 - len,
          stone,
        );
      }
    }
}

export function awning(
  j: Joinery,
  x: number,
  y: number,
  z: number,
  w: number,
  r: number,
  accent: number,
  n = 7,
  fall = 0.523,
) {
  const pitch = w / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? ivory : accent;
    const left = x - w * 0.5 + pitch * i,
      right = left + pitch;
    const point = (u: number, t: number): XYZ => [u, y - fall * (1 - cos(t * 1.315)), z + r * sin(1.315 * t)];
    for (let k = 0; k < 6; k++) {
      const a = k / 6,
        b = (k + 1) / 6;
      j.facet(
        c,
        4,
        [point(left, a), point(left, b), point(right, b), point(right, a)],
        [0.825, 0.916, 1.056, 0.945],
      );
    }
    const edge = point(left, 1);
    j.block(c, (left + right) * 0.5, edge[1] - 0.06, edge[2], pitch, 0.137, 0.074, 4);
    for (let k = 0; k < 8; k++) {
      const l = -PI * 0.5 + (k * PI) / 8;
      const p = (a: number): XYZ => [
        left + 0.5 * pitch * (1 + sin(a)),
        edge[1] - 0.11 - cos(a) * pitch * 0.391,
        edge[2] + 0.035,
      ];
      j.facet(c, 4, [[left + 0.5 * pitch, edge[1] - 0.074, edge[2] + 0.035], p(l), p(l + PI / 8)]);
    }
    if (!i || i === n - 1) {
      const u = i ? right : left;
      j.beam(dark, [u, y - 0.971, z], [u, edge[1] - 0.084, edge[2]], 0.063, 0.068);
    }
  }
  j.block(dark, x, y + 0.04, z, w + 0.096, 0.097, 0.149);
}
type WindowOptions = {
  trim?: number;
  shutters?: number;
  arch?: number;
  divisions?: number;
  half?: number;
  frame?: number;
};
export function windowFrame(
  j: Joinery,
  x: number,
  b: number,
  z: number,
  w: number,
  h: number,
  o: WindowOptions = {},
) {
  const { trim = ivory, shutters = 0, arch = 0, divisions = 3, half = 0.598, frame = 0.119 } = o;
  const y = b + h * 0.5;
  j.block(dark, x, y, z + 0.01, w + 0.066, h + 0.059, 0.148, boards);
  j.block(trim, x, y, z + 0.104, w, h, 0.163, boards);
  j.block(glass, x, y, z + 0.201, w - 2 * frame, h - 2 * frame, 0.083, finish.glass);
  if (arch) {
    j.fan(trim, x, b + h, z + 0.156, w * 0.5, arch, boards);
    j.fan(glass, x, b + h, z + 0.195, w * 0.5 - frame, arch - frame, finish.glass);
    j.arch(trim, x, b + h, z + 0.256, w * 0.5, arch, frame, 0.173);
    for (const s of [-1, 0, 1]) {
      const a = s * 0.86;
      j.beam(
        trim,
        [x, b + h, z + 0.232],
        [x + sin(a) * w * 0.462, b + h + cos(a) * (arch - 0.036), z + 0.234],
        0.064,
        0.063,
      );
    }
    j.block(trim, x, b + h, z + 0.24, w + 0.13, 0.116, 0.156, boards);
  }
  for (let i = 1; i < divisions; i++) {
    j.block(trim, x - w * 0.5 + (i * w) / divisions, y, z + 0.24, 0.076, h - 0.145, 0.083);
  }
  if (half > 0) j.block(trim, x, b + h * half, z + 0.249, w - 0.182, 0.082, 0.084);
  j.block(dark, x, b - 0.091, z + 0.08, w + 0.245, 0.109, 0.232);
  j.block(ivory, x, b - 0.016, z + 0.146, w + 0.237, 0.132, 0.408);
  if (shutters)
    for (const s of sides) {
      const sw = Math.min(0.59, w * 0.291),
        xx = x + s * (w + sw + 0.113) * 0.5;
      j.block(tint(shutters, 0.663), xx, y, z + 0.023, sw, h, 0.103);
      for (let i = 0; i < 8; i++) {
        const dy = b + 0.214 + (h - 0.428) * (i / 7);
        j.place(
          xx,
          dy,
          z + 0.116,
          0,
          () => j.block(shutters, 0, 0, 0, sw - 0.083, (h - 0.261) / 8, 0.074),
          0.189,
        );
      }
      for (const k of sides) j.block(shutters, xx + k * (sw - 0.066) * 0.5, y, z + 0.147, 0.082, h, 0.098);
      for (const k of sides)
        j.block(dark, xx + s * (sw * 0.5 - 0.099), y + k * h * 0.398, z + 0.227, 0.269, 0.079, 0.047);
    }
}
export function facadeSides(j: Joinery, h: number, w: number, d: number, c: number, upper = false) {
  for (const s of sides) {
    j.place(s * w * 0.5, 0, 0, s * PI * 0.5, () => {
      for (const k of sides)
        windowFrame(j, k * d * 0.244, 0.958, 0, 1.56, Math.min(1.77, h - 1.742), {
          shutters: c,
          divisions: 2,
          arch: 0.44,
        });
    });
  }
  j.place(0, 0, -d * 0.5, PI, () => {
    for (const x of [-0.32, 0, 0.32])
      windowFrame(j, x * w, 1.061, 0, 1.956, Math.min(1.7, h - 1.7), {
        shutters: c,
        arch: upper ? 0.626 : 0.356,
      });
  });
}

export function frontDoor(j: Joinery, g: Group, c: number, z = 3.6, height = 2.89, w = 2.19, round = true) {
  j.block(dark, 0, height * 0.5, z, w + 0.374, height + 0.171, 0.246);
  j.block(ivory, 0, height * 0.5, z + 0.105, w + 0.295, height + 0.167, 0.191);
  j.block(tint(c, 0.617), 0, height * 0.5, z + 0.216, w, height, 0.144);
  for (const s of sides) {
    const x = s * w * 0.244;
    j.block(c, x, height * 0.5, z + 0.298, w * 0.481, height - 0.151, 0.066);
    j.block(dark, x, height * 0.643, z + 0.347, w * 0.389, height * 0.495, 0.064);
    j.block(glass, x, height * 0.643, z + 0.389, w * 0.349, height * 0.46, 0.058, 3);
    j.block(c, x, height * 0.752, z + 0.423, w * 0.373, 0.069, 0.061);
    j.block(tint(c, 0.69), x, height * 0.221, z + 0.351, w * 0.341, height * 0.198, 0.045);
    j.block(tint(c, 1.154), x, height * 0.226, z + 0.375, w * 0.273, height * 0.141, 0.041);
    for (const dy of [-0.161, 0.161])
      part(g, 'ball', brass, s * 0.136, 1.176 + dy, z + 0.437, 0.105, 0.114, 0.117);
    bar(g, brass, s * 0.136, 1.014, z + 0.503, s * 0.136, 1.342, z + 0.503, 0.069);
  }
  if (round) {
    j.fan(ivory, 0, height, z + 0.232, w * 0.565, 0.869, 1);
    j.fan(glass, 0, height, z + 0.321, w * 0.482, 0.716, 3);
    j.arch(ivory, 0, height, z + 0.384, w * 0.569, 0.861, 0.179, 0.251);
    for (const s of [-1, 0, 1]) {
      const a = s * 0.796;
      j.beam(
        c,
        [0, height, z + 0.336],
        [w * 0.469 * sin(a), height + 0.708 * cos(a), z + 0.343],
        0.066,
        0.062,
      );
    }
  } else j.block(ivory, 0, height + 0.083, z + 0.196, w + 0.531, 0.186, 0.421, 7);
  j.block(ivory, 0, 0.085, z + 0.364, w + 0.55, 0.169, 0.647, 7);
  j.block(tint(c, 0.737), 0, 0.044, z + 0.782, w * 0.952, 0.091, 0.499, 4);
  for (let i = -1; i <= 1; i++) j.block(0xffdf8f, 0.164 * i, 0.096, z + 0.762, 0.066, 0.015, 0.382, 4);
}
export function flowerBox(
  j: Joinery,
  v: Sprigs,
  x: number,
  y: number,
  z: number,
  w: number,
  c: number,
  seed = 91,
) {
  j.block(dark, x, y, z, w, 0.348, 0.439);
  j.block(c, x, y, z + 0.046, w + 0.052, 0.266, 0.469);
  j.block(tint(c, 1.167), x, y + 0.129, z + 0.037, w + 0.113, 0.078, 0.561);
  const random = seeded(seed);
  for (let i = 0; i < 12 * w; i++) {
    const u = (random() - 0.5) * w,
      a = random() * 2 * PI;
    v.leaf(
      x + u,
      y + 0.145,
      z + 0.131,
      a,
      0.21 + random() * 0.237,
      0.049 + random() * 0.262,
      0.058 + random() * 0.063,
      0.104,
      i % 3 ? 0x649838 : 0x418440,
      0.062,
      0.36,
    );
    if (i % 2)
      v.flower(
        x + u,
        y + 0.181,
        z + 0.091,
        0.161 + random() * 0.269,
        0.082 + random() * 0.092,
        [0xffc333, 0xfffaf0, 0xff7f84, 0xeb4c32, 0xffa5bb][i % 5]!,
        a,
        6,
      );
  }
}
export function vines(v: Sprigs, x: number, y: number, z: number, w: number, seed: number) {
  const random = seeded(seed);
  for (let i = 0; i < Math.ceil(w * 4); i++) {
    const u = x + (random() - 0.5) * w;
    const span = 0.311 + 1.619 * random() ** 1.8;
    const dx = random() * 0.237 - 0.119;
    const h = y + random() * 0.172;
    v.rod(u, h, z, u + dx, h - span, z + 0.083, 0.014, 0.006, 0x497132, 0.086, 0.416, 3);
    const n = Math.ceil(span / 0.107);
    for (let k = 0; k < n; k++) {
      const r = k / n;
      const shade = k % 3 ? 0x559443 : 0x95b93f;
      v.leaf(
        u + r * dx,
        h - r * span,
        z + 0.083 * r,
        (k % 2 ? 0 : PI) + random() * 0.856,
        0.163 + random() * 0.127,
        -0.101 - random() * 0.171,
        0.121,
        0.055,
        shade,
        0.073 + r * 0.261,
        0.31 + r * 0.357,
      );
      if (random() < 0.147)
        v.flower(u + r * dx, h - r * span, z + 0.12, 0.071, 0.122, 0xffcb37, 1.566, 6, false);
    }
  }
}
export function lantern(g: Group, x: number, y: number, z: number) {
  const node = group(g, x, y, z);
  part(node, 'soft', dark, 0, 0.096, 0.021, 0.229, 0.441, 0.16);
  bar(node, dark, 0, 0.321, 0.021, 0, 0.397, 0.407, 0.071);
  part(node, 'ring', brass, 0, 0.313, 0.392, 0.186, 0.182, 0.284);
  part(node, 'cup', 0xffd05c, 0, -0.013, 0.395, 0.319, 0.436, 0.244);
  part(node, 'cone', mint, 0, 0.212, 0.394, 0.477, 0.201, 0.452);
  part(node, 'cylinder', dark, 0, -0.246, 0.398, 0.311, 0.083, 0.301);
  for (const s of sides)
    for (const k of sides) {
      bar(node, dark, s * 0.095, -0.213, 0.395 + k * 0.083, s * 0.124, 0.149, 0.395 + k * 0.109, 0.029);
    }
}
