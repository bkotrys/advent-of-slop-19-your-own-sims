import { workwear } from './uniform.ts';
import type { HumanPlan } from './people.ts';
import { type Rig, type Joint, tint, mix, chainWeights, smooth } from './rig.ts';
import { surface } from './surface.ts';
import { sides } from './expression.ts';
import { band, snaps, limbs } from './limbs.ts';

const ivory = 0xfff0d7;
function patch(rig: Rig, h: Joint, color: number, x: number, y: number, z: number) {
  const badge = rig.joint(h, x, y, z, 'embroidered paw');
  badge.rotation.set(-0.04, 0.321, 0.19);
  rig.oval(badge, [0, 0, 0.001], [0.053, 0.052, 0.009], color, { material: surface.linen });
  rig.oval(badge, [0, -0.013, 0.009], [0.025, 0.018, 0.006], ivory, { sides: 10, steps: 6 });
  for (const s of sides) {
    rig.oval(badge, [s * 0.026, 0.008, 0.01], [0.009, 0.011, 0.003], ivory, {
      sides: 8,
      steps: 6,
      rotate: [0, 0, -s * 0.44],
    });
    rig.oval(badge, [s * 0.009, 0.019, 0.01], [0.008, 0.011, 0.003], ivory, { sides: 8, steps: 6 });
  }
}

function pullover(rig: Rig, torso: Joint, d: HumanPlan, k: number) {
  const c = d.top;
  band(rig, torso, 0.108, 0.188, 0.166, 0.039, tint(c, 0.87));
  if (d.ola) {
    band(rig, torso, 0.137, 0.183, 0.16, 0.012, mix(c, ivory, 0.49));
    patch(rig, torso, 0xce6927, 0.137, -0.127, k * 0.938);
  }
  if (d.leon) {
    // Collapsed hood and folded rim, with two drawstrings and reinforced eyelets.
    rig.loft(
      torso,
      [
        [0, -0.222, -0.166, 0.001],
        [0, -0.174, -0.188, 0.141, 0.064],
        [0, -0.064, -0.19, 0.259, 0.138],
        [0, 0.063, -0.185, 0.315, 0.142],
        [0, 0.124, -0.141, 0.272, 0.103],
        [0, 0.13, -0.106, 0.227, 0.098],
        [0, 0.07, -0.069, 0.127, 0.067],
        [0, 0, -0.114, 0],
      ],
      (x, y, z) => tint(c, 0.813 + 0.123 * y - 0.091 * z + 0.064 * Math.sin(6 * x)),
      { axis: 'y', sides: 24, steps: 16, material: surface.knit },
    );
    for (const s of sides) {
      rig.loft(
        torso,
        [
          [0, 0.006, 0.173, 0],
          [0.056 * s, 0.042, 0.174, 0.064, 0.043],
          [0.174 * s, 0.088, 0.14, 0.065, 0.046],
          [0.257 * s, 0.114, 0.032, 0.069, 0.074],
          [0.287 * s, 0.101, -0.071, 0.078, 0.073],
          [0.289 * s, 0.018, -0.217, 0.069, 0.092],
          [0.169 * s, -0.119, -0.263, 0.043, 0.039],
          [0.021 * s, -0.18, -0.204, 0],
        ],
        tint(c, 0.967),
        { sides: 15, steps: 18, material: surface.knit, up: [0, 1, 0] },
      );
      rig.oval(torso, [s * 0.078, 0.017, 0.215], [0.023, 0.022, 0.009], 0xc79c69, snaps);
      const end = s > 0 ? -0.24 : -0.179;
      rig.loft(
        torso,
        [
          [s * 0.078, 0.017, 0.193, 0],
          [s * 0.079, 0.026, 0.228, 0.011],
          [s * 0.083, -0.03, k * 0.982, 0.011],
          [s * 0.101, -0.132, k * 1.019, 0.011],
          [s * 0.091, end, k * 1.026, 0.011],
          [s * 0.09, end - 0.023, k * 1.013, 0],
        ],
        ivory,
        { sides: 8, steps: 11, material: surface.linen },
      );
      rig.oval(torso, [s * 0.091, end - 0.004, k * 1.027], [0.013, 0.024, 0.013], 0xb58b5e, snaps);
    }
  }
}
function workshirt(rig: Rig, torso: Joint, d: HumanPlan, k: number) {
  const c = d.top;
  rig.loft(
    torso,
    [
      [0, -0.149, k * 0.951, 0],
      [0, -0.127, k * 0.972, 0.03, 0.008],
      [0, -0.032, k * 0.863, 0.092, 0.032],
      [0, 0.062, k * 0.629, 0.127, 0.047],
      [0, 0.111, 0.095, 0.102, 0.049],
      [0, 0.096, 0.029, 0],
    ],
    ivory,
    { sides: 14, steps: 11, axis: 'y', material: surface.knit },
  );
  for (const s of sides) {
    rig.loft(
      torso,
      [
        [0.126 * s, -0.066, 0.274, 0],
        [0.136 * s, -0.033, 0.243, 0.047, 0.021],
        [0.161 * s, 0.031, 0.2, 0.073, 0.053],
        [0.129 * s, 0.118, 0.128, 0.071, 0.061],
        [0.071 * s, 0.176, 0.041, 0.056, 0.064],
        [0.031 * s, 0.137, -0.046, 0],
      ],
      tint(c, 1.083),
      { sides: 17, steps: 13, axis: 'y', shape: 0.777, material: surface.plaid },
    );
  }
  rig.oval(torso, [0.202, -0.221, k * 0.857], [0.108, 0.097, 0.019], tint(c, 0.791), {
    shape: 0.343,
    rotate: [0, 0.388, 0],
    material: surface.plaid,
  });
  rig.oval(torso, [0.201, -0.159, k * 0.862], [0.109, 0.033, 0.021], tint(c, 1.17), {
    shape: 0.433,
    rotate: [0, 0.388, 0],
    material: surface.plaid,
  });
  rig.oval(torso, [0.204, -0.166, k * 0.934], [0.016, 0.016, 0.006], 0xf2be73, snaps);
  for (let i = 0; i < 5; i++) {
    const y = -0.119 - i * 0.104;
    rig.oval(
      torso,
      [0, y, k * (i === 0 ? 1 : i === 4 ? 0.984 : 1.027)],
      [0.017, 0.017, 0.009],
      0xf3cb8b,
      snaps,
    );
  }
}
function overalls(rig: Rig, torso: Joint, pelvis: Joint, d: HumanPlan, k: number) {
  const c = d.denim;
  band(rig, torso, 0.113, 0.18, 0.151, 0.021, ivory);
  rig.loft(
    torso,
    [
      [0, -0.494, k * 0.747, 0],
      [0, -0.461, k * 0.789, 0.213, 0.049],
      [0, -0.362, k * 0.894, 0.195, 0.054],
      [0, -0.219, k * 0.952, 0.192, 0.032],
      [0, -0.14, k * 0.931, 0.195, 0.029],
      [0, -0.128, k * 0.923, 0.187, 0.021],
      [0, -0.133, k * 0.886, 0.002],
    ],
    (x, _, z, t) => tint(c, 0.791 + 0.112 * z + 0.196 * t - 0.113 * Math.abs(x)),
    { axis: 'y', shape: 0.563, sides: 23, steps: 16, material: surface.twill },
  );
  rig.oval(torso, [0, -0.262, k * 1.076], [0.109, 0.081, 0.017], mix(c, ivory, 0.037), {
    shape: 0.483,
    material: surface.twill,
  });
  if (d.uniform !== 'care') patch(rig, torso, 0xd66d2e, 0.011, -0.251, k * 1.152);
  for (const s of sides) {
    rig.loft(
      torso,
      [
        [0.139 * s, -0.238, k * 0.934, 0.001],
        [0.148 * s, -0.136, k * 1.013, 0.042, 0.016],
        [0.174 * s, -0.031, k * 0.944, 0.047, 0.021],
        [0.205 * s, 0.064, k * 0.666, 0.052, 0.027],
        [0.22 * s, 0.127, 0.036, 0.057, 0.024],
        [0.221 * s, 0.119, -0.081, 0.059, 0.02],
        [0.197 * s, 0.017, -0.181, 0.056, 0.019],
        [0.135 * s, -0.194, -0.204, 0.049, 0.022],
        [0.059 * s, -0.421, -0.182, 0.016, 0.01],
      ],
      tint(c, 1.124),
      { steps: 21, sides: 13, material: surface.twill, shape: 0.664 },
    );
    rig.oval(torso, [0.146 * s, -0.146, k * 1.092], [0.023, 0.024, 0.014], 0xf4af42, snaps);
  }
  band(rig, pelvis, 0.166, d.broad * 0.814, k * 0.992, 0.055, tint(c, 1.042), surface.twill);
}
export function outfit(rig: Rig, d: HumanPlan) {
  const h = d.leg,
    l = d.torso,
    w = d.broad,
    k = d.roman ? 0.265 : d.leon ? 0.227 : d.maja ? 0.199 : 0.206;
  const hips = rig.joint(null, 0, h, 0, 'pelvis');
  const spine = rig.joint(hips, 0, 0.063, 0, 'spine');
  const torso = rig.joint(spine, 0, l - 0.063, 0, 'chest');
  const head = rig.joint(torso, 0, d.roman ? 0.304 : 0.327, 0.016, 'head');
  head.scale.x = d.wide;
  const skin = chainWeights([hips, spine, torso], [0.119, 0.333, 0.741]);
  const bottom = d.denim;
  const c = d.top;
  const hem = d.maja ? bottom : tint(c, 0.781);
  const fabric = d.roman ? surface.plaid : d.leon ? surface.linen : surface.knit;
  rig.loft(
    hips,
    [
      [0, -0.118, -0.021, 0],
      [0, -0.091, -0.019, w * 0.611, k * 0.673],
      [0, -0.04, -0.013, w * 0.818, k * 0.883],
      [0, 0.061, -0.021, w * 0.867, k * 0.923],
      [0, 0.173, -0.014, w * 0.761, k * 0.881],
      [0, 0.202, -0.009, w * 0.552, k * 0.734],
      [0, 0.209, 0, 0],
    ],
    (x, y, z) => tint(bottom, 0.916 + 0.119 * y + 0.056 * z - 0.076 * Math.abs(x)),
    { sides: 19, steps: 13, axis: 'y', shape: 0.819, material: surface.twill },
  );
  const waist = d.roman ? 0.891 : d.leon ? 0.797 : 0.748;
  rig.loft(
    hips,
    [
      [0, 0.021, -0.015, 0.001],
      [0, 0.018, -0.009, w * 0.783, k * 0.876],
      [0, 0.055, -0.009, w * 0.871, k * 0.981],
      [0, 0.137, -0.014, w * 0.87, k * 1.01],
      [0, l * 0.324, 0, w * waist, k * (d.roman ? 1.014 : 0.891)],
      [0, l * 0.558, 0, w * (waist + 0.022), k * (d.roman ? 1.057 : 0.929)],
      [0, l * 0.766, 0.006, w * 0.918, k * 1.004],
      [0, l * 0.927, 0.001, w * 1.017, k * 0.96],
      [0, l + 0.017, -0.012, w * 1.039, k * 0.872],
      [0, l + 0.077, -0.011, w * 0.901, k * 0.756],
      [0, l + 0.119, 0, w * 0.559, k * 0.691],
      [0, l + 0.124, 0.002, 0.121, 0.113],
      [0, l + 0.1, 0, 0],
    ],
    (x, _, z, t) => {
      const line = smooth(0.793, 1, Math.abs(x));
      const rise = smooth(0.116, 0.219, t);
      const fabric = tint(
        c,
        1 -
          0.243 * line +
          0.091 * z -
          0.129 * Math.cos(21 * x + t * 4) * smooth(0.412, 0.152, t) -
          0.147 * smooth(0.718, 0.896, t),
      );
      return mix(hem, fabric, d.maja ? smooth(0.357, 0.406, t) : rise);
    },
    { axis: 'y', sides: 29, steps: 21, material: fabric, skin },
  );
  if (!d.maja)
    band(
      rig,
      hips,
      0.064,
      w * 0.911,
      k * 1.033,
      0.043,
      tint(c, 0.829),
      d.roman ? surface.plaid : surface.knit,
    );
  // The neck is skin-weighted into both the collar and the base of the jaw.
  rig.loft(
    torso,
    [
      [0, 0.037, 0.006, 0.001],
      [0, 0.096, 0.003, 0.138, 0.136],
      [0, 0.159, 0.006, 0.119, 0.128],
      [0, 0.246, 0.014, 0.114, 0.123],
      [0, 0.364, 0.02, 0.139, 0.128],
      [0, 0.427, 0.011, 0.001],
    ],
    (_x, _, z, t) => tint(mix(d.skin, d.shadow, smooth(0.178, 0.627, t) * 0.441), 0.816 + 0.096 * z),
    { axis: 'y', sides: 18, steps: 12, skin: chainWeights([torso, head], [0.231, 0.861]) },
  );
  if (d.uniform === 'vet' || d.uniform === 'store') workwear(rig, torso, hips, d, k);
  else if (d.maja) overalls(rig, torso, hips, d, k);
  else if (d.roman) workshirt(rig, torso, d, k);
  else pullover(rig, torso, d, k);
  if (d.uniform !== 'vet' && d.uniform !== 'store') workwear(rig, torso, hips, d, k);
  return { hips, spine, torso, head, ...limbs(rig, hips, torso, d) };
}
export type HumanBody = ReturnType<typeof outfit>;
