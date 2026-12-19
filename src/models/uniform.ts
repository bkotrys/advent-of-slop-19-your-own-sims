import type { HumanPlan } from './people.ts';
import { type Rig, type Joint, type Section, tint, mix, tau } from './rig.ts';
import { surface } from './surface.ts';
import { sides } from './expression.ts';
import { band, snaps } from './limbs.ts';

const ivory = 0xfff9df,
  turquoise = 0x187577,
  tomato = 0xe55746,
  cocoa = 0x4e2f2c;
const canvas = { material: surface.linen, shape: 0.277, sides: 14, steps: 9 };
const line = { material: surface.leather, up: [0, 1, 0] as [number, number, number], sides: 7, steps: 12 };
const dot = { sides: 8, steps: 6, material: surface.wet };

function lapel(rig: Rig, torso: Joint, d: HumanPlan, k: number) {
  const vet = d.uniform === 'vet';
  const blue = vet ? turquoise : 0x402b50;
  const white = vet ? d.top : ivory;
  band(rig, torso, 0.103, 0.188, 0.166, 0.037, blue);
  for (const s of sides) {
    const seam: Section[] = [
      [s * 0.017, -0.142, k + 0.009, 0],
      [s * 0.054, -0.082, k + 0.014, 0.049, 0.021],
      [s * 0.131, 0.041, k * 0.889, 0.079, 0.04],
      [s * 0.139, 0.112, k * 0.645, 0.066, 0.059],
      [s * 0.067, 0.132, k * 0.384, 0.059, 0.044],
      [s * 0.046, 0.119, 0, 0],
    ];
    rig.loft(torso, seam, white, { ...line, sides: 12, axis: 'y', shape: 0.756, material: surface.linen });
    rig.loft(
      torso,
      seam.map(([x, y, z]) => [x * s > 0 ? x * 0.722 : x, y, z + 0.046, 0.009]),
      blue,
      { ...line, axis: 'y' },
    );
  }
  rig.loft(
    torso,
    [
      [0, -0.202, k, 0],
      [0, -0.145, k + 0.014, 0.026, 0.008],
      [0, -0.043, k, 0.074, 0.019],
      [0, 0.049, k * 0.865, 0.072, 0.036],
      [0, 0.13, k * 0.589, 0],
    ],
    blue,
    { axis: 'y', sides: 13, steps: 11, material: surface.knit },
  );
  const patch = rig.joint(torso, 0.158, -0.16, k * 0.931, 'name badge');
  patch.rotation.y = 0.382;
  rig.oval(patch, [0, 0.004, 0.01], [0.101, 0.065, 0.016], blue, canvas);
  rig.oval(patch, [0, 0.003, 0.022], [0.093, 0.055, 0.012], ivory, canvas);
  for (const s of sides) {
    rig.oval(
      patch,
      [-0.044, s > 0 ? 0.006 : 0.001, 0.035],
      [s > 0 ? 0.033 : 0.011, s > 0 ? 0.011 : 0.032, 0.007],
      vet ? tomato : blue,
      { ...canvas, rotate: [0, 0, vet ? 0 : 0.785] },
    );
    rig.oval(patch, [0.037, s * 0.013, 0.037], [s > 0 ? 0.035 : 0.028, 0.006, 0.003], blue, canvas);
  }
  rig.oval(patch, [0, 0.065, 0.026], [0.032, 0.021, 0.01], 0xdfa457, snaps);
  const pocket = rig.joint(torso, -0.16, -0.251, k * 0.823, 'pencil pocket');
  pocket.rotation.y = -0.428;
  rig.oval(pocket, [0, 0.021, 0.014], [0.091, 0.081, 0.017], tint(white, 0.824), canvas);
  for (const s of sides) {
    rig.oval(pocket, [s * 0.035, 0.139, 0.021], [0.013, 0.081, 0.013], s > 0 ? tomato : blue, canvas);
    rig.oval(pocket, [s * 0.035, 0.202, 0.021], [0.014, 0.016, 0.014], 0xe8c383, snaps);
  }
  rig.oval(pocket, [0, 0.093, 0.027], [0.095, 0.012, 0.014], blue, canvas);
  for (let i = 0; i < 4; i++)
    rig.oval(
      torso,
      [0.007, -0.198 - i * 0.079, k * (1.025 - 0.026 * i)],
      [0.016, 0.016, 0.014],
      i === 0 ? blue : 0xd9c699,
      snaps,
    );
}
function apron(rig: Rig, h: Joint, hips: Joint, d: HumanPlan, k: number) {
  const c = d.uniform === 'barista' ? 0x296153 : 0xffae33;
  const edge = 0x85451d;
  for (const s of sides) {
    rig.loft(
      h,
      [
        [s * 0.134, -0.187, k * 1.204, 0.023, 0.013],
        [s * 0.159, -0.075, k * 1.147, 0.027, 0.014],
        [s * 0.191, 0.051, k * 0.903, 0.024, 0.021],
        [s * 0.219, 0.126, 0.101, 0.027, 0.018],
        [s * 0.194, 0.148, -0.037, 0.028, 0.021],
        [s * 0.196, 0.063, -k * 0.728, 0.029, 0.018],
        [s * 0.123, -0.193, -k * 0.963, 0.022, 0.021],
      ],
      edge,
      { ...line, axis: 'y' },
    );
  }
  rig.loft(
    h,
    [
      [0, -0.536, k * 0.89, 0.277, 0.034],
      [0, -0.391, k * 1.02, 0.261, 0.049],
      [0, -0.265, k * 1.037, 0.215, 0.062],
      [0, -0.098, k * 1.116, 0.201, 0.052],
      [0, -0.069, k * 1.096, 0.182, 0.029],
    ],
    c,
    { axis: 'y', shape: 0.528, sides: 22, steps: 13, material: surface.linen },
  );
  const y = k * 1.262;
  for (const s of sides) {
    rig.oval(h, [s * 0.143, -0.098, k * 1.274], [0.019, 0.02, 0.012], 0xefad42, snaps);
    rig.oval(h, [s * 0.026, -0.197, y + 0.033], [0.043, 0.061, 0.009], ivory, {
      rotate: [0, 0, -s * 0.687],
      sides: 11,
      steps: 8,
    });
  }
  band(rig, hips, 0.193, d.broad * 0.921, k * 1.131, 0.048, c, surface.linen);
  rig.oval(hips, [0, 0.043, k * 1.004], [d.broad * 0.934, 0.158, 0.057], c, canvas);
  rig.oval(hips, [0, 0.067, k * 1.199], [d.broad * 0.601, 0.073, 0.021], tint(c, 0.73), canvas);
  rig.oval(hips, [0, 0.137, k * 1.244], [d.broad * 0.607, 0.009, 0.021], edge, canvas);
  rig.oval(hips, [0, 0.063, k * 1.261], [0.008, 0.071, 0.016], ivory, canvas);
}
function whistle(rig: Rig, h: Joint, k: number) {
  for (const s of sides)
    rig.loft(
      h,
      [
        [s * 0.17, 0.123, 0.052, 0.009],
        [s * 0.152, 0.02, k * 0.929, 0.01],
        [s * 0.111, -0.164, k * 1.08, 0.009],
        [s * 0.05, -0.249, k * 1.126, 0.011],
        [0, -0.266, k * 1.1, 0.009],
      ],
      ivory,
      line,
    );
  rig.oval(h, [0, -0.285, k * 1.14], [0.037, 0.043, 0.027], 0x383c3e, snaps);
  rig.oval(h, [0.031, -0.314, k * 1.14], [0.052, 0.021, 0.026], 0xd4c467, canvas);
}
export function workwear(rig: Rig, h: Joint, hips: Joint, d: HumanPlan, k: number) {
  if (d.uniform === 'vet' || d.uniform === 'store') lapel(rig, h, d, k);
  if (d.uniform === 'barista') apron(rig, h, hips, d, k);
  if (d.uniform === 'coach') whistle(rig, h, k);
  if (d.uniform === 'care') {
    rig.oval(h, [0, -0.254, k * 1.192], [0.089, 0.091, 0.012], ivory, dot);
    for (const s of sides)
      rig.oval(h, [s * 0.019, -0.252, k * 1.271], [0.039, 0.056, 0.012], tomato, {
        rotate: [0, 0, -s * 0.66],
        sides: 12,
        steps: 9,
      });
  }
}
export function staffHead(rig: Rig, h: Joint, d: HumanPlan) {
  const doctor = d.uniform === 'vet';
  if (doctor || d.uniform === 'store') {
    const c = doctor ? 0x366c73 : cocoa;
    for (const s of sides) {
      const ring: Section[] = [];
      for (let j = 0; j <= 24; j++) {
        const angle = (j * tau) / 24;
        const x = Math.cos(angle);
        ring.push([s * (0.164 + x * 0.145), 0.248 + Math.sin(angle) * 0.133, 0.405 - x * 0.044, 0.014]);
      }
      rig.loft(h, ring, c, { ...line, steps: 31, up: [0, 0, 1] });
      rig.loft(
        h,
        [
          [s * 0.291, 0.266, 0.365, 0.019],
          [s * 0.371, 0.251, 0.21, 0.014],
          [s * 0.395, 0.252, 0.069, 0.014],
          [s * 0.399, 0.224, -0.028, 0.011],
        ],
        c,
        line,
      );
      rig.oval(h, [s * 0.298, 0.293, 0.375], [0.017, 0.017, 0.011], 0xffc15d, snaps);
    }
    rig.loft(
      h,
      [
        [-0.032, 0.278, 0.449, 0.014],
        [0, 0.285, 0.461, 0.014],
        [0.032, 0.278, 0.449, 0.014],
      ],
      0xe4aa51,
      line,
    );
  }
  if (d.uniform === 'coach' || d.uniform === 'barista') {
    const coach = d.uniform === 'coach';
    const c = coach ? 0x243546 : 0x235c4c;
    const bandColor = coach ? 0xc44031 : 0x9e5e37;
    const hat = rig.joint(h, 0, 0.499, 0.009, coach ? 'cap' : 'flat cap');
    hat.rotation.set(coach ? -0.192 : 0.067, 0, coach ? 0.04 : -0.089);
    rig.loft(
      hat,
      [
        [0, -0.061, 0, 0.407, 0.414],
        [0, 0.032, 0, 0.493, 0.479],
        [0, 0.121, 0.011, 0.504, 0.487],
        [0, 0.241, 0.001, 0.426, 0.379],
        [0, 0.291, -0.011, 0.303, 0.276],
        [0, 0.334, -0.021, 0.133, 0.123],
        [0, 0.349, -0.021, 0],
      ],
      (_x, y, _z, _along, theta) => tint(c, 0.961 + 0.116 * y + 0.063 * Math.cos(theta * 8)),
      { axis: 'y', sides: 34, steps: 16, material: surface.linen },
    );
    band(rig, hat, 0.021, 0.497, 0.484, 0.038, bandColor, surface.leather);
    rig.oval(hat, [0, -0.019, 0.374], [0.378, 0.034, coach ? 0.346 : 0.227], c, {
      sides: 26,
      steps: 8,
      rotate: [0.188, 0, 0],
      material: surface.linen,
    });
    rig.oval(hat, [0, 0.151, 0.483], [0.084, 0.086, 0.016], ivory, snaps);
    rig.oval(hat, [0, 0.152, 0.498], [0.051, 0.053, 0.009], mix(0xffcc88, bandColor, 0.479), dot);
  }
}
