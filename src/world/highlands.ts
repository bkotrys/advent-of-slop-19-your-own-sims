import { T, type Group, part, bar, group } from '../sculpt.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { Sprigs } from './sprigs.ts';
import { brass, ivory, mint, scarlet, sides, walnut, dark, paw } from './facade.ts';
import { seeded } from '../town.ts';
import { grain } from './textures.ts';
import { sightline } from './sightline.ts';

const { PI, sin, cos } = Math;
const tau = 2 * PI;
type Rand = () => number;
const granite = [0x718189, 0x899099, 0x6a7d86, 0x788591, 0x5e7181];
const snow = [0xeaf9f8, 0xe3f6fe, 0xfffcfa, 0xd4eaf3];
const slate = 0x304c67,
  bronze = 0xca8447;
export const timeOutside = { value: 0 };

export function rock(
  j: Joinery,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r: Rand,
  ice = false,
) {
  const n = 6 + Math.floor(3 * r());
  const lean = (r() - 0.5) * w * 0.591;
  const rim = Array.from({ length: n }, (_, i) => {
    const a = (tau * (i + r() * 0.342)) / n;
    const lx = w * cos(a) * (0.877 + 0.209 * r()),
      lz = d * sin(a) * (0.878 + 0.21 * r());
    const top = 0.836 + 0.154 * r(),
      shape = 0.391 + 0.169 * r();
    const q = (t: number, radius: number): XYZ => [x + lx * radius + lean * t, y + h * t, z + lz * radius];
    return [
      q(-0.074, 1),
      q(0.473 + 0.244 * r(), 0.81 + r() * 0.087),
      q(top - 0.131 * r(), shape * 1.257),
      q(top, shape),
    ];
  });
  const color = granite[Math.floor(r() * granite.length)]!;
  for (let i = 0; i < n; i++) {
    const a = rim[i]!,
      b = rim[(i + 1) % n]!,
      shade = 0.886 + r() * 0.214;
    for (let k = 0; k < 3; k++) {
      const ink = ice && k === 2 ? snow[i % 4]! : color;
      const l = (0.494 + k * 0.243) * shade;
      j.facet(ink, 7, [a[k]!, a[k + 1]!, b[k + 1]!, b[k]!], [l, l + 0.186, l + 0.177, l]);
      if (ice && k === 1 && r() > 0.49) {
        const mid = a[k]!,
          tip = a[k + 1]!;
        j.facet(0xcbe7ef, 7, [
          tip,
          [mid[0] + (x - mid[0]) * 0.057, mid[1] + h * 0.031, mid[2] + (z - mid[2]) * 0.057],
          b[k + 1]!,
        ]);
      }
    }
    j.facet(ice ? snow[i % 4]! : color, 7, [a[3]!, [x + lean, y + h * 1.035, z], b[3]!], [1, 1.176, 1.042]);
  }
}
export function summit(g: Group, w: number, d: number) {
  const r = seeded(Math.abs(Math.floor(g.position.x * 6713)));
  const j = new Joinery();
  for (let i = 0; i < 7; i++) {
    const x = (i / 6 - 0.5) * w * 0.741;
    const size = i === 3 ? 1 : 0.417 + 0.349 * r();
    rock(
      j,
      x,
      0.014,
      -0.184 * d + r() * 0.314,
      w * 0.212,
      (w * 0.557 + 2.01) * size,
      d * (0.326 + r() * 0.127),
      r,
      true,
    );
  }
  for (let i = 0; i < 17; i++) {
    const a = i / 16,
      h = 0.219 + r() * 1.346;
    rock(
      j,
      (a - 0.5) * w,
      0,
      d * 0.321 + (r() - 0.5) * 0.51,
      0.396 + h * 0.36,
      h,
      0.341 + h * 0.43,
      r,
      i % 4 !== 0,
    );
  }
  j.finish(g);
  if (w > 9) {
    const f = group(g, 0, w * 0.557 + 1.663, -0.94);
    bar(f, dark, 0, -1.34, 0, 0, 1.71, 0, 0.065);
    const v = new Joinery();
    for (let i = 0; i < 7; i++) {
      const at = (u: number, t: number): XYZ => [
        u * 1.479,
        1.547 - 0.111 * sin(PI * u) - t * (1 - u) * 0.917,
        0.171 * sin(u * 5.87),
      ];
      v.facet(scarlet, 4, [at(i / 7, 0), at(i / 7, 1), at((i + 1) / 7, 1), at((i + 1) / 7, 0)]);
    }
    v.finish(f);
    part(f, 'ball', brass, 0, 1.731, 0, 0.151, 0.152, 0.151);
  }
}
export function snowPine(g: Group) {
  const r = seeded(Math.abs(Math.floor(g.position.z * 763)));
  const j = new Joinery();
  const h = 3.48 + 2.676 * r();
  j.lathe(
    0,
    0,
    0,
    [
      [0.274, 0, dark],
      [0.117, h * 0.714, walnut],
    ],
    1,
    8,
  );
  for (let i = 0; i < 5; i++) {
    const u = i / 4;
    const phase = r() * tau,
      center = (0.197 + u * 0.536) * h;
    const width = h * (0.277 - 0.176 * u);
    const size = 21;
    const ring = Array.from({ length: size }, (_, k) => {
      const a = phase + (tau * k) / size;
      const w = width * (k % 3 === 0 ? 1.166 : 0.893) * (0.921 + 0.137 * r());
      const drop = -(k % 3 === 0 ? 0.092 : 0.047) * h + r() * 0.125;
      return (t: number, d: number): XYZ => [cos(a) * w * t, center + drop + d * h, sin(a) * w * t];
    });
    for (let k = 0; k < size; k++) {
      const q = ring[k]!,
        p = ring[(k + 1) % size]!;
      j.facet(0x244858, 7, [q(0.89, -0.013), [0, center, 0], p(0.89, -0.013)]);
      j.facet(
        i < 3 ? 0x285657 : 0x427362,
        7,
        [q(0.89, -0.013), q(1, 0.039), p(1, 0.039), p(0.89, -0.013)],
        [0.613, 0.937, 0.942, 0.763],
      );
      j.facet(0xb7d8e6, 7, [q(1, 0.037), q(0.985, 0.069), p(0.985, 0.069), p(1, 0.037)]);
      j.facet(
        snow[i % 4]!,
        7,
        [q(0.985, 0.069), [0, center + 0.281 * h, 0], p(0.985, 0.069)],
        [0.824, 1.16, 0.862],
      );
    }
  }
  j.finish(g);
}
export function trailpost(g: Group) {
  const j = new Joinery();
  j.block(walnut, 0, 1.25, 0, 0.186, 2.52, 0.184);
  j.block(dark, 0, 0.207, 0, 0.231, 0.43, 0.224, 5);
  j.block(brass, 0, 2.419, 0, 0.237, 0.083, 0.237, 5);
  for (const sign of sides) {
    const y = 1.617 + sign * 0.243,
      tone = sign === 1 ? scarlet : mint;
    j.block(tone, 0, y, 0.128, 1.25, 0.358, 0.139);
    for (const z of [0.058, 0.199])
      j.facet(tone, 1, [
        [0.624 * sign, y + 0.179, z],
        [0.911 * sign, y, z],
        [0.624 * sign, y - 0.179, z],
      ]);
    for (const s of sides)
      j.beam(tone, [0.612 * sign, y + 0.141 * s, 0.132], [0.889 * sign, y, 0.132], 0.078, 0.143);
    paw(g, 0, y - 0.017, 0.218, 0.314, ivory);
    j.block(0xffcc66, 0.477 * sign, y, 0.207, 0.177, 0.054, 0.03);
  }
  j.finish(g);
}
function stream(g: Group) {
  const points: number[] = [],
    normals: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const bank = (z: number) => 0.182 * sin(0.86 * z) + 0.187 * sin(1.37 * z);
  const column = 14;
  const section = (z: number, y: number, w: number, ny: number, nz: number, v: number) => {
    for (let i = 0; i <= column; i++) {
      const u = i / column;
      const k = points.length / 3,
        edge = Math.abs(u - 0.5) * 2;
      points.push((u - 0.5) * w * 2 + edge * bank(z) * ny, y, z);
      normals.push(0, ny, nz);
      uv.push(u, v);
      if (k > column && i) indices.push(k - column - 2, k - 1, k, k, k - column - 1, k - column - 2);
    }
  };
  section(-3.9, 3.951, 1.51, 1, 0, 0);
  section(-2.436, 3.871, 1.53, 0.72, 0.69, 1.51);
  section(-2.067, 3.76, 1.534, 0.32, 0.94, 1.8);
  for (let j = 1; j <= 9; j++) {
    const k = j / 9;
    section(-2.067 + 0.694 * k, 3.76 - k * 3.59, 1.493 + 0.282 * k, 0.131, 0.99, 1.8 + 3.69 * k);
  }
  section(-1.344, 0.141, 2.218, 0.812, 0.532, 5.62);
  for (let i = 0; i <= 70; i++) section(-1.312 + i * 0.346, 0.073, 2.348, 1, 0, 5.71 + i * 0.346);
  section(23.513, 0.037, 1.936, 1, 0, 30.523);
  section(24.283, 0.017, 0.922, 1, 0, 31.01);
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const mat = new T.MeshStandardMaterial({ roughness: 0.279, side: T.DoubleSide });
  mat.customProgramCacheKey = () => 'brook1';
  mat.onBeforeCompile = (shader) => {
    sightline(shader);
    shader.uniforms.uSpeed = timeOutside;
    shader.uniforms.uInk = { value: grain };
    shader.vertexShader =
      'varying vec2 vStream;\nuniform float uSpeed;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     vStream=uv;
     transformed+=normal*(.024*sin(uSpeed*3.425-position.z*2.39+position.x*2.345)+.014*cos(position.z*3.353-uSpeed*6.53));`,
      );
    shader.fragmentShader =
      'varying vec2 vStream;\nuniform float uSpeed;\nuniform sampler2D uInk;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      float v=vStream.y;
      float fall=1.-smoothstep(5.34,6.32,v);
      vec2 uv0=vec2(vStream.x*1.151,v*.116-uSpeed*.159);
      vec4 f=texture2D(uInk,uv0);
      vec4 b=texture2D(uInk,uv0*vec2(.73,.923)+vec2(.0162*uSpeed,.063*uSpeed)+.023*f.rg);
      vec4 sheet=texture2D(uInk,vec2(vStream.x*2.477,v*.079-.388*uSpeed));
      float side=abs(vStream.x-.5)*2.;
      float white=1.-smoothstep(.032,1.582,abs(v-5.73)+.715*(f.r-.5));
      float ripples=smoothstep(.72,.79,f.g*.45+.55*b.r);
      vec3 hue=mix(vec3(.015,.274,.32),vec3(.143,.797,.673),f.r*.5+.35*b.g+.223*side);
      hue=mix(hue,vec3(.394,.683,.847),fall);
      float cap=.31*ripples+fall*(.11+.76*sheet.g+.156*sin(76.*vStream.x+f.r))+white+.552*smoothstep(.835,1.051,side+.139*f.g);
      diffuseColor.rgb=mix(hue,vec3(.947,.988,1.),min(cap,1.));
    `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*(.081+.122*fall);
    `,
        );
  };
  const sheet = new T.Mesh(geo, mat);
  sheet.receiveShadow = true;
  sheet.userData.unique = true;
  g.add(sheet);
}
export function waterfall(g: Group) {
  const r = seeded(191955),
    j = new Joinery(),
    s = new Sprigs();
  for (let i = 0; i < 8; i++) {
    rock(j, (i - 3.5) * 0.81, 0, -4.631 + (r() - 0.5) * 1.31, 1.278, 4.676 + 0.537 * r(), 1.714, r);
  }
  for (const sign of sides) {
    for (let i = 0; i < 3; i++) {
      rock(j, sign * (2.386 + 0.549 * r()), 0, -3.617 + i * 1.094, 1.013, 5.384 - i * 1.153, 1.17, r);
    }
    for (let i = 0; i < 81; i++) {
      const z = -1.38 + i * 0.308;
      if (z > 7.426 && z < 9.163) continue;
      const x = sign * (2.221 + 0.287 * r()) + 0.182 * sin(0.86 * z) + 0.187 * sin(1.37 * z);
      const h = 0.14 + 0.25 * r() + 0.253 * (1 - Math.min(1, (z + 1.38) / 5));
      rock(j, x, 0.002, z, h * 0.878, h, h, r);
      if (i % 3 === 0)
        for (let k = 0; k < 6; k++) {
          const q = x + sign * 0.273,
            a = 2.399 * k + 0.234 * r();
          s.leaf(q, 0.036, z, a, 0.327, 0.352 + r() * 0.292, 0.083, 0.192, 0x538748, 0, 0.373);
          if (k === 5) s.flower(q, 0.026, z, 0.526, 0.133, 0xffdb4d, a, 6);
        }
    }
  }
  for (let k = 0; k < 62; k++) {
    const x = (r() - 0.5) * 3.831;
    const h = 0.038 + r() * 0.168;
    s.bud(x, 0.102 + 0.106 * r(), -1.446 + r() * 0.752, h, 0.824 * h, h, 0xccefff, 0.334, 0.036, 6, 3);
  }
  for (let i = 0; i < 6; i++)
    rock(j, (i - 2.5) * 0.556, 0.009, 23.747 + r() * 0.453, 0.437, 0.206 + 0.238 * r(), 0.519, r);
  j.finish(g);
  g.add(s.mesh(true));
  stream(g);
}
export function crossing(g: Group) {
  const j = new Joinery();
  for (let k = -4; k <= 4; k++) {
    const h = 0.126 + 0.007 * cos(k);
    j.lathe(
      k * 0.569,
      h,
      0.056 * cos(k * 2.281),
      [
        [0.29, -0.193, slate],
        [0.346, -0.052, 0x5c7370],
        [0.312, 0, 0x919789],
        [0.27, 0.011, 0xb6b590],
        [0, 0.012, 0xc5c5a5],
      ],
      7,
      9,
      1.883,
    );
  }
  j.finish(g);
}
export function telescope(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [0.936, 0.014, slate],
      [0.96, 0.122, 0xbeb890],
      [0.783, 0.197, ivory],
      [0, 0.199, slate],
    ],
    7,
    16,
  );
  for (let i = 0; i < 3; i++) {
    j.place(0, 0, 0, (tau * i) / 3, () => {
      j.beam(walnut, [0, 0.184, 0.814], [0, 1.569, 0.078], 0.119, 0.123);
      j.beam(brass, [0, 0.37, 0.721], [0, 0.52, 0.62], 0.153, 0.144, 5);
      j.beam(slate, [0, 0.204, 0.826], [0, 0.311, 0.742], 0.171, 0.153, 5);
      j.beam(slate, [0, 0.798, 0.514], [0, 0.767, 0], 0.065, 0.044, 5);
    });
  }
  j.lathe(
    0,
    0,
    0,
    [
      [0.236, 1.346, slate],
      [0.259, 1.51, bronze],
      [0.157, 1.61, brass],
      [0.148, 1.847, slate],
    ],
    5,
  );
  j.place(
    0,
    1.917,
    0,
    -0.674,
    () => {
      j.lathe(
        0,
        0,
        0,
        [
          [0.091, -1.214, dark],
          [0.12, -1.186, slate],
          [0.114, -1.041, bronze],
          [0.073, -1.022, brass],
          [0.078, -0.869, slate],
          [0.186, -0.835, bronze],
          [0.231, -0.766, brass],
          [0.218, 0.06, slate],
          [0.257, 0.137, brass],
          [0.237, 0.236, bronze],
          [0.257, 0.719, slate],
          [0.323, 0.787, brass],
          [0.312, 1.077, bronze],
          [0.28, 1.153, brass],
          [0.236, 1.119, slate],
          [0.186, 1.139, 0x80c7ce],
          [0, 1.152, 0x256586],
        ],
        5,
        23,
      );
      for (const s of sides) j.block(brass, s * 0.224, -0.321, 0, 0.029, 0.828, 0.026, 5);
      j.lathe(
        0.306,
        0.124,
        0,
        [
          [0.064, -0.324, dark],
          [0.067, 0.023, bronze],
          [0.089, 0.321, slate],
          [0, 0.33, brass],
        ],
        5,
        14,
      );
    },
    -1.083,
  );
  j.finish(g);
  part(g, 'ball', brass, 0, 1.78, 0.154, 0.222, 0.212, 0.221);
}
export function stars(g: Group) {
  const j = new Joinery();
  for (const s of sides) j.block(walnut, s * 1.063, 0.865, 0, 0.165, 1.732, 0.16);
  j.padded(brass, 0, 1.716, 0, 2.658, 1.679, 0.144, 0.069, 0, 5);
  j.padded(slate, 0, 1.716, 0.072, 2.537, 1.563, 0.076, 0.031, 0, 0);
  const sky = [
    [-0.969, 0.336],
    [-0.517, 0.161],
    [-0.296, 0.023],
    [0.064, 0.071],
    [0.282, -0.286],
    [0.809, -0.219],
    [0.837, 0.214],
    [0.064, 0.071],
  ] as const;
  for (const [i, [x, y]] of sky.entries()) {
    const prev = sky[i - 1];
    if (prev) j.beam(0x9cc3da, [prev[0], prev[1] + 1.714, 0.12], [x, y + 1.714, 0.12], 0.013, 0.018, 5);
    part(g, 'ball', ivory, x, y + 1.714, 0.125, 0.103, 0.101, 0.06);
  }
  const rand = seeded(177);
  for (let i = 0; i < 21; i++)
    j.block(ivory, (rand() - 0.5) * 2.411, 1.71 + (rand() - 0.5) * 1.422, 0.12, 0.028, 0.028, 0.02, 6);
  j.finish(g);
}
