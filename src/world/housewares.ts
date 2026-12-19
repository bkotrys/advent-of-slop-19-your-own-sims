import { group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint, type XYZ } from './joinery.ts';
import { Sprigs } from './sprigs.ts';
import { ivory, dark, brass, mint, scarlet, sides, walnut, paw, heart } from './facade.ts';
const { PI, cos, sin } = Math;
const teak = 0xca7845,
  birch = 0xf6be79,
  paper = 0xfff9e3,
  marine = 0x304051,
  ink = 0x273b40;
const colors = [0xc95340, 0x32776b, 0x7b93b3, 0xe39c30, 0x599a96, 0xab5556, 0x366572];

function monstera(v: Sprigs) {
  // Turn several pairs of lobes out from a curved midrib. Leave slots
  // open between the lobes to give the leaves a split silhouette.
  for (let i = 0; i < 11; i++) {
    const a = 2.399 * i,
      dx = cos(a),
      dz = sin(a);
    const hi = i / 10,
      h = 0.938 + 0.633 * hi,
      r = 0.319 - 0.244 * hi;
    const c = [0x398350, 0x22905a, 0x61ad47, 0x297558][i % 4]!;
    const up = 0.11 + 0.548 * hi;
    const p = (u: number): XYZ => {
      const t = r + u * (0.401 - 0.147 * hi);
      return [t * dx, h + up * u + 0.135 * sin(PI * u), t * dz];
    };
    v.rod(0.097 * dx, 0.636, 0.097 * dz, ...p(0), 0.026, 0.018, 0x458243, 0, 0.043, 5);
    v.leaf(...p(0), a, 0.401 - 0.147 * hi, up, 0.094, 0.133, c, 0.031, 0.167);
    for (let k = 0; k < 6; k++) {
      const t = k * 0.159,
        w = 0.219 * (0.948 - 0.33 * t) * (1 - 0.433 * hi);
      if (k < 5) v.rod(...p(t), ...p(t + 0.159), 0.01, 0.008, 0x8cbe60, 0.035, 0.15, 3);
      for (const s of sides) {
        v.leaf(
          ...p(t),
          a + s * (1.986 - t * 1.193),
          w,
          up * 0.102 - 0.069 + 0.091 * t,
          0.058 + 0.038 * hi,
          0.052,
          c,
          0.061,
          0.159,
          0.936 + k * 0.036,
        );
      }
    }
  }
}

export function pot(
  g: Group,
  x: number,
  y: number,
  z: number,
  scale: number,
  flowers = false,
  tone?: number,
) {
  const node = group(g, x, y, z);
  node.scale.setScalar(scale);
  const c = tone ?? (flowers ? 0xf9a443 : 0xce694a);
  const j = new Joinery(),
    v = new Sprigs(),
    shade = tint(c, 0.667);
  j.lathe(
    0,
    0,
    0,
    [
      [0.237, 0.008, shade],
      [0.349, 0.026, shade],
      [0.349, 0.074, c],
      [0.281, 0.094, ivory],
      [0.362, 0.51, c],
      [0.372, 0.538, ivory],
      [0.398, 0.554, shade],
      [0.418, 0.579, c],
      [0.417, 0.638, ivory],
      [0.399, 0.672, c],
      [0.348, 0.672, ivory],
      [0.337, 0.63, shade],
      [0, 0.642, dark],
    ],
    2,
    22,
  );
  for (let k = 0; k < 11; k++) {
    const a = ((k + 0.5) * 2 * PI) / 11;
    j.place(
      sin(a) * 0.341,
      0.394,
      cos(a) * 0.341,
      a,
      () => {
        j.block(ivory, 0, 0, 0, 0.073, 0.073, 0.018, 2);
      },
      -0.177,
      PI * 0.25,
    );
  }
  j.finish(node);
  if (flowers) {
    for (let k = 0; k < 17; k++) {
      const a = k * 2.399;
      v.leaf(
        0.199 * cos(a),
        0.624,
        0.199 * sin(a),
        a,
        0.21 + 0.16 * cos(4.66 * k),
        0.277 + 0.175 * sin(k * 9.3),
        0.119,
        0.087,
        k % 3 ? 0x45933e : 0x75b138,
        0.035,
        0.111,
      );
      if (k < 12) {
        const r = 0.243 - 0.019 * k;
        v.flower(
          r * cos(a),
          0.65,
          r * sin(a),
          0.316 + 0.034 * k + 0.082 * sin(12 * k),
          0.118 + 0.02 * sin(k),
          [scarlet, 0xffd64b, paper, 0xea6e3d][k % 4]!,
          a,
          8,
        );
      }
    }
  } else monstera(v);
  node.add(v.mesh(true));
}

export function floorLamp(g: Group, tone?: number) {
  const j = new Joinery();
  const c = tone ?? 0xffac41;
  j.lathe(
    0,
    0,
    0,
    [
      [0.326, 0.054, walnut],
      [0.356, 0.091, dark],
      [0.345, 0.144, walnut],
      [0.267, 0.183, walnut],
      [0.174, 0.207, brass],
      [0.121, 0.288, mint],
      [0.065, 0.322, mint],
      [0.039, 0.379, brass],
      [0.044, 1.583, walnut],
      [0.066, 1.611, brass],
      [0.122, 1.717, mint],
      [0.091, 1.827, mint],
      [0.041, 2.351, brass],
      [0, 2.359, brass],
    ],
    5,
    16,
  );
  j.lathe(
    0,
    1.829,
    0,
    [
      [0.038, -0.126, ivory],
      [0.142, -0.047, ivory],
      [0.156, 0.098, paper],
      [0.091, 0.182, ivory],
      [0, 0.228, paper],
    ],
    6,
    15,
  );
  for (let k = 0; k < 32; k++) {
    const edge = (u: number, h: number): XYZ => {
      const a = (u * PI) / 16,
        r = 0.477 - 0.211 * h + (u % 2) * 0.027;
      return [r * cos(a), 1.868 + 0.587 * h, r * sin(a)];
    };
    j.facet(
      k % 2 ? tint(c, 0.831) : c,
      6,
      [edge(k, 0), edge(k, 1), edge(k + 1, 1), edge(k + 1, 0)],
      [1.038, 0.843, 0.817, 1.102],
    );
    for (const t of [0, 1]) j.beam(brass, edge(k, t), edge(k + 1, t), 0.024, 0.029, 5);
    if (k % 8 === 0) j.beam(dark, [0, 2.301, 0], edge(k, 1), 0.019, 0.02, 5);
  }
  bar(g, brass, 0.237, 1.619, 0, 0.237, 2.128, 0, 0.017);
  part(g, 'ball', brass, 0.237, 1.576, 0, 0.071, 0.105, 0.073);
  part(g, 'ball', walnut, 0, 2.436, 0, 0.106, 0.157, 0.109);
  j.finish(g);
}
export function cup(g: Group, x: number, y: number, z: number, angle = 0, c = mint) {
  const node = group(g, x, y, z, angle);
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0.089, 0.004, c],
      [0.112, 0.018, c],
      [0.139, 0.072, c],
      [0.143, 0.217, c],
      [0.139, 0.229, ivory],
      [0.117, 0.23, ivory],
      [0.121, 0.197, ivory],
      [0, 0.197, 0x6a4538],
    ],
    2,
    20,
  );
  part(node, 'ring', c, 0.158, 0.136, 0, 0.153, 0.143, 0.274);
  part(node, 'ball', 0xffdaae, 0.014, 0.197, 0, 0.139, 0.007, 0.13);
  part(node, 'ball', 0x945f45, 0.013, 0.199, -0.017, 0.099, 0.009, 0.094);
  paw(node, 0, 0.127, 0.144, 0.139, paper);
  j.finish(node);
}

function reading(j: Joinery) {
  j.place(-0.071, 0.689, 0.143, 0.187, () => {
    j.block(mint, 0, 0, 0, 0.826, 0.047, 0.546);
    for (const s of sides)
      j.place(
        0,
        0.026,
        0,
        0,
        () => {
          j.block(paper, s * 0.19, 0.007, 0, 0.366, 0.067, 0.494, 0);
          j.block(0xefd5b5, s * 0.191, 0.018, 0, 0.371, 0.008, 0.502, 0);
          j.block(paper, s * 0.188, 0.049, 0, 0.373, 0.016, 0.507, 0);
          if (s > 0) j.block(0x91bbb0, s * 0.188, 0.063, -0.113, 0.221, 0.006, 0.136, 0);
          const n = s > 0 ? 4 : 8;
          for (let k = 0; k < n; k++) {
            j.block(
              0x98755c,
              s * 0.176,
              0.061,
              0.17 - k * 0.049,
              k === 3 || k === 7 ? 0.134 : 0.209,
              0.006,
              0.014,
              0,
            );
          }
        },
        0,
        s * 0.114,
      );
    j.block(scarlet, 0.019, 0.081, 0.167, 0.043, 0.012, 0.32, 4);
    j.block(scarlet, 0.019, 0.024, 0.319, 0.044, 0.123, 0.014, 4);
  });
}
export function coffeeTable(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0, 0.451, walnut],
      [0.514, 0.476, dark],
      [0.566, 0.552, walnut],
      [0.744, 0.552, walnut],
      [0.803, 0.581, teak],
      [0.796, 0.623, teak],
      [0.759, 0.661, birch],
      [0.681, 0.662, 0xfad597],
      [0.642, 0.664, walnut],
      [0, 0.665, birch],
    ],
    1,
    32,
    0.861,
  );
  for (const s of sides)
    for (const d of sides) {
      j.beam(walnut, [s * 0.445, 0.057, d * 0.364], [s * 0.322, 0.531, d * 0.269], 0.111, 0.118);
      part(g, 'cup', brass, s * 0.44, 0.114, d * 0.351, 0.129, 0.116, 0.13);
    }
  reading(j);
  cup(g, -0.438, 0.668, -0.17, 0.54, scarlet);
  pot(g, 0.317, 0.663, -0.219, 0.444, true, mint);
  j.finish(g);
}
export function desk(g: Group) {
  const j = new Joinery();
  for (const s of sides) {
    j.block(dark, s * 0.89, 0.827, -0.002, 0.11, 0.256, 0.804);
    j.block(walnut, s * 1.066, 0.817, 0.009, 0.537, 0.249, 0.88);
    j.block(teak, s * 1.059, 0.827, 0.481, 0.528, 0.187, 0.043);
    part(g, 'ball', brass, s * 1.047, 0.823, 0.532, 0.102, 0.069, 0.083);
    for (const v of sides) {
      const x = s * 1.17,
        z = v * 0.402;
      j.beam(dark, [x, 0.04, z], [s * 1.079, 0.954, v * 0.296], 0.104, 0.126);
      part(g, 'cylinder', brass, x, 0.106, z, 0.156, 0.121, 0.155);
    }
  }
  j.block(walnut, 0, 0.849, -0.356, 2.503, 0.148, 0.073);
  j.padded(teak, 0, 0.977, 0, 2.759, 0.149, 1.108, 0.066, 0, 1);
  j.block(birch, 0, 0.978, 0.551, 2.652, 0.031, 0.014);
  // A dog's activity log on the monitor. Screen is emissive after sunset.
  j.block(ink, 0, 1.074, -0.228, 0.608, 0.042, 0.343, 5);
  j.block(ink, 0, 1.287, -0.257, 0.114, 0.379, 0.138, 5);
  j.padded(ink, 0, 1.594, -0.147, 1.277, 0.746, 0.127, 0.063, 0, 5);
  j.block(0x244e5e, 0, 1.599, -0.082, 1.183, 0.635, 0.019, 6);
  j.block(0x6595a3, 0, 1.846, -0.071, 1.181, 0.097, 0.012, 6);
  for (let i = 0; i < 3; i++)
    part(g, 'ball', [scarlet, brass, mint][i]!, -0.508 + i * 0.064, 1.852, -0.063, 0.041, 0.039, 0.017);
  part(g, 'cylinder', 0xffc15d, -0.286, 1.553, -0.069, 0.38, 0.019, 0.372, PI / 2);
  paw(g, -0.286, 1.551, -0.048, 0.249, ivory);
  for (let i = 0; i < 4; i++) {
    const u = 0.431 - i * 0.061;
    j.block(0x87abb3, 0.265, 1.689 - i * 0.082, -0.068, 0.474, 0.032, 0.011, 5);
    j.block(i === 1 ? brass : 0x83dbc7, 0.027 + u * 0.5, 1.689 - i * 0.082, -0.061, u, 0.036, 0.014, 6);
  }
  j.block(mint, 0, 1.061, 0.257, 1.548, 0.016, 0.478, 4);
  j.block(0x55857e, -0.097, 1.089, 0.276, 0.908, 0.034, 0.341, 5);
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 12; k++) {
      if (i === 3 && k >= 3 && k < 9) continue;
      j.block(
        i === 3 ? 0xeed6aa : paper,
        k * 0.072 - 0.492,
        1.112,
        0.167 + i * 0.071,
        0.061,
        0.038,
        0.057,
        0,
      );
    }
  }
  j.block(paper, -0.099, 1.111, 0.382, 0.412, 0.038, 0.059, 0);
  part(g, 'ball', paper, 0.589, 1.106, 0.266, 0.165, 0.096, 0.253, -0.188, 0.24);
  part(g, 'ball', ink, 0.582, 1.149, 0.215, 0.014, 0.026, 0.054, -0.171, 0.24);
  j.place(
    0.559,
    1.298,
    -0.049,
    0,
    () => {
      j.block(0xffc049, 0, 0, 0, 0.181, 0.17, 0.011, 0);
      j.block(0xf9e089, 0, 0.066, 0.007, 0.18, 0.042, 0.014, 0);
      for (let k = 0; k < 2; k++) j.block(ink, 0, 0.016 - k * 0.046, 0.01, 0.111, 0.008, 0.008);
    },
    0,
    0.166,
  );
  pot(g, -0.991, 1.051, -0.142, 0.629, true, 0xeeae7c);
  cup(g, 1.043, 1.056, 0.186, -0.197, 0x405668);
  // Headset on a little wooden stand.
  const headset = group(g, 0.98, 1.063, -0.272, 0.273);
  part(headset, 'cylinder', dark, 0, 0.028, 0, 0.286, 0.043, 0.283);
  part(headset, 'cylinder', brass, 0, 0.241, 0.001, 0.041, 0.431, 0.039);
  part(headset, 'ring', marine, 0, 0.283, 0, 0.433, 0.425, 0.423);
  for (const s of sides) {
    part(headset, 'soft', ink, s * 0.194, 0.184, 0, 0.116, 0.208, 0.189, 0.131, 0, s * 0.164);
    part(headset, 'cylinder', scarlet, s * 0.232, 0.171, 0, 0.136, 0.078, 0.147, 0, 0, PI * 0.5);
  }
  j.finish(g);
}

export function shelf(g: Group) {
  const j = new Joinery();
  j.block(walnut, 0, 1.268, -0.347, 2.242, 2.363, 0.143);
  for (let k = -4; k <= 4; k++)
    j.block(tint(teak, k % 2 ? 0.781 : 0.726), k * 0.236, 1.226, -0.243, 0.225, 2.266, 0.071);
  for (const s of sides) {
    j.block(walnut, s * 1.032, 1.244, 0.006, 0.136, 2.32, 0.831);
    j.block(teak, s * 1.036, 1.254, 0.431, 0.161, 2.316, 0.064);
    j.block(birch, s * 1.035, 1.267, 0.478, 0.049, 2.313, 0.032);
    for (const z of sides) j.block(dark, s * 0.931, 0.107, z * 0.326, 0.17, 0.226, 0.139);
    j.block(0xf8c986, s * 0.486, 0.512, 0.033, 0.931, 0.503, 0.733);
    j.block(teak, s * 0.487, 0.509, 0.421, 0.923, 0.488, 0.046);
    j.block(0xd89655, s * 0.487, 0.507, 0.456, 0.804, 0.362, 0.039);
    j.block(walnut, s * 0.483, 0.589, 0.503, 0.283, 0.046, 0.069, 5);
    for (const u of sides) part(g, 'ball', brass, s * 0.482 + u * 0.147, 0.593, 0.501, 0.068, 0.071, 0.089);
  }
  for (const y of [0.191, 0.86, 1.573, 2.409]) {
    const crown = y > 2.33;
    j.block(teak, 0, y, 0.024, crown ? 2.379 : 2.245, 0.124, crown ? 0.929 : 0.834);
    j.block(birch, 0, y + 0.021, crown ? 0.513 : 0.459, crown ? 2.338 : 2.256, 0.063, 0.029);
  }
  j.block(walnut, 0, 2.361, 0, 2.322, 0.097, 0.89);
  const books = (left: number, bottom: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const c = colors[i % colors.length]!,
        h = 0.443 + 0.184 * Math.abs(sin(i * 1.887 + 0.451));
      const a = i === n - 1 ? -0.309 : 0;
      j.place(
        left + i * 0.159,
        bottom,
        0.019 + 0.034 * sin(i),
        0,
        () => {
          j.block(c, 0, h * 0.5, 0, 0.157, h, 0.447);
          j.block(paper, 0, h * 0.5 + 0.002, -0.027, 0.109, h, 0.343, 0);
          j.block(tint(c, 1.117), 0, h * 0.5, 0.221, 0.142, h, 0.039, 4);
          for (const y of [0.057, 0.097, h - 0.049]) j.block(0xffdeb4, 0, y, 0.241, 0.131, 0.018, 0.01, 5);
          j.block(i % 2 ? ivory : brass, 0, h * 0.494, 0.246, 0.064, 0.172, 0.012, 5);
        },
        0,
        a,
      );
    }
  };
  books(-0.865, 1.635, 9);
  books(-0.856, 0.923, 3);
  for (let k = 0; k < 3; k++) {
    j.place(0.633, 0.972 + 0.095 * k, 0.011, k % 2 ? 0.112 : -0.042, () => {
      j.block(colors[k + 3]!, 0, 0, 0, 0.509, 0.09, 0.423, 4);
      j.block(ivory, 0, 0, 0.027, 0.483, 0.056, 0.379, 0);
    });
  }
  // Puppy keepsake with one folded ear.
  const toy = group(g, 0.009, 1.164, 0.124, 0.523);
  part(toy, 'ball', birch, 0, -0.015, 0, 0.342, 0.394, 0.337);
  for (const s of sides) {
    part(toy, 'ball', walnut, s * 0.141, -0.16, 0.087, 0.162, 0.169, 0.172);
    part(toy, 'ball', dark, s * 0.166, 0.159, 0.048, 0.118, 0.254, 0.149, 0, 0.13, s === 1 ? -0.203 : -0.812);
    part(toy, 'ball', ink, s * 0.063, 0.16, 0.157, 0.052, 0.059, 0.044);
  }
  part(toy, 'ball', birch, 0, 0.137, 0, 0.391, 0.331, 0.321);
  part(toy, 'ball', ivory, 0, 0.094, 0.146, 0.204, 0.128, 0.139);
  part(toy, 'ball', ink, 0, 0.127, 0.214, 0.08, 0.066, 0.056);
  part(toy, 'ring', scarlet, 0, 0.026, 0.013, 0.356, 0.309, 0.543, PI * 0.5);
  const photo = group(g, -0.594, 2.723, 0.124, 0.308);
  part(photo, 'soft', dark, 0, 0, 0, 0.558, 0.523, 0.088, -0.13);
  part(photo, 'box', ivory, 0, 0, 0.054, 0.496, 0.46, 0.046, -0.13);
  heart(photo, 0, 0.009, 0.086, 0.328, scarlet);
  pot(g, 0.56, 2.472, 0.082, 0.729, true);
  j.finish(g);
}
