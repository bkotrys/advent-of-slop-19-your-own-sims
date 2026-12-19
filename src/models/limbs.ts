import type { HumanPlan } from './people.ts';
import { type Rig, type Joint, type Section, type Pigment, tint, mix, chainWeights, smooth } from './rig.ts';
import { surface } from './surface.ts';
import { sides } from './expression.ts';

const ivory = 0xfff0d7;
const topstitch = { sides: 7, steps: 6, material: surface.linen };
export const snaps = { sides: 10, steps: 7, material: surface.wet };

export function band(
  rig: Rig,
  h: Joint,
  y: number,
  r: number,
  deep: number,
  height: number,
  color: Pigment,
  cloth: number = surface.knit,
) {
  const path: Section[] = [
    [0, y - height, 0, r * 0.818, deep * 0.788],
    [0, y - height, 0, r * 0.971, deep * 0.964],
    [0, y - height * 0.641, 0, r * 1.014, deep * 1.018],
    [0, y + height * 0.622, 0, r, deep],
    [0, y + height, 0, r * 0.964, deep * 0.967],
    [0, y + height, 0, r * 0.851, deep * 0.84],
  ];
  rig.loft(h, path, (_x, v, z) => tint(color, 0.936 + 0.121 * v + 0.052 * z), {
    axis: 'y',
    steps: 9,
    sides: 19,
    material: cloth,
    closed: false,
  });
}

function shoe(rig: Rig, q: Joint, d: HumanPlan, s: number, r: number) {
  // The sole is built upwards from the actual ground-contact plane.
  const color = d.ola ? d.sole : d.leon ? 0x345877 : d.maja ? d.top : d.sole;
  const w = d.slim ? 0.104 : 0.119,
    l = d.slim ? 0.176 : 0.188;
  const edge = d.roman ? 0x39241e : 0xf8e2c6;
  const socks = 0xf9eed6;
  rig.loft(
    q,
    [
      [0, -r, 0.046, 0],
      [0, -r, 0.071, w * 0.82, l * 0.867],
      [0, -r + 0.008, 0.075, w, l],
      [0, -r + 0.043, 0.074, w * 1.014, l * 1.018],
      [0, -r + 0.054, 0.073, w * 0.973, l * 0.988],
      [0, -r + 0.049, 0.046, 0],
    ],
    (_x, y, z, t) => mix(tint(edge, 0.534 + 0.093 * z), edge, smooth(0.361, 0.562, t) + 0.039 * y),
    { axis: 'y', steps: 10, sides: 19, shape: 0.711, material: surface.leather },
  );
  rig.loft(
    q,
    [
      [0, -r + 0.033, 0.063, 0.001],
      [0, -r + 0.049, 0.071, w * 0.966, l * 0.991],
      [0, -r + 0.077, 0.069, w * 0.973, l * 0.986],
      [0, -r + 0.101, 0.043, w * 0.957, l * 0.827],
      [0, 0.013, 0.012, w * 0.909, l * 0.672],
      [0, 0.044, -0.011, w * 0.916, l * 0.561],
      [0, 0.054, -0.031, w * 0.884, l * 0.496],
      [0, 0.044, -0.029, 0.026, 0.032],
    ],
    (x, _, z, t) => {
      const toe = d.roman ? 0 : smooth(0.514, 0.836, z) * smooth(0.626, 0.368, t);
      const v = tint(color, 0.837 + t * 0.187 + 0.082 * x * s);
      return mix(v, ivory, toe);
    },
    { axis: 'y', shape: 0.779, sides: 19, steps: 14, material: surface.leather },
  );
  rig.oval(q, [0, 0.019, 0.082], [0.058, 0.064, 0.043], mix(color, 0xf5c78b, 0.236), {
    rotate: [-0.646, 0, 0],
    material: surface.linen,
  });
  band(rig, q, 0.054, w * 0.787, w * 0.845, 0.042, socks);
  for (let i = 0; i < 3; i++) {
    const u = i * 0.5;
    rig.loft(
      q,
      [
        [-0.077, 0.051 - 0.062 * u, 0.061 + 0.081 * u, 0],
        [-0.049, 0.057 - 0.057 * u, 0.087 + 0.074 * u, 0.008],
        [0, 0.057 - 0.054 * u, 0.104 + 0.066 * u, 0.009],
        [0.057, 0.05 - 0.05 * u, 0.089 + 0.066 * u, 0.009],
        [0.084, 0.034 - 0.051 * u, 0.057 + 0.073 * u, 0],
      ],
      d.roman ? 0xc38652 : ivory,
      { ...topstitch, steps: 9, up: [0, 1, 0] },
    );
  }
  const side = s * w;
  rig.loft(
    q,
    [
      [side * 0.811, 0.034, -0.043, 0.001],
      [side * 0.965, 0.026, 0.004, 0.014],
      [side * 0.981, -0.026, 0.041, 0.018],
      [side * 0.971, -0.041, 0.071, 0.013],
      [side * 0.94, -0.039, 0.109, 0.011],
      [side * 0.823, -0.029, 0.174, 0],
    ],
    d.roman ? 0x98603f : ivory,
    { ...topstitch, steps: 10 },
  );
}

export function pants(rig: Rig, hips: Joint, f: HumanPlan, s: number) {
  const footY = f.roman ? 0.132 : 0.118;
  const long = f.leg - footY + 0.014;
  const thigh = long * 0.511;
  const calf = long - thigh;
  const x = s * (f.broad * 0.389 + 0.006);
  const upper = rig.joint(hips, x, 0, 0, 'hip');
  const lower = rig.joint(upper, 0, -thigh, 0, 'knee');
  const foot = rig.joint(lower, 0, -calf, 0, 'shoe');
  const w = f.slim ? 0.131 : 0.146;
  const bottom = f.denim;
  rig.loft(
    upper,
    [
      [0, 0.127, 0, 0.001],
      [0, 0.071, -0.011, w * 0.931, w * 1.119],
      [0, 0.008, -0.009, w * 1.044, w * 1.363],
      [0, -thigh * 0.33, 0.002, w, w * 1.149],
      [0, -thigh * 0.726, 0.011, w * 0.873, w * 1.031],
      [0, -thigh, 0.011, w * 0.826, w * 0.882],
      [0, -thigh - calf * 0.18, -0.007, w * 0.86, w * 0.884],
      [0, -thigh - calf * 0.403, -0.011, w * 0.824, w * 0.897],
      [0, -thigh - calf * 0.632, -0.009, w * 0.717, w * 0.83],
      [0, -long + 0.107, 0.004, w * 0.732, w * 0.803],
      [0, -long + 0.087, 0.001, w * 0.712, w * 0.74],
      [0, -long + 0.082, 0.001, 0.012],
    ],
    (x, y, z, t) => {
      const turn = smooth(0.846, 0.871, t);
      const inner = smooth(-0.23, -0.81, s * x);
      const crease = 1 - 0.168 * Math.max(0, cosineCrease(t, x));
      const hem = mix(bottom, ivory, f.roman ? 0.059 : 0.173);
      return tint(mix(bottom, hem, turn), (0.982 - 0.25 * inner - 0.086 * z + 0.051 * y) * crease);
    },
    {
      axis: undefined,
      sides: 17,
      steps: 23,
      shape: 0.93,
      material: surface.twill,
      skin: chainWeights([upper, lower], [0.32, 0.592]),
    },
  );
  band(
    rig,
    lower,
    -calf + 0.118,
    w * 0.793,
    w * 0.847,
    0.044,
    mix(bottom, ivory, f.roman ? 0.031 : 0.138),
    surface.twill,
  );
  if (rig.detail > 0.74) {
    const seam = mix(bottom, 0xe9bb75, 0.031);
    rig.loft(
      upper,
      [
        [s * w * 0.954, 0.037, -0.011, 0],
        [s * w * 1.02, -0.067, 0.006, 0.003],
        [s * w * 0.912, -thigh * 0.522, 0.021, 0.005],
        [s * w * 0.831, -thigh, 0.012, 0.005],
        [s * w * 0.863, -thigh - 0.084, -0.009, 0.004],
        [s * w * 0.692, -long + 0.132, -0.003, 0.003],
        [s * w * 0.718, -long + 0.111, -0.002, 0],
      ],
      seam,
      { sides: 6, steps: 14, skin: chainWeights([upper, lower], [0.297, 0.641]) },
    );
  }
  shoe(rig, foot, f, s, footY);
  return { upper, lower, foot, x, thigh, calf, footY, s };
}
function cosineCrease(t: number, x: number) {
  return Math.cos(t * 102 + 5 * x) * smooth(0.21, 0.02, Math.abs(0.512 - t));
}
export type HumanLeg = ReturnType<typeof pants>;

function palm(rig: Rig, hand: Joint, d: HumanPlan, s: number) {
  const flesh = mix(d.skin, d.flush, 0.068);
  const red = mix(d.skin, d.flush, 0.23);
  rig.loft(
    hand,
    [
      [0, 0.059, 0, 0],
      [0, 0.023, 0, 0.057, 0.063],
      [0, -0.021, 0.001, 0.056, 0.069],
      [0, -0.071, 0.003, 0.051, 0.082],
      [0, -0.127, 0.006, 0.042, 0.076],
      [0, -0.147, 0.006, 0.023, 0.058],
      [0, -0.152, 0.008, 0],
    ],
    (_x, y, z) => mix(red, flesh, 0.56 - 0.381 * y + 0.031 * z),
    { sides: 15, steps: 14, material: surface.velvet, shape: 0.828 },
  );
  const fingers = rig.joint(hand, 0, -0.121, 0, 'fingers');
  for (let i = 0; i < 4; i++) {
    const u = i / 3,
      t = u - 0.5,
      z = t * 0.117;
    const r = 0.0175 + 0.0033 * u;
    const reach = [0.065, 0.089, 0.092, 0.084][i]!;
    rig.loft(
      fingers,
      [
        [0.006 * s, 0.024, z * 0.961, 0.006],
        [0.004 * s, 0.003, z, r, r * 1.024],
        [-0.003 * s, -reach * 0.426, z * 1.041, r * 1.016, r * 0.928],
        [-0.019 * s, -reach * 0.813, z * 1.096, r * 0.867, r * 0.934],
        [-0.023 * s, -reach, z * 1.092, r * 0.722, r * 0.76],
        [-0.024 * s, -reach - 0.008, z * 1.09, 0],
      ],
      (x, _, z, t) => tint(mix(flesh, red, t), 0.823 + 0.086 * s * x - 0.043 * Math.abs(z) + 0.089 * t),
      { sides: 9, steps: 9, material: surface.velvet },
    );
    if (rig.detail > 0.942)
      rig.oval(
        fingers,
        [-0.002 * s, -reach * 0.894, z * 1.093],
        [0.006, 0.014, 0.011],
        mix(red, ivory, 0.351),
        topstitch,
      );
  }
  rig.loft(
    hand,
    [
      [0.008 * s, -0.022, 0.026, 0.002],
      [0, -0.046, 0.058, 0.032, 0.039],
      [-0.021 * s, -0.07, 0.082, 0.031, 0.033],
      [-0.048 * s, -0.095, 0.099, 0.026, 0.026],
      [-0.061 * s, -0.129, 0.105, 0.021, 0.021],
      [-0.069 * s, -0.138, 0.102, 0.008],
      [-0.074 * s, -0.143, 0.102, 0],
    ],
    flesh,
    { sides: 11, steps: 11, material: surface.velvet },
  );
  return fingers;
}

export function sleeve(rig: Rig, torso: Joint, f: HumanPlan, s: number) {
  const x = s * f.broad * 0.931;
  const origin = rig.joint(torso, x, -0.036, 0, 'shoulder');
  const arm = f.slim ? 0.349 : 0.382,
    fore = f.slim ? 0.308 : 0.344;
  const elbow = rig.joint(origin, 0, -arm, 0, 'elbow');
  const hand = rig.joint(elbow, 0, -fore, 0, 'hand');
  const shoulderWidth = f.slim ? 0.106 : 0.119;
  const r = shoulderWidth;
  const cotton = f.roman ? surface.plaid : f.leon ? surface.linen : surface.knit;
  const short = f.roman || f.maja;
  const bottom = short ? arm - 0.016 : arm + fore - 0.083;
  const c = f.top;
  const skin = chainWeights([origin, elbow], [0.293, 0.635]);
  rig.loft(
    origin,
    [
      [0, 0.106, 0, 0.001],
      [0, 0.089, 0, r * 0.594, r * 0.777],
      [0, 0.043, 0, r * 1.035, r * 1.089],
      [0, -0.049, 0, r * 1.058, r * 1.181],
      [0, -bottom * 0.273, 0, r * 1.019, r * 1.111],
      [0, -bottom * 0.48, 0.001, r * 0.981, r * 1.06],
      [0, -bottom * 0.64, -0.006, r * 0.926, r * 1.04],
      [0, -bottom * 0.844, 0, r * 0.969, r * 1.036],
      [0, -bottom * 0.975, 0, r * 0.893, r * 0.893],
      [0, -bottom - 0.017, 0, r * 0.785, r * 0.813],
      [0, -bottom - 0.024, 0, 0],
    ],
    (x, _, z, t) => tint(c, 0.937 + 0.13 * s * x + 0.057 * z + 0.064 * Math.cos(t * 11.2 + x * 2)),
    { material: cotton, sides: 18, steps: 21, skin: short ? undefined : skin },
  );
  if (short) {
    const t = -bottom + 0.021;
    band(rig, origin, t, r * 0.976, r * 1.031, 0.057, f.roman ? mix(c, ivory, 0.144) : f.trim, surface.knit);
    if (f.maja) band(rig, origin, t + 0.009, r * 0.997, r * 1.045, 0.017, c);
  }
  rig.loft(
    elbow,
    [
      [0, 0.107, 0, 0.001],
      [0, 0.041, 0, 0.079, 0.081],
      [0, -0.029, 0, 0.081, 0.084],
      [0, -fore * 0.38, 0, 0.08, 0.08],
      [0, -fore * 0.699, 0, 0.069, 0.07],
      [0, -fore * 0.977, 0, 0.058, 0.059],
      [0, -fore - 0.016, 0, 0.049, 0.048],
      [0, -fore - 0.028, 0, 0],
    ],
    (_x, y, z) => tint(f.skin, 0.887 + 0.082 * y + 0.031 * z),
    { sides: 13, steps: 14, skin: chainWeights([origin, elbow, hand], [0.014, 0.258, 0.984]) },
  );
  if (!short) {
    band(rig, elbow, -fore + 0.074, r * 0.888, r * 0.911, 0.047, tint(c, 0.807));
    if (f.leon)
      for (const y of [0.052, 0.081]) band(rig, elbow, -fore + y, r * 0.914, r * 0.938, 0.006, ivory);
  }
  if (s === 1) {
    band(rig, elbow, -fore + 0.018, 0.069, 0.073, 0.018, f.roman ? 0x7d482c : 0x263646, surface.leather);
    rig.oval(
      elbow,
      [0.069, -fore + 0.016, 0.001],
      [0.014, 0.041, 0.041],
      f.roman ? 0xffbd49 : 0x33404b,
      snaps,
    );
    rig.oval(elbow, [0.08, -fore + 0.016, 0.001], [0.006, 0.034, 0.034], f.roman ? ivory : 0x121f2b, snaps);
  }
  const fingers = palm(rig, hand, f, s);
  return { origin, elbow, hand, fingers, arm, fore, x, s };
}
export const limbs = (rig: Rig, pelvis: Joint, torso: Joint, d: HumanPlan) => ({
  arms: sides.map((s) => sleeve(rig, torso, d, s)),
  legs: sides.map((s) => pants(rig, pelvis, d, s)),
});
export type Arm = ReturnType<typeof sleeve>;
