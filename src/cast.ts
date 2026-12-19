import { part as p, group, shadow, type Group } from './sculpt.ts';
import { shirt } from './town.ts';
import { type Actor, dog } from './life.ts';
import { canine } from './models/canine.ts';
const ivory = 0xfff6df,
  ink = 0x251d26;
type Limb = { hinge: Group; knee: Group };
function pupil(h: Group, x: number, y: number, z: number, r: number, c = ink) {
  const g = group(h, x, y, z, x * 1.35);
  p(g, 'ball', c, 0, 0, 0, r, r * 1.18, r * 0.72);
  p(g, 'ball', ink, 0, 0, r * 0.19, r * 0.78, r * 0.9, r * 0.53);
  p(g, 'ball', 0xffffff, -r * 0.14, r * 0.19, r * 0.46, r * 0.28, r * 0.28, r * 0.15);
  return g;
}
function person(a: Actor) {
  const i = a.portrait - 8,
    skin = [0xffbd8c, 0xd78e58, 0x84452f, 0xf6b17f][i]!,
    hair = [0x944021, 0x452a24, 0x2f1e25, 0xf3ebd7][i]!;
  const top = shirt[a.tint]!,
    bottom = 0x29445b;
  const root = group(),
    hips = group(root),
    head = group(hips, 0, 1, 0);
  const footprint = shadow(root, 0, 0, 1.55, 1.18);
  p(hips, 'soft', bottom, 0, 0.058, 0, 0.597, 0.326, 0.385);
  p(hips, 'cup', top, 0, 0.399, 0, 0.757, 0.686, 0.479);
  p(hips, 'ball', top, 0, 0.649, 0, 0.755, 0.287, 0.489);
  p(hips, 'cylinder', skin, 0, 0.816, 0, 0.242, 0.28, 0.234);
  p(hips, 'ring', ivory, 0, 0.77, 0, 0.408, 0.35, 0.46, -Math.PI / 2);
  p(hips, 'ball', 0xffc642, 0.178, 0.559, 0.21, 0.115, 0.115, 0.058);
  p(head, 'ball', skin, 0, 0.228, 0, 0.819, 0.833, 0.762);
  p(head, 'ball', skin, 0, 0.155, 0.373, 0.093, 0.076, 0.087);
  p(head, 'ball', hair, 0, 0.384, -0.069, 0.918, 0.674, 0.841);
  p(head, 'ball', 0x763728, 0, 0.054, 0.336, 0.106, 0.039, 0.043);
  const eyes: Group[] = [];
  for (const sign of [-1, 1]) {
    eyes.push(pupil(head, 0.16 * sign, 0.214, 0.341, 0.088));
    p(head, 'ball', skin, 0.394 * sign, 0.199, 0, 0.138, 0.186, 0.134);
    p(head, 'ball', hair, 0.16 * sign, 0.321, 0.32, 0.143, 0.043, 0.058, 0, 0, -sign * 0.1);
    p(head, 'ball', hair, sign * 0.379, 0.347, -0.012, 0.108, 0.323, 0.34);
    p(
      head,
      'ball',
      i === 2 ? 0xa45947 : 0xf29271,
      0.249 * sign,
      0.117,
      0.278,
      0.126,
      0.064,
      0.05,
      0,
      sign * 0.72,
    );
    if (i === 2) p(head, 'bud', hair, 0.364 * sign, 0.635, -0.162, 0.51, 0.5, 0.518);
    if (i === 3) p(head, 'ball', hair, 0.087 * sign, 0.097, 0.364, 0.24, 0.135, 0.134, 0, 0, -sign * 0.249);
  }
  if (!i) {
    p(head, 'ball', hair, 0, 0.717, -0.202, 0.532, 0.492, 0.55);
    p(head, 'ring', 0xf3b22c, 0, 0.601, -0.156, 0.484, 0.497, 0.45, 1.28);
  }
  for (let j = 0; j < 7; j++) {
    const t = (j - 3) * 0.417;
    p(
      head,
      'ball',
      hair,
      0.329 * Math.sin(t),
      0.51 + 0.093 * Math.cos(t + 1),
      0.291 * Math.cos(t),
      0.275,
      0.235,
      0.207,
      0.28,
      0.12,
      -0.46,
    );
  }
  const legs: Limb[] = [];
  for (const sign of [-1, 1]) {
    const hinge = group(hips, 0.167 * sign, 0.08, 0),
      knee = group(hinge, 0, -0.4, 0.015);
    p(hinge, 'soft', bottom, 0, -0.19, 0, 0.251, 0.51, 0.32);
    p(knee, 'soft', bottom, 0, -0.15, 0, 0.239, 0.458, 0.27);
    p(knee, 'soft', top, 0, -0.357, 0.069, 0.29, 0.205, 0.44);
    p(knee, 'soft', ivory, 0, -0.425, 0.065, 0.307, 0.083, 0.46);
    legs.push({ hinge, knee });
  }
  for (const sign of [-1, 1]) {
    const hinge = group(hips, 0.378 * sign, 0.637, 0),
      knee = group(hinge, 0, -0.326, 0);
    p(hinge, 'ball', top, 0, -0.136, 0, 0.234, 0.448, 0.25);
    p(knee, 'soft', skin, 0, -0.113, 0, 0.169, 0.349, 0.165, -0.18);
    p(knee, 'ball', skin, 0, -0.288, 0.081, 0.192, 0.213, 0.185);
    legs.push({ hinge, knee });
  }
  return {
    root,
    hips,
    head,
    legs,
    footprint,
    chestY: 0.83,
    eyes,
  };
}
export function character(a: Actor, detail = 0.74) {
  if (dog(a)) return canine(a, detail, shadow);
  const { root, hips, head, legs, eyes, chestY, footprint } = person(a);
  const offset = a.portrait * 1.46;
  const pose = (t: number, height = 0) => {
    const gait = a.move > 0 ? 1 : 0,
      run = a.stride,
      breath = Math.sin(t * 3 + offset);
    const rest = a.pose === 'rest' || a.pose === 'sleep';
    const down = a.pose === 'meal' || a.pose === 'garden';
    const wiggle = Math.sin(t * 9 + offset);
    root.position.set(a.x, 0.069 + height, a.z);
    footprint.position.y = 0.015 - height;
    root.rotation.y = a.yaw;
    hips.position.y =
      chestY + gait * Math.abs(Math.sin(run)) * 0.068 + breath * 0.017 - (rest ? chestY * 0.55 : 0);
    hips.rotation.x = rest ? 1.04 : down ? 0.21 : a.pose === 'pet' ? 0.46 : 0;
    if (a.pose === 'pet') hips.position.y -= 0.277;
    hips.rotation.z = a.pose === 'wash' ? wiggle * 0.116 : 0;
    head.rotation.x = (down ? 0.59 : 0) + breath * 0.042 + gait * 0.043 * Math.sin(run);
    head.rotation.y = gait ? 0 : Math.sin(t * 1.63 + offset) * 0.216;
    for (const eye of eyes) eye.scale.y = rest || Math.sin(2.1 * t + offset) > 0.996 ? 0.06 : 1;
    legs.forEach(({ hinge, knee }, i) => {
      const step = Math.sin(run + (i === 0 || i === 3 ? 0 : Math.PI));
      const lift = Math.max(0, Math.cos(run + (i === 0 || i === 3 ? 0 : Math.PI)));
      hinge.rotation.x = step * gait * 0.53;
      knee.rotation.x = lift * gait * (i < 2 ? 0.62 : -0.47);
      if (rest) {
        hinge.rotation.x = -1;
        knee.rotation.x = 1.5;
      }
      if (i < 2 && a.pose === 'pet') {
        hinge.rotation.x = -1.24;
        knee.rotation.x = 1.6;
      }
      if (i >= 2) {
        hinge.rotation.z = (i === 2 ? -1 : 1) * 0.177;
        if (
          ['social', 'work', 'pet', 'train', 'fetch', 'volunteer', 'wash', 'meal', 'garden'].includes(a.pose)
        ) {
          hinge.rotation.x = -0.83 + 0.28 * wiggle;
          knee.rotation.x = -0.73;
        }
      }
    });
  };
  return {
    root,
    pose,
    direct: false as const,
    dispose() {
      root.removeFromParent();
    },
  };
}
