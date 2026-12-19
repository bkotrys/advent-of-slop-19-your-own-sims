import type { Joint, Pigment, Rig, V3, Section } from './rig.ts';
import { smooth, mix, tint, lerp, chainWeights } from './rig.ts';
import { surface } from './surface.ts';
import type { DogPlan } from './breeds.ts';

const dark = 0x291e28;
const shortHair = { sides: 8, steps: 6, material: surface.plush };
const fine = { sides: 9, steps: 6, material: surface.leather };
const shine = { sides: 8, steps: 6, material: surface.glint };
export const sides = [-1, 1] as const;

// Broad roots and a slight curl at the end keep longer fur readable from
// the town camera. These are tapered 3D locks, not transparent cards.
export function lock(
  rig: Rig,
  base: Joint,
  root: V3,
  tip: V3,
  thickness: number,
  ink: Pigment,
  bend: V3 = [0, 0, 0],
  flatness = 0.57,
) {
  const middle: V3 = [
    lerp(root[0], tip[0], 0.49) + bend[0],
    lerp(root[1], tip[1], 0.49) + bend[1],
    lerp(root[2], tip[2], 0.49) + bend[2],
  ];
  const cut = (v: V3, r: number): Section => [...v, thickness * r, thickness * r * flatness];
  const between = (a: V3, b: V3, t: number): V3 => [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ];
  rig.loft(
    base,
    [
      cut(root, 0.1),
      cut(between(root, middle, 0.5), 1),
      cut(middle, 0.936),
      cut(between(middle, tip, 0.6), 0.42),
      cut(tip, 0.01),
    ],
    (_, __, z, u) => tint(ink, 0.76 + u * 0.36 + 0.06 * z),
    shortHair,
  );
}

export function brightEye(
  rig: Rig,
  base: Joint,
  sign: number,
  iris: Pigment,
  shadow: Pigment,
  offset: V3,
  scale: number,
  angle = 0.414,
) {
  const eye = rig.joint(base, ...offset, 'eye');
  eye.rotation.y = angle * sign;
  eye.rotation.z = -0.054 * sign;
  eye.scale.set(scale, scale * 0.91, scale);
  rig.oval(eye, [0, 0.005, -0.011], [0.099, 0.109, 0.055], shadow, { sides: 17, steps: 10 });
  rig.oval(eye, [0, 0.003, 0], [0.091, 0.102, 0.056], 0x28171b, { sides: 18, steps: 12 });
  rig.oval(eye, [0, -0.002, 0.007], [0.087, 0.093, 0.055], 0xffeddb, { sides: 18, steps: 12 });
  const gaze = rig.joint(eye, -sign * 0.007, 0.001, 0.02, 'gaze');
  rig.oval(gaze, [0, 0, 0.002], [0.078, 0.09, 0.055], 0x221318, {
    sides: 18,
    steps: 11,
    material: surface.eyes,
  });
  rig.oval(
    gaze,
    [0, 0, 0.008],
    [0.073, 0.082, 0.054],
    (x, y, z) => {
      const lit = mix(iris, 0x231821, smooth(-0.52, 0.62, y) * 0.872);
      return tint(lit, (0.64 + 0.37 * z + 0.04 * x) * 1.25);
    },
    { sides: 20, steps: 14, material: surface.eyes },
  );
  rig.oval(gaze, [0, 0.001, 0.02], [0.056, 0.065, 0.05], 0x130f1d, {
    sides: 16,
    steps: 11,
    material: surface.eyes,
  });
  rig.oval(gaze, [-0.021, 0.037, 0.063], [0.021, 0.021, 0.009], 0xfff9e3, shine);
  rig.oval(gaze, [0.022, 0.003, 0.067], [0.009, 0.008, 0.006], 0xfff9f0, shine);
  rig.oval(gaze, [sign * 0.009, -0.045, 0.051], [0.018, 0.006, 0.003], mix(iris, 0xffdb9c, 0.42), {
    ...fine,
    material: surface.eyes,
  });
  const smile = rig.joint(base, offset[0], offset[1], offset[2] + 0.016, 'lid');
  smile.rotation.y = sign * angle;
  rig.loft(
    smile,
    [
      [-0.093, 0, -0.019, 0],
      [-0.059, 0.02, -0.005, 0.009],
      [0, 0.029, 0, 0.012],
      [0.064, 0.018, -0.003, 0.009],
      [0.092, 0, -0.017, 0],
    ],
    dark,
    { sides: 7, steps: 9 },
  );
  return { eye, smile, gaze, scale, sign };
}

function faceColors(d: DogPlan, x: number, y: number, z: number) {
  const ax = Math.abs(x);
  const light = d.light;
  let top = mix(d.back, d.ear, (y + 0.25) * 0.21);
  const blaze = d.collie
    ? 0.155 + 0.076 * Math.sin(y * 3 + 0.411)
    : d.whip
      ? 0.21 + 0.091 * Math.sin(y * 5 + 0.79)
      : d.corgi
        ? 0.132
        : 0.017;
  if (d.marked) {
    const cheek = smooth(0.08, -0.064, y + 0.052 - 0.162 * ax + (z < 0 ? -0.24 * z : 0));
    const stripe =
      smooth(blaze + 0.112, blaze - 0.053, Math.abs(x - 0.046 * Math.sin(y * 8))) *
      smooth(0.23, 0.66, z) *
      (d.husky ? 0.14 : 1);
    const bridge = smooth(0.57, 0.03, ax) * smooth(0.48, 0.8, z) * smooth(0.32, 0.08, y);
    const mask = d.husky
      ? smooth(1.48, 0.5, Math.hypot((ax - 0.38) / 0.255, (y - 0.163) / 0.398)) * smooth(0.32, 0.87, z)
      : 0;
    const collar = d.collie ? smooth(-0.64, -0.91, z) * smooth(0.82, 0.22, y) : 0;
    top = mix(top, light, Math.max(d.collie ? cheek * 0.32 : cheek, stripe, bridge, mask, collar));
  } else if (d.schn) {
    const patch = smooth(0.13, -0.41, y) * smooth(-0.2, 0.65, z);
    top = mix(top, light, 0.12 + 0.5 * patch);
  } else if (d.dach) {
    top = mix(top, light, smooth(-0.012, -0.34, y) * smooth(0.08, 0.84, z));
  } else {
    top = mix(top, light, smooth(0.21, -0.37, y) * smooth(-0.35, 1, z) * 0.56);
  }
  const shade =
    smooth(1.2, 0.22, Math.hypot((ax - 0.404) / 0.35, (y - 0.096) / 0.282)) * smooth(0.42, 0.84, z);
  return tint(top, (0.95 + 0.118 * y + 0.064 * z) * (1 - shade * 0.43));
}

function skull(rig: Rig, head: Joint, d: DogPlan) {
  rig.loft(
    head,
    [
      [0, -0.339, 0.031, 0.001],
      [0, -0.295, 0.035, 0.204, 0.202],
      [0, -0.19, 0.027, 0.337, 0.292],
      [0, -0.079, 0.009, 0.388, 0.332],
      [0, 0.042, -0.001, 0.382, 0.347],
      [0, 0.14, -0.014, 0.358, 0.32],
      [0, 0.222, -0.023, 0.311, 0.275],
      [0, 0.294, -0.032, 0.244, 0.21],
      [0, 0.342, -0.041, 0.136, 0.125],
      [0, 0.366, -0.043, 0],
    ],
    (x, _, z, t) => faceColors(d, x, (t - 0.4) * 2.12, z),
    { axis: 'y', sides: 44, steps: 27, material: d.fur, shape: d.schn ? 0.859 : 0.951 },
  );
  // Small guard hairs break the cheek silhouette on the long-haired breeds.
  if (d.furry || d.corgi)
    for (const s of sides) {
      for (let j = 0; j < (d.corgi ? 3 : 6); j++) {
        const v = j / 5,
          fur = d.schn ? d.back : d.gold ? d.light : d.collie ? d.back : d.light;
        lock(
          rig,
          head,
          [s * (0.241 - v * 0.09), 0.068 - v * 0.176, 0.046],
          [s * (0.438 - v * 0.085 + 0.026 * Math.sin(j * 4)), -0.136 - v * 0.164, 0.016 + v * 0.124],
          0.067 + 0.033 * (1 - v),
          mix(fur, d.back, d.gold ? 0.483 : 0.055),
          [0.019 * s, 0.001, 0.038],
          0.74,
        );
      }
    }
}

function brow(rig: Rig, head: Joint, d: DogPlan, s: number) {
  const joint = rig.joint(head, 0.159 * s, 0.158, 0.266, 'brow');
  joint.rotation.y = s * 0.375;
  const c = d.schn
    ? d.light
    : d.husky
      ? d.mouth
      : d.collie
        ? 0x63535a
        : d.dach
          ? d.light
          : mix(d.back, d.light, 0.32);
  if (d.schn) {
    for (let i = 0; i < 5; i++) {
      const u = i / 4;
      lock(
        rig,
        joint,
        [s * (-0.088 + 0.013 * u), 0.011 + 0.069 * u, -0.065],
        [s * (0.148 + 0.047 * u), -0.146 + 0.096 * u, -0.078],
        0.053,
        tint(c, 0.878 + u * 0.25),
        [s * 0.039, 0.065, 0.114],
      );
    }
  } else {
    const a = d.husky ? 1.06 : d.dach ? 0.79 : 0.476;
    rig.loft(
      joint,
      [
        [-s * 0.101, -0.014, -0.027, 0],
        [-s * 0.068, 0.004, 0.001, 0.029 * a, 0.02],
        [-s * 0.008, 0.021, 0.013, 0.043 * a, 0.024],
        [s * 0.055, 0.006, 0.003, 0.034 * a, 0.019],
        [s * 0.116, -0.031, -0.032, 0],
      ],
      c,
      { up: [0, 1, 0], sides: 11, steps: 10, material: d.fur },
    );
  }
  return joint;
}

function nose(rig: Rig, head: Joint, d: DogPlan) {
  const b = rig.joint(head, 0, -0.046, d.snout - 0.009, 'nose');
  const size = d.whip ? 0.91 : d.schn ? 1.12 : d.gold ? 1.096 : d.viz ? 1.09 : 1;
  b.scale.setScalar(size);
  rig.loft(
    b,
    [
      [0, -0.085, -0.009, 0],
      [0, -0.065, 0.004, 0.046, 0.039],
      [0, -0.035, 0.001, 0.091, 0.058],
      [0, 0.012, 0.001, 0.115, 0.065],
      [0, 0.049, -0.004, 0.095, 0.049],
      [0, 0.062, -0.025, 0.046, 0.03],
      [0, 0.069, -0.036, 0],
    ],
    (_x, y, z) => mix(d.nose, 0x74535a, smooth(-0.35, 1, y) * 0.126 + 0.019 * z),
    { axis: 'y', sides: 19, steps: 12, shape: 0.832, material: surface.wet },
  );
  for (const s of sides) {
    rig.oval(b, [s * 0.057, -0.009, 0.055], [0.026, 0.018, 0.009], 0x130f16, {
      ...fine,
      rotate: [0, s * 0.45, s * 0.429],
    });
    rig.oval(b, [s * 0.052, 0.017, 0.056], [0.012, 0.003, 0.005], d.viz ? 0xbd6b46 : 0x796567, {
      ...fine,
      rotate: [0, s * 0.499, s * 0.2],
    });
  }
  rig.oval(b, [-0.019, 0.031, 0.054], [0.023, 0.007, 0.005], d.viz ? 0xcd8c68 : 0x786877, {
    ...fine,
    rotate: [-0.38, 0.07, -0.09],
  });
  rig.oval(b, [0, -0.057, 0.039], [0.006, 0.028, 0.006], 0x251a23, fine);
  return b;
}

function muzzle(rig: Rig, head: Joint, d: DogPlan) {
  const n = d.snout,
    w = d.bridge,
    tip = d.whip ? 0.724 : d.viz ? 0.819 : 0.892;
  const jaw = rig.joint(head, 0, -0.122, 0.182, 'jaw');
  // The bridge continues back through the forehead. Darken the tip under the nose.
  rig.loft(
    head,
    [
      [0, -0.049, 0.113, 0.013],
      [0, -0.055, 0.213, w * 1.29, 0.156],
      [0, -0.053, 0.301, w * 1.078, 0.137],
      [0, -0.063, n * 0.695, w * 0.947, 0.111],
      [0, -0.078, n * 0.854, w * 0.94, 0.103],
      [0, -0.088, n * 0.958, w * tip, 0.085],
      [0, -0.093, n + 0.018, w * 0.454, 0.052],
      [0, -0.087, n + 0.026, 0],
    ],
    (x, _, z, t) =>
      tint(
        mix(d.mouth, d.back, (d.viz ? 0.36 : d.dach ? 0.27 : 0.077) * smooth(0.73, 0, t)),
        1.012 - 0.22 * Math.max(0, z) - 0.1 * Math.abs(x),
      ),
    { axis: 'z', sides: 22, steps: 18, shape: d.whip ? 0.956 : d.viz ? 0.719 : 0.853, material: d.fur },
  );
  // The dark lip is the hinge of the smile. The lower jaw and tongue open independently.
  rig.loft(
    jaw,
    [
      [0, 0, 0.011, 0],
      [0, -0.084, 0.081, w * 0.935, 0.066],
      [0, -0.1, (n - 0.22) * 0.69, w * 0.864, 0.065],
      [0, -0.099, n - 0.227, w * 0.773, 0.064],
      [0, -0.084, n - 0.193, w * 0.49, 0.04],
      [0, -0.076, n - 0.174, 0],
    ],
    (_x, _y, z) => mix(d.mouth, 0x4a2224, smooth(0.022, -0.558, z)),
    { axis: 'z', material: surface.short, sides: 15, steps: 12 },
  );
  rig.loft(
    head,
    [
      [0, -0.099, 0.19, 0],
      [0, -0.112, 0.241, w * 1.194, 0.024],
      [0, -0.149, 0.289, w * 1.085, 0.024],
      [0, -0.181, n * 0.734, w * 0.887, 0.038],
      [0, -0.206, n * 0.888, w * 0.815, 0.05],
      [0, -0.215, n * 0.95, w * 0.683, 0.058],
      [0, -0.203, n + 0.006, 0.001],
    ],
    (_x, _, z) => mix(0x27151e, 0x752d3a, smooth(0.37, 1, z)),
    { axis: 'z', sides: 19, steps: 16, material: surface.leather },
  );
  for (const s of sides) {
    rig.oval(head, [s * w * 0.413, -0.111, n * 0.795], [w * 0.603, 0.09, n * 0.212], d.mouth, {
      sides: 16,
      steps: 10,
      rotate: [0.11, -s * 0.079, 0.04 * s],
      material: d.fur,
    });
    if (!d.schn) {
      const darkDot = mix(d.mouth, d.nose, 0.65);
      const edge = w * (d.whip ? 1.32 : 1.101);
      rig.loft(
        head,
        [
          [s * edge, -0.075, 0.229, 0],
          [s * (edge + 0.023), -0.09, 0.251, 0.012],
          [s * (edge + 0.011), -0.124, 0.281, 0.014],
          [s * w * 0.903, -0.173, n * 0.714, 0.014],
          [s * w * 0.748, -0.192, n * 0.797, 0.014],
          [s * w * 0.61, -0.199, n * 0.888, 0],
        ],
        0x432022,
        { sides: 7, steps: 10, up: [0, 1, 0] },
      );
      for (const [x, y, z] of [
        [0.701, -0.091, 0.98],
        [0.868, -0.106, 0.927],
        [0.72, -0.132, 0.975],
      ] as const)
        rig.oval(head, [s * w * x, y, n * z], [0.008, 0.007, 0.009], darkDot, { sides: 6, steps: 5 });
    }
  }
  // The inside of the cheeks stretches with the mandible.
  const reach = n - 0.224;
  rig.loft(
    head,
    [
      [0, -0.256, 0.239 + reach * 0.364, 0.001],
      [0, -0.228, 0.231 + reach * 0.41, w * 0.67, reach * 0.455],
      [0, -0.191, 0.226 + reach * 0.395, w * 0.726, reach * 0.443],
      [0, -0.167, 0.221 + reach * 0.412, w * 0.741, reach * 0.485],
      [0, -0.147, 0.221 + reach * 0.364, w * 0.769, reach * 0.437],
      [0, -0.086, 0.226 + reach * 0.372, 0.001],
    ],
    (x, _, z, t) =>
      mix(0x28131c, 0x972d3a, smooth(0.24, 0.796, z) * smooth(0.49, 0.12, Math.abs(x)) * (1 - t)),
    {
      axis: 'y',
      sides: 16,
      steps: 9,
      shape: 0.863,
      material: surface.leather,
      skin: chainWeights([jaw, head], [0.231, 0.787]),
    },
  );
  if (!d.schn) {
    for (const s of sides)
      rig.loft(
        head,
        [
          [s * w * 0.739, -0.233, n * 0.769, 0],
          [s * w * 0.753, -0.219, n * 0.793, 0.013, 0.012],
          [s * w * 0.756, -0.189, n * 0.815, 0.018, 0.019],
          [s * w * 0.744, -0.153, n * 0.815, 0],
        ],
        0xfffaeb,
        { sides: 7, steps: 6, material: surface.leather },
      );
  }
  rig.oval(jaw, [0, -0.073, n - 0.252], [w * 0.774, 0.059, 0.089], 0x592730, { material: surface.leather });
  const tongue = rig.joint(jaw, 0, -0.081, n - 0.303, 'tongue');
  rig.loft(
    tongue,
    [
      [0, 0.025, -0.097, 0],
      [0, -0.004, -0.05, 0.072, 0.022],
      [0, -0.011, 0.036, 0.087, 0.033],
      [0, -0.025, 0.122, 0.082, 0.033],
      [0, -0.057, 0.155, 0.077, 0.031],
      [0, -0.086, 0.16, 0.069, 0.027],
      [0, -0.113, 0.159, 0.039, 0.019],
      [0, -0.127, 0.158, 0],
    ],
    (x, _, z, t) =>
      tint(
        mix(0xb9384a, 0xff8692, smooth(0.12, 0.95, t)),
        1 - 0.19 * smooth(0.157, 0.012, Math.abs(x)) + 0.04 * z,
      ),
    { sides: 16, steps: 15, material: surface.wet },
  );
  if (d.schn)
    for (const s of sides) {
      for (let j = 0; j < 7; j++) {
        const u = j / 6,
          tip: [number, number, number] = [
            s * (0.062 + u * 0.236),
            -0.352 + 0.148 * u - 0.035 * Math.cos(5 * j),
            n - 0.116 * u + 0.029,
          ];
        lock(
          rig,
          head,
          [s * (0.037 + 0.083 * u), -0.032 - 0.044 * u, n - 0.094 - 0.053 * u],
          tip,
          0.067,
          mix(d.mouth, d.light, 0.2 + 0.39 * u),
          [s * 0.061, 0.025, 0.05],
          0.891,
        );
      }
      for (let j = 0; j < 3; j++)
        lock(
          rig,
          jaw,
          [0.052 * s, -0.056, n - 0.288],
          [s * (0.079 + j * 0.049), -0.315 + j * 0.027, n - 0.294],
          0.066,
          d.light,
          [s * 0.023, -0.01, 0.028],
        );
    }
  return { jaw, tongue, nose: nose(rig, head, d) };
}
function ear(rig: Rig, base: Joint, s: number, d: DogPlan) {
  const upright = d.husky || d.corgi;
  const x = upright ? 0.232 : d.collie ? 0.218 : 0.243;
  const start = rig.joint(base, x * s, upright ? 0.207 : d.schn || d.collie ? 0.218 : 0.161, -0.041, 'ear');
  if (upright) {
    const h = d.corgi ? 0.476 : 0.403,
      v = d.corgi ? 1.217 : 1.04;
    const tip = rig.joint(start, s * 0.064, h * 0.474, -0.019, 'ear-tip');
    rig.loft(
      start,
      [
        [-s * 0.016, -0.11, 0, 0],
        [0, -0.063, 0, v * 0.168, 0.12],
        [s * 0.028, 0.059, 0, v * 0.177, 0.113],
        [s * 0.046, h * 0.393, -0.013, v * 0.153, 0.092],
        [s * 0.074, h * 0.678, -0.023, v * 0.109, 0.073],
        [s * 0.095, h * 0.86, -0.016, v * 0.067, 0.046],
        [s * 0.11, h * 0.975, -0.008, v * 0.031, 0.023],
        [s * 0.11, h, 0.001, 0],
      ],
      (x, _, z, t) => {
        const inner =
          smooth(0.773, 0.59, Math.abs(x)) *
          smooth(0.43, 0.75, z) *
          smooth(0.21, 0.306, t) *
          smooth(0.9, 0.77, t);
        return mix(
          tint(d.ear, 0.859 + 0.37 * t),
          mix(d.inner, d.mouth, smooth(0.49, 0.843, t) * 0.491),
          inner,
        );
      },
      { sides: 22, steps: 18, axis: 'y', material: d.fur, skin: chainWeights([start, tip], [0.37, 0.79]) },
    );
    for (let i = 0; i < 3; i++)
      lock(
        rig,
        start,
        [0.007 * s, -0.068 + i * 0.02, 0.053],
        [s * (0.064 + i * 0.046), 0.094 + i * 0.018, 0.082],
        0.041,
        mix(d.mouth, d.inner, 0.42),
        [0.012 * s, 0.006, 0.02],
      );
    return { start, tip, s };
  }
  const height = d.dach ? 0.63 : d.viz ? 0.557 : d.gold ? 0.446 : d.whip ? 0.212 : d.collie ? 0.254 : 0.314;
  const bend = d.whip ? 0.214 : d.schn || d.collie ? 0.132 : 0.122;
  const tip = rig.joint(start, s * bend, -height * 0.274, 0, 'ear-flap');
  let outline: Section[];
  if (d.whip) {
    // Folded rose ear.
    outline = [
      [0, -0.045, 0, 0],
      [-0.008, 0.012, 0, 0.112, 0.094],
      [0.081 * s, 0.087, -0.034, 0.122, 0.079],
      [0.174 * s, 0.088, -0.057, 0.116, 0.061],
      [0.259 * s, 0.052, -0.097, 0.107, 0.041],
      [0.291 * s, -0.014, -0.161, 0.06, 0.021],
      [0.277 * s, -0.105, -0.211, 0],
    ];
  } else if (d.schn || d.collie) {
    const tall = d.collie ? 0.14 : 0.03;
    start.position.y += tall * 0.45;
    tip.position.set(s * 0.116, 0.065 + tall * 0.55, 0.018);
    rig.loft(
      start,
      [
        [-s * 0.04, -0.18, 0.007, 0],
        [s * 0.013, -0.106, 0, 0.146, 0.094],
        [s * 0.075, 0.001, -0.017, 0.148, 0.115],
        [s * 0.083, 0.072 + tall * 0.35, -0.032, 0.121, 0.095],
        [s * 0.063, 0.116 + tall * 0.58, -0.021, 0.067, 0.05],
        [s * 0.048, 0.142 + tall * 0.68, -0.021, 0],
      ],
      (x, _y, z, t) =>
        mix(
          d.ear,
          d.inner,
          smooth(0.3, 0.84, z) * smooth(0.76, 0.11, Math.abs(x)) * 0.67 * smooth(0.28, 0.65, t),
        ),
      { axis: 'y', sides: 18, steps: 12, material: surface.plush },
    );
    const span = d.collie ? 0.211 : 0.337;
    const shift = d.collie ? 0.108 : 0.028;
    rig.loft(
      tip,
      [
        [s * shift, -span, 0.128, 0],
        [s * (shift + 0.007), -span * 0.906, 0.123, 0.039, 0.025],
        [s * (shift * 0.69 + 0.04), -span * 0.58, 0.114, 0.087, 0.044],
        [s * (shift * 0.34 + 0.029), -span * 0.279, 0.076, 0.134, 0.061],
        [s * 0.019, 0.004, 0.046, 0.142, 0.069],
        [-s * 0.03, 0.047, 0.03, 0.105, 0.068],
        [-s * 0.059, 0.082, 0.011, 0.061, 0.041],
        [-s * 0.065, 0.096, 0, 0],
      ],
      (x, _, z, t) => tint(d.ear, 0.83 + 0.4 * t + 0.143 * x * s + 0.083 * z),
      { axis: 'y', shape: 0.866, sides: 15, steps: 15, material: surface.plush },
    );
    for (let j = 0; j < 4; j++)
      lock(
        rig,
        start,
        [s * 0.058, -0.003, -0.062],
        [s * (0.124 + j * 0.025), -0.178 + j * 0.048, -0.101],
        [0.044, 0.052, 0.059, 0.046][j]!,
        d.ear,
        [s * 0.059, 0.011, -0.019],
      );
    return { start, tip, s };
  } else {
    const width = d.dach ? 0.21 : d.viz ? 0.18 : 0.202;
    outline = [
      [0, -0.066, -0.03, 0],
      [s * 0.018, 0.047, -0.021, width * 0.611, 0.078],
      [s * 0.083, 0.074, -0.021, width * 0.82, 0.086],
      [s * 0.131, 0.011, -0.014, width * 0.995, 0.099],
      [s * 0.173, -height * 0.264, -0.017, width * 1.042, 0.102],
      [s * 0.185, -height * 0.538, 0.017, width * 1.016, 0.093],
      [s * 0.193, -height * 0.819, 0.075, width * 0.741, 0.071],
      [s * 0.161, -height * 0.943, 0.077, width * 0.482, 0.053],
      [s * 0.124, -height, 0.059, 0],
    ];
  }
  rig.loft(
    start,
    outline,
    (x, _, z, t) => {
      const edge = smooth(0.26, 0.9, Math.abs(x)) * 0.286;
      const tone = mix(d.ear, d.back, edge + 0.17 + 0.35 * smooth(0.3, 1, t));
      if (d.whip && z * s < -0.2) return mix(tone, d.inner, 0.56);
      return tint(tone, 1 + 0.065 * Math.sin(t * 21 + x * 3.35));
    },
    { up: [0, 0, 1], sides: 17, steps: 19, material: d.fur, skin: chainWeights([start, tip], [0.39, 0.804]) },
  );
  if (d.gold) {
    for (let i = 0; i < 4; i++) {
      const u = i / 3;
      lock(
        rig,
        tip,
        [-s * 0.046, 0.054, -0.057 + u * 0.122],
        [s * (0.021 + 0.042 * u), -height * (0.698 - 0.239 * u), -0.138 + 0.211 * u],
        0.06,
        mix(d.ear, d.back, 0.524),
        [s * 0.064, 0, -0.07],
      );
    }
  }
  return { start, tip, s };
}
export function face(rig: Rig, head: Joint, d: DogPlan) {
  skull(rig, head, d);
  const eyes = sides.map((s) =>
    brightEye(
      rig,
      head,
      s,
      d.iris,
      mix(d.back, d.nose, 0.63),
      [s * 0.157, 0.052, 0.298],
      d.whip ? 0.89 : d.corgi ? 0.957 : 0.899,
    ),
  );
  const brows = sides.map((s) => brow(rig, head, d, s));
  const ears = sides.map((s) => ear(rig, head, s, d));
  return { ...muzzle(rig, head, d), eyes, brows, ears };
}
export type Expression = ReturnType<typeof face>;
