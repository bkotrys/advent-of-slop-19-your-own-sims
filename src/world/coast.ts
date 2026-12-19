import { group, part, type Group } from '../sculpt.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { brass, ivory, mint, scarlet, sides, walnut, paw, bone, dark } from './facade.ts';
import { Sprigs } from './sprigs.ts';
import { seeded } from '../town.ts';
const { PI, cos, sin } = Math,
  tau = 2 * PI;
const sky = 0x488dc1,
  iron = 0x284359,
  coral = 0xf45536,
  yellow = 0xffbc2c,
  aqua = 0x1baaa6,
  white = 0xfff9df,
  sand = 0xe6a751,
  stone = 0xb57a42;

export function mooring(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0.281, 0, dark],
      [0.233, 0.156, walnut],
      [0.204, 1.726, walnut],
      [0.203, 1.842, ivory],
      [0, 1.883, walnut],
    ],
    1,
    13,
  );
  for (let k = 0; k < 6; k++)
    j.lathe(
      0,
      1.163 + 0.058 * k,
      0,
      [
        [0.193, 0, 0xad7542],
        [0.257, 0.025, 0xecc78f],
        [0.228, 0.062, 0xf5dfb3],
        [0.193, 0.072, 0xe8c689],
      ],
      4,
      18,
    );
  j.block(0x336393, 0, 1.937, 0, 1.302, 0.646, 0.197);
  j.block(white, 0, 2.184, 0.101, 1.29, 0.033, 0.014);
  j.block(white, 0, 1.683, 0.101, 1.29, 0.033, 0.014);
  for (const d of sides) {
    const sign = group(g, 0, 1.93, 0.117 * d, d === -1 ? PI : 0);
    part(sign, 'ball', ivory, 0, 0, 0, 0.641, 0.363, 0.072);
    part(sign, 'box', ivory, -0.296, 0, 0, 0.234, 0.234, 0.071, 0, 0, PI / 4);
    part(sign, 'ball', iron, 0.194, 0.034, 0.037, 0.082, 0.086, 0.038);
  }
  j.finish(g);
  const buoy = group(g, 0.016, 0.927, 0.249);
  part(buoy, 'ring', scarlet, 0, 0, 0, 0.916, 0.916, 1.331);
  for (let k = 0; k < 4; k++) {
    const a = PI * 0.5 * k;
    part(buoy, 'soft', white, 0.407 * cos(a), 0.407 * sin(a), 0.039, 0.137, 0.214, 0.149, 0, 0, a);
  }
}
export function boardwalk(g: Group) {
  const j = new Joinery(),
    r = seeded(245187);
  for (let k = 0; k < 26; k++) {
    const z = (k - 12.5) * 0.406;
    j.block(
      k % 3 === 0 ? 0xc5854e : k % 3 === 1 ? 0xe8a369 : 0xd09459,
      0,
      0.12,
      z,
      3.126 + r() * 0.096,
      0.155,
      0.39,
    );
    for (const a of sides) j.block(iron, a * 1.214, 0.196, z, 0.052, 0.008, 0.062, 5);
  }
  for (const a of sides) {
    j.block(dark, a * 1.346, 0.057, 0, 0.114, 0.169, 10.451);
    for (let i = 0; i < 5; i++) {
      const z = 2.478 * (i - 2);
      j.lathe(
        a * 1.581,
        -0.156,
        z,
        [
          [0.156, 0, dark],
          [0.132, 1.063, walnut],
          [0.131, 1.204, ivory],
          [0, 1.211, 0xd78c59],
        ],
        1,
        11,
      );
      j.lathe(
        a * 1.581,
        0.526,
        z,
        [
          [0.127, 0, dark],
          [0.172, 0.028, 0xdfa457],
          [0.167, 0.171, 0xeca166],
          [0.11, 0.193, 0xf6d49d],
        ],
        4,
        11,
      );
      if (i === 4) continue;
      const q = (u: number): XYZ => [a * 1.574, 0.688 - 0.266 * sin(PI * u), z + u * 2.478];
      for (let d = 0; d < 6; d++) j.beam(ivory, q(d / 6), q((d + 1) / 6), 0.067, 0.073, 4);
    }
  }
  j.finish(g);
}
// Curved wooden hull, taut luff, a coloured batten and a fuller belly
// to the mainsail. Local coordinates let the entire rig roll on the swell.
export function sailboat(g: Group) {
  const j = new Joinery();
  const r = seeded(98 + Math.abs(Math.floor(g.position.x * 1161)));
  const c = [coral, sky, mint, 0x864898, 0xe07922][Math.abs(Math.floor(g.position.x / 6.66)) % 5]!;
  const point = (u: number, t: number): XYZ => {
    const a = u * tau;
    return [t * 2.26 * cos(a), 0.116 * cos(2 * a), t * 0.934 * sin(a) * (1 - 0.244 * cos(a))];
  };
  const n = 28;
  for (let i = 0; i < n; i++) {
    const v = (k: number, t: number, h: number): XYZ => {
      const [x, y, z] = point(k / n, t);
      return [x, y + h, z];
    };
    const rows = [
      [0.61, -0.181, iron],
      [0.93, 0.472, c],
      [0.965, 0.542, white],
      [1, 0.723, c],
      [1.046, 0.773, walnut],
      [1.038, 0.836, ivory],
      [0.863, 0.832, white],
      [0.774, 0.518, 0xbd8554],
      [0, 0.524, 0xbc845c],
    ] as const;
    for (let h = 1; h < rows.length; h++) {
      const [t, y, tone] = rows[h]!,
        [t0, y0] = rows[h - 1]!;
      j.facet(tone, 1, [v(i, t0, y0), v(i, t, y), v(i + 1, t, y), v(i + 1, t0, y0)]);
    }
  }
  for (const s of sides) j.block(0xcc9356, s * 1.187, 0.746, 0, 0.304, 0.119, 1.221);
  j.block(iron, 0.221, 2.757, 0, 0.071, 4.506, 0.071, 5);
  j.block(walnut, -0.727, 1.422, 0, 2.132, 0.081, 0.082);
  for (const x of [-2.121, 2.121]) j.beam(ivory, [x, 0.917, 0], [0.221, 4.636, 0], 0.021, 0.021, 4);
  for (const side of sides) {
    const main = side < 0;
    const canvas = (u: number, v: number): XYZ => {
      const x = main ? 0.166 + side * u * (1 - v) * 1.903 : 0.423 + side * (1 - v) * (u * 1.173 + 0.117);
      const y = main ? 1.506 + 3.263 * v : 1.291 + 2.693 * v;
      const z = (main ? 1 : -1) * 0.429 * sin(u * PI) * Math.pow(1 - v, 0.695);
      return [x, y, z];
    };
    for (let u = 0; u < 8; u++)
      for (let v = 0; v < 12; v++) {
        const at = (du: number, dv: number) => canvas((u + du) / 8, (v + dv) / 12);
        const accent = v === 1 || v === 2 || v === 9;
        j.facet(accent ? c : v === 0 ? brass : white, 4, [at(0, 0), at(0, 1), at(1, 1), at(1, 0)]);
      }
  }
  j.facet(c, 4, [
    [0.28, 5.044, 0],
    [0.27, 4.639, 0],
    [1.128, 4.801, 0.094],
  ]);
  j.finish(g).userData.motion = 'sailing';
  g.scale.setScalar(0.846 + 0.421 * r());
}
export function parasol(g: Group) {
  const j = new Joinery();
  const index = Math.abs(Math.floor(g.position.x * 7)) % 4;
  const c = [aqua, coral, 0x5174b7, 0xf1a42b][index]!;
  j.lathe(
    0,
    0,
    0,
    [
      [0.218, 0, walnut],
      [0.066, 0.136, brass],
      [0.05, 2.883, walnut],
      [0.081, 2.909, brass],
      [0, 2.977, brass],
    ],
    1,
    9,
  );
  const shade = (k: number, v: number): XYZ => {
    const a = (k * tau) / 32,
      drape = sin((PI * (k % 4)) / 4);
    const radial = [0, 0.736, 1.436, 1.614, 1.638][v]!;
    return [
      radial * cos(a),
      [2.839, 2.717, 2.384, 2.212, 2.126 - 0.143 * drape][v]! +
        0.063 * drape * (v === 4 ? 0 : v === 0 ? 0 : 1),
      radial * sin(a),
    ];
  };
  for (let i = 0; i < 32; i++) {
    const tone = Math.floor(i / 4) % 2 ? white : c;
    j.facet(tone, 4, [shade(i, 0), shade(i + 1, 1), shade(i, 1)]);
    for (let k = 1; k < 4; k++)
      j.facet(tone, 4, [shade(i, k), shade(i + 1, k), shade(i + 1, k + 1), shade(i, k + 1)]);
    if (i % 4 === 0) j.beam(0xfde5b7, [0, 2.43, 0], shade(i, 3), 0.028);
  }
  // Towels are flat enough to run over.
  j.place(-0.878, 0.012, 0.318, 0.284, () => {
    j.block(c, 0, 0, 0, 1.139, 0.027, 2.392, 4);
    for (const s of sides) {
      for (let k = 0; k < 3; k++) j.block(white, 0, 0.013, (1.089 - 0.116 * k) * s, 1.141, 0.009, 0.056, 4);
      for (let t = 0; t < 14; t++)
        j.block(t % 2 ? white : c, t * 0.078 - 0.492, 0, s * 1.236, 0.031, 0.023, 0.118, 4);
    }
  });
  j.finish(g);
}
export function palm(g: Group) {
  const r = seeded(Math.abs(Math.round(g.position.x * 274 + g.position.z * 919)));
  const v = new Sprigs(),
    h = 3.135 + 2.19 * r();
  const trunk = (u: number): XYZ => [0.682 * u * u, h * u, 0.613 * sin(2.447 * u)];
  for (let i = 0; i < 19; i++) {
    const t = i / 19;
    const [x, y, z] = trunk(t),
      [a, b, d] = trunk((i + 1.065) / 19);
    const w = 0.287 - 0.115 * t;
    v.rod(x, y - 0.039, z, a, b, d, w * 0.83, w, i % 3 ? 0xb67945 : 0x9a5c3a, 0, 0.044 * t, 8);
  }
  const [x, y, z] = trunk(1);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.399 + r() * 0.314;
    const c = [0x50993e, 0x3f9252, 0x238059, 0x8abc33][i % 4]!;
    const reach = 2.786 - i * 0.104 + r() * 0.323;
    const leaf = (u: number): XYZ => [
      x + cos(a) * reach * u,
      y + (0.781 + 0.036 * i) * sin(u * PI * 0.947) + u * (i * 0.269 - 1.566),
      z + sin(a) * reach * u,
    ];
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      const [x1, y1, z1] = leaf(t),
        [x2, y2, z2] = leaf(t + 0.106);
      v.rod(x1, y1, z1, x2, y2, z2, 0.061 - 0.041 * t, 0.044 - 0.031 * t, c, 0.39 * t, 0.49 * t, 4);
      for (const d of sides) {
        const w = 0.554 * (0.464 + sin(PI * t) * 0.727);
        v.leaf(
          x1,
          y1,
          z1,
          a + d * 1.073,
          w,
          -0.141 - 0.199 * t,
          0.171,
          0.112,
          c,
          0.372 * t,
          0.461 * t + 0.314,
        );
      }
    }
  }
  for (let i = 0; i < 4; i++)
    v.bud(
      x + 0.264 * cos(i * 1.49),
      y - 0.183,
      z + 0.271 * sin(i * 1.49),
      0.224,
      0.306,
      0.236,
      0x955337,
      0.024,
      0.085,
      6,
      5,
    );
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    v.leaf(
      0.167 * cos(a),
      0.037,
      0.167 * sin(a),
      a,
      0.71 * r(),
      0.317 * r(),
      0.167,
      0.191,
      i % 3 ? mint : 0x5ca640,
      0.031,
      0.184,
    );
  }
  g.add(v.mesh(true));
}
export function sandcastle(g: Group) {
  const j = new Joinery();
  for (let k = 0; k < 8; k++) {
    const a = (tau * k) / 8,
      x = 1.114 * cos(a),
      z = 0.769 * sin(a);
    const h = 0.724 + 0.197 * cos(k * 3.1);
    j.lathe(
      x,
      0,
      z,
      [
        [0.354, 0, stone],
        [0.271, h * 0.891, sand],
        [0.294, h, stone],
        [0, h + 0.011, 0xf6c776],
      ],
      7,
      13,
    );
    for (let i = 0; i < 5; i++) {
      const u = (i * tau) / 5;
      j.block(sand, x + 0.229 * cos(u), h + 0.079, z + 0.228 * sin(u), 0.124, 0.173, 0.129, 7);
    }
    const b = a + tau / 8;
    j.beam(sand, [x, 0.286, z], [1.113 * cos(b), 0.282, 0.769 * sin(b)], 0.577, 0.249, 7);
  }
  j.lathe(
    0,
    0,
    0,
    [
      [0.623, 0, sand],
      [0.49, 1.112, 0xedb460],
      [0.521, 1.186, stone],
      [0.54, 1.269, 0xf2bd78],
      [0, 1.939, sand],
    ],
    7,
    16,
  );
  j.block(walnut, 0, 2.104, 0, 0.043, 0.746, 0.049);
  j.facet(coral, 4, [
    [0, 2.104, 0],
    [0.794, 2.292, 0.055],
    [0, 2.453, 0],
  ]);
  j.block(0x865534, 0, 0.234, 1.043, 0.362, 0.456, 0.062, 7);
  j.fan(0x865534, 0, 0.444, 1.086, 0.183, 0.212, 7);
  j.arch(0xffdd97, 0, 0.435, 1.099, 0.267, 0.291, 0.077, 0.148, 7);
  j.lathe(
    1.663,
    0,
    0.393,
    [
      [0.236, 0.015, coral],
      [0.314, 0.567, coral],
      [0.337, 0.591, white],
      [0.336, 0.632, white],
      [0.271, 0.635, white],
      [0.207, 0.117, 0xc3362b],
      [0, 0.12, stone],
    ],
    0,
    18,
  );
  j.arch(yellow, 1.661, 0.548, 0.394, 0.337, 0.446, 0.057, 0.073, 0);
  j.finish(g);
}
export function turtleNest(g: Group) {
  const j = new Joinery(),
    r = seeded(18132);
  j.lathe(
    0,
    0,
    0,
    [
      [1.166, 0, sand],
      [0.886, 0.213, 0xf3bd73],
      [0.772, 0.259, 0xffd98f],
      [0.589, 0.126, stone],
      [0, 0.093, 0xd3984f],
    ],
    7,
    28,
    0.743,
  );
  const v = new Sprigs();
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399,
      l = 0.557 * Math.sqrt(i / 13);
    v.bud(
      cos(a) * l,
      0.229 + r() * 0.086,
      sin(a) * l * 0.676,
      0.146,
      0.143,
      0.145,
      i % 2 ? white : 0xffe6da,
      0.019,
      0.016,
      9,
      6,
    );
  }
  for (let k = 0; k < 16; k++) {
    const x = -1.228 + 0.14 * r(),
      z = r() * 0.593 - 0.418,
      a = (tau * k) / 16;
    v.leaf(
      x,
      0.012,
      z,
      a,
      0.314 + r() * 0.06,
      0.186 + r() * 0.44,
      0.114,
      0.09,
      k % 2 ? 0x889738 : 0x469558,
      0,
      0.453,
    );
  }
  for (const a of sides)
    for (const d of sides) {
      const x = a * 1.126,
        z = d * 0.699;
      j.block(walnut, x, 0.309, z, 0.111, 0.567, 0.115);
      j.block(ivory, x, 0.583, z, 0.117, 0.127, 0.119);
      const line = (u: number): XYZ => [x * (1 - 2 * u), 0.511 - 0.164 * sin(u * PI), z];
      for (let i = 0; i < 8; i++) {
        const u = i / 8;
        if (d === 1 && i === 0) continue;
        if (a === 1) j.beam(ivory, line(u), line(u + 0.125), 0.042, 0.042, 4);
      }
      j.beam(ivory, [x, 0.532, z], [x, 0.347, 0], 0.042, 0.042, 4);
    }
  j.block(dark, -1.132, 1.039, -0.703, 0.116, 1.966, 0.124);
  j.padded(mint, -1.124, 1.609, -0.611, 1.526, 0.909, 0.144, 0.069, 0, 1);
  // A field guide sign with an embossed turtle.
  v.bud(-1.16, 1.607, -0.538, 0.332, 0.222, 0.066, white);
  v.bud(-0.741, 1.625, -0.536, 0.131, 0.088, 0.071, white);
  v.bud(-0.689, 1.639, -0.476, 0.023, 0.022, 0.021, iron);
  for (const s of sides)
    for (const d of sides) v.bud(-1.163 + s * 0.211, 1.611 + d * 0.217, -0.534, 0.081, 0.082, 0.054, white);
  j.finish(g);
  g.add(v.mesh(true));
}
export function bandstand(g: Group) {
  const plum = 0x9d2955,
    velvet = 0xcf3860;
  const j = new Joinery();
  // The ridges curve down to a low back wall like a scallop shell.
  for (let k = 0; k < 15; k++) {
    const a = (PI * k) / 15,
      b = (PI * (k + 1)) / 15;
    const q = (theta: number, v: number, puff = 0): XYZ => [
      (4.111 - 0.352 * v) * cos(theta),
      0.377 + (4.452 - 3.68 * v + puff) * sin(theta),
      1.746 - 4.003 * v,
    ];
    const c = k % 2 ? 0xffae6a : 0xffe6b2;
    for (let i = 0; i < 5; i++) {
      const u = i / 5,
        v = (i + 1) / 5,
        center = (a + b) * 0.5;
      j.facet(
        c,
        4,
        [q(a, u), q(center, u, 0.119), q(center, v, 0.119), q(a, v)],
        [0.887, 1.116, 1.11, 0.634],
      );
      j.facet(
        c,
        4,
        [q(center, u, 0.119), q(b, u), q(b, v), q(center, v, 0.119)],
        [0.92, 0.771, 0.619, 0.874],
      );
    }
    const x = q(a, 0),
      y = q(b, 0);
    j.beam(0xee955a, x, y, 0.169, 0.146);
    if (k > 0) part(g, 'ball', 0xfffbc1, x[0], x[1], 1.867, 0.19, 0.197, 0.189);
  }
  j.block(plum, 0, 0.812, -2.16, 7.223, 0.922, 0.179, 4);
  j.block(dark, 0, 0.227, 0, 8.231, 0.443, 4.611);
  for (let k = 0; k < 16; k++)
    j.block(k % 3 ? 0xcf8853 : 0xc2724a, 0, 0.469, (k - 7.5) * 0.291, 8.261, 0.057, 0.283);
  j.block(plum, 0, 0.276, 2.339, 8.226, 0.398, 0.082);
  for (const a of sides) {
    for (let i = 0; i < 5; i++) {
      const x = 3.64 - 0.13 * i;
      const h = 3.915 - 2.017 * (1 - i / 4) ** 2;
      j.padded(i % 2 ? velvet : plum, a * x, h * 0.5 + 0.423, 1.419, 0.376, h, 0.432, 0.163, 0.012, 4);
    }
    j.padded(iron, a * 3.364, 1.086, 2.114, 1.079, 1.197, 0.76, 0.101, 0, 0);
    for (let i = 0; i < 2; i++) {
      const y = 0.869 + 0.511 * i;
      j.place(
        a * 3.37,
        y,
        2.477,
        0,
        () => {
          const radius = i ? 0.173 : 0.288;
          j.lathe(
            0,
            0,
            0,
            [
              [radius, 0, iron],
              [radius, 0.044, brass],
              [radius * 0.839, 0.082, iron],
              [radius * 0.338, 0.019, 0x0d2937],
              [0, 0.087, 0x527795],
            ],
            5,
            23,
          );
        },
        PI / 2,
      );
    }
  }
  j.arch(velvet, 0, 0.574, 1.788, 4.153, 4.332, 0.303, 0.509, 4, 36);
  j.arch(brass, 0, 0.574, 1.838, 3.874, 4.053, 0.066, 0.148, 5, 36);
  j.padded(plum, 0, 4.619, 1.926, 2.736, 0.943, 0.334, 0.148, 0.073, 4);
  bone(g, 0, 4.653, 2.107, 1.551, brass, -0.049);
  for (let i = 0; i < 3; i++) {
    const w = 2.477 - i * 0.328,
      h = (i + 1) * 0.142;
    j.block(0xc3764b, 0, h * 0.5, 2.879 - i * 0.246, w, h, 0.251);
    j.block(ivory, 0, h, 2.882 - i * 0.246, w, 0.043, 0.249);
  }
  for (const x of [-1.965, 0.531, 1.993]) {
    const y = x === 0.531 ? 1.596 : 1.371;
    j.lathe(
      x,
      0.498,
      0.841,
      [
        [0.281, 0, iron],
        [0.237, 0.089, iron],
        [0.035, 0.172, iron],
        [0.026, y - 0.504, iron],
      ],
      5,
      11,
    );
    j.beam(iron, [x, y, 0.812], [x, y + 0.175, 1.184], 0.083, 0.094, 5);
    part(g, 'ball', 0x66718c, x, y + 0.193, 1.204, 0.18, 0.18, 0.173);
  }
  j.finish(g);
}
export function beacon(g: Group) {
  const j = new Joinery(),
    red = 0xe14a38;
  j.lathe(
    0,
    0,
    0,
    [
      [2.439, 0, iron],
      [2.436, 0.311, 0x5e6f73],
      [2.298, 0.435, 0x95acac],
      [2.217, 0.559, iron],
      [2.112, 1.826, white],
      [1.966, 3.417, red],
      [1.834, 4.931, white],
      [1.669, 6.566, red],
      [1.547, 7.946, white],
      [1.736, 8.116, iron],
      [1.973, 8.299, iron],
      [1.981, 8.416, brass],
      [0.921, 8.445, 0x5d6e76],
    ],
    0,
    31,
  );
  for (let i = 0; i < 28; i++) {
    j.place(0, 0, 0, (tau * i) / 28, () => {
      j.block(iron, 0, 8.854, 1.855, 0.055, 0.883, 0.054, 5);
      j.block(iron, 0, 9.276, 1.855, 0.439, 0.061, 0.084, 5);
      j.block(iron, 0, 8.929, 1.855, 0.437, 0.048, 0.045, 5);
      if (i % 4 === 0) j.beam(iron, [0, 7.79, 1.484], [0, 8.418, 1.939], 0.145, 0.116, 5);
    });
  }
  j.lathe(
    0,
    8.431,
    0,
    [
      [1.166, 0, iron],
      [1.166, 0.344, iron],
      [1.211, 0.401, red],
      [0.933, 0.453, brass],
      [1.051, 1.943, 0xffdb66],
      [1.193, 1.989, brass],
    ],
    6,
    20,
  );
  j.lathe(
    0,
    10.378,
    0,
    [
      [1.166, 0, iron],
      [1.391, 0.153, 0x8b2332],
      [1.395, 0.218, red],
      [1.157, 0.293, red],
      [0.579, 0.874, red],
      [0.157, 1.122, red],
      [0.12, 1.306, iron],
      [0.132, 1.387, brass],
      [0, 1.469, brass],
    ],
    5,
    23,
  );
  for (let k = 0; k < 10; k++)
    j.place(0, 0, 0, (tau * k) / 10, () => {
      j.block(iron, 0, 9.486, 1.064, 0.079, 1.891, 0.093, 5);
    });
  for (let k = 0; k < 4; k++) {
    j.place(0, 0, 0, PI * 0.5 * k, () => {
      for (let i = 0; i < 2; i++) {
        const y = 3.062 + 2.996 * i,
          z = 2.063 - 0.285 * i;
        j.block(iron, 0, y, z, 0.611, 1.158, 0.236, 5);
        j.block(0x82c4d2, 0, y, z + 0.13, 0.432, 0.913, 0.064, 3);
        j.block(ivory, 0, y, z + 0.172, 0.466, 0.059, 0.074);
        j.block(ivory, 0, y - 0.551, z + 0.124, 0.766, 0.136, 0.307);
      }
    });
  }
  j.block(iron, 0, 1.224, 2.089, 1.559, 1.763, 0.331);
  j.block(mint, 0, 1.143, 2.252, 1.327, 1.632, 0.109);
  j.fan(mint, 0, 1.948, 2.314, 0.671, 0.484, 1);
  j.arch(iron, 0, 1.917, 2.316, 0.806, 0.652, 0.169, 0.29, 5);
  paw(g, 0, 1.694, 2.322, 0.601, ivory);
  j.block(0x9b8e73, 0, 0.107, 2.527, 2.249, 0.188, 0.874, 7);
  j.block(0xceba98, 0, 0.241, 2.396, 1.869, 0.139, 0.648, 7);
  part(g, 'ball', brass, 0.411, 1.222, 2.398, 0.132, 0.136, 0.128);
  j.finish(g);
  const lens = new Joinery();
  for (let k = 0; k < 2; k++)
    lens.place(0, 9.61, 0, k * PI, () => {
      lens.place(
        0,
        0,
        1.081,
        0,
        () => {
          lens.lathe(
            0,
            0,
            0,
            [
              [0.577, 0, iron],
              [0.574, 0.261, iron],
              [0.471, 0.292, brass],
              [0.403, 0.329, 0xfffbbc],
              [0.286, 0.406, 0xfffbbb],
              [0, 0.424, white],
            ],
            6,
            18,
          );
        },
        PI / 2,
      );
    });
  lens.finish(g).userData.motion = 'beam';
}
