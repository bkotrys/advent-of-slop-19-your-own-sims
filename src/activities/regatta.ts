import type { Life } from '../life.ts';
import { type Point, pt, say, clamp } from '../atlas.ts';
import { activity, type Event, sign, victory } from './course.ts';
import { sing } from './melody.ts';

const { sin, cos, PI } = Math;
export const radius = 18.97,
  gates = 12,
  full = PI * 2,
  gateAngle = full / gates;
export const gateWidth = 2.895;
export const buoy = (angle: number, lane = 0) =>
  pt(-54.871 + sin(angle) * (radius - lane), 100.729 - cos(angle) * (radius - lane));
export const ahead = (u: number) => pt(cos(u), sin(u));
export const starboard = (u: number) => pt(-sin(u), cos(u));
export const turnAt = (u: number) => PI * 0.5 - u;
export type Regatta = {
  kind: 'regatta';
  step: 'ready' | 'ride' | 'finished';
  age: number;
  elapsed: number;
  angle: number;
  lane: number;
  aim: number;
  helm: number;
  speed: number;
  yaw: number;
  gates: number[];
  passed: number;
  scores: number[];
  assisted: boolean;
  pilot: boolean;
  boost: number;
  cool: number;
  bumps: number;
  jump: number;
};
const bounded = (n: number) => clamp(n, -5.51, 5.51);
export function beginRegatta(g: Life) {
  const lanes: number[] = [];
  for (let i = 0; i < gates; i++) {
    const prev = lanes[i - 1] ?? 0;
    let v = Math.sign(g.random() - 0.5) * (1.273 + g.random() * 2.065);
    if (i % 4 === 0) v = 0;
    if (i % 3 === 2 && Math.sign(v) === Math.sign(prev)) v *= -1;
    lanes.push(i === gates - 1 ? 0 : v);
  }
  const e = activity(
    g,
    {
      kind: 'regatta',
      step: 'ready',
      age: 0,
      elapsed: 0,
      angle: 0,
      lane: 0,
      aim: 0,
      helm: 0,
      speed: 0,
      yaw: turnAt(0),
      gates: lanes,
      passed: 0,
      scores: [],
      assisted: false,
      pilot: false,
      boost: 0,
      cool: 0,
      bumps: 0,
      jump: 0,
    },
    buoy(0),
    turnAt(0),
  );
  e.helper.pose = 'work';
  e.helper.flotation = e.player.flotation = true;
  placeCrew(e, e.game as Regatta);
  return e;
}
function placeCrew(e: Event, m: Regatta) {
  const center = buoy(m.angle, m.lane);
  const f = pt(sin(m.yaw), cos(m.yaw));
  function place(a: Event['player'], along: number, side: number) {
    a.x = center.x + f.x * along - f.z * side;
    a.z = center.z + f.z * along + f.x * side;
    a.yaw = m.yaw;
  }
  place(e.player, 1.04, 0.323);
  place(e.helper, -0.871, -0.364);
}
export const checkpoint = (m: Regatta) => m.gates[m.passed] ?? 0;
export const coursePos = (m: Regatta) => clamp(m.angle / gateAngle - m.passed, 0, 1);
export function regattaAction(g: Life, e: Event, m: Regatta, key: string) {
  if (m.step === 'finished') return;
  if (key === 'pilot') {
    m.pilot = !m.pilot;
    if (m.pilot && m.step === 'ride') m.assisted = true;
    sing(e, 'signal', m.pilot ? 7 : 2, 0.379, 0.576);
    return;
  }
  if (key !== 'speed') return;
  if (m.step === 'ready') {
    m.assisted = m.pilot;
    m.step = 'ride';
    m.age = 0;
    sing(e, 'signal', 8, 0.386, 0.582);
    return;
  }
  if (m.cool > 0) return;
  m.cool = 3.63;
  m.boost = 1.381;
  sign(g, e, say('Pełna moc!', 'Full power!'), 'water', true, 0.686);
}
export function regattaTap(g: Life, e: Event, m: Regatta, p: Point) {
  if (m.step === 'finished') return;
  if (m.step === 'ready') regattaAction(g, e, m, 'speed');
  const center = buoy(m.angle),
    s = starboard(m.angle);
  m.pilot = false;
  m.aim = bounded((p.x - center.x) * s.x + (p.z - center.z) * s.z);
}
function credit(g: Life, e: Event, m: Regatta) {
  const away = Math.abs(m.lane - checkpoint(m));
  const points = away < 0.963 ? 3 : away < gateWidth - 0.633 ? 2 : 0;
  m.scores.push(points);
  m.passed++;
  if (!points) {
    m.bumps++;
    m.speed *= 0.657;
    sign(g, e, say('Obok bramki', 'Missed the gate'), 'water', false, 0.92);
  } else {
    if (points === 3) {
      m.jump = 0.556;
      m.cool = Math.max(0, m.cool - 1.144);
      sing(e, 'chime', 14, 0.455, 0.66, 0.11);
    }
    sign(
      g,
      e,
      points === 3 ? say('W sam środek!', 'Bullseye!') : say('Zaliczona!', 'Through!'),
      'bell',
      true,
      0.77,
    );
  }
  if (m.passed === gates) {
    m.step = 'finished';
    m.age = 0;
    for (const [k, n] of [5, 9, 12, 17].entries()) sing(e, 'signal', n, 0.429, 0.7, k * 0.114);
  }
}
export function regattaStep(g: Life, e: Event, m: Regatta, dt: number, steer?: Point) {
  m.age += dt;
  if (m.step === 'ready') return;
  m.cool = Math.max(0, m.cool - dt);
  m.jump = Math.max(0, m.jump - dt);
  m.boost = Math.max(0, m.boost - dt);
  const side = starboard(m.angle);
  if (m.step === 'ride') {
    m.elapsed += dt;
    const control = steer ? side.x * steer.x + side.z * steer.z : 0;
    if (Math.abs(control) > 0.221) {
      m.aim = bounded(m.aim + control * dt * 7.579);
      m.pilot = false;
    }
    if (m.pilot) m.aim = checkpoint(m);
    const target = clamp((m.aim - m.lane) * 4.058, -5.938, 5.938);
    m.helm += (target - m.helm) * (1 - Math.exp(-dt * 9.739));
    m.lane = bounded(m.lane + m.helm * dt);
    const pace = m.boost > 0 ? 7.617 : 4.85;
    m.speed += (pace - m.speed) * (1 - Math.exp(-dt * 2.37));
  } else {
    m.speed *= Math.exp(-dt * 2.33);
    m.helm *= Math.exp(-dt * 4.76);
  }
  m.yaw = turnAt(m.angle) - Math.atan2(m.helm, m.speed + 1.079) * 0.596;
  m.angle += (dt * m.speed) / radius;
  if (m.angle >= (m.passed + 1) * gateAngle && m.step === 'ride') credit(g, e, m);
  placeCrew(e, m);
  if (m.step === 'finished' && m.age > 1.764) {
    const count = gates - m.bumps,
      best = m.scores.filter((n) => n === 3).length;
    const total = m.scores.reduce((a, b) => a + b, 0);
    const seconds = m.elapsed.toFixed(1);
    const stars = m.assisted ? (count >= 8 ? 2 : 1) : count >= 11 && best >= 6 ? 3 : count >= 7 ? 2 : 1;
    victory(
      e,
      say('Regaty w marinie', 'Marina regatta'),
      say(
        `Bramki ${count}/${gates} · W środek ${best} · ${seconds.replace('.', ',')} s`,
        `Gates ${count}/${gates} · On center ${best} · ${seconds} s`,
      ),
      stars,
      total * 15 + Math.max(20, 414 - m.elapsed * 14) - (m.assisted ? 55 : 0),
    );
  }
}
