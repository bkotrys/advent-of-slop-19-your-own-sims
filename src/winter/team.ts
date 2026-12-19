import type { Life, Actor } from '../life.ts';
import { T, bar, group, part, shadow } from '../sculpt.ts';
import { clamp, pt } from '../atlas.ts';
import { localActor } from '../rooms/inside.ts';
import { character, type Character } from '../cast.ts';
import { sides, brass, dark, walnut, ivory, paw } from '../world/facade.ts';
import { road, slope, tangent, type Sled } from './run.ts';
const { sin, cos, atan, PI } = Math;
const iron = 0x20364a,
  ruby = 0xc83221,
  indigo = 0x244783;
function sleigh() {
  const g = group();
  const chips: { chip: T.Mesh; k: number; sign: number }[] = [];
  for (const sign of sides) {
    const x = sign * 0.419;
    for (const y of [0.056, 0.109]) {
      const tone = y < 0.065 ? iron : walnut;
      part(g, 'soft', tone, x, y, -0.934, 0.104, 0.073, 2.964);
      for (let j = 0; j < 7; j++) {
        const edge = (k: number) => k * 0.23;
        const start = edge(j),
          end = edge(j + 1);
        bar(
          g,
          tone,
          x,
          y + 0.358 * (1 - cos(start)),
          -2.371 - 0.46 * sin(start),
          x,
          y + 0.358 * (1 - cos(end)),
          -2.371 - 0.46 * sin(end),
          0.098,
        );
      }
    }
    for (const z of [-0.04, -0.668, -1.558, -2.063]) {
      part(g, 'soft', dark, x, 0.219, z, 0.081, 0.26, 0.125);
      part(g, 'soft', brass, x, 0.189, z, 0.113, 0.048, 0.136);
    }
    for (const z of [-0.75, -1.353, -2.116]) bar(g, walnut, x, 0.309, z, x, 0.777, z - 0.063, 0.086);
    bar(g, walnut, x, 0.757, -0.713, x, 0.757, -2.231, 0.099);
    bar(g, walnut, x, 0.757, -2.223, x, 0.438, -2.802, 0.097);
    bar(g, brass, x, 0.624, -0.719, x, 0.624, -2.277, 0.044);
    part(g, 'soft', ruby, x, 0.538, -1.444, 0.089, 0.286, 1.457);
    part(g, 'soft', ivory, x, 0.549, -1.445, 0.1, 0.049, 1.404);
    for (let k = 0; k < 8; k++)
      part(g, 'bud', brass, x + sign * 0.043, 0.539, -0.854 - k * 0.168, 0.049, 0.123, 0.123, PI * 0.25);
    for (let k = 0; k < 17; k++) {
      const chip = part(g, 'bud', k % 2 ? 0xc1def3 : 0xf9fcff, x, 0, 0, 0.1, 0.1, 0.1);
      chips.push({ chip, k, sign });
    }
  }
  for (const z of [-0.06, -0.73, -1.462, -2.189, -2.72])
    bar(g, walnut, -0.44, z < -2.35 ? 0.44 : 0.267, z, 0.44, z < -2.35 ? 0.44 : 0.267, z, 0.093);
  for (let j = -2; j <= 2; j++)
    part(g, 'soft', j % 2 ? 0x9e5730 : 0xc88143, j * 0.17, 0.311, -1.052, 0.168, 0.069, 2.733);
  shadow(g, 0, -1.029, 1.532, 3.98, 0.034);
  part(g, 'soft', indigo, 0, 0.556, -1.392, 0.788, 0.411, 1.205);
  part(g, 'soft', ruby, 0, 0.766, -1.409, 0.787, 0.29, 1.177);
  for (const sign of sides) {
    part(g, 'soft', ivory, 0, 0.772, -1.38 + sign * 0.373, 0.821, 0.328, 0.085);
    part(g, 'soft', iron, 0, 0.829, -1.38 + sign * 0.373, 0.836, 0.255, 0.041);
  }
  part(g, 'cylinder', 0xf3b65e, 0, 0.989, -1.666, 0.283, 0.868, 0.283, 0, 0, PI / 2);
  for (const x of [-0.287, 0.287])
    part(g, 'cylinder', dark, x, 0.989, -1.666, 0.298, 0.05, 0.298, 0, 0, PI / 2);
  part(g, 'soft', ruby, 0, 0.603, -2.244, 0.823, 0.447, 0.113);
  paw(g, 0, 0.593, -2.322, 0.426, ivory).rotation.y = PI;
  const hook = group(g, 0, 0.453, -2.768);
  return { g, hook, chips };
}
function beanie() {
  const g = group();
  part(g, 'ball', ruby, 0, -0.062, 0, 1.008, 0.715, 0.996);
  part(g, 'cylinder', indigo, 0, -0.196, 0, 1.013, 0.163, 1.013);
  part(g, 'cylinder', ivory, 0, -0.177, 0, 1.026, 0.041, 1.023);
  for (let k = 0; k < 22; k++) {
    const a = (k * 2 * PI) / 22;
    part(g, 'bud', ivory, 0.467 * sin(a), -0.063, 0.468 * cos(a), 0.067, 0.084, 0.063);
  }
  part(g, 'bud', ivory, 0, 0.35, 0, 0.246, 0.223, 0.239);
  return g;
}
type Member = { a: Actor; model: Character };
function pitch(d: number, i: number) {
  return atan(slope(d + 0.5, i) - slope(d - 0.5, i));
}
export class Team {
  readonly dogs: Member[];
  private driver: Member;
  private hat = beanie();
  private sled = sleigh();
  private ropes = group();
  private traces: T.Mesh[] = [];
  constructor(g: Life, scene: T.Scene) {
    const cast = (a: Actor) => {
      const actor = localActor(a, pt(0, 0), PI);
      actor.flotation = true;
      actor.winterCap = a === g.human;
      actor.shake = 0;
      actor.wet = 0;
      const model = character(actor, innerWidth < 600 ? 0.76 : 0.928);
      scene.add(model.root);
      return { a: actor, model };
    };
    this.driver = cast(g.human);
    this.driver.a.pose = 'delivery';
    this.dogs = [g.pup, ...g.s.family.slice(1).filter((a) => a !== g.pup)].map(cast);
    for (const [j, m] of this.dogs.entries()) m.a.stride = 0.875 * j;
    for (let k = 0; k < 16; k++)
      this.traces.push(part(this.ropes, 'cylinder', k < 12 ? iron : walnut, 0, 0, 0, 1, 1, 1));
  }
  get length() {
    return this.dogs.length > 2 ? 6.495 : 4.513;
  }
  private span(index: number, a: T.Vector3, b: T.Vector3, r: number) {
    const line = this.traces[index]!;
    line.position.lerpVectors(a, b, 0.5);
    line.scale.set(r, a.distanceTo(b), r);
    line.quaternion.setFromUnitVectors(up, delta.subVectors(b, a).normalize());
    line.visible = true;
  }
  position(s: Sled, time: number, dt: number) {
    const { g, hook, chips } = this.sled;
    const { route: i, meters: d, speed: v } = s;
    const dd = d - this.length;
    const yaw = -atan(tangent(dd, i) + s.tailVelocity / (Math.max(7, v) * 1.9));
    const bank = clamp(-s.tailVelocity * 0.018, -0.133, 0.133);
    const roll = sin(d * 3.764) * 0.014 * Math.min(1, v / 8);
    g.position.set(road(dd, i) + s.tail, slope(dd, i) + 0.018 + roll, -dd);
    g.rotation.set(pitch(dd, i), yaw, bank * 0.25, 'YXZ');
    for (const { chip, k, sign } of chips) {
      const u = (time * 2.52 + k * 0.382) % 1;
      const r = (1 - u) * 0.014 * v;
      chip.visible = v > 0.4;
      chip.scale.setScalar(r);
      chip.position.set(
        sign * (0.427 + u * (0.306 + sin(k * 5.264) * 0.239)),
        0.08 + sin(PI * u) * (0.045 + 0.055 * v * (0.59 + 0.47 * sin(k * 1.72))),
        u * 2.86 - (k % 3) * 0.528,
      );
    }
    for (const m of this.traces) m.visible = false;
    const { a, model } = this.driver;
    const foot = g.localToWorld(new T.Vector3(0, 0.348, 0));
    a.x = foot.x;
    a.z = foot.z;
    a.yaw = yaw + PI;
    model.root.rotation.set(0, 0, 0, 'YXZ');
    model.pose(time);
    model.root.position.y = foot.y;
    model.root.rotation.x = -pitch(dd, i) * 0.41 + 0.046;
    model.root.rotation.z = bank;
    this.hat.position.copy(model.at('head')!);
    this.hat.scale.copy(model.root.scale);
    if ('headJoint' in model) model.headJoint.getWorldQuaternion(this.hat.quaternion);
    this.hat.translateZ(-0.055);
    const palms = [model.at('palm')!, model.at('otherHand')!];
    palms.sort((l, r) => l.x - r.x);
    const rail = palms[1]!.clone().sub(palms[0]!).normalize();
    const left = palms[0]!.clone().addScaledVector(rail, -0.148);
    const right = palms[1]!.clone().addScaledVector(rail, 0.148);
    this.span(12, left, right, 0.082);
    for (const [k, p] of [left, right].entries()) {
      this.span(13 + k, p, g.localToWorld(new T.Vector3(k === 0 ? -0.42 : 0.42, 0.306, -0.765)), 0.074);
    }
    const eye = hook.getWorldPosition(new T.Vector3());
    const back: T.Vector3[] = [];
    for (const [k, { a, model }] of this.dogs.entries()) {
      const row = Math.floor(k / 2);
      const depth = d - row * 2.087;
      const lane = this.dogs.length === row * 2 + 1 ? 0 : k % 2 ? 0.741 : -0.741;
      const angle = atan(tangent(depth, i) + s.side / Math.max(8, v));
      const z = -depth + lane * sin(angle) * 0.706;
      a.x = road(depth, i) + s.offset + (s.tail - s.offset) * row * 0.579 + lane * cos(angle * 0.71);
      a.z = z;
      a.yaw = PI - angle;
      a.move = clamp(v * 0.657, 0, 6.531);
      a.stride += 4 * dt * a.move;
      a.pose = v > 0.01 ? 'walk' : 'idle';
      model.root.rotation.set(0, 0, 0, 'YXZ');
      // Vertical terrain displacement is separate from the dog's jump pose.
      model.pose(time);
      model.root.position.y = slope(-z, i) + 0.019;
      model.root.rotation.x = -pitch(depth, i);
      model.root.rotation.z = clamp(-s.side * 0.026, -0.175, 0.175);
      const attachment = model.at('spine')!;
      attachment.lerp(model.at('hip')!, 0.37);
      back.push(attachment);
    }
    // Front dogs pull through the corresponding rear traces. Keep the tow
    // lines attached to the animated harness even as a dog changes stride.
    for (const [k, from] of back.entries()) {
      const to = (k < 2 && back.length > 2 ? (back[k + 2] ?? back[2]) : undefined) ?? eye;
      const mid = new T.Vector3().lerpVectors(from, to, 0.5);
      mid.y -= v > 1 ? 0.026 : 0.175;
      this.span(2 * k, from, mid, 0.037);
      this.span(2 * k + 1, mid, to, 0.037);
    }
    return [g, this.hat, this.ropes];
  }
  dispose() {
    for (const { model } of [this.driver, ...this.dogs]) model.dispose();
  }
}
const up = new T.Vector3(0, 1, 0),
  delta = new T.Vector3();
