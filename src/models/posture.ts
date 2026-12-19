import { footCycle } from '../audio/landscape.ts';
import { Vector3, Matrix4, Euler, Quaternion } from 'three';
import type { Actor } from '../life.ts';
import { sitOnSeat } from '../rest.ts';
import { clamp } from '../town.ts';
import type { HumanBody } from './clothes.ts';
import type { HumanPlan } from './people.ts';
import type { Visage } from './portrait.ts';
import type { Attention, Spot3 } from './motion.ts';
import { smooth, tau, clamp01, lerp } from './rig.ts';
import { blink } from './gesture.ts';
import { reach } from './reach.ts';
const { sin, cos } = Math;
const target = new Vector3(),
  pole = new Vector3(),
  desired = new Quaternion(),
  angles = new Euler();
const scratch = new Vector3(),
  armSpace = new Matrix4();

function expression(a: Actor) {
  const p = a.pose;
  return {
    walk: +(a.move > 0.01),
    sleep: +(p === 'rest' || p === 'sleep'),
    seated: +sitOnSeat(a),
    pat: +(p === 'pet'),
    give: +(p === 'treat'),
    throw: +(p === 'fetch'),
    cue: +(p === 'train'),
    wave: +(p === 'social'),
    eat: +(p === 'meal'),
    wash: +(p === 'wash'),
    dig: +(p === 'garden'),
    work: +(p === 'work'),
    help: +(p === 'volunteer'),
    carry: +(p === 'delivery'),
    listen: +(p === 'vet'),
    tired: smooth(26, 7, a.energy),
    joy: smooth(37, 71, a.joy),
  };
}
type Cues = ReturnType<typeof expression>;
type BoneSpace = ReturnType<typeof animateKeeper>;
export type HumanMotion = ReturnType<BoneSpace>;
export function animateKeeper(a: Actor, d: HumanPlan) {
  let last = -100,
    phase = 0,
    steps = a.stride,
    heading = a.yaw,
    local = 0,
    previous = a.pose;
  let m = expression(a);
  const tags = Object.keys(m) as (keyof Cues)[];
  const offset = d.id * 1.042 + a.name.split('').reduce((n, c) => n + 0.0497 * c.charCodeAt(0), 0);
  return (time: number, subject?: Attention) => {
    const dt = Math.max(0, time - last),
      snap = dt > 0.611;
    const next = expression(a);
    if (snap) m = next;
    else
      for (const tag of tags)
        m[tag] = lerp(m[tag], next[tag], 1 - Math.exp(-dt * (tag === 'walk' ? 14.8 : 8.31)));
    if (previous !== a.pose) {
      local = 0;
      previous = a.pose;
    }
    local = snap ? 0.36 : local + dt;
    last = time;
    const turn = Math.atan2(sin(a.yaw - heading), cos(a.yaw - heading));
    heading += snap ? turn : turn * (1 - Math.exp(-dt * 17.65));
    const running = smooth(2.14, 4.14, a.move);
    const length = (d.leg - 0.128) * lerp(1.43, 2.38, running);
    phase = snap
      ? a.stride / (3 * length * d.scale)
      : (phase + Math.max(0, a.stride - steps) / (3 * length * d.scale)) % 1;
    if (a.move > 0) footCycle.set(a, phase % 1);
    steps = a.stride;
    const gait = m.walk;
    const swing = cos((phase - 0.19) * tau) * gait;
    const breath = sin(time * 2.631 + offset);
    const beat = cos((phase - 0.179) * tau * 2);
    const crouch = clamp01(
      m.pat +
        m.give * 0.923 +
        m.help * 0.881 +
        m.wash * (subject?.touch?.y !== undefined ? 0.859 : 0.241) +
        (subject?.palm?.y !== undefined ? m.cue * 0.963 : 0),
    );
    const lower = m.sleep;
    const focus = clamp01(m.give + m.pat + m.cue + m.throw);
    const toss = subject?.ballTime ?? -1;
    const cast = toss < 0 ? 0 : smooth(0.017, 0.308, toss);
    const finish = toss < 0 ? 0 : smooth(0.364, 0.986, toss);
    return {
      heading,
      offset,
      local,
      time,
      turn,
      m,
      phase,
      beat,
      breath,
      gait,
      length,
      running,
      swing,
      crouch,
      lower,
      focus,
      cast,
      finish,
      subject,
    };
  };
}

function toLocal(v: Vector3, a: Actor, d: HumanPlan, angle: number, goal: Spot3) {
  const x = goal.x - a.x,
    z = goal.z - a.z;
  return v
    .set(x * cos(angle) - z * sin(angle), goal.y - 0.069, x * sin(angle) + z * cos(angle))
    .divideScalar(d.scale);
}

export function posture(a: Actor, d: HumanPlan, body: HumanBody, r: HumanMotion) {
  const { hips, spine, torso } = body;
  const { phase, m, swing, length, gait, running, crouch, lower, turn, breath, beat, time, cast, finish } = r;
  const hipsTravel = gait * (0.064 + 0.019 * running + 0.046 * beat);
  const sway = 0.022 * sin(phase * tau) * gait;
  const tuck = crouch * 0.064 + 0.071 * m.dig;
  const rotation = 0.142 * swing + 0.341 * (0.528 - cast) * m.throw * (1 - finish);
  const forward = 0.02 * gait;
  let h = d.leg - hipsTravel + 0.006 * breath;
  let bend = 0.037 + 0.088 * gait + 0.143 * m.tired;
  const height = r.subject?.touch?.y;
  const shaking = r.subject?.palm?.y !== undefined ? m.cue : 0;
  const big = shaking * smooth(0.414, 0.613, r.subject?.palm?.y ?? 0);
  const kneel =
    r.subject?.palm?.y !== undefined
      ? clamp(0.245 + 0.319 * (r.subject.palm.y - 0.4), 0.207, 0.427)
      : height !== undefined && crouch > 0.041
        ? clamp(0.502 + 0.631 * (height - 1), 0.334, d.leg - 0.064)
        : 0.504;
  h = lerp(h, kneel, crouch) - m.dig * 0.103;
  h = lerp(h, 0.229, lower) - 0.053 * m.seated;
  bend += 0.235 * m.dig + 0.071 * m.work + 0.11 * m.cue + 0.182 * m.throw * (cast - finish);
  bend = lerp(bend, (shaking ? 0.649 - 0.301 * big : 0.431) + 0.037 * sin(time * 4.12), crouch);
  bend = lerp(bend, 0.464, lower) - 0.647 * m.seated;
  hips.position.set(sway, h, forward - tuck);
  hips.rotation.set(0, rotation, -0.021 * swing);
  spine.rotation.set(
    bend + 0.008 * breath,
    -1.876 * rotation + 0.341 * m.pat + (r.subject?.palm?.y !== undefined ? 0.48 * m.cue : 0),
    -0.078 * turn * gait - 0.247 * big + 0.107 * m.seated,
    'YXZ',
  );
  torso.rotation.set(0.019 * breath, 0.026 * sin(time * 1.2) * m.wave, 0.047 * m.wave * sin(time * 5.31));
  hips.updateMatrix();
  spine.updateMatrix();
  torso.updateMatrix();
  armSpace.multiplyMatrices(hips.matrix, spine.matrix).multiply(torso.matrix);
  for (const leg of body.legs) {
    const { upper, lower: shin, foot, thigh, calf, x, s, footY } = leg;
    const stance = lerp(0.567, 0.401, running);
    const step = (phase + (s > 0 ? 0 : 0.5)) % 1;
    const cycle = clamp01((step - stance) / (1 - stance));
    const airborne = sin(cycle * Math.PI);
    const travel =
      step < stance
        ? (0.5 * stance - step) * length
        : (smooth(0, 1, cycle) - 0.5) * stance * length - length * 0.044 * sin(cycle * tau);
    let z = lerp(0.042 * s, travel, gait);
    let roll = gait * airborne * (0.532 + 0.481 * sin(cycle * tau) + 0.477 * running);
    const soleFront = d.slim ? 0.253 : 0.267;
    let y = Math.max(
      footY + airborne * gait * (0.152 + 0.147 * running),
      soleFront * sin(roll) + footY * cos(roll) - 0.006,
    );
    let side = x + (0.017 + 0.018 * gait) * s;
    const front = s > 0;
    const heel = smooth(0.867, 0.571, h / d.leg);
    z = lerp(z, front ? 0.165 + 0.163 * heel : -0.168 - 0.247 * heel, crouch);
    y = lerp(
      y,
      front ? footY : footY + soleFront * sin(1.314 * heel) + footY * (cos(1.314 * heel) - 1),
      crouch,
    );
    side += s * (0.047 * crouch + 0.077 * m.dig);
    roll = lerp(roll, front ? 0 : 1.314 * heel, crouch);
    z = lerp(z, front ? 0.491 : 0.623, lower);
    side += s * 0.127 * lower;
    roll = lerp(roll, -0.168, lower);
    y += 0.013 * lower;
    y -= m.seated * 0.426;
    side -= s * m.seated * 0.117;
    roll += m.seated * 0.394;
    target.set(side, y, z);
    pole.set(s * (0.087 + 0.221 * crouch + 0.24 * m.dig + 0.361 * lower), 0.2 * crouch, 1);
    desired.setFromEuler(angles.set(roll, s * (0.064 + 0.217 * lower), 0, 'YXZ'));
    reach(hips.matrix, upper, shin, foot, thigh, calf, target, pole, desired);
  }
  const look = r.subject;
  if (look) toLocal(scratch, a, d, r.heading, look);
  return look && scratch.z > -0.067 ? clamp(Math.atan2(scratch.x, scratch.z), -0.834, 0.834) : 0;
}
export function hands(a: Actor, d: HumanPlan, body: HumanBody, r: HumanMotion) {
  const { m, time, local, swing, gait, lower, running, crouch, subject, cast, finish, heading } = r;
  const stroke = sin(time * 5.715);
  const teach = sin(local * 3.13);
  const talk = sin(time * 9.711);
  const base = body.hips.position.y + d.torso;
  const shoulderZ = armSpace.elements[14];
  for (const limb of body.arms) {
    const { x, s, origin, elbow, hand, fingers, arm, fore } = limb;
    const reachLength = arm + fore;
    const right = s < 0;
    const wave = right ? m.wave : 0;
    const foot = swing * s;
    const manual = right ? m.throw : 0;
    const relaxed = base - reachLength;
    let u = x + s * (0.112 + 0.031 * gait);
    let v =
      relaxed +
      0.023 +
      0.018 * sin(time * 1.77 + s) +
      gait * (0.154 + 0.137 * running) +
      Math.abs(foot) * 0.083;
    let z = shoulderZ + 0.088 + foot * (0.223 + 0.124 * running) + 0.069 * gait;
    let wrist = -0.161 - 0.154 * gait - 0.275 * foot;
    let twist = s * 0.037;
    let curl = 0.289 + 0.313 * gait;
    let poleX = s * 0.506,
      poleY = -0.284;
    if (wave > 0.001) {
      u = lerp(u, s * (0.586 + 0.115 * talk), wave);
      v = lerp(v, base + 0.278 + 0.054 * cos(time * 9), wave);
      z = lerp(z, 0.357, wave);
      wrist = lerp(wrist, -2.962 + 0.146 * talk, wave);
      twist = lerp(twist, s * 0.831, wave);
      curl = lerp(curl, 0.017, wave);
      poleX += 0.68 * s * wave;
      poleY -= wave;
    }
    if (m.eat > 0.001 || m.work > 0.001 || m.dig > 0.001 || m.help > 0.001) {
      const spoon = Math.pow(0.5 + 0.5 * cos(time * 4.774), 1.7);
      const snack = m.eat * (right ? 1 : 0);
      u = lerp(u, s * (0.146 + 0.108 * spoon), m.eat);
      v = lerp(v, base - 0.324 + snack * 0.581 * spoon, m.eat);
      z = lerp(z, 0.456 + 0.046 * sin(time * 4.774), m.eat);
      const handsBusy = clamp01(m.work + m.dig + m.help);
      const typing = sin(time * 22.2 + 1.57 * s);
      u = lerp(u, s * (0.144 + 0.041 * sin(time * 6.112 + s)), handsBusy);
      v = lerp(v, base - 0.41 + 0.031 * typing + 0.161 * m.dig * s - 0.117 * m.help, handsBusy);
      z = lerp(z, 0.542 + 0.084 * m.dig + 0.14 * m.help + 0.041 * stroke, handsBusy);
      wrist = lerp(wrist, -1.311 - 0.349 * typing - 0.482 * spoon * snack, clamp01(m.eat + handsBusy));
      twist = lerp(twist, s * (m.work * 1.219 + 0.343), handsBusy);
      curl = lerp(curl, 0.861, m.dig + 0.482 * snack);
    }
    if (m.cue > 0.001) {
      const giving = subject?.palm;
      const front = right ? 0.953 : 0.376;
      u = lerp(u, s * (0.314 + 0.081 * teach), m.cue);
      v = lerp(v, base - 0.57 + front * (0.533 + 0.141 * teach), m.cue);
      z = lerp(z, 0.489 + 0.151 * front + 0.041 * teach, m.cue);
      wrist = lerp(wrist, right ? -2.45 - 0.251 * teach : -1.106, m.cue);
      twist = lerp(twist, s * 0.709, m.cue);
      curl = lerp(curl, 0.197, m.cue);
      poleY -= 0.736 * m.cue;
      if (giving && right) {
        toLocal(scratch, a, d, heading, giving);
        const meet = m.cue * smooth(0.077, 0.345, local);
        u = lerp(u, scratch.x, meet);
        v = lerp(v, scratch.y - 0.044, meet);
        z = lerp(z, scratch.z - 0.086, meet);
        wrist = lerp(wrist, -1.511, meet);
        twist = lerp(twist, -s * 1.559, meet);
      }
    }
    if (crouch > 0.001) {
      const touch = subject?.touch;
      if (touch) toLocal(scratch, a, d, heading, touch);
      else scratch.set(0, 1.1, 0.803);
      if (right) {
        const under = m.give;
        const pet = clamp01(m.pat + m.give);
        const left = 0.021 + 0.027 * cos(time * 4.747);
        const forward = lerp(0.132 + 0.069 * stroke, 0.105, under);
        u = lerp(u, scratch.x + s * left, pet);
        v = lerp(v, scratch.y + 0.046 + 0.022 * stroke - 0.129 * under, pet);
        z = lerp(z, scratch.z - forward, pet);
        wrist = lerp(wrist, -1.463 - 0.104 * stroke, pet);
        twist = lerp(twist, s * (1.569 - under * 3.138), pet);
        curl = lerp(curl, 0.231 + 0.226 * under, pet);
      } else {
        u = lerp(u, 0.31, crouch);
        v = lerp(v, base - 0.617, crouch);
        z = lerp(z, 0.414, crouch);
        wrist = lerp(wrist, -0.473, crouch);
        twist = lerp(twist, 0.236, crouch);
      }
      poleX += s * 0.171 * crouch;
      poleY -= crouch * 0.139;
    }
    if (m.wash > 0.001) {
      if (subject?.touch) {
        toLocal(scratch, a, d, heading, subject.touch);
        const swirl = 6.639 * time + s * 1.117;
        u = lerp(u, scratch.x + s * 0.191 + 0.047 * cos(swirl), m.wash);
        v = lerp(v, scratch.y + 0.071 + 0.046 * sin(swirl), m.wash);
        z = lerp(z, scratch.z - 0.046 + 0.069 * cos(swirl), m.wash);
      } else {
        const lift = 0.5 + 0.5 * cos(time * 4.144);
        u = lerp(u, s * (0.113 + 0.062 * lift) + 0.044 * stroke, m.wash);
        v = lerp(v, base - 0.273 + 0.548 * lift + 0.058 * stroke, m.wash);
        z = lerp(z, 0.554 - 0.069 * lift + 0.039 * s * stroke, m.wash);
      }
      wrist = lerp(wrist, -1.486 + 0.234 * stroke, m.wash);
      twist = lerp(twist, s * 1.221, m.wash);
      curl = lerp(curl, 0.426, m.wash);
    }
    if (manual > 0.001) {
      const finishSwing = sin(cast * Math.PI);
      const active = manual * (1 - finish);
      u = lerp(u, s * 0.408, active);
      v = lerp(v, base + 0.089 + 0.491 * finishSwing - 0.124 * cast, active);
      z = lerp(z, -0.222 + 0.923 * cast, active);
      wrist = lerp(wrist, -2.777 + 1.392 * cast, active);
      twist = lerp(twist, s * 0.593, active);
      curl = lerp(curl, 0.716 - 0.561 * cast, active);
      poleX += s * 1.048 * active;
      poleY -= 0.606 * active;
    }
    if (lower > 0.001) {
      u = lerp(u, 0.217 * s, lower);
      v = lerp(v, 0.522 + 0.072 * s, lower);
      z = lerp(z, 0.452 + 0.042 * s, lower);
      wrist = lerp(wrist, -1.537, lower);
      twist = lerp(twist, s * 1.47, lower);
    }
    if (m.listen > 0.001 && s > 0) {
      u = lerp(u, 0.276, m.listen);
      v = lerp(v, base - 0.116 + 0.012 * sin(time * 2.628), m.listen);
      z = lerp(z, 0.578, m.listen);
      wrist = lerp(wrist, -1.712, m.listen);
      twist = lerp(twist, 0.034, m.listen);
      curl = lerp(curl, 0.887, m.listen);
    }
    if (m.carry > 0.001) {
      // Hold a level tray in front of the chest, even in mid-stride.
      u = lerp(u, s * 0.284, m.carry);
      v = lerp(v, base - 0.289 + 0.012 * sin(time * 2.63), m.carry);
      z = lerp(z, 0.601, m.carry);
      wrist = lerp(wrist, -1.47, m.carry);
      twist = lerp(twist, s * 1.52, m.carry);
      curl = lerp(curl, 0.266, m.carry);
    }
    u += m.seated * 0.014 * s;
    v -= 0.097 * m.seated;
    z -= 0.137 * m.seated;
    target.set(u, v, z);
    pole.set(poleX, poleY, -1);
    desired.setFromEuler(angles.set(wrist, 0, twist, 'ZXY'));
    reach(armSpace, origin, elbow, hand, arm, fore, target, pole, desired);
    fingers.rotation.z = -s * curl;
  }
}

export function animateVisage(
  a: Actor,
  d: HumanPlan,
  body: HumanBody,
  f: Visage,
  r: HumanMotion,
  look: number,
) {
  const { head, spine, torso } = body;
  const { offset, m, gait, time, subject, lower, focus, crouch } = r;
  const fidget = sin(time * 1.662 + offset);
  const chat = 0.5 + 0.5 * sin(time * 11.483);
  const tilt = (0.088 - 0.061 * m.sleep) * sin(time * 0.818 + offset);
  let turn = (1 - gait) * 0.116 * fidget + 0.143 * gait * clamp(r.turn, -0.743, 0.743);
  let down = 0.039 + 0.119 * m.tired + 0.127 * m.dig + 0.146 * m.work + 0.351 * focus + 0.173 * crouch;
  if (subject) {
    toLocal(scratch, a, d, r.heading, subject);
    const y = armSpace.elements[13] + 0.531;
    turn = lerp(turn, look, 0.889);
    down = clamp(Math.atan2(y - scratch.y, Math.max(0.29, scratch.z)), -0.517, 0.793);
  }
  const angle = lerp(down, 0.566, lower) - 0.668 * m.seated - spine.rotation.x - torso.rotation.x;
  head.rotation.set(
    angle + 0.024 * r.breath + 0.021 * r.beat * gait,
    turn + 0.129 * r.swing - 0.263 * m.pat - (r.subject?.palm?.y !== undefined ? 0.583 * m.cue : 0),
    tilt * (1 - gait) + 0.216 * lower - 0.078 * m.pat,
    'YXZ',
  );
  const blinked = clamp01(
    (subject?.portrait ? 0 : blink(time, offset)) + m.sleep + 0.77 * m.pat * smooth(0.65, 0.97, fidget),
  );
  for (const { eye, gaze, scale, smile, sign } of f.eyes) {
    const squint = (1 - 0.194 * m.tired) * (1 - blinked);
    eye.scale.set(scale, scale * 0.875 * Math.max(0.001, squint), scale);
    smile.scale.setScalar(Math.max(0.001, smooth(0.68, 0.964, blinked)));
    gaze.position.x = -sign * 0.006 + 0.021 * turn;
    gaze.position.y = -0.018 * down + 0.003 * sin(time * 2.7 + offset);
  }
  for (const brow of f.brows) {
    const s = Math.sign(brow.position.x);
    brow.position.y = 0.379 + 0.015 * m.wave + 0.023 * (s > 0 ? 1 : 0) * m.cue - 0.012 * m.tired;
    brow.rotation.z =
      -s * ((d.roman ? 0.269 : d.slim ? 0.159 : 0.211) + 0.051 * m.pat + 0.071 * m.wave + 0.091 * m.tired);
  }
  const grin = clamp01(m.joy * 0.683 + m.cue * 0.266 + m.pat * 0.928 + m.wave * chat + m.eat * chat * 0.427);
  f.smile.scale.y = (0.463 + 0.596 * grin) * (1 - 0.79 * lower) * (d.roman ? 0.79 : 1);
  f.smile.scale.x = (0.835 + 0.184 * grin) * (d.roman ? 0.812 : d.leon ? 1.044 : 0.965);
}
