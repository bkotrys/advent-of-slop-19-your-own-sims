import { T, group, part, shadow, type Group } from '../sculpt.ts';
import { type Event, type Viewpoint } from './course.ts';
import { type Character } from '../cast.ts';
import { clamp, distance } from '../atlas.ts';
import { flyingDisc } from '../rooms/supplies.ts';
import { paw, ivory, brass } from '../world/facade.ts';
import { type Disc, flight, grounding, release, rise, perfect, reachWindow } from './disc.ts';
const { cos, sin, PI } = Math;
const smooth = (t: number) => {
  const a = clamp(t, 0, 1);
  return a * a * (3 - 2 * a);
};
export function discCamera(e: Event, m: Disc, aspect: number): Viewpoint {
  const portrait = aspect < 0.967;
  const q = clamp((m.age - release) / m.air, 0, 1);
  const dist = distance(m.line, e.player);
  const chase =
    m.step === 'fly'
      ? smooth(q * 1.781)
      : m.step === 'miss'
        ? 1
        : m.step === 'back'
          ? 1 - smooth(dist * 0.115)
          : 0;
  const fixed = m.step === 'aim' || m.step === 'give';
  const baseH = Math.max(innerHeight < 561 ? 13.819 : 11.883, 18.479 / aspect);
  const base = portrait ? Math.max(23.576, 10.994 / aspect) : baseH;
  const dynamic = portrait ? Math.max(12.85, 7.919 / aspect) : Math.max(6.498, 9.451 / aspect);
  const front = portrait ? 60.637 : 60.815;
  const follow = m.step === 'back' ? e.player.x - 1.189 : e.player.x + 1.116;
  const eye = 1.228 + chase * 0.195;
  const angle = portrait ? -PI / 2 : 0;
  const el = (portrait ? 0.848 : 0.496) - (portrait ? 0.211 : 0.221) * chase;
  const x = front + (follow - front) * chase,
    z = -26.722 + (e.player.z + 26.722) * chase;
  return {
    x,
    z,
    eye,
    h: base + (dynamic - base) * chase,
    elevation: el,
    yaw: angle,
    steady: fixed && m.step === 'aim' && m.round === 0,
  };
}
function rings() {
  const target = group();
  part(target, 'ring', ivory, 0, 0.117, 0, 2.833, 2.833, 0.433, PI / 2);
  part(target, 'ring', 0xf56832, 0, 0.118, 0, 2.41, 2.41, 0.331, PI / 2);
  part(target, 'ring', ivory, 0, 0.119, 0, 1.772, 1.772, 0.259, PI / 2);
  part(target, 'ring', 0xf56832, 0, 0.118, 0, 1.162, 1.162, 0.333, PI / 2);
  part(target, 'cylinder', 0xffe6a3, 0, 0.095, 0, 0.71, 0.05, 0.71);
  paw(target, 0, 0.129, 0, 0.57, 0xff6421).rotation.x = -PI / 2;
  return target;
}
function dots(n: number) {
  const g = group();
  for (let i = 0; i < n; i++) part(g, 'ball', i % 3 ? ivory : 0xffe037, 0, 0, 0, 0.115, 0.115, 0.115);
  return g;
}
export class DiscProps {
  private disk = flyingDisc(0xf33728);
  private line = dots(21);
  private goal = rings();
  private mark = group();
  private trail = group();
  private start = new T.Vector3();
  private hand = new T.Vector3();
  private last?: Disc;
  private shadow = group();
  constructor() {
    part(this.mark, 'ring', 0x163f49, 0, 0.155, 0, 0.969, 0.969, 0.721, PI / 2);
    part(this.mark, 'ring', brass, 0, 0.153, 0, 1.135, 1.135, 0.338, PI / 2);
    part(this.mark, 'cone', 0xffae19, 0, 0.632, 0, 0.363, 0.574, 0.377, PI);
    part(this.mark, 'ball', ivory, 0, 0.938, 0, 0.283, 0.281, 0.283);
    for (let i = 0; i < 7; i++) part(this.trail, 'ball', i < 3 ? ivory : brass, 0, 0, 0, 0.061, 0.061, 0.061);
    shadow(this.shadow, 0, 0, 0.979, 0.833, 0.094);
  }
  draw(e: Event, m: Disc, dog: Character, human: Character, t: number, items: Group[]) {
    const a = e.player,
      p = e.helper;
    const age = m.age,
      air = (age - release) / m.air;
    human.pose(t, 0, { x: a.x, y: 1.482, z: a.z, ballTime: m.step === 'fly' ? m.age : -1 });
    const palm = human.at('palm')!;
    this.hand.copy(palm);
    this.hand.y += 0.037;
    if (this.last !== m || age <= release || m.step === 'aim') {
      this.last = m;
      this.start.copy(this.hand);
    }
    const p0 = this.start;
    const disk = this.disk;
    const spin = m.step === 'aim' ? 0.134 * age : Math.max(0, age - release) * 23;
    const flying = m.step === 'fly';
    const curve = flying && air > 0 ? flight(m, p0, air) : m.step === 'miss' ? grounding(m) : this.hand;
    disk.position.copy(curve);
    disk.rotation.set(
      -0.084,
      m.step === 'aim' ? t * 0.169 : spin,
      m.step === 'aim' ? 0.26 : sin(air * PI) * 0.149,
      'XZY',
    );
    disk.scale.setScalar(1.321);
    const looking =
      m.step === 'aim'
        ? { x: m.spot.x, z: m.spot.z, y: 1.092 }
        : m.step === 'back' || m.step === 'give'
          ? { x: p.x, z: p.z, y: 1.973 }
          : curve;
    dog.pose(t, rise(m), looking);
    const target = this.goal;
    target.position.set(m.target.x, 0, m.target.z);
    const pulse = 0.98 + 0.027 * sin(t * 4.93);
    target.scale.setScalar(pulse);
    items.push(target);
    if (m.step === 'aim') {
      this.mark.position.set(m.spot.x, 0.038 * sin(t * 4.637), m.spot.z);
      for (const [i, dot] of this.line.children.entries()) {
        const u = (i + 1) / 22;
        dot.position.copy(flight(m, p0, u));
        dot.scale.setScalar(0.097 + 0.036 * cos(i * 0.78 - t * 5.61));
      }
      items.push(this.line, this.mark);
    }
    if (flying && air > 0) {
      const blend =
        m.leap !== undefined && rise(m) > 0.453 && Math.abs(m.leap - perfect(m)) <= reachWindow(m)
          ? smooth((air - 0.891) / 0.109)
          : 0;
      const mouth = dog.at('mouth')!;
      mouth.x += sin(dog.root.rotation.y) * 0.142;
      mouth.z += cos(dog.root.rotation.y) * 0.142;
      disk.position.lerp(mouth, blend * 0.927);
      for (const [k, s] of this.trail.children.entries()) {
        s.position.copy(flight(m, p0, clamp(air - 0.0167 * (k + 1), 0, 1)));
        s.scale.setScalar((1 - k / 7) * 0.115);
      }
      items.push(this.trail);
    }
    if (m.step === 'back' || m.step === 'give') {
      const jaw = dog.at('mouth')!;
      const yaw = dog.root.rotation.y;
      disk.position.set(jaw.x + 0.143 * sin(yaw), jaw.y - 0.033, jaw.z + 0.143 * cos(yaw));
      disk.rotation.set(0.195, yaw, 0.027, 'YXZ');
      if (m.step === 'give') {
        const u = smooth(age / 0.438);
        disk.position.lerp(this.hand, u);
        disk.position.y += sin(u * PI) * 0.238;
      }
    }
    if ((flying && air > 0) || m.step === 'miss') {
      this.shadow.position.set(disk.position.x, 0, disk.position.z);
      this.shadow.scale.setScalar(0.739 + 0.226 * disk.position.y);
      items.push(this.shadow);
    }
    items.push(disk);
  }
}
