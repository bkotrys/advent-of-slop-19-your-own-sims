import { part as p, group, shadow, bar, type Group } from './sculpt.ts';
import { breeds, shirt } from './town.ts';
import { type Actor, dog, size } from './life.ts';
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
function canine(actor: Actor) {
  const i = actor.portrait,
    b = breeds[i]!,
    husky = i === 0,
    viz = i === 1,
    whip = i === 2,
    schn = i === 3,
    gold = i === 4,
    corgi = i === 5,
    collie = i === 6,
    dach = i === 7;
  const black = b.color,
    white = dach ? 0xc27a3c : schn ? 0xd6d2c8 : gold ? 0xffd485 : viz ? 0xd97a3a : ivory;
  const markings = husky || corgi || collie || whip;
  const root = group(),
    hips = group(root),
    head = group(hips),
    tail = group(hips);
  const lean = whip || viz;
  const leg = whip ? 0.67 : viz ? 0.59 : corgi || dach ? 0.245 : schn ? 0.385 : 0.5;
  const length = dach ? 1.18 : lean ? 1.06 : corgi ? 1.05 : schn ? 0.81 : 0.97;
  const width = whip ? 0.385 : viz ? 0.49 : schn ? 0.47 : dach ? 0.425 : 0.62;
  const chestY = leg + 0.238;
  const footprint = shadow(root, 0, 0, width * 2.35, length * 2.1);
  p(hips, 'ball', black, 0, whip ? 0.1 : 0, -0.045, width, whip ? 0.41 : width * 0.97, length * 1.31);
  p(
    hips,
    'ball',
    black,
    0,
    0,
    length * 0.34,
    width * (husky ? 1.11 : 1),
    whip ? 0.62 : width * 1.13,
    length * 0.77,
  );
  if (markings || schn || gold) {
    p(hips, 'ball', white, 0, -0.028, length * 0.52, width * 0.86, width * 0.97, 0.53);
    p(hips, 'ball', white, 0, -width * 0.241, 0.08, width * 0.69, 0.28, length * 0.89);
  }
  if (husky || gold || collie)
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      p(
        hips,
        'bud',
        k > 2 && k < 6 ? white : black,
        Math.sin(a) * 0.222,
        Math.cos(a) * 0.231 + 0.1,
        length * 0.45,
        0.265,
        0.29,
        0.45,
        0.5,
      );
    }
  const neckH = lean ? 0.41 : 0.29;
  bar(hips, black, 0, 0, 0.39 * length, 0, neckH + 0.08, 0.62 * length, width * 0.78, 'soft');
  const color = actor.tint ? shirt[actor.tint - 1]! : b.accent;
  const collar = group(hips, 0, neckH * 0.7, length * 0.54);
  collar.rotation.x = 0.44;
  p(collar, 'cylinder', color, 0, 0, 0, width * 0.99, 0.129, width * 1.02);
  p(collar, 'ball', 0xffc634, 0, -0.092, width * 0.534, 0.12, 0.143, 0.075);
  if (husky || actor.tint) {
    p(hips, 'cone', color, 0, 0.056, length * 0.775, width * 0.64, 0.333, 0.156, -0.33, 0, Math.PI);
    for (const sign of [-1, 1])
      p(hips, 'bud', color, width * 0.5, 0.135, 0.355, 0.193, 0.111, 0.296, sign * 0.59, -0.34);
  }
  head.position.set(0, neckH + 0.16, length * 0.69);
  const faceW = whip ? 0.54 : viz ? 0.62 : dach ? 0.575 : schn ? 0.65 : corgi ? 0.82 : 0.74;
  if (actor.accessory === 1) {
    for (const s of [-1, 1])
      p(head, 'ball', 0xe93f39, 0.17 + s * 0.117, 0.338, 0.125, 0.287, 0.21, 0.128, 0, 0, s * 0.38);
    p(head, 'ball', 0xffc545, 0.17, 0.34, 0.19, 0.12, 0.12, 0.09);
  }
  if (actor.accessory === 2) {
    for (let j = 0; j < 12; j++) {
      const u = (j * Math.PI) / 6,
        x = Math.sin(u) * 0.27,
        z = Math.cos(u) * 0.237;
      p(
        head,
        'ball',
        j % 3 === 0 ? 0xffaf29 : j % 2 === 0 ? 0xff887e : 0xfff9e3,
        x,
        0.312,
        z,
        0.135,
        0.134,
        0.132,
      );
      p(head, 'ball', 0x56b360, x, 0.256, z, 0.194, 0.081, 0.178);
    }
  }
  if (actor.accessory === 3) {
    p(head, 'cylinder', 0xffb728, 0, 0.353, 0, 0.35, 0.127, 0.35);
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4;
      p(head, 'cone', 0xffd136, Math.sin(angle) * 0.13, 0.448, Math.cos(angle) * 0.13, 0.142, 0.197, 0.133);
      p(head, 'ball', 0xe33c1c, Math.sin(angle) * 0.13, 0.553, Math.cos(angle) * 0.13, 0.06, 0.06, 0.06);
    }
  }
  p(head, 'ball', black, 0, 0, 0, faceW, 0.64, whip ? 0.63 : 0.68);
  if (markings) {
    p(head, 'ball', white, 0, -0.122, 0.145, faceW * 0.94, 0.434, 0.485);
    if (!husky) p(head, 'ball', white, 0, 0.051, 0.23, 0.153, 0.477, 0.22);
  }
  const noseZ = whip || viz || dach ? 0.613 : schn ? 0.47 : 0.412;
  const muzzle = viz ? 0xb95729 : white;
  p(head, 'ball', muzzle, 0, -0.082, noseZ * 0.655, whip ? 0.24 : 0.358, 0.249, noseZ * 0.77, -0.085);
  p(head, 'ball', ink, 0, -0.172, noseZ * 0.69, 0.231, 0.128, noseZ * 0.63);
  p(head, 'ball', viz ? 0x653324 : ink, 0, -0.038, noseZ, 0.161, 0.112, 0.104);
  p(head, 'ball', 0x51454a, -0.031, -0.007, noseZ + 0.038, 0.049, 0.02, 0.025);
  const pink = p(head, 'ball', 0xff7174, 0, -0.24, noseZ * 0.84, 0.126, 0.19, 0.09, -0.2);
  const ears: Group[] = [],
    eyes: Group[] = [];
  for (const sign of [-1, 1]) {
    const u = faceW * sign;
    eyes.push(pupil(head, u * 0.228, 0.041, 0.271, 0.111, husky ? 0x50cafa : 0x622e19));
    if (husky || dach)
      p(head, 'ball', white, u * 0.225, 0.158, 0.229, 0.145, 0.081, 0.094, 0, 0, sign * 0.28);
    const ear = group(head, u * 0.344, 0.19, -0.069);
    ears.push(ear);
    if (husky || corgi || collie) {
      const high = corgi ? 0.483 : 0.42;
      p(ear, 'fir', black, 0, high * 0.35, 0, 0.304, high, 0.229, 0, 0, -sign * 0.29);
      p(
        ear,
        'fir',
        corgi ? 0xeb9f74 : 0xba7473,
        sign * 0.005,
        high * 0.367,
        0.063,
        0.193,
        high * 0.69,
        0.153,
        0,
        0,
        -sign * 0.28,
      );
      if (collie) p(ear, 'bud', black, sign * 0.046, 0.247, 0.084, 0.173, 0.18, 0.216);
    } else if (whip) {
      p(ear, 'bud', 0x936648, sign * 0.054, 0.048, -0.089, 0.16, 0.154, 0.354, 0.31, -sign * 0.32);
      p(ear, 'bud', 0x6f4533, sign * 0.116, -0.021, -0.207, 0.13, 0.155, 0.238);
    } else {
      const c = schn ? 0x3f424b : viz ? 0x9e451c : gold ? 0xd68727 : black;
      p(
        ear,
        'ball',
        c,
        sign * 0.087,
        -0.121,
        0.006,
        0.235,
        schn ? 0.332 : dach ? 0.597 : 0.5,
        0.305,
        0.14,
        0,
        sign * 0.37,
      );
      p(ear, 'ball', c, 0, 0.03, 0, 0.204, 0.156, 0.23);
    }
    if (schn) {
      p(head, 'bud', white, u * 0.25, 0.154, 0.245, 0.31, 0.107, 0.144, 0, 0, -sign * 0.2);
      for (let k = 0; k < 3; k++)
        p(
          head,
          'bud',
          k === 0 ? 0xc0bcb8 : white,
          sign * (0.059 + k * 0.063),
          -0.213,
          0.365 - k * 0.023,
          0.171,
          0.382 - k * 0.074,
          0.154,
          -0.19,
          0,
          sign * 0.37,
        );
    }
  }
  tail.position.set(0, 0.01, -length * 0.48);
  for (let k = 0; k < 6; k++) {
    const q = k / 5,
      w = (husky || collie || gold ? 0.29 : lean || dach ? 0.081 : 0.175) * (1 - q * 0.44);
    const y = husky ? 0.52 * Math.sin(q * 2.14) : q * (whip ? -0.416 : 0.315);
    const z = husky ? -0.09 - 0.46 * Math.sin(q * 3.1) : -0.105 - q * (corgi ? 0.166 : 0.57);
    p(tail, 'ball', k >= 4 && markings ? white : black, 0, y, z, w, w + 0.085, w + 0.109);
  }
  const legs: Limb[] = [];
  for (const fore of [-1, 1])
    for (const sign of [-1, 1]) {
      const x = sign * width * 0.295,
        z = fore * length * 0.354;
      const hinge = group(hips, x, 0.018, z),
        knee = group(hinge, 0, -(chestY + 0.01) * 0.5, -fore * 0.053);
      const r = (whip ? 0.11 : lean ? 0.146 : 0.176) * (fore < 0 ? 1.23 : 1);
      p(
        hinge,
        'ball',
        black,
        0,
        -chestY * 0.178,
        -fore * 0.028,
        r * 1.16,
        chestY * 0.808,
        r * 1.48,
        fore * 0.15,
      );
      bar(knee, schn ? white : black, 0, 0.051, 0, 0, -chestY * 0.39, fore * 0.073, r * 0.694, 'soft');
      p(knee, 'ball', white, 0, -chestY * 0.425, fore * 0.064 + 0.043, 0.157, 0.148, 0.246);
      legs.push({ hinge, knee });
    }
  return { root, hips, head, tail, ears, eyes, pink, legs, chestY, footprint };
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
    tail: group(),
    ears: [] as Group[],
    pink: null,
  };
}
export function character(a: Actor) {
  const c = dog(a) ? canine(a) : person(a);
  const { root, hips, head, legs, tail, eyes, ears, pink, chestY } = c;
  const offset = a.portrait * 1.46;
  const pose = (t: number, height = 0) => {
    const animal = dog(a),
      gait = a.move > 0 || a.pose === 'swim' ? 1 : 0,
      run = a.pose === 'swim' ? t * 10 : a.stride,
      breath = Math.sin(t * 3 + offset);
    const rest = a.pose === 'rest' || a.pose === 'sleep',
      down =
        a.pose === 'sniff' ||
        a.pose === 'hunt' ||
        a.pose === 'meal' ||
        a.pose === 'dig' ||
        a.pose === 'garden';
    const wiggle = Math.sin(t * 9 + offset);
    const trick = a.trick ?? (a.skill >= 9 ? 3 : a.skill >= 5 ? 2 : a.skill >= 2 ? 1 : 0);
    const spin = a.pose === 'train' && trick === 2,
      sit = a.pose === 'train' && trick < 2;
    const scale = animal ? size(a) * (a.portrait === 3 ? 0.9 : a.portrait === 7 ? 0.86 : 1) : 1;
    root.position.set(a.x, 0.069 + height, a.z);
    root.scale.setScalar(scale);
    c.footprint.position.y = 0.015 - height / scale;
    root.rotation.y = a.yaw + (spin && animal ? t * 4 : 0);
    const bounce =
      gait * Math.abs(Math.sin(run)) * 0.068 +
      breath * 0.017 +
      (a.pose === 'play' ? Math.abs(wiggle) * 0.245 : 0);
    hips.position.y = chestY + bounce - (rest ? chestY * 0.55 : sit && animal ? 0.145 : 0);
    hips.rotation.x = rest
      ? animal
        ? 0.07
        : 1.04
      : sit && animal
        ? -0.39
        : down
          ? 0.21
          : a.pose === 'pet' && !animal
            ? 0.46
            : 0;
    if (animal && height > 0.05) hips.rotation.x = 0.175 * Math.cos(a.stride * 0.5);
    if (!animal && a.pose === 'pet') hips.position.y -= 0.277;
    hips.rotation.z = a.pose === 'wash' ? wiggle * 0.116 : 0;
    const follow = Math.sin(t * 1.63 + offset);
    head.rotation.x =
      (down ? 0.59 : a.pose === 'bark' ? -0.405 : a.pose === 'train' && trick === 3 ? 0.5 : 0) +
      breath * 0.042 +
      gait * 0.043 * Math.sin(run);
    head.rotation.y = gait ? 0 : follow * 0.216;
    head.rotation.z = animal && !gait ? Math.sin(t * 2.1 + offset) * 0.144 : 0;
    tail.rotation.y =
      wiggle * (rest ? 0.04 : a.pose === 'pet' || a.pose === 'treat' ? 0.99 : a.joy > 70 ? 0.79 : 0.38);
    tail.rotation.x = a.energy < 25 || a.jealous > 0 ? -0.92 : 0;
    for (const eye of eyes) eye.scale.y = rest || Math.sin(2.1 * t + offset) > 0.996 ? 0.06 : 1;
    ears.forEach((e, i) => (e.rotation.z = (i ? 1 : -1) * (0.07 + gait * Math.sin(run) * 0.287)));
    if (pink) pink.visible = !rest && !down && (a.joy > 44 || gait > 0);
    legs.forEach(({ hinge, knee }, i) => {
      const step = Math.sin(run + (i === 0 || i === 3 ? 0 : Math.PI));
      const lift = Math.max(0, Math.cos(run + (i === 0 || i === 3 ? 0 : Math.PI)));
      hinge.rotation.x = step * gait * 0.53;
      knee.rotation.x = lift * gait * (i < 2 ? 0.62 : -0.47);
      if (animal && height > 0.16) {
        hinge.rotation.x = i < 2 ? 0.96 : -0.66;
        knee.rotation.x = i < 2 ? -0.67 : 1.04;
      }
      if (animal && (rest || (sit && i < 2))) {
        hinge.rotation.x = -1;
        knee.rotation.x = 1.5;
      }
      if (animal && i >= 2 && (a.pose === 'dig' || a.pose === 'hunt'))
        hinge.rotation.x = wiggle * (i === 2 ? 0.71 : -0.71);
      if (animal && i === 2 && sit && trick === 1) hinge.rotation.x = -1.24;
      if (!animal && i < 2 && a.pose === 'pet') {
        hinge.rotation.x = -1.24;
        knee.rotation.x = 1.6;
      }
      if (!animal && i >= 2) {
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
  return { root, pose };
}
