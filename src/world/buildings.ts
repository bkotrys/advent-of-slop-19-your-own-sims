import { part, group, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from './joinery.ts';
import { Sprigs } from './sprigs.ts';
import {
  ivory,
  dark,
  brass,
  mint,
  scarlet,
  cocoa,
  purple,
  sides,
  paw,
  bone,
  heart,
  foundation,
  cornerStones,
  facadeSides,
  frontDoor,
  windowFrame,
  lantern,
  flowerBox,
  awning,
  vines,
} from './facade.ts';
import { roof, chimney, turret } from './roofs.ts';
const { PI, cos, sin } = Math;
const red = 0xb74540,
  peacock = 0x2b7678;

function medal(g: Group, x: number, y: number, z: number, r: number, c: number, trim = ivory) {
  const front = group(g, x, y, z);
  front.scale.setScalar(r);
  part(front, 'cylinder', dark, 0, 0, -0.076, 2.095, 0.243, 2.095, PI / 2);
  part(front, 'cylinder', c, 0, 0, 0.068, 2, 0.119, 2, PI / 2);
  part(front, 'ring', trim, 0, 0, 0.114, 2.133, 2.133, 1.311);
  part(front, 'ring', brass, 0, 0, 0.134, 1.869, 1.869, 0.364);
  for (const s of sides) part(front, 'ball', brass, s * 0.92, 0, 0.199, 0.092, 0.096, 0.073);
  return front;
}
function clock(g: Group, x: number, y: number, z: number, r: number) {
  const face = medal(g, x, y, z, r, ivory, mint);
  for (let i = 0; i < 12; i++) {
    const a = (PI * i) / 6;
    part(
      face,
      'soft',
      dark,
      sin(a) * 0.663,
      cos(a) * 0.663,
      0.168,
      i % 3 ? 0.049 : 0.096,
      0.159,
      0.059,
      0,
      0,
      -a,
    );
  }
  bar(face, mint, 0, 0, 0.173, -0.367, 0.224, 0.173, 0.089);
  bar(face, mint, 0, 0, 0.174, 0.256, 0.447, 0.174, 0.073);
  part(face, 'ball', red, 0, 0, 0.219, 0.147, 0.147, 0.111);
}
function pennantLine(j: Joinery, x: number, y: number, z: number, w: number, colors: number[]) {
  const n = Math.floor(w / 0.383),
    h = w / n;
  const point = (k: number) =>
    [x - w * 0.5 + k * h, y - 0.33 * sin((k * PI) / n), z] as [number, number, number];
  for (let i = 0; i < n; i++) {
    const a = point(i),
      b = point(i + 1);
    j.beam(dark, a, b, 0.027, 0.022);
    const mid = point(i + 0.546);
    mid[1] -= 0.44 + 0.064 * cos(i);
    mid[2] += 0.08 * sin(i);
    j.facet(colors[i % colors.length]!, 4, [a, mid, b], [0.847, 1.116, 0.814]);
  }
}
function skylight(j: Joinery, x: number, y: number, z: number, w: number, pitch: number) {
  j.place(
    x,
    y,
    z,
    0,
    () => {
      j.block(peacock, 0, 0, 0, w, 0.127, 1.617, 5);
      j.block(ivory, 0, 0.069, 0, w - 0.12, 0.121, 1.533);
      j.block(0x439197, 0, 0.133, 0, w - 0.251, 0.062, 1.433, 3);
      j.block(ivory, 0, 0.184, 0, 0.09, 0.078, 1.441);
      j.block(ivory, 0, 0.184, 0, w - 0.216, 0.073, 0.08);
    },
    pitch,
  );
}
function clinic(g: Group, j: Joinery, v: Sprigs) {
  const turquoise = 0x2f9999,
    white = 0xfff6df;
  foundation(j, 4, 0xe8f1db);
  cornerStones(j, 3.98, white);
  facadeSides(j, 3.95, 10, 7.2, turquoise);
  roof(j, { y: 4.087, width: 10.839, depth: 8.06, height: 1.482, hip: 3.102, color: 0x288b90, seed: 23 });
  for (const s of sides) {
    const x = s * 3.196;
    windowFrame(j, x, 1.17, 3.61, 2.442, 1.747, { arch: 0.526, trim: peacock });
    flowerBox(j, v, x, 0.891, 3.935, 2.27, peacock, 126 + s);
    for (let i = 0; i < 3; i++) j.block(white, x + (i - 1) * 0.745, 0.714, 4.14, 0.106, 0.23, 0.089);
    skylight(j, x, 4.89, 2.161, 1.34, 0.353);
    j.block(turquoise, s * 4.181, 4.597, -1.426, 0.905, 0.94, 0.892, 5);
    j.block(white, s * 4.181, 5.092, -1.426, 0.972, 0.17, 0.953, 7);
    for (let k = 0; k < 4; k++) j.block(peacock, s * 4.181, 4.73 + k * 0.084, -1.021, 0.76, 0.048, 0.155, 5);
  }
  // Separate taller central bay with a clock on each side and a low
  // projecting portico, so the entrance is visible from the path.
  j.place(0, 0, 2.663, 0, () => {
    foundation(j, 5.77, white, 3.735, 2.294);
    j.block(peacock, 0, 3.609, 0, 3.912, 0.173, 2.47);
    j.block(white, 0, 3.759, 0, 4, 0.146, 2.546);
    for (const s of sides) {
      j.block(turquoise, 1.758 * s, 2.79, 1.162, 0.172, 5.33, 0.183);
      j.place(1.862 * s, 0, 0, s * PI * 0.5, () => {
        windowFrame(j, 0, 4.382, 0, 1.161, 0.825, { trim: peacock, divisions: 2, half: 0 });
      });
    }
  });
  clock(g, 0, 4.784, 3.921, 0.798);
  roof(j, {
    y: 5.832,
    z: 2.651,
    width: 4.258,
    depth: 3.089,
    height: 1.009,
    color: 0x267d82,
    hip: 1.5,
    tile: 0.411,
  });
  frontDoor(j, g, peacock, 3.814, 2.867, 2.236, false);
  for (const s of sides) {
    j.block(peacock, 1.672 * s, 1.603, 4.353, 0.197, 3.21, 0.222, 5);
    j.block(ivory, 1.672 * s, 0.311, 4.353, 0.347, 0.634, 0.365, 7);
    lantern(g, 1.458 * s, 2.22, 3.783);
    for (let k = 0; k < 4; k++) j.block(turquoise, 1.673 * s, 1.182 + k * 0.464, 4.355, 0.216, 0.047, 0.237);
  }
  j.block(peacock, 0, 3.271, 4.23, 4.419, 0.336, 1.311, 5);
  j.block(white, 0, 3.486, 4.23, 4.591, 0.149, 1.413, 5);
  const seal = medal(g, 0, 3.369, 5, 0.632, 0xfffcf4, peacock);
  for (const [w, h] of [
    [0.467, 1.396],
    [1.412, 0.469],
  ] as const)
    part(seal, 'soft', turquoise, 0, 0, 0.217, w, h, 0.101);
  heart(seal, 0, 0.026, 0.284, 0.638, scarlet);
  // A pair of teal medical signs face the roads on both approaches.
  for (const s of sides) {
    const f = group(g, 5.307 * s, 3.399, 0.731, s * PI * 0.5);
    const sign = medal(f, 0, 0, 0, 0.701, white, turquoise);
    part(sign, 'soft', turquoise, 0, 0, 0.195, 1.234, 0.384, 0.176);
    part(sign, 'soft', turquoise, 0, 0, 0.195, 0.381, 1.236, 0.176);
  }
}

function windowToys(j: Joinery, g: Group, x: number) {
  j.block(dark, x, 1.791, 3.945, 2.529, 0.139, 0.297);
  for (const s of sides) {
    const u = x + 0.544 * s;
    if (x * s > 0) {
      bone(g, u, 1.362, 3.963, 0.824, ivory, -0.264);
      for (let k = -1; k <= 1; k++) {
        j.block([0x4faca1, 0xff8141, 0x87487a][k + 1]!, u + k * 0.328, 2.178, 3.879, 0.287, 0.614, 0.158, 4);
        j.block(ivory, u + k * 0.328, 2.311, 3.966, 0.288, 0.149, 0.081, 4);
      }
    } else {
      paw(g, u, 2.261, 3.915, 0.871, 0xffc040);
      for (let k = 0; k < 2; k++) {
        part(g, 'ball', k ? scarlet : 0xb8ce41, u - 0.203 + 0.391 * k, 1.269, 3.973, 0.389, 0.39, 0.39);
        part(g, 'ring', ivory, u - 0.203 + 0.391 * k, 1.269, 3.973, 0.412, 0.398, 0.324, 1.131, 0, 0.367);
      }
    }
  }
}
function shop(g: Group, j: Joinery, v: Sprigs) {
  const citrus = 0xff9240,
    plum = 0x643a60,
    orchid = 0xa06592;
  foundation(j, 3.983, 0xffce73);
  facadeSides(j, 3.983, 10, 7.2, orchid);
  for (let i = 0; i < 11; i++) {
    const t = i / 11;
    j.block(i % 2 ? 0xf8bb65 : 0xffcb77, 0, 0.699 + 3.173 * t, 3.658, 9.96, 0.269, 0.111);
  }
  for (const s of sides) {
    j.block(plum, s * 4.836, 2.014, 3.727, 0.356, 4.028, 0.393);
    for (const y of [0.394, 0.741, 3.498, 3.834]) j.block(ivory, s * 4.84, y, 3.727, 0.486, 0.186, 0.478);
    windowFrame(j, 3.15 * s, 1.039, 3.616, 2.641, 2.156, { half: 0, divisions: 2, trim: plum });
    windowToys(j, g, s * 3.15);
    awning(j, s * 3.127, 3.636, 3.74, 2.894, 1.23, orchid);
    lantern(g, s * 1.481, 2.459, 3.785);
  }
  frontDoor(j, g, 0x774776, 3.736, 2.833, 2.142);
  roof(j, {
    y: 4.145,
    width: 10.861,
    depth: 7.961,
    height: 1.933,
    hip: 1.476,
    color: purple,
    tile: 0.561,
    seed: 128,
  });
  chimney(j, -4.01, 6.314, -1.11, 4, 0xc86a4b);

  // The tower has its own rotating signpost silhouette and tiled cap.
  const tower = group(g, 3.138, 5.187, 2.15);
  part(tower, 'cylinder', 0xffd489, 0, 0, 0, 2.42, 2.29, 2.42);
  for (const [y, c] of [
    [-0.708, plum],
    [0.671, plum],
    [0.844, ivory],
    [1.005, plum],
  ] as const)
    part(tower, 'cylinder', c, 0, y, 0, 2.544, 0.129, 2.544);
  for (let k = 0; k < 8; k++) {
    const a = PI * k * 0.25;
    j.place(3.138 + sin(a) * 1.194, 0, 2.15 + cos(a) * 1.194, a, () => {
      windowFrame(j, 0, 4.763, 0, 0.61, 0.867, {
        divisions: 1,
        half: 0,
        arch: 0.216,
        trim: ivory,
        frame: 0.083,
      });
      j.block(plum, 0.451, 5.237, 0, 0.089, 1.282, 0.096);
    });
  }
  turret(j, 3.138, 6.245, 2.15, 1.623, 1.946, 0x8e5079, ivory);
  bar(tower, brass, 0, 3.006, 0, 0, 3.907, 0, 0.084);
  part(tower, 'ball', brass, 0, 3.067, 0, 0.31, 0.277, 0.31);
  bone(tower, 0, 3.67, 0, 1.12, brass, 0.036);

  // Raised spaniel with two soft ears above the door.
  const seal = medal(g, 0, 4.772, 4.367, 1.176, plum, ivory);
  seal.rotation.x = -0.159;
  const face = group(seal, 0, 0.017, 0.336);
  part(face, 'ball', 0xffc173, 0, 0, 0, 1.086, 1.136, 0.632);
  part(face, 'ball', 0xffedc4, 0, 0.091, 0.164, 0.364, 0.894, 0.343);
  for (const s of sides) {
    part(face, 'ball', 0xab512e, 0.527 * s, 0.091, 0.026, 0.391, 0.834, 0.315, 0, 0, 0.261 * s);
    part(face, 'ball', dark, s * 0.215, 0.128, 0.302, 0.13, 0.171, 0.098);
    part(face, 'ball', ivory, s * 0.203, 0.164, 0.354, 0.047, 0.044, 0.031);
    part(face, 'ball', ivory, s * 0.143, -0.141, 0.281, 0.365, 0.303, 0.242);
  }
  part(face, 'ball', dark, 0, -0.082, 0.409, 0.249, 0.173, 0.146);
  part(face, 'ball', 0xf36f73, 0, -0.313, 0.291, 0.18, 0.263, 0.083);
  j.block(plum, 0, 4.027, 3.947, 3.428, 0.444, 0.508);
  for (const s of sides) j.beam(brass, [s * 0.796, 4.366, 3.877], [s * 1.54, 3.855, 4.074], 0.131, 0.134);
  pennantLine(j, -2.337, 4.133, 4.624, 4.941, [plum, citrus, ivory, mint, scarlet]);
  vines(v, 4.719, 3.912, 3.986, 0.463, 1237);
  const emblem = group(g, 0, 0, -3.834, PI);
  bone(emblem, 0, 3.078, 0, 1.812, ivory, 0.18);
}
function dormer(j: Joinery, x: number, y: number, z: number, width: number, trim: number) {
  j.place(x, y, z, 0, () => {
    j.block(ivory, 0, 0.32, -0.896, width, 1.697, 1.902, 0);
    j.block(cocoa, 0, 0.061, 0.043, width + 0.153, 0.139, 0.232);
    windowFrame(j, 0, 0.116, 0.065, width - 0.362, 1.012, { arch: 0.368, trim, divisions: 2, frame: 0.109 });
    roof(j, {
      y: 1.291,
      width: 2.616,
      depth: width + 0.384,
      height: 0.732,
      color: 0x9b4838,
      z: -0.882,
      angle: -PI * 0.5,
      tile: 0.365,
    });
  });
}
function cake(j: Joinery, g: Group, x: number, y: number, z: number, style: number) {
  part(g, 'cylinder', 0xf3daaa, x, y, z, 0.798, 0.084, 0.631);
  if (style === 0) {
    for (let i = 0; i < 5; i++) {
      const tone = i % 2 ? 0xffead9 : 0xe89351;
      part(g, 'cylinder', tone, x, y + 0.085 + i * 0.076, z, 0.541 + (i % 2 ? 0.044 : 0), 0.078, 0.541);
    }
    part(g, 'cylinder', 0xffeed9, x, y + 0.462, z, 0.55, 0.084, 0.57);
    for (let i = 0; i < 5; i++)
      part(
        g,
        'ball',
        i % 2 ? red : scarlet,
        x + 0.167 * sin(i * 1.257),
        y + 0.523,
        z + 0.174 * cos(i * 1.257),
        0.122,
        0.151,
        0.117,
      );
  } else if (style === 1) {
    for (const s of [-1, 0, 1]) {
      const u = x + 0.19 * s;
      part(g, 'ball', 0xd48643, u, y + 0.204, z, 0.22, 0.297, 0.56, 0.643, 0, 0.143 * s);
      part(g, 'ball', 0xffbe5b, u, y + 0.204, z + 0.176, 0.165, 0.214, 0.431, 1.051, 0, 0.134 * s);
      for (let k = 0; k < 3; k++)
        j.block(ivory, u, y + 0.119 + 0.057 * k, z + 0.292 - k * 0.047, 0.111, 0.019, 0.087, 4);
    }
  } else {
    for (let i = 0; i < 5; i++) {
      const u = x + 0.201 * cos(i * 1.257),
        w = z + 0.128 * sin(i * 1.257);
      part(g, 'cup', i % 2 ? red : mint, u, y + 0.145, w, 0.215, 0.218, 0.221);
      part(g, 'ball', i % 2 ? ivory : 0xffb373, u, y + 0.278, w, 0.223, 0.171, 0.218);
      part(g, 'ball', scarlet, u, y + 0.369, w, 0.069, 0.083, 0.061);
    }
  }
}

function cafe(g: Group, j: Joinery, v: Sprigs) {
  foundation(j, 4.376, 0xf39b6c);
  cornerStones(j, 4.466, 0xffddb4);
  facadeSides(j, 4.376, 10, 7.2, mint);
  for (let i = 0; i < 6; i++)
    j.block(i % 2 ? 0xc36942 : 0xc77756, 0, 0.631 + 0.074 * i, 3.649, 9.457, 0.069, 0.093, 7);
  for (const s of sides) {
    const x = s * 3.097;
    for (let i = 0; i < 4; i++) {
      j.block(0xcd684c, x + (i - 1.6) * 0.446, 3.913 + (i % 2) * 0.169, 3.603, 0.377, 0.151, 0.041, 7);
    }
    windowFrame(j, x, 1.134, 3.616, 2.638, 2.066, { trim: mint, divisions: 2, half: 0.726, arch: 0.576 });
    j.block(cocoa, x, 1.052, 3.914, 2.678, 0.243, 0.539);
    j.block(ivory, x, 1.187, 3.924, 2.787, 0.101, 0.592);
    for (const t of sides) cake(j, g, x + t * 0.552, 1.266, 4.061, t > 0 ? 0 : s > 0 ? 2 : 1);
    awning(j, x, 3.593, 3.841, 2.953, 1.236, red, 9, 0.75);
    lantern(g, 1.552 * s, 2.336, 3.764);
    for (const yy of [0.811, 1.049, 3.911]) j.block(ivory, s * 3.125, yy, 3.666, 2.842, 0.117, 0.164);
    vines(v, 4.645 * s, 4.17, 3.853, 0.772, 923 + s);
  }
  frontDoor(j, g, cocoa, 3.632, 2.864, 2.116, true);
  roof(j, {
    y: 4.437,
    width: 10.953,
    depth: 8.176,
    height: 2.945,
    hip: 2.322,
    color: 0xac4c42,
    cap: 0xd77950,
    tile: 0.623,
    seed: 174,
  });
  for (const s of sides) dormer(j, 2.849 * s, 5.235, 2.598, 1.927, mint);
  chimney(j, 3.941, 7.79, -0.643, 5.035, 0x985444);
  const seal = medal(g, 0, 4.758, 4.446, 1.097, 0x773f3b, ivory);
  seal.rotation.x = -0.225;
  part(seal, 'cup', ivory, -0.056, -0.037, 0.171, 0.887, 0.632, 0.418);
  part(seal, 'ring', ivory, 0.361, -0.078, 0.201, 0.433, 0.369, 0.794);
  part(seal, 'ball', brass, 0, -0.441, 0.246, 1.11, 0.146, 0.271);
  part(seal, 'ball', 0x5c3320, -0.049, 0.276, 0.185, 0.829, 0.127, 0.376);
  for (const s of sides) {
    bar(seal, 0xffe2a8, s * 0.125, 0.342, 0.216, s * 0.191, 0.486, 0.19, 0.04);
    bar(seal, 0xffe2a8, s * 0.191, 0.486, 0.19, s * 0.133, 0.612, 0.184, 0.039);
  }
  // An enamel hanging sign and a wall menu beside the side door.
  const side = group(g, 5.221, 0, 2.264, PI * 0.5);
  bar(side, dark, 0, 3.979, 0, 0, 3.981, 1.314, 0.079);
  bar(side, brass, 0, 3.794, 0, 0, 3.979, 0.683, 0.064);
  const tea = group(side, 0, 3.106, 0.748, -PI * 0.5);
  for (const s of sides) bar(tea, brass, s * 0.297, 0.365, 0, s * 0.297, 0.836, 0, 0.054);
  part(tea, 'soft', mint, 0, 0, 0, 1.121, 0.973, 0.182);
  part(tea, 'cup', ivory, -0.043, 0.079, 0.12, 0.559, 0.449, 0.226);
  part(tea, 'ring', ivory, 0.231, 0.081, 0.132, 0.276, 0.292, 0.366);
  part(tea, 'ball', ivory, 0, -0.232, 0.119, 0.748, 0.073, 0.131);
}

function shelter(g: Group, j: Joinery, v: Sprigs) {
  const pine = 0x32755b,
    timber = 0x7d432b,
    honey = 0xd38c4e;
  foundation(j, 3.684, honey);
  facadeSides(j, 3.684, 10, 7.2, pine);
  for (let i = 0; i < 12; i++) {
    const y = 0.659 + i * 0.249;
    const c = tint(honey, 0.938 + 0.137 * sin(i * 8.351));
    for (const s of sides) {
      j.block(c, 0, y, s * 3.601, 10.084, 0.228, 0.147);
      j.block(c, s * 4.997, y, 0, 0.116, 0.231, 7.297);
    }
  }
  for (const s of sides) {
    j.block(dark, s * 4.843, 1.826, 0, 0.211, 3.678, 7.549);
    j.block(timber, s * 4.866, 1.81, 3.756, 0.191, 3.582, 0.146);
    windowFrame(j, s * 3.269, 1.143, 3.691, 1.872, 1.867, { trim: ivory, shutters: pine, divisions: 2 });
    flowerBox(j, v, s * 3.269, 0.877, 4.047, 2.119, 0x814326, 232 + s);
  }
  roof(j, {
    y: 3.817,
    width: 11.226,
    depth: 8.411,
    height: 2.879,
    color: 0x357761,
    wall: 0xe3aa68,
    cap: 0x489478,
    seed: 618,
  });
  chimney(j, -3.846, 7.291, -1.052, 4.411, timber);
  for (const s of sides) {
    // Gable bracing and a little round window at each end.
    j.place(5.301 * s, 0, 0, s * PI * 0.5, () => {
      j.block(timber, 0, 3.784, 0, 7.799, 0.209, 0.162);
      for (const k of sides) {
        j.beam(timber, [0, 3.823, 0], [k * 2.168, 5.191, 0], 0.168, 0.168);
        j.beam(ivory, [0, 6.531, 0.078], [k * 3.788, 3.84, 0.078], 0.14, 0.152);
      }
    });
    const round = group(g, 5.402 * s, 5.191, 0, s * PI * 0.5);
    const f = medal(round, 0, 0, 0, 0.618, 0x6ab8ce, ivory);
    part(f, 'box', timber, 0, 0, 0.214, 0.109, 1.781, 0.073);
    part(f, 'box', timber, 0, 0, 0.214, 1.781, 0.109, 0.073);
  }
  frontDoor(j, g, pine, 3.666, 2.745, 2.09, false);
  // A deep crossed gable marks the main entrance.
  roof(j, {
    y: 3.721,
    z: 2.578,
    width: 4.327,
    depth: 4.608,
    height: 2.699,
    color: 0x275f4f,
    wall: 0xf9cb81,
    angle: -PI * 0.5,
    tile: 0.514,
    seed: 523,
  });
  j.block(honey, 0, 3.574, 4.294, 3.699, 0.481, 0.328);
  j.block(dark, 0, 3.385, 4.361, 4.123, 0.266, 0.272);
  j.block(ivory, 0, 3.57, 4.378, 4.171, 0.087, 0.33);
  for (const s of sides) {
    j.block(timber, 1.675 * s, 1.755, 4.317, 0.263, 3.511, 0.261);
    j.block(ivory, 1.675 * s, 0.305, 4.327, 0.412, 0.616, 0.411, 7);
    j.beam(timber, [s * 1.603, 2.473, 4.344], [s * 0.859, 3.323, 4.344], 0.172, 0.163);
    j.beam(dark, [0, 6.371, 4.444], [s * 1.957, 3.754, 4.444], 0.192, 0.18);
    lantern(g, 1.441 * s, 2.465, 3.699);
    vines(v, 4.851 * s, 3.608, 3.875, 0.411, 4156 + s);
  }
  const sign = medal(g, 0, 4.679, 4.667, 1.037, ivory, pine);
  sign.rotation.x = -0.22;
  heart(sign, 0, -0.038, 0.232, 1.499, 0xd95634);
  paw(sign, 0, 0.024, 0.432, 0.726, ivory);
  pennantLine(j, 0, 3.532, 4.574, 3.219, [mint, ivory, brass, scarlet]);
}

export function landmark(g: Group, i: number) {
  const j = new Joinery(),
    v = new Sprigs();
  if (i === 3) clinic(g, j, v);
  if (i === 5) shop(g, j, v);
  if (i === 6) shelter(g, j, v);
  if (i === 7) cafe(g, j, v);
  j.finish(g);
  if (v.positions.length) g.add(v.mesh(true));
}
