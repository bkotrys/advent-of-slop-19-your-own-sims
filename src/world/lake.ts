import type { Life } from '../life.ts';
import { T, part, group, type Group } from '../sculpt.ts';
import { type Dip, type Duck, enter, together, drift, takeOff, flight, pool } from '../swim.ts';
import { frames } from '../anatomy.ts';
import { clamp, distance } from '../town.ts';
import { deck, surface, waterPlanes } from './water.ts';
import type { Sight } from './visibility.ts';

const { sin, cos, PI } = Math;
const playable = (d: Dip) => !d.headingBack && (d.phase === 'swim' || d.phase === 'launch');
const yellow = 0xffbc22,
  cream = 0xfff0bb;
function bird(female = false) {
  const root = group(),
    body = group(root);
  const feathers = female ? 0xa35c33 : yellow;
  const breast = female ? 0xe3aa6e : 0xffe164;
  const stripe = female ? 0x593a2a : 0xd37312;
  const scale = female ? 1.412 : 0.964;
  body.scale.setScalar(scale);
  part(body, 'ball', feathers, 0, 0.097, 0, 0.514, 0.347, 0.687);
  part(body, 'ball', breast, 0, 0.113, 0.082, 0.478, 0.34, 0.586);
  part(body, 'ball', feathers, 0, 0.167, -0.302, 0.307, 0.106, 0.284, 0.5);
  const head = group(body, 0, 0.338, 0.202);
  part(head, 'ball', breast, 0, 0, 0, 0.445, 0.419, 0.413);
  part(head, 'ball', female ? 0x865131 : 0xffce39, 0, 0.084, -0.046, 0.403, 0.314, 0.365);
  part(head, 'ball', female ? 0xffbe53 : 0xf9841c, 0, -0.038, 0.232, 0.249, 0.091, 0.216);
  part(head, 'ball', female ? 0xa76432 : 0xc1550d, 0, -0.074, 0.243, 0.23, 0.041, 0.19);
  for (const s of [-1, 1]) {
    if (female) {
      part(head, 'ball', stripe, s * 0.186, 0.023, -0.019, 0.051, 0.056, 0.197, 0.16);
      part(head, 'ball', cream, s * 0.174, 0.069, 0.007, 0.062, 0.047, 0.226, 0.194);
    }
    part(head, 'ball', 0x342327, s * 0.159, 0.019, 0.125, 0.061, 0.079, 0.065);
    part(head, 'ball', 0xffffef, s * 0.171, 0.033, 0.152, 0.023, 0.024, 0.021);
    part(body, 'ball', feathers, s * 0.216, 0.148, -0.057, 0.128, 0.203, 0.49, 0.143);
    if (female) {
      for (let j = 0; j < 3; j++)
        part(
          body,
          'ball',
          j === 1 ? 0x30777e : j ? stripe : cream,
          s * (0.256 - 0.009 * j),
          0.18,
          -0.121 - j * 0.053,
          0.052,
          0.129,
          0.113,
          0.402,
        );
    } else {
      part(body, 'ball', 0xffe47a, s * 0.254, 0.174, -0.065, 0.063, 0.149, 0.335, 0.164);
    }
  }
  if (!female) {
    for (const s of [-1, 1])
      part(head, 'ball', 0xffd743, s * 0.025, 0.197, -0.037, 0.074, 0.137, 0.061, -0.51, 0, s * 0.457);
  }
  const cue = group(root);
  const marker = part(cue, 'ring', 0xfffecc, 0, 0.031, 0, 1.53, 1.53, 0.237, -PI / 2);
  const beacon = part(cue, 'cone', 0xffbd25, 0, 0.841, 0, 0.222, 0.227, 0.232, PI);
  const draw = (b: Duck, t: number, guide: boolean, selected: boolean) => {
    root.position.set(b.x, surface, b.z);
    body.position.y = sin(t * 3.861) * 0.022;
    body.rotation.set(0.052 * sin(4 * t), b.angle, 0.042 * cos(5.2 * t), 'YXZ');
    head.rotation.set(0.162 * sin(t * 3.4), 0.321 * sin(t * 2.237), 0.074 * sin(4.786 * t));
    cue.visible = guide;
    if (guide) {
      const m = (female ? 1.824 : 1.425) + 0.133 * sin(4.72 * t);
      marker.scale.set(m, m, selected ? 0.509 : 0.273);
      marker.userData.ink = selected ? 0xffad00 : 0xfffeed;
      beacon.position.y = (female ? 1.19 : 0.899) + 0.073 * cos(4.72 * t);
      beacon.userData.ink = selected ? 0xff662c : 0xffc936;
    }
  };
  return { root, draw };
}

function carp(i: number) {
  const base = group(),
    tail = group(base, 0, 0, -0.142);
  const color = i % 3 ? 0xff9a34 : 0xffedd2;
  part(base, 'ball', color, 0, 0, 0, 0.172, 0.118, 0.412);
  part(base, 'ball', 0xeb6331, 0, 0.014, 0.078, 0.147, 0.107, 0.116, 0.147);
  for (const s of [-1, 1]) {
    part(tail, 'ball', color, s * 0.034, 0, -0.083, 0.062, 0.038, 0.187, 0, -s * 0.566);
    part(base, 'ball', color, s * 0.091, 0, -0.014, 0.06, 0.044, 0.168, 0, -s * 0.671);
  }

  function draw(t: number, d?: Dip) {
    const phi = (i < 4 ? 0 : PI) + i * 0.145 + t * 0.376;
    const rx = 3.649 + sin(i * 4.426) * 1.066,
      rz = 1.926 + 0.517 * sin(8.81 * i);
    const x = pool.x + rx * cos(phi),
      z = pool.z + rz * sin(phi);
    const evade = d ? Math.max(0, 1 - distance({ x, z }, d) / 2) : 0;
    base.position.set(x + evade * cos(phi), 0.106, z + evade * sin(phi));
    base.rotation.y = Math.atan2(-rx * sin(phi), rz * cos(phi));
    tail.rotation.y = sin(t * 12.142 + i) * 0.562;
  }
  return { base, draw };
}
export function leavingBoard(d: Dip) {
  return d.phase === 'launch'
    ? clamp((d.age - takeOff) / flight, 0, 1)
    : d.phase === 'ashore'
      ? 1 - clamp(d.age / flight, 0, 1)
      : 1;
}
export function jumpHeight(d: Dip) {
  return 0.771 * sin(PI * leavingBoard(d));
}
export function positionInWater(d: Dip, root: Group, breed: number) {
  const frame = frames[breed]!;
  const a = leavingBoard(d),
    sub = clamp((a - 0.287) / 0.713, 0, 1);
  const depth = surface - (frame.stand - 0.054) * root.scale.y + sin(d.elapsed * 7) * 0.039;
  root.position.set(d.x, deck + (depth - deck) * sub * sub + jumpHeight(d), d.z);
}

// Shape, posture and colour of the ripples also serve as navigation cues.
// The same scene remains alive in the background when the family walks by.
export class Lake {
  private water = waterPlanes();
  private family = enter(0);
  private layout = 0;
  private ducks = [bird(), bird(), bird(), bird(true)];
  private school = Array.from({ length: 7 }, (_, i) => carp(i));
  private target = group();
  constructor(scene: T.Scene) {
    scene.add(this.water.root);
    part(this.target, 'ring', 0xfffcdd, 0, 0.022, 0, 0.689, 0.689, 0.264, -PI / 2);
    part(this.target, 'cylinder', 0xffdf53, 0, 0.036, 0, 0.153, 0.037, 0.153);
  }
  draw(items: Group[], sight: Sight, time: number, life: Life) {
    const visible = sight.covers(pool.x, 0.417, pool.z, 9.52, false);
    this.water.root.visible = visible;
    if (!visible) return;
    const game = life.dip;
    const baths = life.s.count.swim ?? 0;
    const reunited = life.s.lastReunion === baths && baths > 0;
    const layout = reunited ? baths - 1 : baths;
    if (this.layout !== layout) {
      this.layout = layout;
      this.family = enter(layout);
    }
    const d = game ?? this.family;
    if (!game) {
      drift(d.mum, time, 4);
      for (const [i, b] of d.ducks.entries()) {
        if (!reunited) drift(b, time, i);
        else {
          const a = time * 0.514 + i * 1.763;
          b.x = d.mum.x + cos(a) * 1.01;
          b.z = d.mum.z + sin(a) * 0.718;
          b.angle = Math.atan2(-sin(a), 0.711 * cos(a));
        }
      }
    }
    const inWater = !!game && leavingBoard(game) > 0.89;
    this.water.update(time, d, inWater);
    const togetherNow = together(d);
    for (const [i, bird] of this.ducks.entries()) {
      const mother = i === d.ducks.length;
      const hint = !!game && playable(d) && !d.following.includes(i) && mother === togetherNow;
      bird.draw(d.ducks[i] ?? d.mum, time + i * 1.564, hint, d.chase === i);
      items.push(bird.root);
    }
    for (const f of this.school) {
      f.draw(time, inWater ? d : undefined);
      items.push(f.base);
    }
    if (game && playable(d) && d.aim && d.chase === undefined) {
      this.target.position.set(d.aim.x, surface, d.aim.z);
      this.target.scale.setScalar(0.951 + 0.165 * sin(time * 6.339));
      items.push(this.target);
    }
  }
}
