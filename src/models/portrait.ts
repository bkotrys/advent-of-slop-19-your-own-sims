import type { HumanPlan } from './people.ts';
import { type Rig, type Joint, type Section, tint, smooth, mix, lerp } from './rig.ts';
import { surface } from './surface.ts';
import { brightEye, sides } from './expression.ts';

const polished = { material: surface.velvet, sides: 15, steps: 9 };
const pin = { sides: 8, steps: 6, material: surface.wet };

function cheeks(rig: Rig, h: Joint, f: HumanPlan) {
  const jaw = f.slim ? 0.281 : f.roman ? 0.354 : 0.327;
  rig.loft(
    h,
    [
      [0, -0.139, 0.101, 0],
      [0, -0.119, 0.097, 0.117, 0.154],
      [0, -0.071, 0.067, jaw * 0.797, 0.245],
      [0, 0.013, 0.028, jaw, 0.306],
      [0, 0.099, 0.009, 0.357, 0.333],
      [0, 0.164, 0, 0.389, 0.351],
      [0, 0.25, -0.008, 0.395, 0.359],
      [0, 0.348, -0.012, 0.393, 0.366],
      [0, 0.467, -0.018, 0.39, 0.357],
      [0, 0.569, -0.027, 0.357, 0.316],
      [0, 0.662, -0.043, 0.288, 0.256],
      [0, 0.717, -0.048, 0.153, 0.144],
      [0, 0.741, -0.052, 0.001],
    ],
    (x, _, z, t) => {
      const ax = Math.abs(x);
      const cheek =
        smooth(1.37, 0.11, Math.hypot((ax - 0.549) / 0.309, (t - 0.401) / 0.111)) * smooth(0.12, 0.769, z);
      const orbit =
        smooth(1.35, 0.04, Math.hypot((ax - 0.38) / 0.285, (t - 0.528) / 0.099)) * smooth(0.15, 0.826, z);
      const shade = smooth(0.372, 0.116, t);
      const brow = smooth(0.584, 0.84, t);
      const beard = f.leon ? smooth(0.419, 0.239, t) * smooth(0.16, 0.76, z) * 0.14 : 0;
      const rose = mix(f.skin, f.flush, cheek * (f.slim ? 0.62 : 0.439));
      const temple = mix(rose, f.shadow, 0.26 * shade + 0.313 * orbit + 0.217 * brow);
      return tint(temple, (0.941 + 0.104 * z - 0.133 * shade) * (1 - beard));
    },
    { sides: 54, steps: 37, axis: 'y', shape: f.roman ? 0.91 : 0.956, material: surface.velvet },
  );
  for (const s of sides) {
    const ear = rig.joint(h, s * 0.378, 0.166, -0.009, 'ear');
    ear.rotation.z = -s * 0.441;
    ear.rotation.y = s * 0.224;
    const c = mix(f.skin, f.flush, 0.221);
    rig.oval(
      ear,
      [0, 0, 0],
      [0.072, 0.125, 0.061],
      (x, y) => tint(c, 0.886 + 0.141 * y + 0.064 * s * x),
      polished,
    );
    rig.oval(ear, [s * 0.004, 0.008, 0.036], [0.046, 0.078, 0.032], mix(f.skin, f.shadow, 0.583), polished);
    rig.loft(
      ear,
      [
        [-s * 0.041, -0.044, 0.039, 0],
        [s * 0.011, -0.039, 0.061, 0.013],
        [s * 0.016, 0.008, 0.066, 0.012],
        [-s * 0.002, 0.03, 0.065, 0],
      ],
      mix(f.skin, f.flush, 0.337),
      { sides: 8, steps: 8 },
    );
    if (f.slim) {
      rig.oval(ear, [0, -0.083, 0.062], [0.028, 0.028, 0.026], f.ola ? 0xffba39 : 0xfff3cf, pin);
      rig.oval(ear, [-0.008, -0.075, 0.087], [0.009, 0.008, 0.005], 0xfff7db, {
        ...pin,
        material: surface.glint,
      });
    }
  }
}

function nose(rig: Rig, h: Joint, f: HumanPlan) {
  const size = f.roman ? 1.283 : f.leon ? 1.13 : f.maja ? 1.057 : 0.941;
  const tip = mix(f.skin, f.flush, 0.218);
  const shadow = mix(f.shadow, 0x561c1e, 0.461);
  rig.loft(
    h,
    [
      [0, 0.102, 0.331, 0.001],
      [0, 0.127, 0.352, 0.038 * size, 0.036],
      [0, 0.144, 0.364, 0.062 * size, 0.049 * size],
      [0, 0.166, 0.367, 0.059 * size, 0.057 * size],
      [0, 0.193, 0.359, 0.044 * size, 0.048 * size],
      [0, 0.232, 0.338, 0.036, 0.038],
      [0, 0.291, 0.342, 0.041, 0.016],
      [0, 0.366, 0.334, 0.001],
    ],
    (x, _, z, t) =>
      tint(
        mix(tip, f.skin, smooth(0.275, 0.76, t)),
        0.744 + 0.26 * smooth(0.113, 0.361, t) + 0.066 * z - 0.123 * Math.abs(x),
      ),
    { axis: 'y', sides: 18, steps: 16 },
  );
  for (const s of sides) {
    rig.oval(h, [s * 0.047 * size, 0.137, 0.359], [0.032 * size, 0.029 * size, 0.033 * size], tip, polished);
    rig.oval(h, [s * 0.043 * size, 0.122, 0.38 + 0.009 * size], [0.012 * size, 0.006 * size, 0.006], shadow, {
      ...pin,
      rotate: [0, 0.353 * s, -s * 0.27],
    });
  }
  if (f.ola || f.leon) {
    for (const s of sides) {
      for (let i = 0; i < 8; i++) {
        const x = 0.067 + i * 0.0261 + 0.0041 * Math.sin(i * i * 8 + s),
          y = 0.132 + 0.032 * Math.sin(i * 4.4 + s);
        const z =
          0.352 * Math.pow(1 - Math.pow(x / 0.388, 2.095), 1 / 2.09) + 0.007 - 0.019 * Math.abs(y - 0.167);
        const r = 0.0046 + 0.0029 * Math.sin(i * 5 + s);
        rig.oval(h, [s * x, y, z], [r, r * 0.843, r * 0.491], mix(f.skin, f.shadow, 0.523), {
          sides: 6,
          steps: 5,
          rotate: [0, s * x * 2.9, 0],
        });
      }
    }
  }
}

function mouth(rig: Rig, h: Joint, f: HumanPlan) {
  const m = rig.joint(h, 0, 0.028, 0.329, 'smile');
  const lip = mix(f.shadow, f.flush, 0.287);
  const curve = (width: number, offset: number, depth: number, thick: number, rise: number): Section[] =>
    Array.from({ length: 11 }, (_, i) => {
      const x = i * 0.2 - 1;
      const w = Math.sqrt(Math.max(0, 1 - x * x));
      return [x * width, offset + x * x * rise, depth - 0.027 * x * x, thick * w, 0.011 * w + 0.003];
    });
  rig.loft(m, curve(0.146, 0.01, 0.011, 0.043, 0.041), 0x571829, { sides: 13, steps: 17, up: [0, 1, 0] });
  rig.loft(m, curve(0.096, -0.012, 0.02, 0.014, 0.021), 0xda5761, { sides: 12, steps: 11, up: [0, 1, 0] });
  rig.loft(m, curve(0.127, 0.029, 0.022, 0.018, 0.02), 0xfffaeb, {
    sides: 14,
    steps: 14,
    up: [0, 1, 0],
    material: surface.leather,
  });
  rig.loft(m, curve(0.144, 0.054, 0.009, 0.006, 0.003), lip, { sides: 8, steps: 12, up: [0, 1, 0] });
  rig.loft(m, curve(0.121, -0.029, 0.006, 0.013, 0.043), mix(lip, f.skin, 0.39), {
    sides: 9,
    steps: 12,
    up: [0, 1, 0],
  });
  m.scale.set(f.roman ? 0.847 : f.leon ? 1.044 : 0.963, f.roman ? 0.758 : 0.927, 1);
  return m;
}

function brow(rig: Rig, h: Joint, f: HumanPlan, s: number) {
  const b = rig.joint(h, 0.151 * s, 0.372, 0.325, 'eyebrow');
  b.rotation.y = s * 0.373;
  b.rotation.z = -s * (f.roman ? 0.269 : f.slim ? 0.159 : 0.211);
  const w = f.roman ? 1.258 : f.slim ? 0.61 : 1.073;
  rig.loft(
    b,
    [
      [-s * 0.107, -0.009, -0.018, 0],
      [-s * 0.089, -0.002, -0.006, 0.022 * w, 0.014],
      [-s * 0.039, 0.013, 0.009, 0.026 * w, 0.016],
      [s * 0.029, 0.024, 0.012, 0.026 * w, 0.017],
      [s * 0.079, 0.021, 0.002, 0.021 * w, 0.013],
      [s * 0.133, -0.007, -0.023, 0.008 * w, 0.011],
      [s * 0.146, -0.017, -0.036, 0],
    ],
    (_x, _, z, t) => tint(f.brows, 0.714 + 0.36 * t + 0.068 * z),
    { sides: 10, steps: 14, up: [0, 1, 0], material: surface.short },
  );
  if (f.roman) {
    for (let i = 0; i < 3; i++) {
      const n = i / 3;
      rig.loft(
        b,
        [
          [-s * 0.091, 0.002, 0.004, 0],
          [-s * 0.051, 0.019 + n * 0.021, 0.017, 0.013],
          [s * 0.024, 0.037 + n * 0.021, 0.018, 0.012],
          [s * 0.109, 0.029 + n * 0.035, -0.021, 0],
        ],
        mix(f.brows, f.shine, n * 0.718),
        { up: [0, 1, 0], sides: 7, steps: 8 },
      );
    }
  }
  return b;
}

export function visage(rig: Rig, h: Joint, f: HumanPlan) {
  cheeks(rig, h, f);
  const eyes = sides.map((s) => {
    const eye = brightEye(
      rig,
      h,
      s,
      f.iris,
      mix(0x37171e, f.shadow, 0.213),
      [s * 0.157, 0.251, 0.302],
      f.slim ? 0.916 : 0.856,
      0.343,
    );
    // Lower the iris against the lower lid while leaving a crescent of sclera.
    eye.gaze.scale.set(0.891, 0.912, 0.926);
    eye.eye.rotation.z = 0.058 * s;
    if (f.slim) {
      rig.loft(
        eye.eye,
        [
          [-s * 0.056, 0.056, 0.031, 0],
          [-s * 0.027, 0.082, 0.026, 0.008],
          [s * 0.019, 0.092, 0.012, 0.013],
          [s * 0.069, 0.067, 0.017, 0.013],
          [s * 0.103, 0.047, 0.006, 0.013],
          [s * 0.135, 0.069, 0.002, 0],
        ],
        0x321620,
        { up: [0, 1, 0], steps: 12, sides: 8 },
      );
    }
    return eye;
  });
  const brows = sides.map((s) => brow(rig, h, f, s));
  nose(rig, h, f);
  const smile = mouth(rig, h, f);
  if (f.roman && f.uniform !== 'store') {
    for (const s of sides)
      for (let k = 0; k < 6; k++) {
        const u = k / 5;
        rig.loft(
          h,
          [
            [s * 0.003, 0.088, 0.348, 0],
            [s * 0.034, 0.102 - u * 0.023, 0.389, 0.028, 0.028],
            [s * 0.097, 0.112 - u * 0.036, 0.381, 0.043 - u * 0.012, 0.029],
            [s * 0.173, 0.116 - u * 0.057, 0.347, 0.032, 0.024],
            [s * 0.222, 0.107 - u * 0.084, 0.31, 0.019, 0.016],
            [s * (0.249 + 0.033 * Math.sin(k * 4)), 0.062 - u * 0.082, 0.293, 0],
          ],
          (_x, y, z, t) =>
            tint(mix(f.hair, f.shine, lerp(0.89, 0.062, u)), 0.813 + 0.083 * z + 0.121 * t - 0.088 * y),
          { up: [0, 1, 0], sides: 11, steps: 11, material: surface.plush },
        );
      }
  }
  return { eyes, brows, smile };
}
export type Visage = ReturnType<typeof visage>;
