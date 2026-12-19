import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from './joinery.ts';
import { ivory, dark, brass, mint, scarlet, sides, walnut, heart, paw } from './facade.ts';
import { pot } from './housewares.ts';
const { PI, cos, sin } = Math;
const fern = 0x519785,
  breeze = 0x80bfa6,
  jade = 0x336d66,
  white = 0xfff8ea,
  ink = 0x294552,
  steel = 0x99b3ae;

function counter(j: Joinery, g: Group) {
  j.block(jade, -0.631, 0.598, -0.083, 4.104, 1.173, 0.893);
  j.block(mint, -0.628, 0.663, -0.001, 4.127, 1.027, 1.057);
  j.padded(white, -0.631, 1.244, 0.003, 4.199, 0.14, 1.151, 0.056, 0, 7);
  j.block(0xdbcda5, -0.628, 1.216, 0.561, 4.042, 0.059, 0.046, 7);
  for (const s of [-1, 0, 1]) {
    const x = -0.624 + s * 1.013;
    j.block(fern, x, 0.665, 0.56, 0.982, 0.951, 0.11);
    j.block(breeze, x, 0.682, 0.611, 0.856, 0.739, 0.072);
    for (const k of sides) {
      j.block(0x9acbae, x + k * 0.444, 0.693, 0.649, 0.064, 0.814, 0.037);
      j.block(0x9acbae, x, 0.686 + k * 0.398, 0.648, 0.941, 0.064, 0.04);
    }
    const sign = s === 1 ? -1 : 1;
    part(g, 'cylinder', jade, x + sign * 0.299, 0.962, 0.683, 0.126, 0.068, 0.126, PI * 0.5);
    part(g, 'ball', brass, x + sign * 0.299, 0.962, 0.721, 0.099, 0.098, 0.091);
  }
  for (const s of sides) j.block(breeze, -0.613 + 1.958 * s, 0.687, 0.541, 0.134, 1.038, 0.106);
  // A low oven with a folded tea towel over the handle.
  const x = -2.182;
  j.block(ink, x, 0.711, 0.556, 0.936, 0.974, 0.178, 5);
  j.block(0x1d343c, x, 0.653, 0.651, 0.781, 0.624, 0.026, 5);
  j.block(0x438492, x, 0.641, 0.667, 0.681, 0.476, 0.027, 5);
  j.block(0x58999a, x, 0.641, 0.686, 0.64, 0.043, 0.018, 5);
  j.block(steel, x, 1.083, 0.632, 0.903, 0.192, 0.042, 5);
  for (const u of [-1, 0, 1])
    part(g, 'cylinder', ink, x + u * 0.247, 1.086, 0.679, 0.099, 0.06, 0.114, PI * 0.5);
  bar(g, steel, x - 0.379, 0.945, 0.721, x + 0.396, 0.945, 0.721, 0.056);
  j.padded(scarlet, x + 0.042, 0.721, 0.759, 0.446, 0.483, 0.064, 0.025, 0.013, 8);
  j.block(ivory, x + 0.04, 0.538, 0.801, 0.444, 0.043, 0.007, 4);
  j.padded(ink, x, 1.329, 0.004, 0.949, 0.044, 0.824, 0.017, 0, 5);
  for (const k of sides) {
    const u = x + k * 0.222,
      z = 0.139 * k;
    part(g, 'ring', steel, u, 1.359, z, 0.356, 0.362, 0.281, PI * 0.5);
    part(g, 'ring', dark, u, 1.359, z, 0.217, 0.227, 0.232, PI * 0.5);
  }
  const kettle = group(g, x - 0.149, 1.361, -0.106, -0.632);
  part(kettle, 'ball', scarlet, 0, 0.138, 0, 0.496, 0.331, 0.478);
  part(kettle, 'ring', ink, 0, 0.288, 0, 0.467, 0.412, 0.397);
  part(kettle, 'cylinder', mint, 0, 0.298, 0, 0.285, 0.063, 0.272);
  part(kettle, 'ball', brass, 0, 0.349, 0, 0.081, 0.088, 0.085);
  bar(kettle, scarlet, 0.138, 0.109, 0, 0.323, 0.269, 0, 0.084);
  part(kettle, 'ball', ink, 0.327, 0.265, 0, 0.106, 0.085, 0.101);
}

function basin(j: Joinery, g: Group) {
  const x = -0.89;
  j.padded(steel, x, 1.333, 0.009, 1.391, 0.069, 0.817, 0.032, 0, 5);
  j.padded(0x567976, x - 0.162, 1.358, 0.012, 0.94, 0.037, 0.644, 0.017, 0, 5);
  j.padded(0x7abdc0, x - 0.165, 1.381, 0.012, 0.846, 0.017, 0.577, 0.008, 0, 5);
  part(g, 'ring', steel, x - 0.252, 1.395, 0.018, 0.171, 0.172, 0.12, PI * 0.5);
  for (let k = 0; k < 4; k++) j.block(0xcfe3d9, x + 0.349 + k * 0.081, 1.376, 0.019, 0.033, 0.021, 0.526, 5);
  const sx = x - 0.165;
  part(g, 'cylinder', ink, sx, 1.432, -0.324, 0.152, 0.156, 0.151);
  bar(g, steel, sx, 1.43, -0.322, sx, 1.657, -0.322, 0.066);
  for (let i = 0; i < 13; i++) {
    const a = (PI * i) / 13,
      b = (PI * (i + 1)) / 13;
    bar(
      g,
      steel,
      sx,
      1.656 + sin(a) * 0.247,
      -0.117 - 0.211 * cos(a),
      sx,
      1.656 + sin(b) * 0.247,
      -0.117 - 0.211 * cos(b),
      0.071,
    );
  }
  part(g, 'cylinder', ink, sx, 1.604, 0.093, 0.092, 0.116, 0.093);
  for (const s of sides) {
    const u = sx + s * 0.21;
    part(g, 'cylinder', ink, u, 1.422, -0.319, 0.093, 0.133, 0.093);
    bar(g, s > 0 ? scarlet : 0x366899, u - 0.08, 1.492, -0.319, u + 0.081, 1.492, -0.319, 0.033);
  }
  part(g, 'soft', 0xffbf43, -0.403, 1.424, 0.169, 0.261, 0.089, 0.172, 0, -0.214);
  part(g, 'soft', jade, -0.403, 1.478, 0.169, 0.262, 0.036, 0.172, 0, -0.214);
}
function fridge(j: Joinery, g: Group) {
  const x = 2.053;
  j.padded(tint(white, 0.813), x, 1.371, -0.019, 1.196, 2.638, 1.073, 0.124, 0, 2);
  j.padded(0x557174, x, 1.385, 0.413, 1.169, 2.579, 0.303, 0.11, 0, 5);
  for (const [b, h] of [
    [0.084, 1.681],
    [1.813, 0.887],
  ] as const) {
    j.padded(white, x, b + h * 0.5, 0.564, 1.193, h, 0.189, 0.092, 0, 2);
    const y = h > 1 ? 1.324 : 2.144;
    for (const v of sides)
      part(g, 'cylinder', ink, x - 0.398, y + v * 0.176, 0.703, 0.069, 0.115, 0.068, PI * 0.5);
    bar(g, jade, x - 0.399, y - 0.254, 0.776, x - 0.398, y + 0.252, 0.776, 0.06);
  }
  const note = group(g, x + 0.142, 2.263, 0.673);
  note.rotation.z = -0.143;
  part(note, 'box', ivory, 0, 0, 0, 0.414, 0.498, 0.033);
  part(note, 'box', 0x61b8bd, 0, -0.008, 0.021, 0.359, 0.361, 0.017);
  part(note, 'ball', brass, 0.019, 0.208, 0.072, 0.089, 0.093, 0.094);
  paw(note, 0, 0.001, 0.04, 0.241, white);
  part(g, 'cylinder', scarlet, x - 0.152, 2.493, 0.678, 0.116, 0.054, 0.107, PI * 0.5);
  heart(g, x + 0.289, 1.563, 0.691, 0.191, scarlet);
  j.block(brass, x + 0.083, 1.209, 0.679, 0.303, 0.343, 0.018, 0);
  for (let i = 0; i < 4; i++)
    j.block(dark, x + 0.069, 1.294 - i * 0.048, 0.692, i === 3 ? 0.091 : 0.203, 0.016, 0.009, 0);
  part(g, 'ball', mint, x + 0.058, 1.343, 0.723, 0.062, 0.059, 0.069);
}
export function kitchen(g: Group) {
  const j = new Joinery();
  counter(j, g);
  basin(j, g);
  fridge(j, g);
  pot(g, 0.149, 1.322, -0.31, 0.409, false, scarlet);
  j.block(0xca844b, 0.529, 1.338, 0.171, 0.787, 0.061, 0.558);
  j.block(0xe4ae65, 0.539, 1.366, 0.169, 0.754, 0.016, 0.526);
  for (const [u, z, a, shade] of [
    [0.421, 0.196, -0.55, 0xd58432],
    [0.351, 0.078, -0.373, 0xefb95d],
  ] as const)
    part(g, 'soft', shade, u, 1.448, z, 0.228, 0.144, 0.28, 0.062, a);
  // Apples, oranges and a tiny sprig of mint.
  j.lathe(
    1.055,
    1.315,
    0.026,
    [
      [0.169, 0.007, dark],
      [0.24, 0.043, walnut],
      [0.317, 0.122, 0xb06839],
      [0.336, 0.178, brass],
      [0.31, 0.19, ivory],
      [0.267, 0.1, walnut],
      [0, 0.087, walnut],
    ],
    1,
  );
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * PI) / 5;
    const u = 1.054 + 0.17 * sin(a),
      z = 0.031 + 0.17 * cos(a);
    part(g, 'ball', k % 2 ? scarlet : brass, u, 1.523, z, 0.238, 0.239, 0.226, 0.103, a);
    bar(g, dark, u, 1.596, z, u + 0.031, 1.678, z, 0.019);
    part(g, 'ball', 0x75a542, u - 0.009, 1.647, z, 0.049, 0.137, 0.037, 0, a, 0.805);
  }
  part(g, 'ball', 0x97be46, 1.073, 1.672, 0.023, 0.274, 0.251, 0.261);
  // Narrow upper cabinet on the strip of wall before the fridge.
  j.block(walnut, 0.954, 2.019, -0.408, 0.811, 0.136, 0.426);
  j.block(mint, 0.954, 2.817, -0.408, 0.853, 0.103, 0.431);
  j.block(fern, 0.955, 2.463, -0.502, 0.786, 0.741, 0.14);
  for (const s of sides) {
    j.block(fern, 0.957 + s * 0.376, 2.437, -0.333, 0.093, 0.804, 0.482);
    if (s < 0)
      for (let k = 0; k < 3; k++) {
        const tx = 0.871 + 0.176 * (k % 2);
        part(g, 'cylinder', k % 2 ? ivory : 0x87b6bd, tx, 2.117 + k * 0.049, -0.27, 0.361, 0.043, 0.264);
      }
    j.block(breeze, 0.957 + s * 0.154, 2.517, -0.129, 0.287, 0.439, 0.081);
    part(g, 'ball', brass, 0.957 + s * 0.074, 2.437, -0.047, 0.063, 0.066, 0.059);
  }
  j.finish(g);
}
