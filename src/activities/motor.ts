import type { Character } from '../cast.ts';
import { group, part, bar, shadow, type Group } from '../sculpt.ts';
import { brass, ivory, paw, sides, scarlet } from '../world/facade.ts';
import { clamp } from '../atlas.ts';
import type { Viewpoint } from './course.ts';
import { type Regatta, ahead, buoy, turnAt, gateAngle, gates, gateWidth } from './regatta.ts';
const { sin, cos, PI } = Math;
const navy = 0x143457;
function cruiser() {
  const g = group();
  part(g, 'ball', navy, 0, 0.26, 0.061, 2.273, 1.368, 4.967);
  part(g, 'soft', 0xe84a29, 0, 0.471, -0.327, 2.127, 0.629, 3.713);
  part(g, 'ball', scarlet, 0, 0.465, 0.692, 2.173, 0.735, 3.984);
  part(g, 'ball', ivory, 0, 0.765, 0.753, 2.158, 0.183, 3.894);
  part(g, 'ball', 0xc58b49, 0, 0.826, 0.763, 1.98, 0.115, 3.66);
  part(g, 'soft', ivory, 0, 0.741, -0.633, 2.217, 0.203, 3.327);
  part(g, 'soft', 0xb97437, 0, 0.819, -0.652, 1.934, 0.095, 3.081);
  for (let i = 0; i < 8; i++) {
    part(g, 'soft', i % 2 ? 0xd29352 : 0xd9a364, (i - 3.5) * 0.212, 0.869, -0.346, 0.197, 0.038, 3.582);
  }
  for (const s of sides) {
    for (let i = 0; i < 5; i++)
      bar(g, navy, s * 0.99, 0.812, -1.993 + 0.788 * i, s * 1.044, 1.086, -1.964 + 0.791 * i, 0.058);
    bar(g, ivory, s * 1.046, 1.097, -2.059, s * 1.046, 1.097, 1.269, 0.093);
    bar(g, ivory, s * 1.046, 1.097, 1.269, s * 0.457, 1.122, 2.223, 0.087);
    bar(g, navy, s * 0.395, 0.837, 2.167, s * 0.466, 1.1, 2.231, 0.043);
    part(g, 'ball', s > 0 ? 0xfd3817 : 0x50f6b6, s * 0.962, 1.144, 1.192, 0.191, 0.175, 0.273);
    part(g, 'ring', scarlet, s * 1.149, 0.791, -1.301, 0.792, 0.792, 1.25, 0, PI / 2);
    for (let i = 0; i < 4; i++)
      part(
        g,
        'soft',
        ivory,
        s * 1.156,
        0.791 + sin(i * PI * 0.5) * 0.346,
        -1.301 + 0.346 * cos(i * PI * 0.5),
        0.126,
        0.133,
        0.137,
      );
  }
  bar(g, ivory, -0.457, 1.122, 2.223, 0.457, 1.122, 2.223, 0.087);
  const engine = group(g, 0, 0.811, -2.269);
  part(engine, 'soft', navy, 0, 0.103, -0.183, 0.604, 0.774, 0.532);
  part(engine, 'soft', 0x375273, 0, -0.377, -0.269, 0.379, 0.891, 0.267);
  part(engine, 'soft', scarlet, 0, 0.149, -0.211, 0.629, 0.131, 0.547);

  part(g, 'soft', navy, 0.361, 1.321, -0.136, 0.866, 0.896, 0.357, 0.043);
  part(g, 'soft', ivory, 0.361, 1.651, -0.14, 0.877, 0.1, 0.378, 0.043);
  part(g, 'soft', 0x2da4b7, 0.361, 1.897, 0.013, 0.838, 0.321, 0.058, 0.191);
  bar(g, navy, 0.361, 1.59, -0.121, 0.361, 1.993, -0.359, 0.091);
  part(g, 'soft', 0x234367, 0, 1.042, -1.834, 1.665, 0.369, 0.217);
  paw(g, 0, 1.026, -1.971, 0.353, ivory);
  shadow(g, 0.364, -0.974, 1.063, 0.914, 0.898);
  shadow(g, -0.323, 1.117, 1.033, 1.8, 0.889);
  return g;
}
function gate() {
  const g = group();
  const flags = sides.map((s) => {
    const f = group(g, s * gateWidth, 0, 0);
    const c = s < 0 ? 0x2dd886 : scarlet;
    part(f, 'cylinder', c, 0, 0.547, 0, 0.629, 1.184, 0.629);
    part(f, 'cylinder', ivory, 0, 0.899, 0, 0.641, 0.277, 0.641);
    part(f, 'ring', ivory, 0, 0.251, 0, 1.116, 1.118, 1.023, PI * 0.5);
    bar(f, navy, 0, 1.116, 0, 0, 2.937, 0, 0.067);
    part(f, 'ball', brass, 0, 2.946, 0, 0.193, 0.193, 0.193);
    const flag = group(f, 0, 2.395, 0);
    part(flag, 'soft', c, -s * 0.408, 0, 0, 0.824, 0.719, 0.072);
    paw(flag, -s * 0.418, 0, -0.07, 0.465, ivory);
    return f;
  });
  const dots = group(g, 0, 0.401, 0);
  for (let i = 0; i < 12; i++) part(dots, 'soft', ivory, (i - 5.5) * 0.397, 0, 0, 0.278, 0.068, 0.121);
  const star = group(g, 0, 1.55, 0);
  part(star, 'cylinder', brass, 0, 0, 0, 0.859, 0.179, 0.859, PI / 2);
  part(star, 'cylinder', 0xffdc50, 0, 0, 0, 0.733, 0.191, 0.733, PI / 2);
  paw(star, 0, 0, -0.108, 0.613, 0x964821);
  return { g, dots, flags, star };
}
function dolphin() {
  const g = group(),
    blue = 0x5086aa;
  part(g, 'ball', blue, 0, 0, 0.209, 0.676, 0.749, 1.655);
  part(g, 'ball', 0xc4e6f4, 0, -0.137, 0.281, 0.631, 0.575, 1.546);
  part(g, 'ball', blue, 0, -0.092, 1.108, 0.247, 0.165, 0.652);
  part(g, 'ball', 0xe2f3ff, 0, -0.144, 1.165, 0.201, 0.102, 0.557);
  part(g, 'cone', blue, 0, 0.383, -0.046, 0.373, 0.743, 0.482, -0.419);
  part(g, 'cone', blue, 0, 0, -0.616, 0.59, 1.672, 0.582, -PI * 0.5);
  for (const s of sides) {
    part(g, 'ball', navy, 0.247 * s, 0.064, 0.684, 0.081, 0.078, 0.073);
    part(g, 'ball', blue, 0.301 * s, -0.144, 0.219, 0.245, 0.144, 0.737, -0.379, -s * 0.684);
    part(g, 'ball', blue, 0.285 * s, 0, -1.276, 0.817, 0.091, 0.304, 0, s * 0.532);
  }
  return g;
}
export function raceCamera(m: Regatta, aspect: number): Viewpoint {
  const tall = aspect < 0.867;

  const phase =
    m.step === 'ready'
      ? 0
      : m.step === 'finished'
        ? clamp(1 - m.age * 0.644, 0, 1)
        : clamp(m.age / 0.87, 0, 1);
  const k = phase * phase * (3 - 2 * phase);
  const p = buoy(m.angle, m.lane * (1 - k));
  const f = ahead(m.angle);
  const h = Math.max(tall ? 25.262 : innerHeight < 480 ? 16.439 : 13.882, 17.989 / aspect);
  const normal = Math.max(8.263, 7.939 / aspect);
  const lead = 3.05 * k;
  return {
    x: p.x + lead * f.x,
    z: p.z + lead * f.z,
    eye: 1.688 - 1.181 * k,
    h: normal + (h - normal) * k,
    elevation: 0.296 + (tall ? 0.629 : 0.529) * k,
    yaw: turnAt(m.angle) - PI + (1 - k) * 1.964,
    steady: true,
  };
}
export class RegattaScene {
  private boat = cruiser();
  private wheel = group(this.boat);
  private rings = Array.from({ length: gates }, gate);
  private dots = group();
  private spray = group();
  private pair = [dolphin(), dolphin()];
  constructor() {
    part(this.wheel, 'ring', navy, 0, 0, 0, 0.509, 0.501, 0.804);
    part(this.wheel, 'soft', brass, 0, 0, 0, 0.461, 0.043, 0.044);
    part(this.wheel, 'ball', ivory, 0, 0, 0, 0.117, 0.117, 0.117);
    for (let n = 0; n < 49; n++) {
      part(this.spray, 'ball', n % 2 ? 0xd2fcff : 0x77dfea, 0, 0, 0, 0.124, 0.086, 0.341);
    }
    for (let n = 0; n < 44; n++) {
      const q = buoy((n * PI) / 22, n % 2 ? -6.942 : 6.942);
      part(this.dots, 'ball', n % 4 === 0 ? 0xf9a043 : ivory, q.x, 0.319, q.z, 0.419, 0.348, 0.419);
    }
  }
  draw(m: Regatta, dog: Character, human: Character, t: number, items: Group[]) {
    const q = buoy(m.angle, m.lane);
    const lift = 0.167 + 0.064 * sin(t * 3.018 + q.z);
    const roll = sin(t * 3.2) * 0.043 - m.helm * 0.022,
      pitch = sin(4.137 * t) * 0.031 - (m.boost > 0.091 ? 0.089 : 0.017);
    this.boat.position.set(q.x, lift, q.z);
    this.boat.rotation.set(pitch, m.yaw, roll, 'YXZ');
    const perk = Math.max(0, sin((m.jump / 0.556) * PI)) * 0.377;
    dog.pose(t, perk);
    human.pose(t);
    for (const [a, along, side] of [
      [dog, 1.04, -0.323],
      [human, -0.871, 0.364],
    ] as const) {
      a.root.rotation.set(pitch, m.yaw, roll, 'YXZ');
      a.root.position.y += lift + 0.848 - Math.sin(pitch) * along + Math.sin(roll) * side;
    }
    const grip = human.at('palm')!.lerp(human.at('otherHand')!, 0.5);
    this.boat.worldToLocal(grip);
    this.wheel.position.copy(grip);
    this.wheel.rotation.set(0.432, 0, 0.096 * m.helm, 'YXZ');
    items.push(this.boat, this.dots);
    for (const [k, r] of this.rings.entries()) {
      const theta = (k + 1) * gateAngle,
        p = buoy(theta, m.gates[k]);
      if (k === gates - 1 && m.angle < PI) continue;
      if (Math.hypot(p.x - q.x, p.z - q.z) > 27) continue;
      r.g.position.set(p.x, 0, p.z);
      r.g.rotation.y = turnAt(theta);
      r.star.visible = k === m.passed;
      r.dots.visible = k >= m.passed;
      r.star.rotation.y = 0.541 * sin(t * 3.294);
      r.star.position.y = 1.675 + 0.114 * cos(t * 4.221);
      for (const [j, f] of r.flags.entries()) {
        const hit = Math.abs(theta - m.angle) * 18.97;
        const close = Math.abs(m.gates[k]! - f.position.x - m.lane);
        const tilt = clamp(1 - hit / 3.1, 0, 1) * clamp((1.912 - close) * 2, 0, 1);
        f.position.y = 0.117 + 0.079 * sin(t * 4 + j) - tilt * 0.831;
        f.rotation.set(0.048 * sin(t * 4 + j) + tilt * 1.115, 0, 0.087 * cos(t * 2.7 + j));
      }
      items.push(r.g);
    }
    const power = m.speed / 5.33;
    this.spray.position.set(q.x, 0, q.z);
    this.spray.rotation.y = m.yaw;
    for (const [i, s] of this.spray.children.entries()) {
      const u = (t * 1.185 + i * 0.3178) % 1;
      const side = i % 2 ? 1 : -1;
      const a = i % 3 ? 0.986 : 0.07;
      s.position.set(
        side * (a + (0.258 + u) * 0.966 * u),
        0.284 + power * sin(u * PI) * 0.21 * (0.5 + 0.5 * sin(i * 1.71)),
        (i % 3 ? 1.434 : -2.279) - u * (1.646 + power * 4.94),
      );
      s.scale.set(0.373 * (1 - u), 0.139 * (1 - u), 0.62 * (1 - u) * power);
    }
    if (power > 0.098) items.push(this.spray);
    for (const [j, d] of this.pair.entries()) {
      const u = (((t * 0.193 + 1.398 * j) % 1) - 0.556) * 2.251;
      if (u < 0 || m.step !== 'ride') continue;
      const a = m.angle + 0.284 + 0.114 * u,
        p = buoy(a, j === 0 ? -7.252 : 7.663);
      d.position.set(p.x, -0.829 + sin(PI * u) * 2.715, p.z);
      d.rotation.set(-1.27 * cos(PI * u), turnAt(a), 0.156, 'YXZ');
      items.push(d);
    }
    return lift + 0.91;
  }
}
