import { group, part, bar, type Group } from '../sculpt.ts';
import { type Life, dog } from '../life.ts';
import { feeder, foodDish } from '../home.ts';
import { clamp, distance } from '../town.ts';
import { Joinery, tint, type XYZ } from './joinery.ts';
import { ivory, dark, brass, mint, scarlet, sides, bone, heart } from './facade.ts';
const { PI, cos, sin } = Math;
const white = 0xfffcf4,
  steel = 0xf1d6ae,
  ink = 0x284456,
  turquoise = 0x53bfce;

export function dishes(g: Group) {
  const j = new Joinery();
  j.padded(0x486878, 0, 0.066, 0.007, 1.996, 0.054, 1.042, 0.022, 0.003, 10);
  j.padded(0xe2be84, 0, 0.083, 0.01, 1.928, 0.036, 0.983, 0.016, 0.001, 8);
  for (const s of sides) {
    const food = s > 0,
      x = s * feeder.radius;
    const c = food ? scarlet : 0x358eb0,
      rim = tint(c, 0.516);
    j.lathe(
      x,
      0.104,
      0,
      [
        [0.357, 0, rim],
        [0.411, 0.011, rim],
        [0.414, 0.048, ink],
        [0.398, 0.076, ivory],
        [0.364, 0.177, c],
        [0.367, 0.201, c],
        [0.352, 0.224, rim],
        [0.334, 0.231, steel],
        [0.304, 0.221, white],
        [0.304, 0.19, ivory],
        [0.276, 0.091, steel],
        [0.229, 0.066, ivory],
        [0, 0.068, 0xc0866a],
      ],
      2,
      32,
    );
    if (food) bone(g, x, 0.224, 0.393, 0.193, white);
    else {
      j.lathe(
        x,
        0.258,
        0,
        [
          [0.296, 0, turquoise],
          [0.279, 0.022, 0xbaffef],
          [0, 0.017, 0x59d3db],
        ],
        5,
        23,
      );
      part(g, 'ball', 0xc6f3eb, x - 0.109, 0.282, -0.106, 0.108, 0.023, 0.047, 0, 0.808);
      part(g, 'ball', white, x - 0.181, 0.284, -0.014, 0.059, 0.022, 0.039);
      heart(g, x, 0.225, 0.396, 0.125, ivory);
    }
    for (const n of sides) part(g, 'ball', brass, x + n * 0.173, 0.223, 0.348, 0.044, 0.058, 0.046);
  }
  j.finish(g);
}

export function kibble() {
  const serving = group();
  part(serving, 'ball', 0x8e4525, 0, 0.021, 0, 0.547, 0.126, 0.547);
  for (let i = 0; i < 42; i++) {
    const u = i * 0.618 * 2 * PI;
    const r = 0.239 * Math.sqrt(i / 42);
    const y = 0.112 - r * r * 1.203;
    const n = 0.092 + 0.027 * cos(i * 27.13);
    part(
      serving,
      'bud',
      [0xbd652d, 0x9a4423, 0xe29b42, 0x7d4227, 0xb67432][i % 5]!,
      r * cos(u),
      y,
      r * sin(u),
      n,
      0.074,
      n * 1.061,
      i * 2.311,
      i * 1.18,
    );
  }
  return serving;
}
export class PetCare {
  private serving = kibble();
  private rubber = rubberDuck();
  private bubbles = foam();
  private tap = shower();
  private pour = group();
  constructor() {
    for (let i = 0; i < 7; i++)
      part(this.pour, 'bud', i % 2 ? 0xb46a32 : 0xf4b153, 0, 0, 0, 0.085, 0.064, 0.086);
  }
  draw(life: Life, items: Group[], t: number) {
    const { family, task, food } = life.s;
    const wash = task?.act === 'wash' && task.started ? task.time : 0;
    this.rubber.position.set(
      6.281 + 0.047 * sin(t * 1.784),
      0.869 + 0.024 * sin(t * 3.13),
      -1.228 + 0.053 * cos(t * 1.166),
    );
    this.rubber.rotation.set(0.099 * sin(t * 3.816), -0.697 - 0.346 * cos(t * 1.634), 0.074 * sin(4 * t));
    this.bubbles.position.set(6, 0, -1.92);
    for (const [i, p] of this.bubbles.children.entries()) {
      p.position.y = 0.861 + 0.031 * cos(t * 2.83 + i) + wash * 0.009;
      p.scale.setScalar(1 + 0.173 * sin(i + t * 2.141) + (wash ? 0.56 : 0));
    }
    items.push(this.rubber, this.bubbles);
    if (wash > 0.421 && task && task.duration - wash > 0.52) {
      for (const [i, p] of this.tap.children.entries()) {
        const u = (t * 1.973 + i * 0.382) % 1,
          a = 2.392 * i;
        const w = 0.063 + 0.176 * u;
        p.position.set(5.931 + w * cos(a), 2.338 - 1.453 * u, -2.681 + w * sin(a) + 0.371 * u);
        p.rotation.x = -0.265 - 0.144 * sin(a);
        p.rotation.z = 0.114 * cos(a);
      }
      items.push(this.tap);
    }
    const atBowl = family.find((a) => dog(a) && a.pose === 'meal' && distance(a, foodDish) < 1.764);
    const busy = task?.act === 'meal' && task.started && family[task.who] === atBowl;
    if (food || atBowl) {
      const frac = busy ? task.time / task.duration : atBowl ? 1 - atBowl.wait / 2.2 : 0;
      const left = clamp(1.151 - 1.189 * frac, 0.066, 1);
      this.serving.position.set(foodDish.x, 0.232 - 0.031 * (1 - left), foodDish.z);
      this.serving.scale.set(0.729 + left * 0.271, left, 0.729 + left * 0.271);
      this.serving.rotation.y = atBowl?.pose === 'meal' ? 0.07 * sin(t * 16.493) : 0;
      items.push(this.serving);
      if (atBowl && frac > 0.119 && frac < 0.948) {
        for (const [i, p] of this.pour.children.entries()) {
          const u = (t * 2.617 + i * 0.761) % 1;
          const a = i * 13.371 + 0.473 * t,
            r = 0.076 + 0.288 * u;
          p.position.set(foodDish.x + cos(a) * r, 0.307 + sin(u * PI) * 0.182, foodDish.z + r * sin(a));
          p.rotation.set(16.1 * u, 7.37 * u, 6 * u);
          p.scale.setScalar(0.063 * sin(PI * u));
        }
        items.push(this.pour);
      }
    }
  }
}
export function tub(g: Group) {
  const j = new Joinery();
  const aqua = 0x519b9a,
    blue = 0x9de8e7;
  // Porcelain slipper bath with a narrowing foot and a rolled rim. One
  // continuous elliptical interior keeps the water behind the rim.
  j.lathe(
    0,
    0,
    0,
    [
      [0.892, 0.064, dark],
      [0.951, 0.121, mint],
      [1.047, 0.189, mint],
      [1.139, 0.388, aqua],
      [1.221, 0.688, aqua],
      [1.242, 0.727, 0x93d9ce],
      [1.277, 0.803, aqua],
      [1.329, 0.841, ivory],
      [1.342, 0.901, white],
      [1.306, 0.943, white],
      [1.218, 0.954, white],
      [1.167, 0.928, white],
      [1.151, 0.863, 0xbcdfd8],
      [1.064, 0.392, 0x70adb0],
      [0, 0.365, 0x70adb0],
    ],
    2,
    40,
    0.511,
  );
  j.lathe(
    0,
    0.801,
    0,
    [
      [1.143, -0.054, blue],
      [1.139, 0.021, blue],
      [1.053, 0.024, 0x68d2df],
      [0, 0.026, turquoise],
    ],
    5,
    38,
    0.51,
  );
  const gold = 0xcb8134;
  for (const s of sides)
    for (const k of sides) {
      const x = s * 0.775,
        z = k * 0.318;
      part(g, 'ball', gold, x, 0.159, z, 0.229, 0.23, 0.184);
      part(g, 'ball', brass, x * 1.07, 0.108, z * 1.12, 0.233, 0.158, 0.238);
    }
  // Old brass overhead shower with a hand-held sprayer and flexible hose.
  const x = 0.757,
    z = 0.513;
  bar(g, gold, x, 0.379, z, x, 2.284, z, 0.063);
  for (let k = 0; k < 8; k++) {
    const p = (u: number): XYZ => [
      x,
      2.286 + 0.268 * sin((u * PI) / 16),
      z - 0.276 * (1 - cos((u * PI) / 16)),
    ];
    bar(g, brass, ...p(k), ...p(k + 1), 0.072);
  }
  bar(g, brass, x, 2.554, 0.231, x, 2.554, -0.071, 0.068);
  bar(g, gold, x, 2.557, -0.067, x, 2.403, -0.068, 0.068);
  j.lathe(
    x,
    2.307,
    -0.069,
    [
      [0.236, 0.008, brass],
      [0.246, 0.049, gold],
      [0.214, 0.078, brass],
      [0.081, 0.169, mint],
      [0.047, 0.188, gold],
    ],
    5,
    19,
  );
  part(g, 'cylinder', ink, x, 2.315, -0.069, 0.427, 0.019, 0.422);
  for (let i = 0; i < 14; i++) {
    const t = i * 0.44878;
    part(g, 'ball', ivory, x + 0.168 * cos(t), 2.302, -0.069 + 0.168 * sin(t), 0.037, 0.028, 0.03);
  }
  bar(g, brass, 0.489, 1.171, z, 0.981, 1.171, z, 0.094);
  for (const s of sides) {
    part(g, 'ball', s > 0 ? scarlet : 0x146f9e, x + 0.261 * s, 1.176, z, 0.118, 0.123, 0.114);
    bar(g, brass, x + 0.261 * s, 1.089, z, x + 0.261 * s, 1.263, z, 0.047);
  }
  bar(g, gold, x, 1.141, 0.507, x, 1.141, 0.169, 0.071);
  bar(g, gold, x, 1.147, 0.157, x, 1.047, 0.157, 0.068);
  for (let i = 0; i < 16; i++) {
    const bend = (u: number): XYZ => [x - 0.691 * u, 1.174 + 0.416 * u - 0.329 * sin(PI * u), z + 0.033];
    bar(g, ink, ...bend(i / 16), ...bend((i + 1) / 16), 0.024);
  }
  bar(g, gold, 0.077, 1.542, 0.541, -0.041, 1.834, 0.482, 0.084);
  part(g, 'cylinder', brass, -0.063, 1.873, 0.438, 0.181, 0.074, 0.189, -1.327, 0, -0.224);
  // A low bath mat, a towel rail and a bottle with a push dispenser.
  j.padded(white, 0, 0.079, -1.041, 1.669, 0.053, 0.648, 0.024, 0.011, 10);
  j.padded(0xf6a440, 0, 0.114, -1.038, 1.598, 0.026, 0.598, 0.012, 0.007, 8);
  j.block(dark, -0.477, 0.982, 0.521, 0.843, 0.071, 0.277);
  for (let k = 0; k < 2; k++) {
    const c = k ? ivory : 0xec884a;
    j.padded(c, -0.616, 1.061 + 0.106 * k, 0.514, 0.473, 0.123, 0.316, 0.044, 0.014, 10);
    for (const s of sides)
      j.block(k ? mint : ivory, -0.616 + s * 0.146, 1.12 + 0.107 * k, 0.514, 0.034, 0.013, 0.254, 4);
  }
  j.lathe(
    -0.219,
    1.013,
    0.512,
    [
      [0.066, 0, mint],
      [0.083, 0.022, mint],
      [0.089, 0.179, mint],
      [0.061, 0.252, turquoise],
      [0.047, 0.288, mint],
      [0.031, 0.312, white],
      [0.026, 0.343, ink],
    ],
    2,
    13,
  );
  bar(g, ink, -0.246, 1.361, 0.518, -0.105, 1.361, 0.52, 0.034);
  heart(g, -0.222, 1.155, 0.437, 0.102, white);
  j.finish(g);
}

function rubberDuck() {
  const duck = group();
  part(duck, 'ball', brass, 0, 0.076, 0, 0.267, 0.216, 0.361);
  part(duck, 'ball', 0xffda30, 0, 0.211, 0.098, 0.218, 0.221, 0.214);
  for (const s of sides) {
    part(duck, 'ball', 0xf3a023, s * 0.112, 0.104, -0.041, 0.081, 0.099, 0.206, -0.39);
    part(duck, 'ball', ink, 0.061 * s, 0.232, 0.181, 0.034, 0.038, 0.033);
  }
  part(duck, 'soft', 0xee6630, 0, 0.193, 0.214, 0.123, 0.048, 0.119);
  part(duck, 'ball', brass, 0, 0.139, -0.143, 0.127, 0.148, 0.106, -0.531);
  return duck;
}
function foam() {
  const bubbles = group();
  for (let k = 0; k < 46; k++) {
    const a = (2 * PI * k) / 46;
    const r = 0.716 + 0.21 * sin(k * 2.381);
    const u = 0.097 + 0.12 * (0.5 + 0.5 * cos(k * 8.784));
    const bead = group(bubbles, 0.546 * r * cos(a), 0.84 + 0.018 * sin(k * 8), 1.121 * r * sin(a));
    part(bead, 'ball', k % 3 ? 0xfffdf4 : 0xd9faff, 0, 0, 0, u, u * 0.863, u);
    if (k % 2 === 0)
      part(bead, 'ball', 0xfffeff, 0.149 * u, 0.226 * u, 0.147 * u, u * 0.659, 0.65 * u, 0.617 * u);
  }
  return bubbles;
}
function shower() {
  const spout = group();
  for (let i = 0; i < 36; i++) part(spout, 'ball', i % 3 ? 0xa9edf9 : 0xe9ffff, 0, 0, 0, 0.028, 0.097, 0.023);
  return spout;
}
