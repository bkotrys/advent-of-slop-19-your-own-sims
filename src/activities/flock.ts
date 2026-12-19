import { group, part, bar, shadow, type Group } from '../sculpt.ts';
import { type Point, clamp, distance, pt } from '../atlas.ts';
import { practicePen as pen, sheepRun } from '../outdoors.ts';
import { paw, brass, ivory, dark, sides, walnut } from '../world/facade.ts';
import type { Sight } from '../world/visibility.ts';
import { type Herd, type Lamb, flock, gate, pressureSpot } from './herding.ts';
import type { Event } from './course.ts';

const { PI, sin, cos } = Math;
const coat = [0xfff6de, 0xbd9374, 0xfffcf1, 0x646475];
const muzzle = [0x55403a, 0x572d24, 0xbd9987, 0x30222b];
const scarves = [0xdd3a2f, 0x1d8f91, 0x8c58ac, 0xe68c1b];
const leaf = 0x218b57;
function wool(u: Group, c: number, rx: number, ry: number, rz: number, s: number, n: number) {
  part(u, 'ball', c, 0, 0, 0, rx * 2, ry * 2, rz * 2);
  for (let i = 0; i < n; i++) {
    const k = (i / (n - 1)) * 1.978 - 0.987;
    const r = Math.sqrt(1 - k * k),
      t = i * 2.39996,
      z = s * (1 + 0.138 * cos(i * 8.116));
    part(
      u,
      'ball',
      c,
      rx * r * cos(t) * 0.916,
      ry * k * 0.932,
      rz * r * sin(t) * 0.935,
      z,
      z * 0.905,
      z * 0.926,
      0.3 * t,
      0.24 * t,
      0.263 * t,
    );
  }
}
function lamb(i: number) {
  const g = group(),
    b = group(g, 0, 0.906),
    head = group(b, 0, 0.04, 0.55);
  const body = group(b),
    white = coat[i]!,
    brown = muzzle[i]!;
  const legs: Group[] = [],
    ears: Group[] = [],
    eyes: Group[] = [];
  const profile = group(head, 0, 0, 0.137);
  const tail = group(b, 0, 0.067, -0.71);
  shadow(g, 0, 0, 1.687, 2.411, 0.094);
  wool(body, white, 0.484, 0.477, 0.677, 0.364, 44);
  part(tail, 'ball', white, 0, -0.076, -0.086, 0.278, 0.423, 0.271, 0.314);
  part(b, 'cylinder', scarves[i]!, 0, -0.068, 0.519, 0.855, 0.165, 0.799, 1.151);
  part(b, 'cup', brass, 0, -0.367, 0.83, 0.192, 0.204, 0.163, PI);
  part(b, 'ball', walnut, 0, -0.46, 0.856, 0.114, 0.11, 0.092);
  part(profile, 'ball', brown, 0, 0.009, 0.106, 0.784, 0.813, 0.731);
  part(profile, 'ball', brown, 0, -0.123, 0.338, 0.612, 0.486, 0.551);
  part(profile, 'ball', 0xefad9a, 0, -0.182, 0.537, 0.453, 0.245, 0.201);
  const tuft = group(profile, 0, 0.346, 0.137);
  wool(tuft, white, 0.34, 0.147, 0.31, 0.198, 15);
  bar(profile, 0x4c2631, 0, -0.176, 0.639, 0, -0.252, 0.622, 0.019);
  for (const s of sides) {
    const ear = group(profile, s * 0.293, 0.212, 0.048);
    ears.push(ear);
    part(ear, 'ball', brown, 0.142 * s, 0, 0, 0.427, 0.212, 0.255, 0, 0, -0.364 * s);
    part(ear, 'ball', 0xe88e87, 0.177 * s, -0.013, 0.064, 0.272, 0.144, 0.171, 0, 0, -0.374 * s);
    const eye = group(profile, s * 0.195, 0.051, 0.435);
    eyes.push(eye);
    part(eye, 'ball', 0x2d1b20, 0, 0, 0, 0.113, 0.154, 0.08, 0.02, s * 0.35);
    part(eye, 'ball', 0xffffee, -0.02, 0.035, 0.034, 0.044, 0.049, 0.026);
    part(profile, 'ball', dark, s * 0.09, -0.165, 0.631, 0.067, 0.04, 0.029, 0.01, s * 0.261, 0.31 * s);
    bar(profile, 0x4c2631, 0, -0.252, 0.622, s * 0.075, -0.226, 0.629, 0.016);
    for (const f of sides) {
      const leg = group(b, 0.298 * s, -0.181, 0.383 * f);
      legs.push(leg);
      part(leg, 'ball', white, 0, -0.103, 0, 0.318, 0.43, 0.32);
      part(leg, 'cup', brown, 0, -0.37, 0, 0.164, 0.466, 0.158);
      part(leg, 'soft', 0x3c2829, 0, -0.561, 0.024, 0.193, 0.206, 0.223);
    }
  }
  if (i === 2) {
    for (let k = 0; k < 6; k++) {
      const t = (k * PI) / 3;
      part(
        tuft,
        'ball',
        0xff6d82,
        -0.216 + 0.083 * cos(t),
        0.082 + 0.091 * sin(t),
        0.343,
        0.12,
        0.143,
        0.098,
      );
    }
    part(tuft, 'ball', brass, -0.216, 0.082, 0.393, 0.112, 0.113, 0.076);
  } else if (i === 1 || i === 3) {
    for (const s of sides) {
      part(profile, 'ring', 0xf3cb8b, s * 0.386, 0.293, 0.123, 0.306, 0.311, 0.813, 0.067, 0.891 * s);
    }
  }
  const size = [1.021, 0.975, 0.893, 1.046][i]!;
  g.scale.setScalar(size);
  return {
    g,
    pose(q: Lamb, t: number, near: boolean) {
      g.position.set(q.x, 0, q.z);
      g.rotation.y = q.yaw;
      const run = clamp(q.speed * 0.417, 0, 1);
      const phi = t * 2.49 + i * 1.637;
      const idle = clamp((sin(0.419 * phi + q.rest) - 0.186) * 2.617, 0, 1) * (1 - run) * (near ? 0 : 1);
      b.position.y = 0.905 + sin(phi) * 0.014 + run * (0.04 - 0.043 * cos(q.stride * 2));
      b.rotation.x = run * 0.077 * sin(q.stride);
      head.rotation.set(
        0.132 + idle * 0.921 + 0.052 * sin(phi),
        sin(0.614 * phi) * (0.241 - 0.138 * run),
        0.083 * cos(phi * 0.955),
      );
      head.position.y = 0.13 - idle * 0.361;
      tail.rotation.y = sin(phi * 2.176) * 0.457;
      for (const [k, l] of legs.entries())
        l.rotation.x = (k === 0 || k === 3 ? 1 : -1) * run * 0.731 * cos(q.stride);
      for (const [k, ear] of ears.entries())
        ear.rotation.z = (k ? 1 : -1) * (0.087 * sin(phi * 1.44) + 0.203 * run * sin(q.stride * 2));
      for (const eye of eyes) eye.scale.y = 0.98 - 0.906 * clamp((sin(phi * 0.823) - 0.995) * 200, 0, 1);
    },
  };
}
function pennant() {
  const g = group();
  for (const s of sides) {
    const u = group(g, pen.x + s * pen.w * 0.5, 0, gate.z + 0.619);
    bar(u, walnut, 0, 0, 0, 0, 2.494, 0, 0.077);
    part(u, 'ball', brass, 0, 2.516, 0, 0.197, 0.191, 0.197);
    part(u, 'soft', leaf, 0.521 * s, 2.066, 0, 1.07, 0.69, 0.059);
    part(u, 'box', ivory, 0.946 * s, 2.067, 0, 0.075, 0.661, 0.071);
    paw(u, s * 0.44, 2.086, 0.04, 0.491, ivory);
  }
  for (let k = -8; k <= 8; k++)
    part(g, 'soft', 0xfff5c2, pen.x + k * 0.357, 0.106, gate.z + 0.615, 0.198, 0.03, 0.096);
  for (let n = 0; n < 3; n++)
    for (const s of sides) {
      bar(
        g,
        0xbbea64,
        pen.x,
        0.114,
        gate.z + 0.916 + n * 0.638,
        pen.x + s * 0.652,
        0.114,
        gate.z + 1.327 + n * 0.638,
        0.118,
      );
    }
  const { left, right, bottom } = sheepRun;
  for (let i = 0; i < 16; i++) {
    const u = i / 16;
    for (const x of [left - 0.792, right + 0.792]) {
      const z = gate.z + 1.583 + u * (bottom - gate.z - 1.583);
      part(g, 'soft', ivory, x, 0.095, z, 0.07, 0.037, 0.431);
    }
    for (let j = 0; j < 2; j++)
      part(
        g,
        'soft',
        ivory,
        left - 0.792 + (right - left + 1.584) * (u + j / 32),
        0.095,
        bottom + 0.537,
        0.368,
        0.037,
        0.061,
      );
  }
  return g;
}
export class Flock {
  private group = [0, 1, 2, 3].map(lamb);
  private rest = flock();
  private target = group();
  private pulse = group();
  private way = group();
  private flags = pennant();
  private gateMarks = group();
  constructor() {
    for (let i = 0; i < 4; i++) {
      part(
        this.gateMarks,
        'ring',
        ivory,
        pen.x + (i - 1.5) * 0.81,
        0.16,
        gate.z + 0.26,
        0.556,
        0.556,
        0.819,
        PI / 2,
      );
      part(
        this.gateMarks,
        'cylinder',
        0x36b16b,
        pen.x + (i - 1.5) * 0.81,
        0.169,
        gate.z + 0.26,
        0.483,
        0.064,
        0.483,
      );
    }
    part(this.target, 'ring', 0xffde33, 0, 0.15, 0, 1.926, 1.926, 0.504, PI / 2);
    part(this.target, 'cone', brass, 0, 2.339, 0, 0.558, 0.59, 0.56, PI);
    part(this.target, 'cone', ivory, 0, 2.53, 0, 0.362, 0.312, 0.362, PI);
    for (let k = 0; k < 26; k++) {
      const a = (k * 2 * PI) / 26;
      part(this.pulse, 'ball', 0xffffdb, sin(a), 0, cos(a), 0.066, 0.165, 0.048, 0, a);
    }
    part(this.way, 'ring', ivory, 0, 0.119, 0, 0.814, 0.814, 0.681, PI / 2);
    paw(this.way, 0, 0.121, 0, 0.431, 0xf1ad1d).rotation.x = -PI / 2;
  }
  wander(items: Group[], t: number, sight: Sight, dog: Point) {
    if (!sight.covers(26, 0.94, -60, 10.452)) return;
    for (const [i, l] of this.rest.entries()) {
      const origin = idleLambs[i]!;
      l.x = origin.x + sin(t * 0.253 + i) * 1.307;
      l.z = origin.z + cos(t * 0.313 + i) * 0.978;
      if (!sight.covers(l.x, 0.937, l.z, 1.596)) continue;
      l.stride = t * 1.163 + i;
      l.yaw = Math.atan2(cos(t * 0.253 + i), -sin(t * 0.313 + i));
      const p = towardsPlayer(l, dog),
        near = distance(l, dog) < 3.15;
      if (near) l.yaw = Math.atan2(p.x, p.z);
      l.speed = near ? 0.002 : 0.412;
      const s = this.group[i]!;
      s.pose(l, t, near);
      items.push(s.g);
    }
  }
  draw(e: Event, h: Herd, t: number, items: Group[]) {
    const a = e.player;
    items.push(this.flags, this.gateMarks);
    for (const [i, l] of h.lambs.entries()) {
      this.gateMarks.children[2 * i + 1]!.visible = l.home;
      const s = this.group[i]!;
      s.pose(l, t, distance(a, l) < 3.728);
      items.push(s.g);
    }
    if (h.bark > 1.536 - 0.782) {
      const r = h.radius * (1 - (h.bark - 1.536 + 0.782) / 0.782);
      const wave = clamp(r, 0.02, h.radius);
      this.pulse.position.set(a.x, 0.225, a.z);
      this.pulse.scale.set(wave, 1, wave);
      items.push(this.pulse);
    }
    const l = h.lambs[h.lead];
    const q = l ? pressureSpot(l) : h.waypoint;
    if (q && distance(q, a) > 0.716) {
      this.way.position.set(q.x, 0, q.z);
      items.push(this.way);
    }
    if (l) {
      this.target.position.set(l.x, 0, l.z);
      this.target.children[1]!.position.y = 2.27 + 0.148 * sin(t * 4.79);
      this.target.children[2]!.position.y = 2.46 + 0.148 * sin(t * 4.79);
      items.push(this.target);
    }
  }
}
const idleLambs = flock();
const towardsPlayer = (l: Lamb, dog: Point) => pt(dog.x - l.x, dog.z - l.z);
