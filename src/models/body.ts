import type { DogPlan } from './breeds.ts';
import {
  Rig,
  smooth,
  tint,
  mix,
  chainWeights,
  lerp,
  type Joint,
  type Section,
  type Skinning,
} from './rig.ts';
import { surface } from './surface.ts';
import { lock, sides } from './expression.ts';

export function torso(rig: Rig, d: DogPlan) {
  const h = d.stand,
    r = d.chest,
    k = d.depth,
    l = d.span * 0.5;
  const core = rig.joint(null, 0, h, 0, 'body');
  const hips = rig.joint(core, 0, 0, -l, 'pelvis');
  const chest = rig.joint(core, 0, 0, l, 'ribcage');
  const neck = rig.joint(chest, 0, 0.043, 0.018, 'neck');
  const head = rig.joint(neck, 0, d.rise - 0.043, d.reach - 0.018, 'head');
  head.scale.set(d.skull, d.cheek, 0.953);
  const arch = d.whip ? 0.105 : d.viz ? 0.041 : d.dach ? 0.018 : 0.034;
  const tuck = d.whip ? 0.74 : d.viz ? 0.414 : d.dach ? 0.149 : d.corgi ? 0.048 : 0.236;
  const width = d.waist;
  const keel = d.whip ? 1.163 : 1.034;
  rig.loft(
    core,
    [
      [0, 0.027, -l - r * 0.866, 0.001],
      [0, 0.008, -l - r * 0.759, r * 0.54, k * 0.518],
      [0, 0.008, -l - r * 0.389, r * 0.829, k * 0.782],
      [0, 0.009, -l, r * 0.886, k * 0.818],
      [0, arch, -l * 0.518, r * (0.39 + 0.464 * width), k * (0.799 - tuck * 0.33)],
      [0, arch * 0.72, 0, r * (0.55 + 0.354 * width), k * (0.918 - tuck * 0.171)],
      [0, -0.018, l * 0.576, r * 0.991, k * keel],
      [0, -0.026, l * 0.942, r, k * keel],
      [0, -0.006, l + r * 0.524, r * 0.806, k * 0.951],
      [0, 0.042, l + r * 0.904, r * 0.55, k * 0.717],
      [0, 0.088, l + r * 1.082, 0.001],
    ],
    (x, _, z, t) => {
      // The auxiliary direction of a longitudinal sweep points down (toward the belly).
      const under = smooth(0.441, 0.659, z);
      const bib = smooth(0.781, 0.932, t + 0.107 * z);
      let light = d.marked ? Math.max(under, bib) : d.schn ? 0.38 * under : under * 0.55;
      if (d.whip)
        light = Math.max(
          light,
          smooth(0.522, 0.613, t + x * 0.097 - z * 0.072),
          0.59 * smooth(0.157, 0.059, t),
        );
      if (d.collie) light = Math.max(light, smooth(0.675, 0.727, t + 0.057 * x));
      const ridge = smooth(0.238, -0.762, z);
      const color = mix(d.back, d.light, light);
      return tint(color, 0.798 + ridge * 0.297 + 0.031 * Math.sin(x * 5 + t * 12));
    },
    { axis: 'z', material: d.fur, sides: 26, steps: 24, skin: chainWeights([hips, chest], [0.221, 0.749]) },
  );
  const radius = d.neck,
    rise = d.rise - 0.043,
    reach = d.reach - 0.018;
  const ruff = d.husky || d.collie ? 1.105 : 1;
  rig.loft(
    neck,
    [
      [0, -k * 0.936, 0.008, 0],
      [0, -k * 0.599, 0.019, r * 0.79, r * 0.901],
      [0, -0.035, 0.037, r * 0.912, r],
      [0, rise * 0.358, reach * 0.38, radius * 1.131 * ruff, radius * 1.146],
      [0, rise * 0.641, reach * 0.712, radius * 0.98 * ruff, radius * 1.046],
      [0, rise * 0.973, reach, radius * 0.939, radius * 0.926],
      [0, rise * 1.198, reach, 0.01],
    ],
    (x, _, z, t) => {
      let white = smooth(-0.04, 0.416, z) * smooth(0.76, 0.552, t);
      if (d.whip || d.collie) white = 1;
      else if (d.viz) white *= 0.42;
      else if (d.schn) white *= 0.703;
      if (d.husky || d.corgi) white = smooth(-0.254, 0.26, z + 0.167 * Math.abs(x));
      return tint(mix(d.back, d.light, white), 1 - 0.422 * smooth(0.38, 0.825, t));
    },
    {
      axis: 'y',
      sides: 22,
      steps: 15,
      material: d.fur,
      skin: chainWeights([chest, neck, head], [0.302, 0.577, 0.99]),
    },
  );
  if (d.furry || d.corgi) {
    const count = d.corgi ? 6 : 9;
    for (let j = 0; j < count; j++) {
      const u = j / (count - 1) - 0.5,
        x = u * r * 1.24,
        back = Math.abs(u) * 0.442 * r;
      const c = d.gold ? mix(d.light, d.back, 0.322) : d.schn ? mix(d.light, d.back, 0.291) : d.light;
      lock(
        rig,
        chest,
        [x, 0.077, r * 0.644 - back],
        [x * 1.29, -k * (1.098 - u * u * 1.26) + 0.035 * Math.sin(j * 7.9), r * 0.823 - back],
        r * 0.224,
        tint(c, 0.952 + 0.04 * Math.cos(j * 2.7)),
        [x * 0.174, 0, r * 0.211],
        0.75,
      );
    }
    for (const s of sides)
      for (let i = 0; i < 5; i++) {
        const n = i / 4,
          z = -0.079 + 0.197 * n;
        const c = d.collie ? d.light : d.husky && n > 0.515 ? d.light : d.back;
        lock(
          rig,
          neck,
          [s * radius * 0.628, rise * 0.641 + Math.sin(i * 3.1) * 0.025, z],
          [
            s * radius * (1.041 + 0.099 * Math.sin(i * 2.8)),
            rise * 0.072 + 0.077 * n - 0.055 * Math.cos(i * 2),
            z - 0.053,
          ],
          0.091,
          c,
          [s * 0.039, 0.004, -0.036],
          0.74,
        );
      }
  }
  return { core, hips, chest, neck, head };
}

export type Body = ReturnType<typeof torso>;

export function brush(rig: Rig, hips: Joint, d: DogPlan) {
  const base = rig.joint(hips, 0, 0.113, -d.chest * 0.591, 'tail');
  // Sections follow the actual rest curve. Every second section has a bone so
  // a wag ripples down the tail instead of swinging the entire tail like a rod.
  const sections: Section[] = d.husky
    ? [
        [0, 0, 0.122, 0.01],
        [0, 0.025, 0, 0.121],
        [0, 0.069, -0.143, 0.151],
        [0, 0.191, -0.287, 0.167],
        [0.017, 0.333, -0.328, 0.179],
        [0.035, 0.492, -0.268, 0.163],
        [0.057, 0.581, -0.108, 0.14],
        [0.065, 0.598, 0.045, 0.089],
        [0.061, 0.56, 0.165, 0],
      ]
    : d.whip
      ? [
          [0, 0, 0.108, 0],
          [0, -0.023, -0.01, 0.058],
          [0.015, -0.115, -0.183, 0.045],
          [0.033, -0.302, -0.313, 0.031],
          [0.069, -0.513, -0.434, 0.023],
          [0.107, -0.678, -0.526, 0.019],
          [0.153, -0.75, -0.621, 0.015],
          [0.204, -0.744, -0.707, 0.01],
          [0.23, -0.683, -0.775, 0],
        ]
      : d.schn || d.corgi
        ? [
            [0, -0.041, 0.079, 0.001],
            [0, -0.028, -0.005, 0.099],
            [0, 0.033, -0.116, 0.104],
            [0.011, 0.092, -0.198, 0.099],
            [0.04, 0.17, -0.259, 0.088],
            [0.058, 0.257, -0.294, 0.076],
            [0.083, 0.315, -0.288, 0.057],
            [0.093, 0.361, -0.26, 0.033],
            [0.094, 0.413, -0.228, 0],
          ]
        : [
            [0, 0, 0.105, 0],
            [0, 0.008, 0, 1],
            [0, 0.001, -0.159, 0.982],
            [0.016, -0.047, -0.306, 0.979],
            [0.026, -0.074, -0.457, 0.84],
            [0.042, -0.067, -0.634, 0.66],
            [0.061, -0.027, -0.785, 0.51],
            [0.078, 0.044, -0.894, 0.34],
            [0.092, 0.119, -0.961, 0],
          ];
  if (d.viz || d.gold || d.collie || d.dach) {
    const radius = d.gold || d.collie ? 0.113 : d.dach ? 0.063 : 0.071;
    sections.forEach((v, i) => {
      v[3] *= radius;
      v[4] = v[3] * (d.gold || d.collie ? 1.55 : 1);
      if (d.dach) {
        v[1] += (0.328 * i) / 8;
        v[2] *= 0.74;
      }
      if (d.viz) v[1] += (0.24 * i) / 8;
      if (d.collie) v[1] -= (0.214 * i) / 8;
    });
  }
  if (d.corgi)
    for (const v of sections) {
      v[1] *= 0.569;
      v[2] *= 0.807;
    }
  const bones = [base];
  for (const index of [2, 4, 6]) {
    const anchor = sections[index]!,
      prev = index === 2 ? ([0, 0, 0] as const) : sections[index - 2]!;
    bones.push(
      rig.joint(bones.at(-1)!, anchor[0] - prev[0], anchor[1] - prev[1], anchor[2] - prev[2], 'tail joint'),
    );
  }
  rig.loft(
    base,
    sections,
    (x, _, z, t) => {
      const tip = d.marked ? smooth(0.655, 0.716, t) : d.schn ? smooth(0.36, 0.94, t) * 0.42 : 0;
      return tint(
        mix(
          d.back,
          d.light,
          Math.max(tip, smooth(0.189, 0.848, z) * (d.gold ? 0.61 : d.husky ? 0.36 : 0.07)),
        ),
        1 - z * 0.073 + x * 0.05,
      );
    },
    { material: d.fur, sides: 16, steps: 24, skin: chainWeights(bones, [0.121, 0.335, 0.651, 0.95]) },
  );
  if (d.husky || d.gold || d.collie)
    for (let k = 0; k < 6; k++) {
      const j = k + 2,
        section = sections[j]!,
        local = sections[j - (j % 2)]!;
      const b = bones[Math.min(3, Math.floor(j / 2))]!;
      const x = section[0] - local[0],
        y = section[1] - local[1],
        z = section[2] - local[2];
      const dark = d.husky || d.collie;
      const shade = dark ? (j >= 6 ? d.light : d.back) : mix(d.light, d.back, 0.37);
      const f = d.husky ? (k <= 3 ? -1 : 1) : -1;
      lock(
        rig,
        b,
        [x, y, z],
        [
          x + 0.013,
          y - (d.husky ? 0.077 : 0.138) * Math.sin(j * 0.37),
          z + f * (0.198 + 0.039 * Math.cos(k * 2)),
        ],
        d.husky ? 0.084 : 0.076,
        shade,
        [0.009, -0.041, -0.017],
        0.821,
      );
    }
  return bones;
}

export function pawAndLeg(rig: Rig, parent: Joint, d: DogPlan, front: boolean, s: number) {
  const h = d.stand,
    short = d.short;
  const side = d.chest * (front ? 0.603 : 0.578) * s;
  const upper = rig.joint(parent, side, 0, 0, front ? 'shoulder' : 'thigh');
  const elbow = h * (front ? 0.426 : 0.462);
  const wrist = h * (front ? 0.81 : short ? 0.688 : 0.704);
  const ankleZ = front ? (short ? 0.013 : -0.022) : -(d.whip ? 0.203 : short ? 0.087 : 0.158);
  const kneeZ = front ? -0.121 * h : 0.128 * h;
  const toeZ = front ? 0.024 : ankleZ + 0.023;
  const sole = d.paw * 0.781;
  const lower = rig.joint(upper, 0, -elbow, kneeZ, front ? 'elbow' : 'stifle');
  const hock = rig.joint(lower, 0, -wrist + elbow, ankleZ - kneeZ, front ? 'wrist' : 'hock');
  const foot = rig.joint(hock, 0, -h + sole + wrist, toeZ - ankleZ, 'paw');
  const thigh = d.chest * (front ? 0.409 : 0.489);
  const shin = d.ankle;
  const bulk = front ? 1.18 : 1.52;
  const skin: Skinning = chainWeights([upper, lower, hock, foot], [0.25, 0.573, 0.799, 0.971]);
  const palmAt = h - sole;
  rig.loft(
    upper,
    [
      [0, h * 0.224, 0, 0],
      [0, h * 0.089, -0.018, thigh * 0.846, thigh * 0.933],
      [0, -0.043, 0, thigh, thigh * bulk],
      [0, -elbow * 0.59, kneeZ * 0.651, thigh * 0.89, thigh * bulk * 0.88],
      [
        0,
        -elbow,
        kneeZ,
        lerp(shin, thigh, front ? 0.331 : 0.489),
        front ? shin * 1.34 : lerp(shin, thigh, 0.591),
      ],
      [
        0,
        -lerp(elbow, wrist, 0.544),
        lerp(kneeZ, ankleZ, 0.54),
        shin * (front ? 0.943 : 1.168),
        shin * (front ? 1.017 : 1.334),
      ],
      [0, -wrist, ankleZ, shin * 1.039, shin * 0.955],
      [0, -lerp(wrist, palmAt, 0.608), lerp(ankleZ, toeZ, 0.641), shin * 1.035, shin * 0.98],
      [0, -palmAt, toeZ, shin * 0.952, shin],
      [0, -palmAt - 0.026, toeZ, 0.001],
    ],
    (x, _, z, t) => {
      const sock = d.schn
        ? 0.352
        : d.whip || d.collie
          ? 0.383
          : d.corgi
            ? 0.313
            : d.husky
              ? 0.471
              : d.dach
                ? 0.567
                : 0.561;
      const value = smooth(sock - 0.038, sock + 0.05, t - z * 0.046);
      const hair = front && (d.whip || d.collie) ? d.limb : mix(d.back, d.limb, value);
      return tint(hair, 1 - 0.346 * smooth(0.448, 0, t) - 0.21 * smooth(0.068, -0.888, x * s));
    },
    { sides: 14, steps: 19, material: d.fur, skin },
  );
  if (!front && (d.schn || d.furry))
    for (let i = 0; i < 3; i++) {
      const u = i / 3;
      lock(
        rig,
        upper,
        [0.024 * s, -0.034 - 0.159 * u, -0.066],
        [0.05 * s, -0.186 - 0.195 * u, -0.185],
        0.068,
        d.back,
        [s * 0.019, 0.016, -0.064],
      );
    }
  // A broad central pad and three individual toes. Pads stay visible in a
  // high-five, during swimming and at full extension over an agility obstacle.
  const p = d.paw,
    z = d.foot;
  rig.oval(foot, [0, 0, 0.012], [p, sole, z], (_x, y) => tint(d.limb, 0.82 + 0.18 * y), {
    shape: 0.878,
    sides: 14,
    steps: 8,
    material: d.fur,
  });
  for (const toe of [-1, 0, 1]) {
    const x = p * toe * 0.558,
      v = z * (toe ? 0.701 : 0.803);
    rig.oval(
      foot,
      [x, -0.013, v],
      [p * 0.448, sole * 0.76, z * 0.482],
      (dx, y) => tint(d.limb, 0.926 + 0.108 * y - 0.084 * Math.abs(dx)),
      { rotate: [0, 0.113 * toe, 0], sides: 9, steps: 7, material: d.fur },
    );
    rig.oval(foot, [x, -sole * 0.831, v], [p * 0.274, sole * 0.137, z * 0.212], 0x532d32, {
      sides: 7,
      steps: 5,
      material: surface.leather,
    });
  }
  rig.oval(foot, [0, -sole * 0.886, -0.008], [p * 0.651, sole * 0.136, z * 0.563], 0x552f33, {
    sides: 9,
    steps: 5,
    material: surface.leather,
  });
  return { upper, lower, hock, foot, s, front, h, side, elbow, wrist, sole, kneeZ, ankleZ, toeZ };
}
export type Leg = ReturnType<typeof pawAndLeg>;
