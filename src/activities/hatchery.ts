import type { Character } from '../cast.ts';
import { group, part, shadow, type Group } from '../sculpt.ts';
import { ivory, brass, sides } from '../world/facade.ts';
import { clamp } from '../atlas.ts';
import { frameSize } from '../album.ts';
import type { Viewpoint } from './course.ts';
import { type Hatch, litter, baby, laneX, shadowLane, warningTime } from './hatch.ts';
const { sin, cos, PI } = Math;
const shellColors = [0xd26642, 0x369883, 0x377db6],
  rims = [0xffd062, 0xaad949, 0x7cead6],
  ink = 0x20323a;
function turtle(i: number) {
  const g = group(),
    c = shellColors[i]!,
    edge = rims[i]!;
  const green = [0x92be55, 0x64bf7c, 0x67b88e][i]!;
  part(g, 'ball', 0xffe6aa, 0, 0.261, 0, 0.829, 0.383, 1.046);
  part(g, 'ball', c, 0, 0.357, -0.023, 0.941, 0.547, 1.113);
  part(g, 'ring', edge, 0, 0.314, -0.023, 1.094, 1.239, 0.961, PI * 0.5);
  part(g, 'cone', green, 0, 0.211, -0.647, 0.198, 0.394, 0.174, -PI * 0.5);
  for (let j = 0; j < 7; j++) {
    const a = (j * PI) / 3;
    const node = group(g, 0, 0, 0, a);
    part(
      node,
      'bud',
      edge,
      0,
      j === 6 ? 0.615 : 0.496,
      j === 6 ? 0 : 0.318,
      0.322,
      0.111,
      0.314,
      j === 6 ? 0 : 0.437,
    );
    part(
      node,
      'bud',
      c,
      0,
      j === 6 ? 0.634 : 0.519,
      j === 6 ? 0 : 0.332,
      0.263,
      0.114,
      0.238,
      j === 6 ? 0 : 0.437,
    );
  }
  const head = group(g, 0, 0.361, 0.434);
  part(head, 'ball', green, 0, 0, 0.247, 0.531, 0.523, 0.592);
  part(head, 'ball', 0xd3e989, 0, -0.116, 0.381, 0.443, 0.277, 0.386);
  part(head, 'ball', ink, 0, -0.092, 0.571, 0.146, 0.028, 0.021);
  const fins = sides.flatMap((s) => {
    part(head, 'ball', ink, s * 0.159, 0.055, 0.468, 0.129, 0.15, 0.122);
    part(head, 'ball', 0xffffff, s * 0.14, 0.087, 0.518, 0.039, 0.037, 0.045);
    part(head, 'ball', 0xff9980, s * 0.188, -0.037, 0.432, 0.076, 0.044, 0.063);
    part(head, 'ball', 0x398461, s * 0.069, -0.01, 0.538, 0.036, 0.033, 0.021);
    return [true, false].map((front) => {
      const hinge = group(g, s * 0.274, 0.205, front ? 0.273 : -0.298);
      part(
        hinge,
        'ball',
        green,
        s * (front ? 0.279 : 0.222),
        0,
        -0.077,
        front ? 0.701 : 0.53,
        0.139,
        0.267,
        0,
        0.423 * s,
      );
      part(hinge, 'ball', 0x479150, s * 0.343, 0.063, -0.108, 0.097, 0.022, 0.09);
      part(hinge, 'ball', 0xacdc6c, s * 0.208, 0.064, -0.032, 0.128, 0.021, 0.129);
      return { hinge, s, front };
    });
  });
  const track = group();
  shadow(track, 0, 0, 1.571, 1.765);
  for (let j = 0; j < 7; j++)
    part(
      track,
      'ball',
      0xd3a365,
      j % 2 ? 0.442 : -0.404,
      0.034,
      -0.267 - j * 0.321,
      0.204,
      0.016,
      0.323,
      0,
      j % 2 ? 0.359 : -0.389,
    );
  const wave = group();
  part(wave, 'ring', 0xf3ffea, 0, 0.243, 0, 1.562, 1.524, 0.299, PI / 2);
  return { g, fins, head, track, wave };
}
function nest() {
  const g = group();
  part(g, 'ball', 0xefbc7c, 0, 0.013, 0, 2.097, 0.332, 1.452);
  part(g, 'ball', 0xb47c49, 0, 0.144, 0, 1.609, 0.132, 1.133);
  for (let j = 0; j < 22; j++) {
    const a = (j * PI) / 11;
    part(
      g,
      'bud',
      j % 3 === 0 ? 0xf9cb8d : 0xf0b766,
      0.914 * cos(a),
      0.103,
      0.676 * sin(a),
      0.463,
      0.271 + 0.08 * sin(4 * j),
      0.371,
    );
  }
  const halves = sides.map((s) => {
    const n = group(g);
    part(n, 'ball', 0xfffadc, 0, 0, 0, 0.683, 1.071, 0.93);
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3;
      part(
        n,
        'cone',
        0xffefce,
        -s * 0.241,
        0.361 * cos(a),
        0.295 * sin(a),
        0.215,
        0.331,
        0.181,
        0,
        0,
        s * PI * 0.5,
      );
    }
    for (let j = 0; j < 9; j++)
      part(
        n,
        'ball',
        0xd7b67c,
        s * 0.219,
        0.383 * sin(j * 6.777),
        0.257 * cos(4.723 * j),
        0.081,
        0.052,
        0.079,
      );
    return n;
  });
  return { g, halves };
}
function seabird() {
  const g = group();
  part(g, 'ball', ivory, 0, 0, 0.012, 0.535, 0.441, 1.088);
  part(g, 'ball', 0xfffbde, 0, 0.126, 0.461, 0.465, 0.445, 0.459);
  part(g, 'cone', brass, 0, 0.102, 0.794, 0.194, 0.527, 0.124, PI / 2);
  part(g, 'ball', 0xe8ecf1, 0, 0.02, -0.568, 0.497, 0.104, 0.528, -0.26);
  const wings = sides.map((s) => {
    part(g, 'ball', ink, s * 0.14, 0.171, 0.623, 0.078, 0.073, 0.086);
    const upper = group(g, s * 0.141, 0.024, 0);
    part(upper, 'ball', 0xc6d2d7, s * 0.34, 0, 0, 0.943, 0.138, 0.548);
    const tip = group(upper, 0.689 * s, 0, 0);
    part(tip, 'ball', 0xbecbcb, s * 0.247, 0, -0.072, 0.858, 0.112, 0.45, 0, s * 0.267);
    for (let j = 0; j < 4; j++)
      part(
        tip,
        'ball',
        j === 3 ? 0xfff7dc : 0x303743,
        s * (0.579 - 0.118 * j),
        0,
        -0.116 * j,
        0.622,
        0.058,
        0.137,
        0,
        s * (0.099 + 0.148 * j),
      );
    return { s, upper, tip };
  });
  const spot = group();
  shadow(spot, 0, 0, 3.911, 1.417, 0.07);
  return { g, wings, spot };
}
function debris(k: number) {
  const g = group(),
    body = group(g, 0, 0.233, 0, k * 2.013);
  body.rotation.z = 1.396;
  const c = [0x327da9, 0xc6443d, 0x237f5b][k]!;
  part(body, 'cylinder', c, 0, 0, 0, 0.383, 0.772, 0.381);
  part(body, 'cylinder', ivory, 0, 0, 0, 0.39, 0.273, 0.395);
  if (k === 1) {
    for (const s of sides) part(body, 'cylinder', 0xd0d1db, 0, s * 0.391, 0, 0.421, 0.065, 0.42);
  } else {
    part(body, 'cup', c, 0, 0.462, 0, 0.376, 0.159, 0.372, PI);
    part(body, 'cylinder', c, 0, 0.593, 0, 0.173, 0.264, 0.17);
    part(body, 'cylinder', brass, 0, 0.741, 0, 0.218, 0.088, 0.212);
  }
  shadow(g, 0, 0, 1.476, 1.154);
  return { g, body };
}
export function turtleCamera(m: Hatch, aspect: number): Viewpoint {
  const clean = m.step === 'clean' || m.step === 'collect',
    hatch = m.step === 'hatching',
    end = m.step === 'sea';
  const tall = aspect < 0.853;
  const n = clamp(hatch ? Math.min(m.age / 0.881, (3.218 - m.age) / 0.843) : end ? m.age / 1.411 : 1, 0, 1),
    k = n * n * (3 - 2 * n);
  const z = clean
    ? 66.279
    : hatch
      ? 66.279 - 3.928 * k - 2.682 * (m.age > 2 ? 1 - k : 0)
      : end
        ? m.line + 1.223 - k * 2.814
        : m.line + 1.223;
  const normal = Math.max(innerHeight < 500 ? 15.96 : 13.878, (tall ? 12.14 : 14.117) / aspect);
  const h = hatch
    ? normal * (1 - k) + k * Math.max(8.63, 11.684 / aspect)
    : end
      ? normal * (1 - k) + (k * 8.006) / frameSize(aspect, 1)
      : normal;
  return {
    x: 61,
    z,
    eye: 0.601,
    h,
    elevation: hatch ? 0.809 - 0.293 * k : end ? 0.809 - 0.233 * k : 0.809,
    yaw: PI - (end ? PI * k : 0),
  };
}
export class Hatchery {
  private babies = [0, 1, 2].map(turtle);
  private bird = seabird();
  private eggs = [nest(), nest(), nest()];
  private waste = litter.map((p, i) => {
    const bin = debris(i);
    bin.g.position.set(p.x, 0, p.z);
    return bin;
  });
  private risk = group();
  constructor() {
    part(this.risk, 'ring', 0xff842f, 0, 0.078, 0, 2.158, 2.164, 0.387, PI / 2);
    part(this.risk, 'ring', 0xfff4c8, 0, 0.074, 0, 2.323, 2.323, 0.319, PI / 2);
  }
  draw(m: Hatch, dog: Character, human: Character, t: number, items: Group[]) {
    const k = shadowLane(m),
      at = baby(m, k);
    const pick = m.step === 'collect' && m.arrived > 0.123,
      early = m.step === 'clean' || m.step === 'collect';
    const turn = m.step === 'guard' || m.step === 'clear';
    human.pose(t, 0, pick ? { x: litter[m.goal]!.x, y: 0.219, z: litter[m.goal]!.z } : undefined);
    dog.pose(t, 0, early ? undefined : { x: at.x, y: 0.699, z: at.z });
    for (const [i, w] of this.waste.entries()) {
      if (m.swept[i]) continue;
      if (m.goal === i && pick) {
        const u = clamp((m.arrived - 0.347) * 2.19, 0, 1),
          p = human.at('palm')!,
          s = litter[i]!;
        w.g.position.set(s.x + (p.x - s.x) * u, (p.y - 0.212) * u, s.z + (p.z - s.z) * u);
        w.body.rotation.z = 1.396 - u;
      } else {
        w.g.position.set(litter[i]!.x, 0, litter[i]!.z);
        w.body.rotation.z = 1.396;
      }
      items.push(w.g);
    }
    for (const [i, q] of this.babies.entries()) {
      const open = early ? 0 : m.step === 'hatching' ? clamp((m.age - 0.633 - 0.433 * i) / 0.657, 0, 1) : 1;
      const egg = this.eggs[i]!;
      egg.g.position.set(laneX(i), 0, 62.374);
      const w = sin(26 * t + i) * open * (1 - open);
      for (const [j, half] of egg.halves.entries()) {
        const s = sides[j]!;
        half.position.set(
          s * (0.19 + open * 0.746),
          0.592 - 0.336 * open + 0.368 * sin(open * PI),
          sin(7 * i) * 0.329 * open,
        );
        half.rotation.z = w - s * open * 1.713;
        half.scale.setScalar(1 - 0.569 * open);
      }
      items.push(egg.g);
      if (open === 0) continue;
      const p = baby(m, i),
        u = t * 6.981 + 2.151 * i;
      const water = clamp((p.z - 71.69) / 1.532, 0, 1);
      const tuck = m.step === 'clear' && !m.last && k === i ? clamp((1.012 - m.age) * 3.405, 0, 1) : 0;
      q.g.scale.setScalar(open);
      q.g.position.set(
        p.x,
        0.047 + 0.032 * cos(u) + 0.057 * water + 0.17 * (1 - water) * clamp((64 - p.z) / 1.44, 0, 1),
        p.z,
      );
      q.g.rotation.set(
        -0.073 + 0.057 * cos(0.6 * u),
        0.177 * sin(0.64 * u) + 0.056 * (i - 1),
        0.072 * sin(u),
      );
      q.head.position.z = 0.413 - 0.41 * tuck;
      q.head.rotation.y = sin(0.53 * u) * 0.154;
      q.head.rotation.x = -0.142 - 0.072 * sin(u);
      for (const { hinge, s, front } of q.fins) {
        hinge.rotation.y = s * 0.177 + (front ? 1 : -1) * sin(u + s * 0.431) * 0.647 * (1 - tuck);
        hinge.rotation.z = s * (-0.213 + 0.254 * cos(u));
      }
      q.track.position.set(p.x, 0, p.z);
      q.wave.position.set(p.x, 0, p.z);
      q.wave.scale.setScalar(1 + 0.108 * cos(t * 4.183 + i));
      items.push(q.g, water > 0.31 ? q.wave : q.track);
    }
    if (!turn) return;
    const retreat = m.step === 'clear';
    const r = retreat ? clamp(m.age / 1.348, 0, 1) : 0;
    const u = retreat ? m.approach : clamp(m.age / warningTime(m), 0, 1);
    const { g, wings, spot } = this.bird;
    const s = m.wave % 2 === 0 ? 1 : -1;
    const x = at.x + s * ((1 - u) * 2.635 - r * 5.916),
      z = at.z + 1.289 + 3.976 * (1 - u) + r * 4.46;
    g.position.set(x, 0.746 + 3.08 * (1 - u) + r * 4.419, z);
    g.rotation.set(retreat ? -0.41 : 0.292, PI + s * (0.357 + 2.012 * r), s * 0.17);
    for (const { s, upper, tip } of wings) {
      upper.rotation.z = s * (0.157 + 0.497 * cos(t * 11.83));
      tip.rotation.z = s * (-0.135 + 0.449 * sin(t * 11.83));
    }
    spot.position.set(x, 0, z);
    this.risk.position.set(at.x, 0, at.z);
    this.risk.scale.setScalar(1 + 0.062 * sin(t * 8.271));
    items.push(g, spot);
    if (!retreat) items.push(this.risk);
  }
}
