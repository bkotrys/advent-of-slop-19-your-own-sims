import { type Life, size } from '../life.ts';
import { type Point, pt, clamp, say, distance } from '../atlas.ts';
import { frames } from '../anatomy.ts';
import { type Event, activity, move, sign, victory, turn, toward, delta, aim } from './course.ts';

export type Disc = {
  kind: 'disc';
  step: 'aim' | 'fly' | 'miss' | 'back' | 'give';
  age: number;
  round: number;
  points: number;
  hits: number;
  zones: number;
  intended: Point;
  target: Point;
  line: Point;
  spot: Point;
  drop: Point;
  power: number;
  wind: number;
  air: number;
  peak: number;
  height: number;
  leap?: number;
  caught: boolean;
  auto: boolean;
  bonus: number;
};
const handler = pt(53.698, -25.634);
const line = pt(55.421, -27.047);
const fieldCenter = pt(63.967, -27.051);
export const release = 0.271,
  hop = 0.711;
export const catchTime = (m: Disc) => release + m.air;
export const perfect = (m: Disc) => catchTime(m) - hop * 0.479;
export const reachWindow = (m: Disc) => 0.246 - 0.034 * m.round;
export const aimDot = (m: Disc) => pt(m.intended.x, clamp(m.intended.z + m.wind, -29.876, -24.313));
function clampAim(q: Point) {
  return pt(clamp(q.x, 60.911, 67.63), clamp(q.z, -30.99, -23.73));
}
function reset(e: Event, m: Disc, g: Life) {
  const b = e.player;
  m.step = 'aim';
  m.age = 0;
  m.caught = false;
  m.bonus = 0;
  delete m.leap;
  m.target = pt(
    [62.912, 65.198, 66.433][m.round]! + 0.786 * (g.random() - 0.5),
    [-28.237, -25.529, -28.574][m.round]! + 0.947 * (g.random() - 0.5),
  );
  m.wind = m.round === 0 ? 0 : (m.round === 1 ? -1 : 1) * (0.715 + g.random() * 0.672);
  m.intended = { ...fieldCenter };
  m.spot = aimDot(m);
  if (m.auto) m.intended = ideal(m);
  b.x = line.x;
  b.z = line.z;
  b.pose = 'idle';
  b.carrying = false;
  b.move = 0;
  b.yaw = Math.PI / 2;
  e.helper.pose = 'idle';
}
export function beginDisc(g: Life) {
  const d = frames[g.pup.portrait]!,
    factor = size(g.pup) * d.scale;
  const m: Disc = {
    kind: 'disc',
    step: 'aim',
    age: 0,
    round: 0,
    points: 0,
    hits: 0,
    zones: 0,
    intended: fieldCenter,
    target: fieldCenter,
    line,
    spot: fieldCenter,
    drop: fieldCenter,
    power: g.speedOf(g.pup) * 0.547 + 3.717,
    wind: 0,
    air: 1,
    peak: 0.91 + 0.14 * factor,
    height: (d.stand + d.rise * 0.437) * factor + 0.119,
    caught: false,
    auto: false,
    bonus: 0,
  };
  const e = activity(g, m, line, Math.PI / 2);
  Object.assign(e.helper, handler, { yaw: Math.PI / 2 });
  reset(e, m, g);
  return e;
}
const ideal = (m: Disc) => clampAim(pt(m.target.x, m.target.z - m.wind));
const zone = (m: Disc) => distance(m.target, m.spot) < 1.224;
function toss(e: Event, m: Disc) {
  const a = e.player;
  m.spot = aimDot(m);
  const vector = toward(m.spot, a);
  const d = frames[a.portrait]!;
  const muzzle = (0.466 * d.span + Math.hypot(d.reach, d.rise) * 0.889 + 0.672 * d.snout) * d.scale * size(a);
  m.line = aim(m.spot, vector, -muzzle);
  const extra = Math.min(2.834, (69.168 - m.spot.x) / vector.x);
  m.drop = aim(m.spot, vector, extra);
  m.drop.z = clamp(m.drop.z, -30.535, -24.082);
  m.air = clamp(distance(m.line, a) / m.power, 1.31, 2.38);
  m.step = 'fly';
  m.age = 0;
  e.helper.pose = 'fetch';
  delete e.note;
}
function spring(g: Life, e: Event, m: Disc) {
  if (m.leap !== undefined && m.age - m.leap < hop) return;
  const left = perfect(m) - m.age;
  m.leap = m.age;
  if (left > reachWindow(m)) sign(g, e, say('Za wcześnie!', 'Too early!'), 'jump', false, 0.56);
  else g.emit(say('Hop!', 'Jump!'), 'jump', g.s.buddy, 'run');
}
export function discAction(g: Life, e: Event, m: Disc, key: string) {
  if (key === 'assist') {
    m.auto = !m.auto;
    if (m.auto) {
      m.intended = ideal(m);
      e.assisted = true;
    }
    return;
  }
  if (key !== 'cast') return;
  if (m.step === 'aim') toss(e, m);
  else if (m.step === 'fly') spring(g, e, m);
}
export function discTap(g: Life, e: Event, m: Disc, q: Point, drag: boolean) {
  if (m.step === 'aim') {
    m.intended = clampAim(q);
  } else if (!drag && m.step === 'fly') spring(g, e, m);
}
export function rise(m: Disc) {
  if (m.leap === undefined) return 0;
  const t = clamp((m.age - m.leap) / hop, 0, 1);
  return 4 * m.peak * t * (1 - t);
}
export function flight(m: Disc, start: Point & { y: number }, u: number) {
  const height = m.height + m.peak;
  const q = clamp(u, 0, 1);
  const curve = q * (1 - q);
  const x = start.x + (m.spot.x - start.x) * (q + 0.173 * curve);
  const z = start.z + (m.spot.z - start.z) * q - m.wind * curve * 1.516 + curve * 0.463;
  const y = (1 - q) * start.y + q * height + curve * (3.974 + 0.826 * m.air);
  return { x, y, z };
}
export function grounding(m: Disc) {
  const t = clamp((m.age - catchTime(m)) / 0.683, 0, 1);
  const part = 1 - (1 - t) * (1 - t);
  return {
    x: m.spot.x + (m.drop.x - m.spot.x) * part,
    z: m.spot.z + (m.drop.z - m.spot.z) * part,
    y:
      0.133 +
      (m.peak + m.height - 0.133) * (1 - clamp(t * 1.423, 0, 1)) +
      0.088 * Math.sin(Math.PI * clamp((t - 0.702) / 0.298, 0, 1)),
  };
}
function received(g: Life, e: Event, m: Disc) {
  const ok = zone(m);
  if (m.caught) m.hits++;
  if (ok) m.zones++;
  const center = Math.round(50 * clamp(1 - distance(m.target, m.spot) / 1.224, 0, 1));
  const jump = m.caught
    ? Math.round(75 * clamp(1 - Math.abs(m.leap! - perfect(m)) / reachWindow(m), 0, 1))
    : 0;
  m.bonus = 15 + center + jump + (m.caught ? 96 : 0) + (ok ? 37 : 0);
  if (m.auto) m.bonus = Math.round(m.bonus * 0.73);
  m.points += m.bonus;
  const t = ' · +' + m.bonus;
  const result = m.caught
    ? ok
      ? say('W locie i w celu!', 'Air catch on target!')
      : say('Złapany w locie!', 'Air catch!')
    : say('Dysk znaleziony', 'Disc retrieved');
  sign(g, e, say(result[0] + t, result[1] + t), 'happy', true, 1.511);
  e.player.carrying = true;
  e.player.pose = 'fetch';
  m.step = 'back';
}
export function discStep(g: Life, e: Event, m: Disc, dt: number, steer?: Point) {
  const a = e.player,
    p = e.helper;
  m.age += dt;
  if (m.step === 'aim') {
    if (steer) m.intended = clampAim(aim(m.intended, steer, dt * 4.983));
    m.spot = aimDot(m);
    for (const f of [a, p]) f.yaw = turn(f.yaw, Math.atan2(m.spot.x - f.x, m.spot.z - f.z), dt);
    return;
  }
  const arrival = catchTime(m);
  if (m.step === 'fly') {
    const remaining = arrival - m.age;
    if (m.age >= release - 0.091) {
      const end = delta(m.line, a);
      const speed = Math.hypot(end.x, end.z) / Math.max(dt, remaining + dt);
      move(a, end, speed, dt, 18);
    }
    if (m.auto && m.age >= perfect(m) && m.leap === undefined) spring(g, e, m);
    if (remaining > 0) return;
    const caught = m.leap !== undefined && Math.abs(m.leap - perfect(m)) <= reachWindow(m);
    m.caught = caught;
    if (caught) received(g, e, m);
    else {
      m.step = 'miss';
      p.pose = 'idle';
    }
    return;
  }
  if (m.step === 'miss') {
    const progress = m.age - arrival;
    const t = grounding(m);
    const target = aim(t, toward(a, t), 0.67 * size(a));
    move(a, delta(target, a), 4.271, dt);
    if (progress > 0.69) a.pose = 'hunt';
    if (progress > 1.003) received(g, e, m);
    return;
  }
  if (m.step === 'back') {
    if (m.age - arrival < 0.39) {
      a.move = 0;
      a.pose = 'fetch';
      return;
    }
    p.pose = 'idle';
    move(a, delta(line, a), m.power * 1.134, dt, 8.35);
    a.pose = 'fetch';
    if (distance(a, line) > 0.047) return;
    m.step = 'give';
    p.pose = 'treat';
    m.age = 0;
    delete m.leap;
    a.move = 0;
    a.pose = 'idle';
    return;
  }
  if (m.age < 0.52) return;
  m.round++;
  a.carrying = false;
  if (m.round < 3) reset(e, m, g);
  else {
    p.pose = 'social';
    victory(
      e,
      say('Brawo za aport!', 'Great fetch!'),
      say(
        `Chwyty w locie ${m.hits}/3 · W celu ${m.zones}/3`,
        `Air catches ${m.hits}/3 · On target ${m.zones}/3`,
      ),
      m.hits >= 2 && m.zones >= 2 ? 3 : m.hits || m.zones >= 2 ? 2 : 1,
      m.points,
    );
  }
}
