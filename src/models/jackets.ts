import type { HumanPlan } from './people.ts';
import type { DogPlan } from './breeds.ts';
import { type Rig, type Joint, tint, chainWeights } from './rig.ts';
import { surface } from './surface.ts';

const strap = 0x203249,
  orange = 0xff7221,
  stripe = 0xfff6bd;
const nylon = { shape: 0.75, material: surface.linen, sides: 18, steps: 14 };
export function crewVest(rig: Rig, d: HumanPlan, chest: Joint) {
  const w = d.broad * 1.012,
    l = d.torso;
  const depth = d.roman ? 0.305 : 0.257;
  rig.loft(
    chest,
    [
      [0, -l * 0.938, 0, 0.129, 0.15],
      [0, -l * 0.901, 0, w * 0.928, depth],
      [0, -l * 0.802, 0, w * 0.971, depth],
      [0, -l * 0.567, 0, w * 0.956, depth],
      [0, -l * 0.31, 0, w * 0.958, depth],
      [0, -l * 0.08, 0, w * 1.069, depth],
      [0, 0.064, 0, w, depth * 0.924],
      [0, 0.145, 0, w * 0.674, 0.176],
      [0, 0.147, 0, 0.107, 0.099],
    ],
    (x, _, z, t) =>
      Math.abs(x) < 0.082 && z > 0.1
        ? strap
        : t > 0.648 && t < 0.736
          ? stripe
          : tint(orange, 0.883 + Math.abs(z) * 0.114),
    { ...nylon, axis: 'y', steps: 25 },
  );
  for (const height of [0.367, 0.748]) {
    rig.oval(chest, [0, -l * height, 0], [w * 1.038, 0.036, depth * 1.109], strap, {
      ...nylon,
      shape: 0.477,
    });
    rig.oval(chest, [0, -l * height, depth * 1.116], [0.086, 0.055, 0.024], 0x38435c, {
      ...nylon,
      shape: 0.313,
    });
  }
}
export function pupVest(rig: Rig, d: DogPlan, body: { core: Joint; hips: Joint; chest: Joint }) {
  const r = d.chest * 1.151,
    k = d.depth,
    l = d.span;
  const shell = chainWeights([body.hips, body.chest], [0.008, 0.948]);
  rig.loft(
    body.core,
    [
      [0, 0.038, -l * 0.439, r * 0.672, k * 0.657],
      [0, 0.055, -l * 0.399, r * 0.859, k * 0.879],
      [0, 0.041, -l * 0.317, r * 0.931, k * 0.974],
      [0, 0.054, -l * 0.11, r * 0.939, k * 1.086],
      [0, 0.029, l * 0.151, r, k * 1.083],
      [0, 0.033, l * 0.311, r, k * 1.083],
      [0, 0.018, l * 0.442, r * 0.982, k * 0.977],
      [0, 0.005, l * 0.541, r * 0.753, k * 0.811],
    ],
    (_x, y, _z, t) =>
      t < 0.064 || t > 0.94 || Math.abs(t - 0.341) < 0.043 || Math.abs(t - 0.728) < 0.041
        ? strap
        : t > 0.742 && t < 0.859
          ? stripe
          : tint(0xff841b, 0.968 + y * 0.099),
    { ...nylon, axis: 'z', skin: shell, steps: 35, sides: 24, shape: 0.849 },
  );
  rig.loft(
    body.core,
    [
      [0, k, -0.22 * l, 0.036],
      [0, k + 0.137, -l * 0.172, 0.033],
      [0, k + 0.162, 0, 0.036],
      [0, k + 0.139, 0.138 * l, 0.036],
      [0, k, 0.163 * l, 0.033],
    ],
    strap,
    { up: [1, 0, 0], steps: 12, sides: 9, skin: shell, material: surface.twill },
  );
}
