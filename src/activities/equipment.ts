import { group, part, shadow, type Group } from '../sculpt.ts';
import { type Event, type Viewpoint } from './course.ts';
import { type Character } from '../cast.ts';
import { tennis } from '../props.ts';
import { slideBase as slide, springBase as spring, tunnelBase as tunnel } from '../outdoors.ts';
import { type Playground, rollBall, rollEnd, goalX, smooth } from './playground.ts';

const { PI, cos, sin } = Math;
export function parkCamera(e: Event, m: Playground, aspect: number): Viewpoint {
  const n = m.toy;
  const overview = Math.max(innerHeight < 535 ? 16.854 : 13.751, 16.368 / aspect);
  const zoom = smooth(m.focus);
  const a = e.player;
  const wide = aspect > 1.169;
  const center = n === 0 ? slide : n === 1 ? spring : tunnel;
  const focusX = n === 1 ? spring.x : n === 0 ? slide.x + 0.826 : tunnel.x + 1.061;
  const x = wide || n === 1 ? focusX : a.x + (n === 0 ? 0.735 : 0.948);
  const closeH =
    n === 1
      ? Math.max(7.493, 4.627 / aspect)
      : n === 0
        ? Math.max(wide ? 7.362 : 9.667, 4.151 / aspect)
        : Math.max(wide ? 6.489 : 8.951, 4.456 / aspect);
  return {
    x: 60.287 + (x - 60.287) * zoom,
    z: 0.92 + (center.z - 0.92) * zoom,
    h: overview + (closeH - overview) * zoom,
    eye: 0.995 + zoom * (n === 1 ? 1.04 : n === 0 ? 0.313 : -0.298),
    elevation: 0.758 - 0.433 * zoom,
    yaw: zoom * (n === 2 ? 0.285 : n === 1 ? 0.493 : 0.286),
  };
}
function star() {
  const g = group();
  part(g, 'cylinder', 0xffd849, 0, 0, 0, 0.444, 0.157, 0.444, PI / 2);
  for (let i = 0; i < 5; i++) {
    const k = group(g);
    k.rotation.z = i * PI * 0.4;
    part(k, 'cone', 0xffc81c, 0, 0.242, 0, 0.254, 0.323, 0.162);
    part(k, 'ball', 0xffeb83, 0, 0.141, 0.064, 0.117, 0.103, 0.057);
  }
  for (const s of [-1, 1]) part(g, 'ball', 0x66341c, s * 0.07, 0.014, 0.093, 0.044, 0.086, 0.04);
  return g;
}
export class ParkProps {
  private ball = tennis();
  private mark = group();
  private gate = group();
  private sparkle = star();
  private hoop = group();
  private shade = group();
  constructor() {
    const x = slide.x + 3.238;
    this.mark.position.set(goalX, 0, tunnel.z);
    const colors = [0xfaf1d6, 0xe8392b, 0xfffcf4, 0x24a867];
    for (const [k, c] of colors.entries())
      part(this.mark, 'cylinder', c, 0, 0.071 + k * 0.009, 0, 2.117 - 0.551 * k, 0.034, 2.117 - 0.551 * k);
    this.gate.position.set(x, 0, slide.z);
    for (const side of [-1, 1]) {
      part(this.gate, 'soft', 0x28b299, 0, 0.742, side * 0.979, 0.099, 1.411, 0.097);
      part(this.gate, 'cylinder', 0xffae33, 0, 0.13, side * 0.979, 0.352, 0.253, 0.352);
    }
    part(this.gate, 'ring', 0xf54127, 0, 1.402, 0, 2.211, 2.211, 1.19, 0, PI / 2);
    for (let i = 0; i < 18; i++) {
      const q = i * 0.349066;
      part(this.gate, 'ball', 0xfff0cf, 0, 1.402 + cos(q) * 0.973, sin(q) * 0.973, 0.142, 0.139, 0.174, q);
    }
    part(this.hoop, 'ring', 0xffd735, 0, 0, 0, 1.345, 1.345, 0.916, PI / 2);
    shadow(this.shade, 0, 0, 0.601, 0.595, 0.125);
  }
  draw(_e: Event, m: Playground, dog: Character, t: number, items: Group[]) {
    if (m.toy === 0 || !m.done.includes(0)) items.push(this.gate);
    const ball = m.toy === 2 && (m.step === 'ready' || m.step === 'roll' || m.step === 'finish');
    const onMat = m.toy === 1 && m.step !== 'run' && m.step !== 'finish';
    const x = m.step === 'finish' ? rollEnd(m) : rollBall(m);
    dog.pose(t, m.air, ball ? { x, y: 0.265, z: tunnel.z } : undefined);
    dog.root.position.y += Math.max(0, m.deck - 0.058);
    dog.root.rotation.order = 'YXZ';
    dog.root.rotation.x = m.pitch;
    if (ball) {
      const inMouth = m.step === 'finish';
      const q = dog.at('mouth')!;
      if (inMouth) this.ball.position.set(q.x + 0.026, q.y, q.z);
      else this.ball.position.set(x, 0.22, tunnel.z);
      this.ball.rotation.z = -x * 6.314;
      this.shade.position.set(x, 0, tunnel.z);
      items.push(this.mark, this.ball, this.shade);
    }
    if (onMat) {
      const y = 2.683 + Math.min(m.hops - (m.step === 'bounce' ? 1 : 0), 2) * 0.465;
      this.sparkle.position.set(spring.x, y + 0.082 * sin(t * 4.01), spring.z);
      this.sparkle.rotation.set(0, 0.698 + sin(t * 3) * 0.463, 0.202 * cos(t * 4.59));
      const hidden = m.step === 'off' || (m.step === 'bounce' && m.success && m.time > 0.36);
      if (!hidden) items.push(this.sparkle);
      this.hoop.position.set(spring.x, 0.785, spring.z);
      this.hoop.scale.setScalar(1 + 0.26 * sin(t * 5));
      items.push(this.hoop);
    }
    return onMat ? 0.767 : m.deck > 0.064 ? m.deck + 0.031 : 0.092;
  }
}
