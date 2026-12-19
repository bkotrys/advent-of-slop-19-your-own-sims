import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { ivory, brass, dark, walnut, mint, paw, sides } from '../world/facade.ts';
import { sand, steel, linen } from './shell.ts';

export function cabinetry(
  g: Group,
  j: Joinery,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  trim: number,
  top: number,
  n = 3,
  carved = true,
) {
  const low = tint(trim, 0.667);
  const cap = tint(top, 0.763);
  const f = z + d * 0.5;
  j.block(low, x, 0.162, z, w - 0.19, 0.192, d - 0.147);
  j.block(trim, x, h * 0.5 + 0.042, z, w - 0.084, h - 0.207, d - 0.125);
  j.block(brass, x, 0.213, z, w - 0.121, 0.038, d - 0.092, 5);
  j.block(cap, x, h - 0.115, z, w - 0.04, 0.125, d - 0.05);
  j.padded(top, x, h - 0.047, z, w + 0.069, 0.102, d + 0.084, 0.045, 0, top === linen ? 7 : 1);
  const span = (w - 0.21) / n;
  for (let k = 0; k < n; k++) {
    const a = x + (k + 0.5 - n * 0.5) * span;
    j.block(low, a, h * 0.5 + 0.022, f - 0.074, span - 0.049, h - 0.468, 0.09);
    j.block(tint(trim, 1.083), a, h * 0.5 + 0.022, f - 0.049, span - 0.127, h - 0.555, 0.069);
    if (carved) {
      const count = Math.floor(span / 0.223);
      for (let v = 1; v < count; v++) {
        const px = a + (v / count - 0.5) * (span - 0.16);
        j.block(trim, px, h * 0.5 + 0.02, f - 0.015, 0.039, h - 0.591, 0.033);
      }
    } else {
      part(g, 'ball', brass, a + span * 0.303, h - 0.298, f + 0.002, 0.092, 0.092, 0.089);
    }
  }
  for (const s of sides)
    j.block(low, x + s * (w * 0.5 - 0.079), h * 0.5 + 0.025, z, 0.088, h - 0.199, d - 0.069);
}
export function cupboard(
  j: Joinery,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  c: number,
  count = 3,
) {
  const f = z + d * 0.5,
    b = z - d * 0.5;
  j.block(tint(c, 0.718), x, h * 0.5 + 0.021, b + 0.065, w - 0.096, h - 0.078, 0.114);
  for (const s of sides) j.block(c, x + s * (w * 0.5 - 0.083), h * 0.5, z, 0.149, h, d);
  for (let k = 0; k <= count; k++) {
    const y = 0.184 + ((h - 0.24) * k) / count;
    j.block(c, x, y, z, w, 0.107, d);
    j.block(ivory, x, y + 0.019, f, w - 0.108, 0.051, 0.041);
  }
  j.block(tint(c, 0.729), x, h - 0.023, z, w + 0.12, 0.091, d + 0.098);
  j.block(c, x, h + 0.051, z, w + 0.187, 0.082, d + 0.146);
  for (const s of sides)
    j.block(tint(c, 0.747), x + s * (w * 0.5 - 0.157), 0.137, z, 0.248, 0.221, d * 0.862);
}
export function jar(
  g: Group,
  j: Joinery,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  c: number,
  label = true,
) {
  j.lathe(
    x,
    y,
    z,
    [
      [0.4 * r, 0, c],
      [r * 0.862, 0.023, tint(c, 0.61)],
      [r, 0.077, c],
      [r, h * 0.758, c],
      [0.726 * r, h * 0.828, c],
      [0.689 * r, h * 0.904, c],
      [0.766 * r, h * 0.905, brass],
      [0.766 * r, h * 0.984, dark],
      [0.676 * r, h, walnut],
      [0, h, walnut],
    ],
    2,
    14,
  );
  if (label) {
    j.lathe(
      x,
      y,
      z,
      [
        [r + 0.002, h * 0.268, linen],
        [r + 0.002, h * 0.659, linen],
      ],
      4,
      14,
    );
    paw(g, x, y + h * 0.468, z + r + 0.002, Math.min(h * 0.374, 1.13 * r), c === linen ? mint : c);
  }
}
export function register(g: Group, j: Joinery, x: number, y: number, z: number, angle = 0) {
  const n = group(g, x, y, z, angle);
  j.place(x, y, z, angle, () => {
    j.padded(steel, 0, 0.099, 0, 0.914, 0.21, 0.56, 0.077, 0, 5);
    j.block(0x263531, 0, 0.12, 0.287, 0.763, 0.094, 0.021);
    j.block(brass, 0, 0.13, 0.299, 0.223, 0.029, 0.043, 5);
    j.padded(0x365450, 0, 0.357, -0.053, 0.228, 0.416, 0.186, 0.063, 0, 5);
    j.place(
      0,
      0.565,
      -0.046,
      0,
      () => {
        j.padded(steel, 0, 0, 0, 0.964, 0.701, 0.131, 0.062, 0, 5);
        j.block(0x152a32, 0, 0, 0.066, 0.872, 0.58, 0.033, 2);
        j.block(0x418883, 0, 0.125, 0.089, 0.696, 0.182, 0.027, 6);
        for (let row = 0; row < 2; row++)
          for (let col = 0; col < 4; col++) {
            j.block(
              row && col === 3 ? 0xee9565 : 0xb6dfd0,
              (col - 1.5) * 0.177,
              -0.053 - row * 0.099,
              0.086,
              0.146,
              0.069,
              0.021,
              2,
            );
          }
      },
      -0.271,
    );
  });
  part(n, 'ball', 0x66ee85, 0.381, 0.161, 0.267, 0.059, 0.059, 0.06);
  part(n, 'ball', 0xfff1cc, -0.344, 0.141, 0.267, 0.047, 0.061, 0.071);
}
export function pendantBoard(j: Joinery, x: number, y: number, z: number, w: number, h: number, c: number) {
  j.block(walnut, x, y, z, w, h, 0.107);
  j.block(brass, x, y, z + 0.065, w - 0.153, h - 0.128, 0.063);
  j.block(c, x, y, z + 0.103, w - 0.201, h - 0.17, 0.057, 0);
  for (const s of sides) {
    const px = x + s * (w * 0.5 - 0.053),
      py = y + s * (h * 0.5 - 0.051);
    j.block(sand, px, y, z + 0.087, 0.066, h - 0.033, 0.054);
    j.block(sand, x, py, z + 0.087, w - 0.045, 0.066, 0.054);
  }
}
export function stool(g: Group, x: number, z: number, c: number, angle: number) {
  const a = group(g, x, 0, z, angle);
  const j = new Joinery();
  for (const s of sides)
    for (const d of sides) {
      j.beam(walnut, [s * 0.441, 0.065, d * 0.392], [s * 0.322, 0.679, d * 0.284], 0.077, 0.087);
      part(a, 'cylinder', dark, s * 0.438, 0.122, d * 0.39, 0.126, 0.089, 0.126);
    }
  for (const k of sides) {
    bar(a, walnut, k * 0.372, 0.383, -0.343, k * 0.372, 0.383, 0.343, 0.066);
    bar(a, dark, k * 0.365, 0.619, -0.312, k * 0.446, 1.543, -0.519, 0.094);
  }
  j.lathe(
    0,
    0.656,
    0,
    [
      [0.423, -0.076, dark],
      [0.52, -0.027, walnut],
      [0.544, 0.039, walnut],
      [0.554, 0.073, c],
      [0.516, 0.134, c],
      [0.408, 0.152, c],
      [0, 0.16, c],
    ],
    4,
    23,
    0.947,
  );
  j.place(
    0,
    1.322,
    -0.449,
    0,
    () => {
      j.padded(c, 0, 0.019, 0, 0.997, 0.629, 0.17, 0.078, 0.019, 4);
      j.block(walnut, 0, -0.116, -0.097, 0.742, 0.067, 0.051);
      j.block(ivory, 0, 0.244, 0.09, 0.838, 0.041, 0.018);
    },
    -0.206,
  );
  j.finish(a);
}
