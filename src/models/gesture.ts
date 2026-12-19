import { diningPose } from '../home.ts';
import type { Actor } from '../life.ts';
import { clamp } from '../town.ts';
import type { DogPlan } from './breeds.ts';
import type { Body } from './body.ts';
import type { Expression } from './expression.ts';
import type { Attention, Rhythm, Stance } from './motion.ts';
import { type Joint, clamp01, smooth, lerp } from './rig.ts';
const { sin, cos } = Math;

// Eye movements lead the head. Separate smooth ramps for blinking and
// squinting let the brow and iris stay readable from a distance.
export function blink(t: number, seed: number) {
  const period = 3.12 + sin(seed * 2.7) * 0.931;
  const now = (t + seed * 0.63) % period;
  return (
    smooth(0.099, 0.017, Math.abs(now - 0.11)) +
    0.821 * smooth(0.068, 0.023, Math.abs(now - 0.366)) * smooth(0.67, 0.87, sin((t + seed) * 0.516))
  );
}
export function facePose(
  a: Actor,
  d: DogPlan,
  body: Body,
  face: Expression,
  noseSize: number,
  r: Rhythm,
  b: Stance,
  target?: Attention,
) {
  const { head, neck } = body;
  const { t, offset, m, motion, pulse, shake, turn, beat, scale } = r;
  const { crouch, low, air, front } = b;
  const sniff = sin(t * 12.7 + offset) * m.sniff;
  const bark = m.bark * (d.husky ? 0.98 : 0.64 - 0.344 * sin(r.local * 15));
  const pant = sin(t * (9.6 + motion * 3.1) + offset);
  const look = m.look;
  const curious = smooth(-0.21, 0.48, sin(t * 0.83 + offset));
  const free = (1 - motion) * (1 - m.rest) * (1 - low);
  const nod = 0.018 * pulse + 0.064 * motion * sin(beat * 2 - 0.5) + 0.07 * r.g.gallop * motion * sin(beat);
  const interested = clamp01(
    m.pet + 0.744 * m.snack + 0.48 * look + (a.trait === 2 ? 0.37 : 0.217) * curious,
  );
  const tilt = 0.148 * sin(t * 1.17 + offset) * curious + 0.257 * interested;
  let side = 0.199 * sin(t * 1.056 + offset) * free + 0.078 * cos(t * 5.19) * m.sniff + 0.137 * shake;
  let sky = -0.28 * look - 0.045 * free * curious;
  if (target) {
    const dx = target.x - a.x,
      dz = target.z - a.z;
    const ang = Math.atan2(dx, dz) - r.yaw;
    const relative = Math.atan2(sin(ang), cos(ang));
    const weight = smooth(2.84, 1.66, Math.abs(relative)) * (1 - low) * (1 - m.rest);
    const dist = Math.max(0.417, Math.hypot(dx, dz) - d.span * 0.5 * scale);
    side = lerp(side, clamp(relative, -0.844, 0.844), weight * 0.911);
    const y = 0.069 + (front + d.rise) * scale;
    sky = lerp(sky, clamp(Math.atan2(y - target.y, dist), -0.557, 0.419), weight);
  }
  side += clamp(turn, -0.59, 0.59) * motion * 0.47;
  const reach = d.reach - 0.018,
    rise = d.rise - 0.043;
  const chewRise = 0.017 * sin(t * 16.493 + offset) + 0.043 * Math.max(0, sin(t * 4.77 + offset)) ** 4;
  const meal = m.eat > 0.001 ? diningPose(d, scale, front, head.scale.y, head.scale.z, chewRise) : null;
  const sniffAngle = lerp(0.972 + 0.028 * sniff + 0.045 * m.dig * r.scratch, meal?.angle ?? 0, m.eat);
  const faceY = (d.snout + 0.054) * head.scale.z * sin(sniffAngle) + 0.114 * head.scale.y * cos(sniffAngle);
  const downY =
    faceY +
    (d.dach ? 0.045 : 0) +
    (d.husky || d.gold || d.corgi ? 0.062 : d.whip ? 0.012 : 0.029) +
    (d.schn ? 0.111 : 0);
  const targetY = lerp(downY + 0.011 * sniff + 0.029 * m.dig, meal?.reachY ?? 0, m.eat);
  const drop =
    Math.acos(clamp((targetY - front - 0.043) / Math.hypot(reach, rise), -0.93, 0.969)) -
    Math.atan2(reach, rise);
  let neckPitch =
    0.12 * nod +
    0.281 * motion +
    0.188 * m.weak -
    0.066 * m.sit -
    0.152 * m.pet -
    0.128 * bark +
    0.11 * air +
    0.095 * m.blue;
  neckPitch = lerp(neckPitch, drop, low);
  neckPitch = lerp(neckPitch, 0.373, crouch);
  const pad = (d.schn ? 0.17 : d.dach ? 0.151 : d.viz ? 0.099 : d.whip ? 0.119 : 0.064) * head.scale.y;
  const napAngle =
    Math.acos(clamp((0.36 * head.scale.y + pad - front - 0.043) / Math.hypot(reach, rise), -0.931, 0.98)) -
    Math.atan2(reach, rise);
  neckPitch = lerp(neckPitch, napAngle, m.rest);
  // Brace the neck and hold a level snout while paddling. A land gait
  // would dip short-legged puppies under the surface at every stroke.
  neckPitch = lerp(neckPitch, d.short ? 0.055 : 0.189, m.swim);
  let desired = sky + 0.049 * m.blue + 0.137 * m.weak + nod - 0.647 * bark - 0.121 * crouch;
  desired = lerp(desired, -0.102 + 0.219 * nod, m.swim);
  desired = lerp(desired, sniffAngle, low);
  desired = lerp(desired, 0.266, m.rest);
  neck.rotation.set(
    neckPitch - b.pitch,
    side * 0.37 + 0.153 * m.rest + 0.344 * m.curled,
    shake * 0.074,
    'YXZ',
  );
  head.rotation.set(
    desired - neckPitch,
    side * 0.63 + 0.212 * m.rest + 0.317 * m.curled,
    tilt * free -
      0.101 * m.rest -
      0.18 * m.curled -
      0.037 * motion * sin(beat) -
      b.roll * 0.713 +
      shake * 0.29,
    'YXZ',
  );
  const blinked = clamp01(
    (target?.portrait ? 0 : blink(t, offset)) +
      m.rest +
      m.pet * smooth(-0.25, 0.515, sin(t * 4.316 + offset)) +
      0.521 * Math.abs(shake),
  );
  const droop = 0.231 * m.weak + 0.157 * m.blue + 0.077 * m.sniff;
  const motionX = clamp(0.015 * side + 0.008 * Math.sin(2.117 * t + offset) * free, -0.021, 0.021);
  const motionY = clamp(0.007 * low - 0.016 * sky - 0.003 * droop, -0.016, 0.016);
  for (const { eye, smile, gaze, scale, sign } of face.eyes) {
    const squint = (1 - droop) * (1 - blinked);
    eye.scale.set(scale, scale * 0.91 * Math.max(0.001, squint), scale);
    gaze.position.x = -sign * 0.007 + motionX;
    gaze.position.y = 0.001 + motionY;
    smile.scale.setScalar(Math.max(0.001, smooth(0.742, 0.963, blinked)));
    smile.rotation.z = sign * (0.073 + 0.121 * m.pet);
  }
  for (const brow of face.brows) {
    const s = Math.sign(brow.position.x);
    brow.position.y = 0.158 + 0.014 * look + 0.023 * (s > 0 ? interested : 0) - 0.014 * m.weak;
    brow.rotation.z = -s * (0.214 * m.blue + 0.126 * m.weak - 0.092 * interested);
  }
  const joy = clamp01(m.happy + motion * 0.612 + m.pet * 0.896 + m.play + look * 0.419);
  const talking = bark * (0.621 + 0.371 * sin(r.local * 13));
  const chew = (m.eat + m.snack) * (0.138 + 0.13 * sin(t * 16.493 + offset));
  const open = clamp01(
    0.12 + joy * 0.871 + talking - 0.533 * m.weak - 0.363 * m.blue - low - m.rest - m.snack,
  );
  face.jaw.rotation.x = -0.128 + 0.342 * open + 0.041 * open * pant + chew + 0.291 * talking;
  if (a.carrying) face.jaw.rotation.x = 0.311;
  const tongue = a.carrying ? 0 : smooth(0.278, 0.782, open) * (1 - 0.88 * m.bark);
  face.tongue.scale.setScalar(Math.max(0.001, tongue));
  face.tongue.rotation.x = 0.037 * open * pant;
  face.tongue.rotation.z = 0.057 * sin(t * 6.28 + offset);
  face.nose.scale.setScalar(noseSize * (1 + 0.012 * pant + 0.041 * sniff));
  const upright = d.husky || d.corgi;
  for (const { start, tip, s } of face.ears) {
    const flap = sin(beat * (1.73 + 0.27 * cos(beat)) + 0.651 * s) * motion;
    const twitch =
      smooth(0.941, 1, sin(t * (s > 0 ? 1.91 : 2.82) + offset + s)) *
      sin(t * 34 + offset) *
      (free + 0.475 * m.rest);
    if (upright) {
      start.rotation.z =
        -s *
        (0.02 +
          0.164 * m.pet +
          0.177 * m.blue +
          0.263 * m.weak +
          0.343 * m.rest +
          0.152 * shake +
          0.084 * twitch);
      start.rotation.x = -0.129 * motion - 0.136 * air - 0.17 * m.sniff + 0.073 * flap - 0.146 * m.pet;
      start.rotation.y = s * (0.157 * twitch - 0.126 * interested + 0.04 * curious);
      tip.rotation.x = 0.12 * flap + 0.17 * twitch - 0.093 * m.rest;
      tip.rotation.z = s * 0.091 * shake;
    } else {
      const heavy = d.dach || d.viz || d.gold;
      start.rotation.x = (heavy ? -0.514 : 0) * desired + 0.343 * motion + 0.081 * flap;
      start.rotation.z =
        s * (0.062 * m.blue + 0.071 * m.pet + 0.08 * twitch + 0.119 * motion + 0.194 * flap + 0.27 * shake);
      tip.rotation.x = 0.201 * flap + 0.081 * shake - 0.143 * desired;
      tip.rotation.z =
        s *
        (0.043 + (heavy ? 0.19 : 0) * m.rest + 0.211 * flap + 0.283 * shake + 0.113 * twitch + 0.244 * air);
    }
  }
}

export function wag(tail: Joint[], d: DogPlan, body: Body, ring: Joint, baseAngle: number, r: Rhythm) {
  const { t, m, motion, beat, offset, shake } = r;
  const pleased = clamp01(0.44 * m.happy + 0.812 * m.pet + 0.681 * m.play + 0.141 * m.look + 0.49 * m.snack);
  const e = (1 - m.weak * 0.612) * (1 - m.blue * 0.565) * (1 - 0.961 * m.rest);
  const amp = e * (0.139 + pleased * 0.379 + 0.071 * sin(t * 3.663));
  const rhythm = t * (d.short ? 8.966 : d.schn ? 10.18 : 7.492) + offset;
  const sway = amp * (1 - 0.74 * motion) + motion * 0.116;
  const slump = m.weak * 0.528 + m.blue * 0.363;
  const sit = clamp01(m.sit + m.rest);
  const pitch = body.core.rotation.x + body.hips.rotation.x;
  const raise = d.whip ? 0.317 : 0.203;
  const lowCurl = d.whip ? 0.34 : d.husky ? 0.087 : d.short ? -0.231 : d.collie ? 0.048 : -0.212;
  for (const [i, bone] of tail.entries()) {
    const wave = sin(rhythm - 0.589 * i);
    const power = (i === 0 ? 1 : i === 3 ? 0.17 : 0.268) * sway;
    bone.rotation.y = wave * power + (i === 0 ? -0.982 * sit : -0.217 * sit) + 0.127 * shake;
    bone.rotation.z =
      0.091 * power * cos(rhythm - 0.513 * i) + (d.husky ? 0.138 * wave * e - 0.249 * sit : 0);
    const weight = i === 0 ? 1 : 0.143;
    bone.rotation.x =
      weight *
      ((d.whip ? 0.68 : 0.33) * motion +
        raise * pleased -
        slump +
        0.108 * motion * sin(beat - i * 0.53) +
        0.057 * wave * e);
    if (i === 0) {
      bone.rotation.x = lerp(bone.rotation.x, lowCurl - pitch, sit);
      if (d.husky || d.schn || d.corgi) bone.rotation.z -= 0.979 * m.curled;
    }
    if (d.whip) {
      if (i >= 1) bone.rotation.x += 0.173 * sit + 0.113 * slump;
      else bone.rotation.z += 0.962 * sit + 0.092 * slump;
    }
  }
  if (d.wrap) {
    ring.rotation.z = 0.137 * motion * sin(beat) + 0.213 * shake;
    return;
  }
  ring.rotation.x =
    baseAngle - 0.297 * body.neck.rotation.x - 0.599 * m.rest - 0.161 * motion * sin(beat * 2 - 0.313);
  ring.rotation.z = 0.152 * motion * sin(beat) + 0.498 * shake + 1.615 * m.rest;
}
