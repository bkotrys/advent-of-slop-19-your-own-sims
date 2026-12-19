import type { Leg } from './body.ts';
import { clamp01, lerp, smooth, tau } from './rig.ts';
import type { DogPlan } from './breeds.ts';

const clampCos = (x: number) => Math.max(-1, Math.min(1, x));

export function gait(d: DogPlan, speed: number) {
  // Faster dogs spend progressively less time with each foot planted. Keep
  // stride length in local body units; the actor's scale is applied once.
  const trot = smooth(1.48, 2.52, speed);
  const gallop = smooth(d.short ? 2.54 : 3.18, d.short ? 4.03 : 4.91, speed);
  const reach = d.stand + (d.short ? 0.093 : 0);
  const stride = reach * lerp(lerp(1.48, 1.94, trot), d.whip ? 3.58 : d.short ? 3.08 : 3.19, gallop);
  const contact = lerp(lerp(0.583, 0.439, trot), 0.273, gallop);
  return { stride, contact, trot, gallop };
}
export type Gait = ReturnType<typeof gait>;

// Phase 0 is touchdown. Over the planted interval the sole moves backwards
// by exactly the distance covered by the dog. Swing returns it in an arc.
// At a walk each foot lands separately. The diagonal pairs meet in a trot,
// then move to the two close hind/front contacts of a rotary gallop.
export function footfall(g: Gait, phase: number, front: boolean, side: number) {
  const pair = side > 0 ? 0.5 : 0;
  const walk = pair + (front ? 0.235 : 0);
  const diagonal = pair + (front ? 0.5 : 0);
  const bound = (front ? 0.498 : 0) + (side > 0 ? (front ? 0.119 : 0.087) : 0);
  const offset = lerp(lerp(walk, diagonal, g.trot), bound, g.gallop);
  const beat = phase - offset - Math.floor(phase - offset);
  const swing = clamp01((beat - g.contact) / (1 - g.contact));
  const arc = Math.sin(Math.PI * swing);
  const planted = beat < g.contact;
  const half = g.stride * g.contact * 0.5;
  const track = planted ? half - beat * g.stride : lerp(-half, half, swing * swing * (3 - 2 * swing));
  const reach = g.stride * (0.037 + 0.036 * g.gallop) * Math.sin(tau * swing);
  const lift = arc * arc * (front ? 0.131 : 0.117) * (1 + g.gallop * 0.196);
  const fold = Math.sin(tau * swing) * arc;
  const roll = arc * (front ? 0.569 : -0.136) + fold * (front ? 0.264 : 0.291);
  return { beat, planted, swing, z: track - reach, lift, roll, arc, fold };
}

// Solve the two long bones in the plane of travel. Coordinates use down as
// the positive vertical axis and the angle from down towards the dog's nose.
// A dog's elbow points back and its stifle points forward.
export function twoLink(first: number, second: number, down: number, z: number, front: boolean) {
  const r = Math.hypot(down, z);
  const span = Math.max(Math.abs(first - second) + 0.0001, Math.min(first + second - 0.0001, r));
  const line = Math.atan2(z, down);
  const bend = Math.acos(clampCos((first * first + span * span - second * second) / (2 * first * span)));
  const top = line + (front ? -bend : bend);
  const bottom = Math.atan2(
    span * Math.sin(line) - first * Math.sin(top),
    span * Math.cos(line) - first * Math.cos(top),
  );
  return { top, bottom, delta: r - span };
}
type Step = {
  shoulderY: number;
  pitch: number;
  z: number;
  lift: number;
  roll: number;
  toe: number;
  spread: number;
};
// A second bend at the wrist/hock keeps a grounded pad flat. On long reaches
// the shoulder blade slides a little instead of stretching the limb.
export function placeLeg(leg: Leg, s: Step) {
  const { front, elbow, wrist, sole, h, ankleZ, kneeZ, toeZ } = leg;
  const shank = wrist - elbow,
    kz = ankleZ - kneeZ;
  const first = Math.hypot(elbow, kneeZ),
    second = Math.hypot(shank, kz);
  const toeH = h - wrist - sole,
    toeL = toeZ - ankleZ;
  const rollCos = Math.cos(s.roll),
    rollSin = Math.sin(s.roll);
  const down = s.shoulderY - s.lift - sole - toeH * rollCos - toeL * rollSin;
  const z = s.z - toeL * rollCos + toeH * rollSin;
  const { top, bottom, delta } = twoLink(first, second, down, z, front);
  const a = Math.atan2(kneeZ, elbow) - top;
  const b = Math.atan2(kz, shank) - bottom;
  const slide = Math.min((h < 0.53 ? 0.194 : 0.135) * h, Math.max(0, delta));
  const direction = Math.atan2(z, down) + s.pitch;
  leg.upper.position.y = -slide * Math.cos(direction);
  leg.upper.position.z = slide * Math.sin(direction);
  leg.upper.rotation.set(a - s.pitch, 0, s.spread * leg.s, 'ZXY');
  leg.lower.rotation.x = b - a;
  leg.hock.rotation.x = s.roll - b;
  leg.foot.rotation.x = s.toe - s.roll;
  leg.foot.rotation.y = leg.s * 0.059;
}
