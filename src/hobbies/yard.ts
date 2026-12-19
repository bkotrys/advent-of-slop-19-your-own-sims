import { T, group, part, bar, shadow, type Group } from '../sculpt.ts';
import { Sprigs } from '../world/sprigs.ts';
import { Joinery } from '../world/joinery.ts';
import { paw, heart, ivory, mint, scarlet } from '../world/facade.ts';
import { allotment } from '../world/yard.ts';
import { pot } from '../world/housewares.ts';
import { can, grow, seedModels } from '../world/planting.ts';
import { skyAt } from '../climate.ts';
import { clamp, seeded } from '../town.ts';
import { ripe, soil, watered } from './garden.ts';
import type { Actor, Life } from '../life.ts';
import type { Character } from '../cast.ts';

const { sin, cos, PI } = Math;
const basketAt = { x: 2.387, z: 1.074 };
function basket(g: Group) {
  const r = group(g, basketAt.x, 0.014, basketAt.z, -0.29);
  const j = new Joinery();
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const c = i % 2 ? 0xa75023 : 0xc46629;
      j.block(c, 0, 0.052 + 0.094 * i, side * (0.291 + 0.018 * i), 0.851 + 0.043 * i, 0.089, 0.056);
      j.block(c, side * (0.411 + 0.021 * i), 0.052 + 0.094 * i, 0, 0.062, 0.088, 0.609 + 0.033 * i);
    }
    for (const k of [-1, 1])
      j.beam(0xe59139, [0.358 * k, 0.016, side * 0.319], [0.451 * k, 0.51, side * 0.402], 0.092, 0.042);
    j.block(0xcd7124, 0, 0.507, side * 0.383, 1.116, 0.074, 0.081);
    j.block(0xe89c54, side * 0.514, 0.507, 0, 0.091, 0.077, 0.772);
  }
  j.block(0x743c1f, 0, 0.038, 0, 0.899, 0.058, 0.667);
  j.arch(0x915027, 0, 0.538, 0, 0.527, 0.439, 0.081, 0.083);
  j.arch(0xd88644, 0, 0.541, 0, 0.551, 0.492, 0.053, 0.094);
  j.block(ivory, 0, 0.253, 0.399, 0.348, 0.227, 0.044);
  j.finish(r);
  heart(r, 0, 0.242, 0.436, 0.179, scarlet);
  shadow(r, 0, 0, 1.966, 1.31);
}
export function backyard() {
  const g = group();
  const j = new Joinery();
  const grass = new Sprigs(),
    random = seeded(751);
  const fresh = [0x639f3b, 0x6da432, 0x99b442, 0x7eaa43, 0x9cbc4e];
  const blooms = [0xffdd38, 0xfffcde, 0xffedb5, 0xeb8071, 0xefa3be, 0xbd87ce];
  j.block(0x8db348, 0, -0.071, 0, 42, 0.14, 27, 7);
  // A low hedgerow leaves room for the dog to follow the watering can.
  for (const side of [-1, 1]) {
    j.block(0xc78241, 0, 0.713 + side * 0.288, -3.978, 22, 0.171, 0.128);
    for (let i = 0; i < 20; i++) {
      const x = side * (i + 0.51) * 0.474;
      const color = i % 3 ? 0xffdea1 : 0xf9d492;
      j.block(color, x, 0.68, -3.907, 0.347, 1.326, 0.154);
      j.block(0xfde5ad, x, 1.338, -3.891, 0.297, 0.096, 0.156);
      for (const y of [0.429, 1.014]) part(g, 'ball', 0x93542e, x, y, -3.819, 0.04, 0.04, 0.024);
    }
    for (let n = 0; n < 11; n++) {
      const x = side * (n + 0.11) * 0.837;
      grass.bud(x, 0.281, -5.173, 0.862, 0.599 + random() * 0.32, 0.754, fresh[n % 3]!, 0, 0.21, 10, 7);
    }
  }
  const colors = [0xfad171, 0x19a188, 0xe05a48, 0x699dd9];
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.605,
      y = 1.169 + 0.067 * (i - 8) ** 2 * 0.12;
    j.beam(0x84613e, [x - 0.32, y + 0.021, -3.76], [x + 0.32, y - 0.016, -3.76], 0.024, 0.021);
    part(g, 'cone', colors[i % 4]!, x, y - 0.134, -3.721, 0.432, 0.301, 0.042, 0, 0, PI);
  }
  for (let i = 0; i < 177; i++) {
    const x = (random() - 0.5) * 17,
      z = (random() - 0.5) * 12;
    if (Math.abs(x) < 2.023 && z > -2.52 && z < 1.334) continue;
    const r = 0.027 + 0.052 * random();
    grass.bud(x, 0.003, z, r, 0.011, r * 0.639, 0xafbd57, 0, 0, 5, 3);
  }
  for (let i = 0; i < 3387; i++) {
    const x = (random() - 0.5) * 13,
      z = (random() - 0.5) * 11.6;
    if (Math.abs(x) < 1.74 && Math.abs(z) < 0.971) continue;
    const fringe = Math.abs(x) > 2.851 || z < -2.446 || z > 2.084;
    const angle = random() * 6.283;
    const lift = (0.24 + random() * 0.59) * (fringe ? 0.226 : 0.096);
    for (let k = 0; k < (fringe ? 5 : 3); k++)
      grass.leaf(
        x,
        -0.008,
        z,
        angle + k * 2.37,
        lift * 0.713,
        lift * (0.623 + 0.59 * random()),
        0.022,
        0.026,
        fresh[(i + k) % 5]!,
        0,
        0.054,
      );
    if (fringe && i % 19 === 0)
      grass.flower(x, 0, z, 0.234 + random() * 0.184, 0.073 + random() * 0.042, blooms[i % 6]!, angle);
  }
  for (let n = 0; n < 38; n++) {
    const x = (n - 18.5) * 0.331,
      z = -3.441 + random() * 0.325;
    grass.bud(
      x,
      0.21,
      z,
      0.36 + random() * 0.276,
      0.361 + random() * 0.25,
      0.451,
      fresh[n % 4]!,
      0,
      0.2,
      9,
      6,
    );
    for (let k = 0; k < 4; k++)
      grass.flower(
        x + cos(k) * 0.168,
        0.451,
        z + sin(k) * 0.252,
        0.189 + random() * 0.112,
        0.096,
        blooms[(n + k) % 6]!,
        k,
      );
  }
  for (let n = 0; n < 10; n++) {
    const x = (n - 4.5) * 0.51,
      z = -1.582 + 0.122 * sin(2 * n);
    const p = group(g, x, 0.019, z, 0.43 * Math.sin(n));
    part(p, 'bud', n % 2 ? 0xc2b887 : 0xd9c38b, 0, 0, 0, 0.631, 0.084, 0.746);
  }
  j.finish(g);
  g.add(grass.mesh(true));
  allotment(g);
  shadow(g, 0, 0, 5.847, 3.291, 0.021);
  pot(g, 2.573, 0, -1.974, 0.891, true, mint);
  pot(g, 2.978, 0, -1.438, 0.593, true, scarlet);
  pot(g, -2.878, 0, -0.14, 0.656, false);
  basket(g);
  // Small enamel pail, trowel, twine and a pair of wellies.
  const b = group(g, -2.511, 0, 1.216, 0.362);
  part(b, 'cup', 0x137762, 0, 0.363, 0, 0.671, 0.698, 0.671);
  part(b, 'cylinder', 0x153931, 0, 0.719, 0, 0.619, 0.023, 0.619);
  part(b, 'ring', ivory, 0, 0.727, 0, 0.738, 0.738, 0.314, PI * 0.5);
  part(b, 'ring', 0x384849, 0, 0.728, 0, 0.728, 0.691, 0.304);
  paw(b, 0, 0.426, 0.299, 0.282, 0xffc72b);
  bar(b, 0xb86a35, 0.1, 0.414, 0, 0.423, 1.059, 0, 0.103);
  part(b, 'soft', 0x85a69f, 0.486, 1.201, 0, 0.264, 0.436, 0.069, 0, 0, -0.487);
  shadow(b, 0, 0, 1.24, 1.16);
  for (const side of [-1, 1]) {
    const boot = group(g, 3.112 + side * 0.212, 0.042, 0.063, 0.169 * side - 0.46);
    part(boot, 'soft', 0xc57f23, 0, 0.074, 0.132, 0.334, 0.111, 0.577);
    part(boot, 'ball', 0xffb52c, 0, 0.156, 0.139, 0.362, 0.283, 0.566);
    part(boot, 'cup', 0xffbf22, 0, 0.353, 0, 0.429, 0.601, 0.441);
    part(boot, 'cylinder', 0x784226, 0, 0.658, 0, 0.368, 0.019, 0.368);
    part(boot, 'ring', ivory, 0, 0.646, 0, 0.458, 0.466, 0.321, PI * 0.5);
    shadow(boot, 0, 0.131, 0.732, 0.995);
  }
  return g;
}
export class Bedside {
  private shoots = seedModels();
  private picked = seedModels();
  private wet = group();
  private tool = can();
  private drops = group();
  private dust = group();
  private fireflies = group();
  private ring = group();
  private bee = group();
  private wings: Group[] = [];
  private mist = group();
  private helper = 0;
  constructor(scene: T.Scene) {
    scene.add(...this.shoots, ...this.picked);
    part(this.bee, 'ball', 0xffb120, 0, 0, 0, 0.142, 0.144, 0.217);
    for (const z of [-0.052, 0.027]) part(this.bee, 'ring', 0x563325, 0, 0, z, 0.157, 0.157, 0.291);
    part(this.bee, 'ball', 0x4d3025, 0, 0.027, 0.107, 0.144, 0.129, 0.124);
    for (const side of [-1, 1]) {
      const w = group(this.bee, 0, 0.039, -0.012);
      this.wings.push(w);
      part(w, 'ball', 0xfffce4, 0.089 * side, 0.039, 0, 0.184, 0.023, 0.091, 0, 0.252 * side);
      part(this.bee, 'ball', 0xfffaf3, 0.037 * side, 0.041, 0.161, 0.027, 0.029, 0.022);
    }
    for (let i = 0; i < 172; i++)
      part(this.mist, 'ball', i % 3 ? 0xc2ecf6 : 0xdbf8ff, 0, 0, 0, 0.009, 0.076, 0.009, 0, 0, -0.089);
    this.shoots.forEach((v, i) => {
      const q = soil(i);
      v.position.set(q.x, 0.433, q.z);
      part(this.wet, 'ball', 0x4c291e, q.x, 0.41, q.z, 0.917, 0.074, 0.612);
      const b = this.picked[i]!;
      b.position.set(basketAt.x + 0.261 * ((i % 3) - 1), 0.385, basketAt.z + (i < 3 ? -0.176 : 0.176));
      b.scale.setScalar(0.594);
    });
    for (let i = 0; i < 42; i++)
      part(this.drops, 'ball', i % 3 ? 0x9fe5ff : 0xf1fbff, 0, 0, 0, 0.016, 0.047, 0.016);
    for (let i = 0; i < 16; i++)
      part(this.dust, 'bud', i % 2 ? 0x915839 : 0x75462c, 0, 0, 0, 0.059, 0.074, 0.037);
    for (let i = 0; i < 30; i++)
      part(this.fireflies, 'bud', i % 2 ? 0xfff25e : 0xfff9bd, 0, 0, 0, 0.039, 0.096, 0.044);
    for (const c of [0xffd139, 0xfff9db]) {
      const w = c === 0xffd139 ? 1.048 : 0.967;
      part(this.ring, 'ring', c, 0, 0.472, 0, w, 0.69, 0.299, Math.PI * 0.5);
    }
  }
  draw(g: Life, items: Group[], dog: Actor, model: Character, t: number) {
    const patch = g.s.patch!,
      s = g.s;
    const n = patch.slot;
    const action = patch.work;
    const dst = soil(action?.slot ?? n);
    const u = action ? clamp(action.time / action.length, 0, 1) : 1;
    const id = action?.tool;
    const age = patch.age;
    const q = soil(n);
    const turn = t - this.helper;
    this.helper = t;
    grow(this.shoots, g);
    this.ring.position.set(q.x, 0, q.z);
    const landing = patch.beds.map((v) => (v ? Number(ripe(v, s.minutes) >= 1) : 0));
    for (const [i, v] of this.wet.children.entries()) {
      const crop = patch.beds[i];
      v.visible = !!crop && watered(crop, s.minutes) !== undefined;
      if (v.visible && action?.tool === 'water' && action.slot === i)
        v.scale.x = 0.965 * clamp(u * 1.451, 0, 1);
      else v.scale.x = 0.965;
    }
    for (const [i, v] of this.fireflies.children.entries()) {
      const slot = Math.floor(i / 5);
      v.visible = !!landing[slot];
      if (!v.visible) continue;
      const xy = soil(slot);
      const a = (i * 6.28) / 5 + 0.619 * t;
      const y = (age * 0.493 + i * 0.389) % 1;
      v.position.set(xy.x + 0.344 * sin(a), 0.53 + 0.633 * y, xy.z + 0.259 * cos(a));
      const size = 0.053 * sin(y * PI);
      v.scale.set(size, size * 2.057, size);
    }
    items.push(this.wet, this.ring, this.fireflies);
    this.picked.forEach((m, i) => {
      m.visible = patch.basket[i]! > 0;
      const fly = id === 'pick' && i === action?.crop;
      const r = fly ? u * u * (3 - 2 * u) : 1;
      const x = basketAt.x + 0.247 * ((i % 3) - 1),
        z = basketAt.z + (i < 3 ? -0.156 : 0.156);
      m.position.set(dst.x + (x - dst.x) * r, 0.434 + 1.487 * sin(PI * r), dst.z + (z - dst.z) * r);
      m.scale.setScalar(0.941 - 0.429 * r);
      m.rotation.z = (r - 1) * 1.624;
    });
    const targetX = id === 'sniff' ? dst.x : -0.79 + sin(t * 0.541) * 0.42;
    const delta = targetX - dog.x;
    const dt = clamp(turn, 0, 0.098);
    const speed = Math.min(3.21, Math.abs(delta) * 6.418);
    dog.x += Math.sign(delta) * Math.min(Math.abs(delta), speed * dt);
    dog.z = -1.826 + 0.269 * (id === 'sniff' ? sin(PI * u) : 0);
    dog.move = speed > 0.483 ? speed : 0;
    dog.stride += dog.move * dt * 4;
    dog.pose = dog.move ? 'walk' : id === 'sniff' ? 'sniff' : id === 'pick' ? 'bark' : 'idle';
    dog.invite = dog.pose === 'idle' ? 'sit' : undefined;
    dog.yaw = dog.move ? Math.sign(delta) * 1.149 : Math.atan2(dst.x - dog.x, dst.z - dog.z) * 0.46;
    const showBee = g.s.patch!.beds.some((b, i) => !!b && [0, 2, 5].includes(b.crop) && landing[i]);
    const sky = skyAt(s.minutes);
    const flying = showBee && sky.day > 0.243 && sky.shower < 0.23;
    if (flying) {
      const theta = 0.896 * t;
      this.bee.position.set(
        sin(theta) * 1.356,
        0.982 + 0.179 * sin(3.1 * t) + 0.18 * cos(t),
        1.241 + 0.242 * sin(2 * theta),
      );
      this.bee.rotation.set(
        0.138 * sin(t * 3),
        Math.atan2(1.356 * cos(theta), 0.484 * cos(2 * theta)),
        0.138 * sin(2 * theta),
      );
      for (const [i, w] of this.wings.entries()) w.rotation.z = (i ? -1 : 1) * (0.438 + 0.558 * cos(54 * t));
      items.push(this.bee);
    }
    const rain = sky.shower;
    if (rain > 0.01) {
      this.mist.children.forEach((v, i) => {
        const h = 3.71 * (1 - ((0.827 * t + i * 0.137) % 1));
        v.position.set(
          7.451 * (((i * 0.81347) % 1) - 0.5) + 0.086 * h,
          h,
          (((i * 0.584716) % 1) - 0.5) * 8.251,
        );
        v.visible = i < 172 * rain;
      });
      items.push(this.mist);
    }
    model.pose(
      t,
      0,
      flying && !id && Math.sin(t * 0.967) > 0.154
        ? this.bee.position
        : { x: dst.x, y: id === 'pick' ? 1.176 : 0.593, z: dst.z },
    );
    if (id === 'water') {
      const tilt = 0.302 + 0.809 * sin(PI * u);
      this.tool.position.set(dst.x + 0.897, dst.x === 0 ? 1.393 : 1.284, dst.z + 0.291);
      this.tool.rotation.set(tilt, -1.94, 0.063, 'YXZ');
      this.tool.scale.setScalar(0.83 + 0.151 * sin(PI * u));
      const start = this.tool.localToWorld(new T.Vector3(0, 0.387, 0.911));
      for (const [k, v] of this.drops.children.entries()) {
        const q = (t * 2.76 + k * 0.299) % 1;
        const a = k * 2.3999 + t * 2;
        v.position.set(
          start.x + (dst.x + 0.307 * cos(a) - start.x) * q,
          start.y + (0.46 - start.y) * q * q,
          start.z + (dst.z + 0.227 * sin(a) - start.z) * q,
        );
        v.visible = u > 0.023 + 0.187 * q && u < 0.771 + 0.201 * q;
      }
      items.push(this.drops);
    } else {
      this.tool.position.set(-2.342, 0.296, -0.641);
      this.tool.rotation.set(0, -0.743, 0.003, 'YXZ');
      this.tool.scale.setScalar(1.151);
    }
    items.push(this.tool);
    if (id === 'seed' || id === 'pick' || id === 'sniff') {
      for (const [k, v] of this.dust.children.entries()) {
        const x = clamp(u * 1.741 - (k % 4) * 0.117, 0, 1);
        v.position.set(
          dst.x + x * 0.331 * cos(k * 8.637),
          0.45 + 0.373 * sin(x * PI),
          dst.z + x * 0.284 * sin(k * 8.637),
        );
        v.rotation.z = k + 4 * u;
        v.visible = x > 0 && x < 1;
      }
      items.push(this.dust);
    }
  }
}
