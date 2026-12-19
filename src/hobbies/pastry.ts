import { T, group, part, bar, shadow, type Group } from '../sculpt.ts';
import { paw, brass, scarlet, mint, ivory, walnut } from '../world/facade.ts';
import { tint } from '../world/joinery.ts';
import { seeded } from '../town.ts';
import { clamp } from '../atlas.ts';
import type { Actor, Life } from '../life.ts';
import type { Character } from '../cast.ts';
import { recipes, tins, extras, type Cookbook } from './bakery.ts';
import { biscuit } from './biscuit.ts';

const { PI, cos, sin } = Math;
const milk = 0xfffae7;
function hoop(root: Group, c: number, y: number, d: number, h: number) {
  return part(root, 'ring', c, 0, y, 0, d, d, h, PI / 2);
}
function enamel(c: number) {
  const node = group();
  shadow(node, 0, 0, 2.685, 2.472, 0.002);
  part(node, 'cylinder', tint(c, 0.67), 0, 0.045, 0, 1.219, 0.09, 1.219);
  part(node, 'cup', c, 0, 0.309, 0, 1.976, 0.529, 1.976);
  part(node, 'cylinder', milk, 0, 0.577, 0, 1.965, 0.022, 1.965);
  hoop(node, ivory, 0.574, 2.093, 0.762);
  hoop(node, c, 0.611, 2.139, 0.416);
  hoop(node, brass, 0.634, 2.021, 0.186);
  for (let i = 0; i < 22; i++) {
    const angle = (i * 2 * PI) / 22;
    const n = group(node, 0.846 * sin(angle), 0.285, 0.846 * cos(angle), angle);
    n.rotation.x = 0.446;
    part(n, 'ball', ivory, 0, 0, 0, 0.121, 0.136, 0.047);
  }
  for (const s of [-1, 1]) {
    part(node, 'ring', c, s * 1.012, 0.454, 0, 0.571, 0.491, 0.869, PI / 2);
    part(node, 'soft', c, s * 0.913, 0.495, 0, 0.157, 0.18, 0.323);
  }
  return node;
}
function spoon() {
  const node = group();
  part(node, 'ball', 0xbd6434, 0, -0.013, 0, 0.271, 0.199, 0.429);
  part(node, 'ball', 0xf3bd6c, 0, 0.061, 0, 0.216, 0.114, 0.362);
  bar(node, 0xb96525, 0, 0.022, 0, 0, 0.659, -0.545, 0.092);
  bar(node, scarlet, 0, 0.647, -0.531, 0, 0.961, -0.801, 0.123);
  bar(node, brass, 0, 0.612, -0.503, 0, 0.665, -0.552, 0.124);
  part(node, 'ball', scarlet, 0, 0.96, -0.798, 0.126, 0.118, 0.121);
  part(node, 'ring', brass, 0, 0.994, -0.846, 0.102, 0.136, 0.179, 0, 0, 0);
  return node;
}
function plate() {
  const node = group();
  shadow(node, 0, 0, 3.376, 2.749, 0.004);
  part(node, 'cup', mint, 0, 0.076, 0, 2.463, 0.151, 2.463);
  part(node, 'cup', milk, 0, 0.155, 0, 2.56, 0.063, 2.56);
  hoop(node, 0x71b4a1, 0.181, 2.715, 0.594);
  hoop(node, brass, 0.21, 2.787, 0.247);
  hoop(node, 0x3e987a, 0.191, 2.347, 0.13);
  for (let i = 0; i < 25; i++) {
    const a = (PI * 2 * i) / 25;
    part(node, 'ball', milk, sin(a) * 1.194, 0.217, cos(a) * 1.194, 0.053, 0.029, 0.054);
  }
  return node;
}
function roller() {
  const n = group();
  part(n, 'cylinder', 0xf5c081, 0, 0, 0, 0.441, 2.336, 0.441, 0, 0, PI / 2);
  for (const s of [-1, 1]) {
    part(n, 'cylinder', walnut, s * 1.161, 0, 0, 0.411, 0.079, 0.411, 0, 0, PI / 2);
    part(n, 'cylinder', 0xd88d46, s * 1.243, 0, 0, 0.184, 0.146, 0.184, 0, 0, PI / 2);
    part(n, 'ball', scarlet, s * 1.516, 0, 0, 0.509, 0.219, 0.219);
    for (const a of [1.315, 1.647])
      part(n, 'cylinder', brass, s * a, 0, 0, 0.219, 0.028, 0.219, 0, 0, PI / 2);
    for (const d of [1, 1.09]) part(n, 'cylinder', 0xb95428, s * d, 0, 0, 0.448, 0.025, 0.448, 0, 0, PI / 2);
  }
  for (let i = 0; i < 13; i++) {
    const a = (PI * 2 * i) / 13;
    part(
      n,
      'soft',
      i % 3 ? 0xe7a25b : 0xf9cd8c,
      0.141 * sin(i * 1.69),
      0.216 * sin(a),
      0.216 * cos(a),
      1.324 + 0.319 * cos(i * 4.76),
      0.018,
      0.027,
      -a,
    );
  }
  for (let i = 0; i < 4; i++) {
    const p = paw(n, (i - 1.5) * 0.406, 0, 0.218, 0.204, 0xb8632f);
    p.rotation.z = i * 0.443;
  }
  return n;
}
function dough(recipe: number) {
  const n = group(),
    b = recipes[recipe]!;
  part(n, 'soft', tint(b.dough, 0.829), 0, 0.023, 0, 2.622, 0.099, 1.701);
  part(n, 'soft', b.dough, 0, 0.065, 0, 2.597, 0.065, 1.682);
  for (let i = 0; i < 42; i++) {
    const a = (PI * 2 * i) / 42;
    const x = Math.sign(cos(a)) * Math.pow(Math.abs(cos(a)), 0.476) * 1.193;
    const z = Math.sign(sin(a)) * Math.pow(Math.abs(sin(a)), 0.462) * 0.741;
    part(
      n,
      'ball',
      b.dough,
      x,
      0.047,
      z,
      0.242 + 0.066 * sin(i * 2.39),
      0.104,
      0.244 + 0.016 * cos(i * 1.463),
    );
  }
  const r = seeded(593);
  for (let i = 0; i < 165; i++) {
    const x = (r() - 0.5) * 2.427,
      z = (r() - 0.5) * 1.513;
    part(
      n,
      'bud',
      i % 2 ? tint(b.glaze, 0.874) : 0xffde9d,
      x,
      0.098,
      z,
      0.017 + 0.024 * r(),
      0.011,
      0.019,
      0,
      PI * r(),
    );
  }
  return n;
}
function guide() {
  const node = group();
  part(node, 'cylinder', 0xb46a32, 0, -0.006, 0, 0.636, 0.021, 0.636);
  part(node, 'cylinder', 0xe8a95c, 0, 0.008, 0, 0.586, 0.018, 0.586);
  for (let i = 0; i < 13; i++) {
    const a = (2 * PI * i) / 13;
    part(node, 'soft', milk, 0.309 * sin(a), 0.023, 0.309 * cos(a), 0.087, 0.021, 0.026, 0, a);
  }
  for (const s of [0, 1]) part(node, 'soft', milk, 0, 0.03, 0, 0.219, 0.036, 0.054, 0, (s * PI) / 2);
  return node;
}
function tin() {
  const node = group();
  shadow(node, 0, 0, 4.216, 3.301, 0.006);
  part(node, 'soft', 0x1e2b33, 0, 0.044, 0, 2.994, 0.098, 2.129);
  part(node, 'soft', 0x52636c, 0, 0.101, 0, 3.014, 0.042, 2.141);
  part(node, 'soft', 0x263e48, 0, 0.125, 0, 2.895, 0.019, 2.023);
  part(node, 'soft', 0xf9e4b7, 0, 0.136, 0, 2.685, 0.019, 1.865);
  for (const s of [-1, 1]) {
    part(node, 'soft', 0x43616b, 0, 0.171, s * 1.023, 2.992, 0.166, 0.083);
    part(node, 'soft', 0x43616b, s * 1.443, 0.171, 0, 0.083, 0.166, 2.051);
    part(node, 'soft', scarlet, s * 1.655, 0.147, 0, 0.417, 0.153, 0.855);
    part(node, 'soft', 0x9b4432, s * 1.663, 0.224, 0, 0.192, 0.019, 0.443);
    for (const t of [-1, 1]) part(node, 'cylinder', brass, s * 1.619, 0.232, 0.321 * t, 0.071, 0.025, 0.072);
  }
  return node;
}
function rack() {
  const n = group();
  part(n, 'soft', 0x252127, 0, 0.037, 0, 4.443, 0.127, 2.77);
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * 0.284;
    bar(n, 0xc0ad9b, x, 0.149, -1.281, x, 0.149, 1.281, 0.061);
  }
  for (const v of [-1, 1]) {
    part(n, 'soft', 0xb34b36, v * 2.159, 0.176, 0, 0.206, 0.42, 2.844);
    part(n, 'soft', 0xef7849, 0, 0.194, v * 1.381, 4.439, 0.396, 0.125);
    part(n, 'soft', 0x662e26, 0, 0.396, v * 1.359, 4.317, 0.026, 0.097);
    for (const s of [-1, 1]) {
      part(n, 'soft', 0xff9926, v * 1.979, 0.233, s * 0.634, 0.063, 0.17, 1.171);
      part(n, 'soft', 0xffde91, v * 1.957, 0.287, s * 0.634, 0.046, 0.09, 1.146);
    }
  }
  return n;
}
function mash(recipe: number) {
  const node = group();
  const b = recipes[recipe]!,
    r = seeded(673);
  part(node, 'ball', recipe === 4 ? 0x96dded : b.glaze, 0, 0.61, 0, 1.613, 0.126, 1.612);
  for (let i = 0; i < 64; i++) {
    const a = 2.399 * i,
      d = 0.718 * Math.sqrt(r());
    const c =
      recipe === 3
        ? [0xf37037, 0xf5b33d, 0xc53e3d][i % 3]!
        : recipe === 4
          ? 0xcffaff
          : i % 2
            ? b.glaze
            : b.dough;
    part(
      node,
      'ball',
      c,
      d * cos(a),
      0.651 - d * d * 0.059,
      d * sin(a),
      0.12 + r() * 0.099,
      recipe === 4 ? 0.021 : 0.128,
      0.124,
      0,
      a,
    );
  }
  return node;
}
function flakes() {
  const n = group(),
    r = seeded(849);
  part(n, 'ball', 0xe2a752, 0, 0.616, 0, 1.559, 0.175, 1.558);
  for (let i = 0; i < 209; i++) {
    const a = 2.399 * i,
      d = 0.751 * Math.sqrt(r());
    part(
      n,
      'bud',
      [0xedac50, 0xffd996, 0xd58432, ivory][i % 4]!,
      d * cos(a),
      0.733 - d * d * 0.11 + r() * 0.029,
      d * sin(a),
      0.063 + r() * 0.073,
      0.041,
      0.067,
      0,
      a * 3.189,
    );
  }
  return n;
}
function swirl(recipe: number) {
  const node = group();
  const b = recipes[recipe]!;
  part(node, 'ball', b.dough, 0, 0.627, 0, 1.672, 0.257, 1.672);
  for (let i = 0; i < 47; i++) {
    const a = (i / 47) * 4 * PI,
      d = 0.173 + (0.546 * i) / 47;
    const x = cos(a) * d,
      z = sin(a) * d;
    part(node, 'ball', i % 2 ? 0xffdda2 : b.glaze, x, 0.754 - 0.094 * d * d, z, 0.121, 0.046, 0.078, 0, -a);
  }
  return node;
}
function garnish(recipe: number, index: number) {
  const r = group();
  const carrot = recipe === 0 || (recipe === 3 && index === 0);
  const berry = recipe === 1 || (recipe === 3 && index === 1);
  const squash = recipe === 2 || (recipe === 3 && index === 2);
  if (carrot) {
    part(r, 'cone', 0xf68023, 0, 0, 0, 0.263, 0.739, 0.26, PI * 0.48, 0);
    part(r, 'ball', 0xf7921d, 0, 0, -0.326, 0.269, 0.224, 0.269);
    for (const s of [-1, 0, 1])
      part(r, 'bud', s ? 0x4e9a47 : 0x93bd32, s * 0.095, 0.032, -0.501, 0.118, 0.114, 0.359, 0, -s * 0.44);
  } else if (berry) {
    part(r, 'ball', 0xd73d3d, 0, 0, -0.038, 0.38, 0.34, 0.363);
    part(r, 'cone', 0xed4e39, 0, 0, 0.134, 0.359, 0.381, 0.357, PI / 2);
    for (let i = 0; i < 4; i++)
      part(r, 'bud', 0x6da534, 0.066 * cos(i * 1.57), 0.086, -0.175, 0.32, 0.13, 0.117, 0, i * 0.879);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39,
        d = 0.153 * Math.sqrt((i + 0.5) / 12);
      part(r, 'bud', 0xffc258, d * cos(a), 0.167 - 0.089 * d, d * sin(a) + 0.03, 0.026, 0.028, 0.044);
    }
  } else if (squash) {
    for (let i = 0; i < 9; i++) {
      const a = (i * 2 * PI) / 9;
      part(r, 'ball', i % 2 ? 0xee7023 : 0xf78626, 0.125 * cos(a), 0, 0.125 * sin(a), 0.234, 0.384, 0.229);
    }
    bar(r, 0x65943e, 0, 0.117, 0, 0.076, 0.323, 0, 0.087);
  } else
    for (let i = 0; i < 3; i++) {
      const n = group(r, (i - 1) * 0.063, 0, 0);
      n.rotation.y = (i - 1) * 0.325;
      bar(n, 0xc88b33, 0, 0, -0.363, 0, 0, 0.39, 0.021);
      for (let q = 0; q < 7; q++)
        part(
          n,
          'bud',
          q % 2 ? 0xffcc66 : 0xea983b,
          0.036 * (q % 2 ? 1 : -1),
          0,
          -0.262 + 0.062 * q,
          0.087,
          0.085,
          0.142,
          0,
          q % 2 ? -0.565 : 0.565,
        );
    }
  return r;
}
type Piece = { code: number; node: Group };
export class PastryStudio {
  private stool = group();
  private warmth = new T.PointLight(0xff7c23, 0, 4.73, 1.421);
  private bowl = enamel(mint);
  private bowls = [enamel(0xcd5a39), enamel(0xd2912b)];
  private oats = flakes();
  private scoop = spoon();
  private dish = plate();
  private sheet = tin();
  private oven = rack();
  private pin = roller();
  private dots = tins.map(() => guide());
  private cookie: Piece[] = [];
  private recipe = -1;
  private puree = group();
  private dough = group();
  private mixed = group();
  private fruits: Group[] = [];
  private drops = group();
  private steam = group();
  private spin = 0;
  private target = 0;
  private last = 0;
  private previousStep = '';
  constructor(scene: T.Scene) {
    scene.add(this.warmth);
    part(this.stool, 'cylinder', walnut, 0, -0.116, 0, 1.375, 0.211, 1.375);
    part(this.stool, 'cylinder', 0xd99851, 0, -0.041, 0, 1.416, 0.081, 1.416);
    part(this.stool, 'cylinder', 0xbb523a, 0, 0.014, 0, 1.281, 0.049, 1.281);
    hoop(this.stool, ivory, 0.046, 1.34, 0.192);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        bar(this.stool, walnut, i * 0.32, -0.194, j * 0.32, i * 0.49, -1.51, j * 0.49, 0.167);
    this.oven.scale.set(0.864, 1, 0.892);
    for (let i = 0; i < 32; i++) {
      part(this.drops, 'bud', i % 2 ? ivory : brass, 0, 0, 0, 0.063, 0.029, 0.041);
      part(this.steam, 'ball', 0xffda73, 0, 0, 0, 0.025, 0.038, 0.023);
    }
  }
  private piece(i: number, which: number, flavor: number) {
    const code = which * 10 + flavor;
    if (this.cookie[i]?.code !== code) this.cookie[i] = { code, node: biscuit(which, flavor) };
    return this.cookie[i]!.node;
  }
  private choose(items: Group[], t: number) {
    const a = sin(t * 0.571) * 0.064;
    this.dish.position.set(0, 0.121, 0.043);
    this.dish.scale.set(1.09, 1, 0.913);
    items.push(this.dish);
    for (let i = 0; i < 3; i++) {
      const p = this.piece(i, i, this.recipe);
      const x = [-0.522, 0.491, 0.049][i]!,
        z = [-0.307, -0.278, 0.393][i]!;
      p.position.set(x * cos(a) + z * sin(a), 0.309, z * cos(a) - x * sin(a) + 0.045);
      p.scale.setScalar(1.167);
      p.rotation.set(0, a + [-0.416, -0.167, 0.274][i]!, 0);
      items.push(p);
      const fruit = this.fruits[i]!;
      fruit.position.set(1.854 + 0.361 * sin(2.181 * i), 0.179, 0.093 + 0.49 * i);
      fruit.rotation.set(0.01, 0.864 * i - 0.501, 0);
      items.push(fruit);
    }
    this.pin.scale.setScalar(0.817);
    this.pin.rotation.set(-1.372, -1.342, 0, 'YXZ');
    this.pin.position.set(-1.932, 0.239, 0.55);
    items.push(this.pin);
  }
  private mix(items: Group[], k: Cookbook) {
    this.bowl.position.set(0, 0.127, 0);
    items.push(this.bowl);
    for (const [id, p] of extras.entries()) {
      const bowl = this.bowls[id]!,
        ingredient = id === 0 ? this.oats : this.puree;
      const added = k.added.includes(id);
      const u =
        added && k.step === 'add' && id === k.last?.id ? clamp((k.age - k.last.time) / 0.537, 0, 1) : 1;
      const swing = sin(PI * u);
      bowl.position.set(p.x * (1 - 0.513 * swing), 0.131 + swing * 1.126, p.z - 0.189 * swing);
      bowl.rotation.z = Math.sign(p.x) * 1.67 * swing;
      bowl.scale.setScalar(0.407);
      items.push(bowl);
      if (u < 1 && u > 0.197) {
        const c = id === 0 ? 0xffcd7e : k.recipe === 4 ? 0x8acfe3 : recipes[k.recipe]!.glaze;
        this.drops.children.forEach((v, i) => {
          const a = (i * 0.217 + u * 3.48) % 1;
          v.visible = u < 0.796 && a < (u - 0.197) * 5;
          v.userData.ink = c;
          v.position.set(
            bowl.position.x * 0.824 * (1 - a) + 0.177 * cos(i * 2.39),
            0.782 + (0.54 - a * a * 0.485) * swing,
            0.216 * sin(i * 2.39),
          );
          v.rotation.y = i * 1.5 + 3 * a;
        });
        items.push(this.drops);
      }
      if (!added || u < 0.36) {
        ingredient.position.copy(bowl.position);
        ingredient.rotation.z = bowl.rotation.z;
        ingredient.scale.setScalar(0.407);
        items.push(ingredient);
      } else if (k.mix < 0.916) {
        ingredient.rotation.set(0, -this.spin, 0);
        const progress = clamp((u - 0.321) * 3, 0, 1);
        const scale = (k.added.length === 1 ? 0.896 : 0.643) * (1 - 0.756 * k.mix) * progress;
        ingredient.position.set(
          (id ? 0.383 : -0.383) * cos(this.spin),
          0.149 + 0.066 * k.mix,
          (id ? 0.383 : -0.383) * sin(this.spin),
        );
        if (k.added.length === 1) ingredient.position.set(0, 0.141, 0);
        ingredient.scale.set(scale, 1, scale);
        items.push(ingredient);
      }
    }
    if (k.step === 'stir') {
      this.mixed.position.set(0, 0.123, 0);
      this.mixed.scale.set(1, 0.944, 1);
      this.mixed.rotation.y = -this.spin;
      items.push(this.mixed);
      this.scoop.position.set(0.521 * cos(this.spin), 0.812, 0.521 * sin(this.spin));
      this.scoop.rotation.set(-0.083, 0.646 * sin(this.spin) - 0.562, -0.243 * cos(this.spin) - 0.242);
      items.push(this.scoop);
    }
  }
  private batch(k: Cookbook, t: number, items: Group[]) {
    const shaping = k.step === 'cut';
    const hot = k.step === 'bake';
    const plated = k.step === 'serve';
    const rise = hot ? 0.098 + 0.117 * (1 - clamp(k.elapsed * 2, 0, 1)) ** 2 : 0;
    if (shaping || k.step === 'roll') {
      const amt = shaping ? 1 : k.roll;
      this.dough.position.set(0, 0.124, 0.006);
      this.dough.scale.set(0.433 + 0.567 * amt, 2.569 - 1.569 * amt, 0.488 + 0.512 * amt);
      items.push(this.dough);
      if (k.step === 'roll') {
        this.pin.position.set(0, 0.586 - 0.15 * amt, this.target);
        this.pin.scale.setScalar(1);
        this.pin.rotation.set(this.target * 4.554, 0, 0);
        items.push(this.pin);
        return;
      }
    } else {
      this.sheet.position.set(0, 0.122 + rise, 0);
      items.push(this.sheet);
      if (hot) {
        this.oven.position.set(0, 0.083, 0);
        items.push(this.oven);
      }
      if (hot || (plated && k.elapsed < 1.132)) {
        this.steam.children.forEach((v, i) => {
          const a = (t * 0.893 + i * 0.217) % 1;
          const p = tins[i % 6]!;
          const s = 0.008 + 0.041 * sin(a * PI);
          v.position.set(
            p.x + 0.316 * cos(i * 2.71 + a * 0.941),
            0.49 + a * 0.762,
            p.z + 0.242 * sin(i * 2.71 + 0.97 * a),
          );
          v.scale.set(s, s * 1.651, s);
          v.visible = hot ? i < 6 + 24 * k.heat : i < 32 * (1 - k.elapsed);
        });
        items.push(this.steam);
      }
    }
    for (const [i, p] of tins.entries()) {
      const id = k.pieces[i]!;
      if (id < 0) {
        if (shaping) {
          const dot = this.dots[i]!;
          dot.position.set(p.x, 0.227, p.z);
          const pulse = 1 + 0.026 * sin(t * 4.793 + i * 0.7);
          dot.scale.set(pulse, 1, pulse);
          items.push(dot);
        }
        continue;
      }
      const pressed = shaping && k.last?.id === i ? clamp((k.age - k.last.time) / 0.417, 0, 1) : 1;
      const bounce = sin(PI * pressed);
      const o = this.piece(i, id, k.recipe);
      o.position.set(p.x, (shaping ? 0.226 : 0.273 + rise) + 0.127 * bounce, p.z);
      const sf = (shaping ? 0.883 : hot ? 0.883 + 0.117 * k.heat : 1) + 0.103 * bounce;
      o.scale.set(sf, shaping ? 0.633 + 0.312 * bounce : hot ? 0.633 + 0.517 * k.heat : 1.15, sf);
      o.rotation.set(0, 0.037 * sin(i * 9.671), -0.181 * bounce);
      items.push(o);
    }
  }
  draw(g: Life, items: Group[], a: Actor, model: Character, t: number) {
    const k = g.s.kitchen!;
    if (k.recipe !== this.recipe) {
      this.recipe = k.recipe;
      this.puree = mash(k.recipe);
      this.dough = dough(k.recipe);
      this.mixed = swirl(k.recipe);
      this.fruits = [0, 1, 2].map((n) => garnish(k.recipe, n));
    }
    const dt = clamp(t - this.last, 0, 0.16);
    this.last = t;
    if (k.step !== this.previousStep) {
      this.previousStep = k.step;
      this.spin = k.turn;
      this.target = k.pin;
    }
    this.spin += (k.turn - this.spin) * (1 - Math.exp(-dt * 12.193));
    this.target += (k.pin - this.target) * (1 - Math.exp(-dt * 13.723));
    const hot = k.step === 'bake',
      done = k.step === 'serve';
    this.warmth.position.set(0, 1.497, 0.261);
    this.warmth.intensity = hot ? 3.06 + sin(t * 12) * 0.131 + k.heat * 3.712 : 0;
    if (k.step === 'choose') this.choose(items, t);
    else if (k.step === 'add' || k.step === 'stir') this.mix(items, k);
    else this.batch(k, t, items);
    const x =
      k.step === 'stir'
        ? 0.481 * cos(this.spin)
        : k.step === 'cut' && k.last
          ? tins[k.last.id]!.x
          : 0.402 * sin(t * 0.71);
    a.x = -0.672;
    a.z = -2.008;
    a.yaw = 0.227 + x * 0.131;
    a.pose = done && k.elapsed < 0.746 ? 'bark' : 'idle';
    a.invite = 'sit';
    model.pose(t, 0, { x, y: done ? 1.981 : 0.97, z: 0 });
    const eyes = model.at('gaze')!;
    model.root.scale.multiplyScalar(1.11);
    model.root.position.y += 0.493 - eyes.y * 1.11;
    this.stool.position.set(a.x, model.root.position.y - 0.076, a.z);
    model.root.position.y += 0.012 * sin(3.315 * t) + (done ? 0.046 * Math.abs(sin(5 * t)) : 0);
    items.push(this.stool);
  }
}
