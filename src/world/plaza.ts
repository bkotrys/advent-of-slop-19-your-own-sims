import { group, part, bar, type Group } from '../sculpt.ts';
import { type XYZ, Joinery, tint } from './joinery.ts';
import { ivory, dark, brass, walnut, mint, scarlet, sides, purple, bone, paw, awning } from './facade.ts';
import { roof } from './roofs.ts';
const { PI, cos, sin } = Math;

function shade(j: Joinery, c: number, r: number) {
  const n = 10;
  for (let i = 0; i < n; i++) {
    const ink = i % 2 ? tint(ivory, 1.052) : c;
    function pt(u: number, v: number, down = 0): XYZ {
      const a = (2 * PI * (i + u)) / n;
      const flounce = sin(u * PI);
      const x = r * v * (1 - flounce * 0.043 * v);
      const y = 3.539 - 0.731 * v ** 1.592 + flounce * 0.072 * v * v - down;
      return [sin(a) * x, y, cos(a) * x];
    }
    for (let k = 0; k < 6; k++) {
      const lo = k / 6,
        hi = (k + 1) / 6;
      for (let m = 0; m < 5; m++) {
        const a = m * 0.19,
          b = (m + 1) * 0.19;
        const color = ink;
        j.facet(
          color,
          4,
          m ? [pt(lo, a), pt(lo, b), pt(hi, b), pt(hi, a)] : [pt(lo, 0), pt(lo, b), pt(hi, b)],
          [0.953, 1.022, 1.04, 0.961],
        );
        if (k === 0) j.beam(dark, pt(0, a, 0.037), pt(0, b, 0.042), 0.044, 0.051);
      }
      const l = 0.112 + 0.128 * sin(lo * PI),
        h = 0.112 + 0.128 * sin(hi * PI);
      j.facet(i % 2 ? tint(c, 1.393) : ivory, 4, [pt(lo, 0.95), pt(lo, 0.975), pt(hi, 0.975), pt(hi, 0.95)]);
      j.facet(ink, 4, [pt(lo, 0.975), pt(lo, 1), pt(hi, 1), pt(hi, 0.975)]);
      j.facet(ink, 4, [pt(lo, 1), pt(lo, 1, l), pt(hi, 1, h), pt(hi, 1)], [1.06, 0.827, 0.823, 1.054]);
      j.beam(ivory, pt(lo, 1, l), pt(hi, 1, h), 0.023, 0.024);
    }
    j.beam(walnut, [0, 2.411, 0], pt(0, 0.623, 0.057), 0.033, 0.036);
  }
  j.block(dark, 0, 1.811, 0, 0.083, 3.54, 0.088, 1);
}
function seat(g: Group, j: Joinery, x: number, z: number, angle: number, c: number) {
  j.place(x, 0, z, angle, () => {
    for (const s of sides) {
      j.beam(mint, [s * 0.243, 0, 0.277], [s * 0.243, 0.789, -0.248], 0.064, 0.066);
      j.beam(mint, [s * 0.243, 0, -0.294], [s * 0.243, 0.769, 0.191], 0.064, 0.066);
      j.beam(mint, [s * 0.331, 0.691, -0.291], [s * 0.331, 1.425, -0.381], 0.051, 0.051);
    }
    for (let k = -2; k <= 2; k++) j.block(walnut, 0, 0.73, k * 0.134, 0.791, 0.069, 0.125);
    for (let k = 0; k < 2; k++) j.block(c, 0, 1.126 + k * 0.213, -0.359 - k * 0.042, 0.81, 0.187, 0.066);
  });
  const a = group(g, x, 0, z, angle);
  part(a, 'soft', c, 0, 0.815, 0, 0.796, 0.118, 0.681);
  part(a, 'soft', ivory, 0, 0.869, 0.014, 0.672, 0.035, 0.542);
  for (const s of sides) part(a, 'ball', brass, s * 0.244, 0.42, -0.01, 0.102, 0.107, 0.116);
}
export function bistro(g: Group) {
  const j = new Joinery();
  const c = g.position.x < 0 ? 0xc74a39 : 0xd45245;
  for (const s of sides) seat(g, j, s * 1.147, s * 0.169, -s * 1.699, c);
  part(g, 'cylinder', dark, 0, 0.168, 0, 0.801, 0.126, 0.774);
  part(g, 'cup', mint, 0, 0.574, 0, 0.19, 0.741, 0.19, PI);
  part(g, 'cylinder', dark, 0, 1.012, 0, 1.624, 0.169, 1.55);
  part(g, 'cylinder', ivory, 0, 1.131, 0, 1.61, 0.113, 1.534);
  part(g, 'ring', scarlet, 0, 1.194, 0, 1.645, 1.577, 0.249, PI * 0.5);
  for (const s of sides) {
    const cup = group(g, 0.434 * s, 1.202, 0.196 * s, 0.369 * s);
    part(cup, 'cylinder', 0xfff8ea, 0, 0.024, 0, 0.428, 0.059, 0.438);
    part(cup, 'cup', mint, 0, 0.157, 0, 0.294, 0.206, 0.294);
    part(cup, 'cylinder', dark, 0, 0.257, 0, 0.262, 0.015, 0.261);
    part(cup, 'ball', ivory, 0.027, 0.275, 0, 0.125, 0.013, 0.149);
    part(cup, 'ring', mint, s * 0.156, 0.155, 0, 0.139, 0.149, 0.216);
    const plate = group(g, -s * 0.121, 1.237, 0.455 * s, 0.841 * s);
    part(plate, 'cylinder', 0xbadad0, 0, 0, 0, 0.419, 0.038, 0.397);
    for (let k = -2; k <= 2; k++) {
      const u = Math.abs(k);
      part(
        plate,
        'ball',
        k % 2 ? 0xd77536 : 0xffae51,
        k * 0.069,
        0.079,
        u * u * 0.023,
        0.122 - u * 0.022,
        0.141 - u * 0.028,
        0.222 - u * 0.049,
        0,
        s * 0.392 * k,
      );
    }
  }
  shade(j, c, 1.909);
  part(g, 'ball', brass, 0, 3.609, 0, 0.239, 0.237, 0.241);
  part(g, 'cylinder', mint, 0, 3.521, 0, 0.407, 0.144, 0.423);
  j.finish(g);
}

function ball(g: Group, x: number, y: number, z: number, c: number, r = 0.306) {
  part(g, 'ball', c, x, y, z, r, r, r);
  part(g, 'ring', ivory, x, y, z, r * 1.011, r * 1.024, r * 0.873, 0.957, 0, x * 2.7);
}

export function stall(g: Group) {
  const j = new Joinery();
  const dogTreats = g.position.x < 26;
  const c = dogTreats ? 0xe77733 : 0x478775;
  j.block(walnut, 0, 0.603, 0, 2.802, 1.21, 1.303);
  for (let i = 0; i < 5; i++) {
    j.block(i % 2 ? 0xc4834c : 0xbe7642, 0, 0.189 + 0.217 * i, 0, 2.899, 0.197, 1.424);
  }
  for (const s of sides) {
    j.block(dark, 1.284 * s, 1.311, 0.123, 0.119, 2.622, 0.143);
    j.block(dark, 1.282 * s, 0.551, 0.712, 0.117, 1.101, 0.106);
    j.block(ivory, 1.292 * s, 1.889, 0, 0.154, 1.531, 0.173);
    j.beam(walnut, [s * 1.282, 2.217, 0], [s * 1.282, 2.678, -0.876], 0.096, 0.09);
    j.beam(walnut, [s * 1.282, 2.091, 0], [s * 1.282, 2.482, 0.969], 0.096, 0.09);
    j.block(0x7d4733, 1.161 * s, 0.118, 0, 0.207, 0.141, 1.565);
    j.block(0xf8c787, 1.284 * s, 1.407, 0, 0.228, 0.413, 0.225);
    j.block(brass, 1.284 * s, 1.617, 0, 0.206, 0.097, 0.204);
    part(g, 'ring', dark, s * 1.271, 0.36, -0.641, 0.791, 0.794, 0.793, 0, PI / 2);
    for (let k = 0; k < 4; k++) {
      const a = k * PI * 0.25;
      bar(
        g,
        walnut,
        s * 1.271,
        0.36 - 0.348 * cos(a),
        -0.641 + 0.348 * sin(a),
        s * 1.271,
        0.36 + 0.348 * cos(a),
        -0.641 - 0.348 * sin(a),
        0.044,
      );
    }
    part(g, 'ball', brass, s * 1.271, 0.36, -0.641, 0.208, 0.201, 0.19);
  }
  j.block(0xfbd081, 0, 1.213, 0, 3.052, 0.122, 1.566);
  for (const s of sides)
    j.place(0, 0, 0, s > 0 ? 0 : PI, () => awning(j, 0, 2.842, 0, 3.287, 1.062, c, 9, 0.559));
  for (let k = -1; k <= 1; k++) {
    const x = k * 0.846;
    j.block(dark, x, 1.301, 0.141, 0.771, 0.079, 1.099);
    for (const s of sides) {
      j.block(walnut, x + 0.351 * s, 1.414, 0.141, 0.061, 0.209, 1.072);
      j.block(0xb87547, x, 1.412, 0.123 + 0.546 * s, 0.761, 0.184, 0.073);
    }
    if (dogTreats) {
      const bag = group(g, x, 1.266, 0.019, k * 0.091);
      part(bag, 'soft', [mint, purple, scarlet][k + 1]!, 0, 0.496, -0.078, 0.617, 0.918, 0.595);
      part(bag, 'soft', ivory, 0, 0.901, -0.078, 0.63, 0.091, 0.587);
      part(bag, 'ring', brass, 0, 0.562, 0.223, 0.412, 0.417, 0.391);
      paw(bag, 0, 0.564, 0.237, 0.306, ivory);
      for (const s of sides) bone(bag, 0.114 * s, 0.301, 0.422, 0.294, 0xf5c775, s * 0.22);
    } else {
      const color = [scarlet, brass, 0x84b943][k + 1]!;
      for (let b = 0; b < 5; b++) {
        ball(g, x + 0.144 * (b % 2 ? 1 : -1), 1.509 + 0.027 * b, 0.456 - 0.169 * b, color);
      }
      ball(g, x, 1.761, 0.215, tint(color, 1.166));
    }
  }
  part(g, 'soft', dark, 0, 0.646, 0.739, 1.323, 0.684, 0.113);
  part(g, 'soft', c, 0, 0.646, 0.811, 1.22, 0.596, 0.08);
  if (dogTreats) bone(g, 0, 0.659, 0.864, 0.797, ivory, 0.159);
  else paw(g, 0, 0.667, 0.862, 0.603, ivory);
  j.finish(g);
}
export function doghouse(g: Group, place: number, accent?: number) {
  const j = new Joinery();
  const x = g.position.x + 26;
  const c =
    accent ?? (place === 6 ? (x < 0 ? (x < -6 ? mint : scarlet) : x > 6 ? 0xbe6855 : 0x45768e) : 0xc8533e);
  // A real recess with a padded bed, a planked back and separate lintel.
  j.block(walnut, 0, 0.128, 0, 2.013, 0.216, 1.707);
  j.block(dark, 0, 0.846, -0.733, 1.99, 1.401, 0.152);
  for (let i = 0; i < 6; i++) {
    const shade = i % 2 ? 0xe6a45e : 0xf2bc73;
    const h = 0.313 + i * 0.216;
    for (const sign of sides) {
      j.block(shade, 0.903 * sign, h, 0, 0.156, 0.208, 1.541);
      j.block(shade, 0.756 * sign, h, 0.71, 0.486, 0.208, 0.209);
    }
    j.block(shade, 0, h, -0.81, 1.959, 0.207, 0.107);
  }
  for (const s of sides) {
    j.block(ivory, 0.934 * s, 0.852, 0.821, 0.093, 1.464, 0.071);
    j.block(ivory, 0.537 * s, 0.564, 0.824, 0.105, 0.795, 0.154);
    j.block(walnut, 0.393 * s, 1.267, 0.677, 0.332, 0.516, 0.166);
  }
  j.block(0xe5a25e, 0, 1.428, 0.735, 1.216, 0.306, 0.122);
  j.arch(ivory, 0, 0.964, 0.924, 0.591, 0.488, 0.128, 0.165);
  j.block(dark, 0, 1.57, 0.745, 1.82, 0.257, 0.142);
  j.facet(0xefaa60, 1, [
    [-1, 1.495, 0.868],
    [1, 1.495, 0.868],
    [0, 2.261, 0.868],
  ]);
  roof(j, {
    y: 1.602,
    width: 2.182,
    depth: 2.476,
    height: 0.751,
    angle: PI * 0.5,
    color: c,
    tile: 0.381,
    trim: ivory,
    wall: 0xf6bd6d,
  });
  bone(g, 0, 1.715, 0.956, 0.763, c);
  part(g, 'soft', c, 0, 0.272, 0.128, 1.404, 0.176, 1.134);
  part(g, 'soft', ivory, 0, 0.349, 0.187, 1.219, 0.081, 0.873);
  if (place === 6) {
    for (const s of sides)
      part(g, 'ball', s > 0 ? c : brass, 0.237 * s, 0.42, 0.394, 0.304, 0.167, 0.246, 0.17);
    ball(g, 0.636, 0.192, 0.976, tint(c, 1.34), 0.289);
  }
  j.finish(g);
}
