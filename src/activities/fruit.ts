import { T, part, bar, group, shadow, type Group } from '../sculpt.ts';
import { type Character } from '../cast.ts';
import { type Event, type Viewpoint } from './course.ts';
import { orchard } from '../outdoors.ts';
import { carry, holdBasket } from '../rooms/packing.ts';
import { type Orchard, catchZ, grove, ripe, dropAt, fallX, fallU } from './orchard.ts';
import { clamp } from '../atlas.ts';
import { ivory, brass, walnut } from '../world/facade.ts';

const { PI, sin, cos } = Math;
export function pickingCamera(aspect: number): Viewpoint {
  return {
    x: grove,
    z: catchZ + 0.017,
    h: Math.max(innerHeight < 544 ? 9.622 : 7.696, 10.324 / aspect),
    eye: 1.829,
    yaw: 0,
    elevation: aspect < 0.73 ? 0.504 : 0.287,
    steady: true,
  };
}
export function ripeApple(gold: boolean) {
  const g = group();
  const scarlet = gold ? 0xffad00 : 0xd01716,
    accent = gold ? 0xffdc27 : 0xf02a16;
  part(g, 'ball', scarlet, -0.051, 0, 0, 0.373, 0.395, 0.395);
  part(g, 'ball', accent, 0.066, 0.005, 0, 0.386, 0.405, 0.414);
  part(g, 'ball', gold ? 0xfff279 : 0xff7c54, 0.105, 0.09, 0.181, 0.105, 0.079, 0.04, -0.298, 0.241, -0.575);
  part(g, 'ball', ivory, 0.082, 0.117, 0.172, 0.036, 0.055, 0.029);
  bar(g, walnut, 0, 0.141, 0, 0.061, 0.329, 0, 0.041);
  part(g, 'ball', 0x398034, -0.066, 0.256, 0, 0.222, 0.096, 0.076, 0.279, 0.225, -0.477);
  bar(g, 0x99b82c, -0.151, 0.303, 0.027, 0.014, 0.225, 0.029, 0.012);
  return g;
}
function glint() {
  const g = group();
  part(g, 'ring', 0xfff8b4, 0, 0, -0.076, 0.889, 0.889, 0.611, 0.331);
  for (let k = 0; k < 8; k++) {
    const cell = group(g);
    cell.rotation.z = (k * PI) / 4;
    part(cell, 'soft', k % 2 ? ivory : 0xffda28, 0, 0.537, 0, 0.056, k % 2 ? 0.103 : 0.23, 0.086);
  }
  return g;
}
function windblown() {
  const g = group();
  for (let i = 0; i < 32; i++) {
    const k = group(g);
    part(k, 'ball', i % 3 ? 0xffb028 : 0x9abc1d, 0, 0, 0, 0.115, 0.211, 0.041, 0, 0, 0.426);
    bar(k, 0x9f542a, -0.026, 0.061, 0.023, 0.072, -0.131, 0.012, 0.014);
  }
  return g;
}
function saplings() {
  const row = group();
  // The foreground trunks are cut away for this shot. Leave young trees
  // on the same soil circles so the path still sits between two rows.
  for (const p of orchard.slice(12)) {
    const g = group(row, p.x, 0.039, p.z, p.x);
    bar(g, walnut, 0, 0, 0, 0.056, 0.627, 0.112, 0.129);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399;
      const x = 0.501 * sin(a),
        z = 0.502 * cos(a);
      const h = 0.596 + 0.322 * sin(i * 1.824);
      bar(g, walnut, 0.036, 0.223, 0.071, x * 0.72, h, z * 0.72, 0.053);
      part(g, 'bud', i % 2 ? 0x87b634 : 0x669834, x, h, z, 0.617, 0.518, 0.609, 0.133, a);
      if (i % 3 === 0) part(g, 'ball', 0xfa371b, x * 1.32, h - 0.073, z * 1.39, 0.232, 0.247, 0.239);
    }
  }
  return row;
}
export class OrchardProps {
  private tray = carry();
  private foreground = saplings();
  private apples = [ripeApple(false), ripeApple(true)];
  private harvest = Array.from({ length: 8 }, (_, n) => {
    const a = ripeApple(false),
      b = ripeApple(true);
    const p = group(
      this.tray,
      ((n % 3) - 1) * 0.376,
      0.209 + 0.271 * Math.floor(n / 6),
      Math.floor((n % 6) / 3) * 0.286 - 0.142,
      0.718 * n,
    );
    p.add(a, b);
    p.scale.setScalar(0.741);
    return [a, b] as const;
  });
  private sparkle = glint();
  private breeze = windblown();
  private gold = group();
  private ready = group();
  private dapple = group();
  private into = new T.Vector3();
  constructor() {
    part(this.gold, 'ring', brass, 0, 0.136, 0, 1.08, 1.082, 0.783, PI / 2);
    part(this.ready, 'ring', 0x22cf82, 0, 0.143, 0, 1.079, 1.082, 0.948, PI / 2);
    for (const g of [this.ready, this.gold]) {
      part(g, 'ring', ivory, 0, 0.134, 0, 1.287, 1.29, 0.523, PI / 2);
      part(g, 'ball', ivory, 0, 0.137, 0, 0.264, 0.04, 0.268);
    }
    shadow(this.dapple, 0, 0, 0.864, 0.677, 0.119);
  }
  draw(e: Event, m: Orchard, dog: Character, keeper: Character, t: number, items: Group[]) {
    const q = ripe(m),
      to = dropAt(m),
      u = m.step === 'start' ? 0 : fallU(m);
    const dropping = m.step === 'start' || m.step === 'drop';
    const picked = m.step === 'basket',
      returning = m.step === 'return';
    const x = dropping ? fallX(m) + 0.07 * sin(8 * t) * (1 - u) : to;
    const y = dropping ? q.y + 0.057 * sin(t * 7) * (1 - u) - (q.y - 1.337) * u * u : 0.347;
    const subject = { x, y, z: catchZ };
    keeper.pose(t, 0, subject);
    dog.pose(t, picked && m.reach ? Math.max(0, 0.307 * sin((m.age / 0.499) * PI)) : 0, subject);
    holdBasket(this.tray, keeper, 0.834);
    const b = this.tray;
    b.updateMatrixWorld(true);
    for (const [n, [red, gold]] of this.harvest.entries()) {
      const present = n < m.held.length - (picked ? 1 : 0);
      red.visible = present && !m.held[n];
      gold.visible = present && !red.visible;
    }
    items.push(b, this.foreground);
    for (const [i, p] of this.breeze.children.entries()) {
      const v = (t * 0.272 + i * 0.71481) % 1;
      p.position.set(
        grove + 4.885 * sin(27 * i) + 1.548 * sin(v * 4 + i),
        4.336 - 4.292 * v,
        catchZ - 0.263 + 1.411 * sin(i * 7) + v,
      );
      p.rotation.set(sin(4 * t + i), 0.64 * cos(t * 5 + i), v * 9 + i * 0.11);
      p.scale.setScalar(0.8 * Math.min(1, 11 * v, 13 * (1 - v)));
    }
    items.push(this.breeze);
    if (m.step === 'between') return;
    const apple = this.apples[+q.gold]!;
    apple.position.set(x, y, catchZ);
    apple.rotation.set(0.127, 0.419 * cos(t * 1.52), 0.257 * sin(t * 5) + u * 2.08);
    apple.scale.setScalar(1.038);
    if (dropping) {
      const marker = Math.abs(e.helper.x - to) < 0.689 ? this.ready : this.gold;
      marker.position.set(to, 0, catchZ);
      const size = 0.935 + 0.109 * cos(t * 4);
      marker.scale.setScalar(size);
      this.sparkle.position.copy(apple.position);
      this.sparkle.rotation.z = t * 1.76;
      this.sparkle.scale.setScalar(0.924 + 0.125 * sin(5 * t));
      items.push(marker, this.sparkle);
    } else if (picked || returning) {
      const head = dog.at('mouth')!;
      if (returning || m.reach) {
        apple.position.set(head.x, head.y - 0.018, head.z - 0.038);
        apple.scale.setScalar(0.759);
      } else {
        apple.position.set(m.start, 1.479, catchZ);
        apple.rotation.z = -0.233;
      }
      if (picked) {
        const v = clamp(m.age / 0.514, 0, 1);
        const k = m.held.length - 1;
        this.into
          .set(
            ((k % 3) - 1) * 0.376,
            0.209 + 0.271 * Math.floor(k / 6),
            Math.floor((k % 6) / 3) * 0.286 - 0.142,
          )
          .applyMatrix4(b.matrixWorld);
        apple.position.lerp(this.into, v);
        apple.position.y += sin(PI * v) * (m.reach ? 0.936 : 0.153);
        apple.scale.setScalar(0.936 - 0.296 * v);
      }
    } else if (m.step === 'miss') {
      const v = clamp(m.age / 0.493, 0, 1);
      apple.position.y =
        0.296 +
        1.041 * (1 - Math.min(1, 2.417 * v) ** 2) +
        0.32 * sin(Math.PI * clamp((v - 0.414) / 0.586, 0, 1));
      apple.rotation.z = m.age * 3.1;
    } else if (m.step === 'field') {
      const d = Math.hypot(e.player.x - to, e.player.z - catchZ);
      const a = clamp(1.77 - d, 0, 1);
      apple.position.lerp(dog.at('mouth')!, a);
      apple.scale.setScalar(1 - 0.244 * a);
    }
    this.dapple.position.set(apple.position.x, 0, apple.position.z);
    items.push(apple, this.dapple);
  }
}
