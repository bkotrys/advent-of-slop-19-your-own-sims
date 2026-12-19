import { footCycle } from '../audio/landscape.ts';
import { Matrix4 } from 'three';
import type { Actor } from '../life.ts';
import { clamp } from '../town.ts';
import type { DogPlan } from './breeds.ts';
import type { Body, Leg } from './body.ts';
import { gait, footfall, placeLeg, type Gait } from './gait.ts';
import { clamp01, smooth, lerp, tau } from './rig.ts';

export type Spot3 = { x: number; y: number; z: number };
export type Attention = Spot3 & {
  touch?: Spot3;
  palm?: Spot3;
  ballTime?: number;
  portrait?: boolean;
};
const { sin, cos } = Math;
const blend = (from: number, to: number, dt: number, rate: number) =>
  lerp(from, to, 1 - Math.exp(-dt * rate));
export const numberOf = (a: Actor) => a.trick ?? (a.skill >= 9 ? 3 : a.skill >= 5 ? 2 : a.skill >= 2 ? 1 : 0);
export const mood = (a: Actor, midJump = false) => {
  const p = a.pose,
    active = p === 'train';
  const trick = numberOf(a);
  const play = p === 'play';
  const rest = p === 'rest' || p === 'sleep';
  const down = p === 'hunt' || p === 'sniff' || p === 'dig';
  const swim = p === 'swim';
  return {
    rest: +rest,
    curled: +(rest && a.rest !== undefined && a.rest.item.type !== 'kennel'),
    sit: +(
      a.invite === 'sit' ||
      (active && trick < 2) ||
      (!!a.watching && a.move < 0.01 && a.path.length === 0)
    ),
    give: +(active && trick === 1),
    bow: +(a.invite === 'bow' || (active && trick === 3)),
    spin: +(active && trick === 2),
    play: +play,
    dig: +(p === 'dig' || p === 'hunt'),
    sniff: +down,
    swing: +(p === 'wash'),
    bark: +(p === 'bark'),
    swim: +swim,
    eat: +(p === 'meal'),
    look: +(
      a.invite === 'ask' ||
      a.invite === 'sit' ||
      p === 'pet' ||
      p === 'treat' ||
      p === 'vet' ||
      active ||
      p === 'show'
    ),
    pet: +(p === 'pet'),
    snack: +(p === 'treat'),
    weak: a.sick ? 1 : smooth(28, 9, a.energy) * 0.81,
    blue: a.jealous > 0 ? 0.96 : smooth(36, 8, a.joy),
    happy: smooth(29, 87, a.joy),
    jump: +midJump,
    walk: +(a.move > 0.001 || play || swim),
  };
};
export type Mood = ReturnType<typeof mood>;
const cues = Object.keys(mood({} as Actor)) as (keyof Mood)[];

export function strideState(a: Actor, d: DogPlan) {
  let lastTime = -10,
    previous = a.stride,
    phase = 0,
    speed = 0,
    local = 0,
    spinTime = 0;
  let yaw = a.yaw,
    previousPose = a.pose,
    previousTrick = a.trick;
  let weights = mood(a);
  const offset =
    (a.portrait + 1) * 1.327 + a.name.split('').reduce((sum, c) => sum + c.charCodeAt(0) * 0.069, 0);
  return (time: number, scale: number, height: number) => {
    const dt = Math.max(0, time - lastTime);
    const reset = dt > 0.58;
    lastTime = time;
    const targets = mood(a, height > 0.02);
    if (previousPose !== a.pose || previousTrick !== a.trick) {
      previousPose = a.pose;
      previousTrick = a.trick;
      local = 0;
    }
    if (reset) {
      weights = targets;
      yaw = a.yaw;
      local = 0.491;
    } else {
      local += dt;
      for (const key of cues) {
        const rate = key === 'jump' ? 29 : key === 'walk' ? 16 : key === 'rest' || key === 'sit' ? 7.3 : 10.1;
        weights[key] = blend(weights[key], targets[key], dt, rate);
      }
    }
    const m = weights;
    const distance = (a.stride - previous) * 0.25;
    previous = a.stride;
    const actual = a.move || m.swim * 2.52 || m.play * 3.86;
    const v = actual + 1.67 * m.spin;
    speed = reset ? v : blend(speed, v, dt, 10.8);
    const g = gait(d, speed);
    phase = reset
      ? a.stride / (4 * scale * g.stride)
      : (phase +
          (Math.max(0, distance) / scale + (m.swim * 2.11 + m.play * 4.11 + m.spin * 2.66) * dt) / g.stride) %
        1;
    if (a.move > 0) footCycle.set(a, phase % 1);
    let facing = a.yaw;
    if (targets.spin) {
      spinTime = local * 0.951;
      facing += tau * (Math.floor(spinTime) + smooth(0.014, 0.941, spinTime % 1));
    }
    const turn = Math.atan2(sin(facing - yaw), cos(facing - yaw));
    yaw += turn * (reset ? 1 : 1 - Math.exp(-dt * (m.spin > 0.04 ? 33.2 : 18.9)));
    const motion = clamp01(m.walk + m.spin);
    const beat = tau * phase;
    const pulse = sin(time * (3.74 + 0.36 * m.happy - 1.42 * m.rest) + offset);
    const scratch = sin(time * 17.73 + offset);
    const q = a.shake ?? 0;
    const afterBath = smooth(0.214, 0.55, q) * smooth(1.34, 0.974, q) * (1 - 0.762 * motion);
    const shake =
      sin(time * 25.4 + offset) * (smooth(0.14, 0.41, sin(time * 4)) * m.swing + afterBath * 1.251);
    return {
      g,
      phase,
      beat,
      t: time,
      dt,
      m,
      motion,
      pulse,
      shake,
      scratch,
      offset,
      local,
      yaw,
      turn,
      scale,
      height,
    };
  };
}
export type Rhythm = ReturnType<ReturnType<typeof strideState>>;

const forequarters = new Matrix4();
const hindquarters = new Matrix4();
// Raise the centre of mass during suspension, then compress on contact.
// Hindquarters, forequarters and head absorb different amounts of the motion.
function suspension(g: Gait, phase: number, front: boolean) {
  const a = footfall(g, phase, front, -1),
    b = footfall(g, phase, front, 1);
  const contact = (x: typeof a) =>
    x.planted ? smooth(0, 0.17, x.beat) * smooth(g.contact, g.contact - 0.14, x.beat) : 0;
  const landing = (x: typeof a) => smooth(0.15, 0, Math.min(x.beat, 1 - x.beat));
  const stride = 1 - Math.max(contact(a), contact(b));
  const high = Math.min(a.arc, b.arc);
  return (
    -0.019 -
    stride * 0.043 -
    0.021 * Math.max(landing(a), landing(b)) +
    (0.067 + 0.101 * g.gallop) * high * high +
    0.056 * g.gallop * sin((phase - (front ? 0.683 : 0.143)) * tau)
  );
}
export function stance(body: Body, legs: Leg[], d: DogPlan, r: Rhythm) {
  const { core, chest, hips } = body;
  const { phase, beat, g, m, motion, pulse, scratch, shake, turn, t } = r;
  const h = d.stand;
  const restY = d.depth * (d.whip ? 1.103 : 1.034);
  const frontLow = Math.min(h - 0.019, Math.max(restY + 0.049, h * 0.459 + d.ankle * 1.16));
  const awake = 1 - m.rest;
  const pounce = m.play * Math.max(0, sin(2.4 * t)) ** 6;
  const low = clamp01(m.sniff + m.eat);
  const crouch = clamp01(m.bow + pounce);
  const air = smooth(0.04, 1.05, r.height);
  const wiggle = sin(beat) * motion;
  const fGesture = -m.give * 0.036 + m.pet * 0.038;
  const bowWave = crouch * (0.923 + 0.057 * cos(t * 5));
  let front = h - (0.008 + 0.003 * m.weak) * awake + pulse * (0.005 - m.rest * 0.001);
  let rear = h - 0.004 + pulse * 0.004;
  front +=
    h *
    (motion * suspension(g, phase, true) -
      0.149 * low -
      0.041 * m.dig * scratch -
      0.04 * m.weak +
      0.079 * m.bark +
      0.041 * m.swim);
  rear +=
    h *
    (motion * suspension(g, phase, false) -
      0.026 * low +
      0.02 * m.dig * scratch +
      0.031 * m.bark -
      0.108 * m.swim);
  front = lerp(front, h * 0.956, m.sit);
  rear = lerp(rear, restY * 0.851, m.sit);
  front = lerp(front, frontLow + 0.016, bowWave);
  front = lerp(front, frontLow, m.rest) - m.curled * 0.022;
  rear = lerp(rear, restY * 0.911, m.rest) - m.curled * 0.01;
  // Short-legged dogs sit by leaning back further and rotating the pelvis.
  front += d.short ? 0.016 * m.sit : 0;
  const stretch = 0.053 * g.gallop * motion * cos(beat + 0.241);
  const span = d.span * (1 + stretch - 0.034 * m.curled);
  const pitch = Math.asin(clamp((rear - front) / span, -0.814, 0.814)) - 0.143 * air * cos(beat * 0.41);
  const side = motion * (1 - g.gallop * 0.63) * 0.027;
  const roll = side * cos(beat + 0.731) + shake * 0.097 + fGesture - 0.121 * m.rest;
  const tilt = clamp(turn, -0.7, 0.7) * motion * 0.18;
  core.position.set(
    0,
    (front + rear) * 0.5 + m.play * Math.abs(sin(beat)) * 0.031,
    -0.032 * m.sit - 0.049 * m.rest,
  );
  core.rotation.set(pitch, 0, roll - tilt, 'YXZ');
  chest.position.z = span * 0.5;
  hips.position.z = -span * 0.5;
  const twist = 0.047 * wiggle * (1 - 0.41 * g.gallop);
  chest.rotation.set(-pitch * 0.598, twist + 0.271 * m.curled, -0.39 * roll);
  hips.rotation.set(-pitch * 0.39, -twist - 0.243 * m.curled, -0.51 * roll);
  chest.scale.set(1 + 0.012 * pulse, 0.997 + 0.012 * pulse, 1);
  core.updateMatrix();
  chest.updateMatrix();
  hips.updateMatrix();
  forequarters.multiplyMatrices(core.matrix, chest.matrix);
  hindquarters.multiplyMatrices(core.matrix, hips.matrix);
  for (const leg of legs) {
    const { front: fore, s, side: hipX } = leg;
    const fall = footfall(g, phase, fore, s);
    const stride = motion * (1 - air * 0.911);
    const localPitch = pitch + (fore ? chest : hips).rotation.x;
    // Counter the motion of the shoulder blade and the changing length of
    // the back so each planted foot holds its place in the world.
    const axes = (fore ? forequarters : hindquarters).elements;
    const mountZ = axes[14] + hipX * axes[2];
    const balanceZ = (fore ? 1 : -1) * d.span * 0.5 - mountZ;
    const shoulderY = (fore ? front : rear) + hipX * roll * 0.59;
    const bend = (fore ? 1 : -1) * 0.025;
    let z = leg.toeZ + fall.z * stride + bend * motion + balanceZ * stride;
    let lift = fall.lift * stride;
    let rollFoot = fall.roll * stride;
    let toe = fall.arc * (fore ? 0.561 : 0.276) * stride;
    let spread = 0.023 + 0.031 * motion;
    if (fore) {
      const paw = s > 0 ? m.give : 0;
      const digging = m.dig * scratch * s;
      const scoop = (0.5 + 0.5 * sin(t * 17.73 + r.offset + s * 1.57)) * m.dig;
      z +=
        h * (0.126 * low + 0.105 * m.sit + 0.556 * m.rest + 0.528 * bowWave + 0.698 * paw + 0.243 * digging);
      lift += h * (0.714 * paw + 0.17 * scoop);
      rollFoot += 0.62 * scoop - 0.444 * paw - 0.756 * (m.rest + bowWave);
      toe += -0.587 * paw + 0.62 * scoop;
      spread += 0.129 * paw + 0.099 * m.rest + 0.094 * bowWave + 0.076 * m.dig;
    } else {
      z += h * (0.349 * m.sit + 0.277 * m.rest - 0.102 * bowWave);
      rollFoot += 0.524 * m.sit + 0.333 * m.rest;
      spread += 0.281 * m.sit + 0.29 * m.rest;
    }
    if (fore) {
      z -= 0.184 * h * m.curled;
      spread -= 0.097 * m.curled;
    } else spread += 0.073 * m.curled;
    const jumpZ = fore ? 0.024 : -0.394;
    z = lerp(z, h * jumpZ, air);
    lift = lerp(lift, h * (fore ? 0.454 : 0.331), air);
    rollFoot = lerp(rollFoot, fore ? 1.339 : 0.214, air);
    toe = lerp(toe, fore ? 1.116 : 0.612, air);
    lift += h * m.swim * (0.149 + 0.13 * fall.arc);
    placeLeg(leg, { shoulderY, pitch: localPitch, z, lift, roll: rollFoot, toe, spread });
  }
  return { front, low, crouch, pitch: pitch + chest.rotation.x, roll, air };
}
export type Stance = ReturnType<typeof stance>;
