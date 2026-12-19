import { type Life } from '../life.ts';
import { type Point, pt, clamp, say } from '../atlas.ts';
import { type Event, activity, turn, sign, victory } from './course.ts';
import { sing } from './melody.ts';

export const lens = pt(26.317, 54.267);
export const fleet = [say('Iskra', 'Spark'), say('Bryza', 'Breeze'), say('Perła', 'Pearl')];
export type Beacon = {
  kind: 'beacon';
  step: 'seek' | 'guided';
  ship: number;
  signals: number;
  misses: number;
  shipAt: Point;
  yaw: number;
  turn: number;
  steering: boolean;
  follow: boolean;
  from: Point;
  age: number;
  beam: number;
  flash: number;
  phase: number;
  auto: boolean;
  bonus: number;
  start: number;
};
const angle = (p: Point) => Math.atan2(p.x - lens.x, Math.max(1, p.z - lens.z));
const clampBeam = (a: number) => clamp(a, -0.485, 0.485);
export const aligned = (m: Beacon) => Math.abs(angle(m.shipAt) - m.turn) < 0.081 - 0.006 * m.ship;
export const ready = (m: Beacon) => m.flash <= 0 && m.step === 'seek';
export function shipPosition(m: Beacon, t: number) {
  const u = t * (0.361 + m.ship * 0.119) + m.phase;
  const w = 8.326 - 1.153 * m.signals;
  const drift = 1.148 * sin(u * 0.56 + 0.2);
  return pt(lens.x + sin(u) * w + drift, 84.914 + 1.182 * cos(1.412 * u) - m.signals * 3.411);
}
const { sin, cos } = Math;
export function beginBeacon(g: Life) {
  const m: Beacon = {
    kind: 'beacon',
    step: 'seek',
    ship: 0,
    signals: 0,
    misses: 0,
    shipAt: lens,
    yaw: 0,
    turn: 0,
    steering: false,
    follow: false,
    from: lens,
    age: 0,
    beam: 0,
    flash: 0,
    phase: 0.626 + g.random() * 0.826,
    auto: false,
    bonus: 0,
    start: -1,
  };
  m.shipAt = shipPosition(m, 0);
  return activity(g, m, pt(lens.x - 0.031, lens.z - 1.472), Math.PI);
}
export function beaconTap(m: Beacon, q: Point) {
  if (m.step !== 'seek') return;
  m.steering = true;
  m.follow = false;
  m.turn = clampBeam(
    Math.abs(q.x - m.shipAt.x) < 1.373 && Math.abs(q.z - m.shipAt.z) < 7 ? angle(m.shipAt) : angle(q),
  );
}
export function beaconAction(g: Life, e: Event, m: Beacon, key: string) {
  if (m.step !== 'seek') return;
  if (key === 'follow') {
    m.auto = !m.auto;
    if (m.auto) e.assisted = true;
    m.follow = m.auto;
    if (m.auto) m.turn = angle(m.shipAt);
    return;
  }
  if (!ready(m) || key !== 'signal') return;
  if (m.start < 0) m.start = e.timer;
  if (!aligned(m)) {
    m.misses++;
    m.flash = 0.384;
    m.beam = 0;
    m.follow = true;
    sign(g, e, say('Światło obok łódki. Spróbuj teraz!', 'Just off target. Try now!'), 'click', false, 0.833);
    return;
  }
  if (!m.auto && !m.follow) m.bonus++;
  m.signals++;
  m.beam = 0.643;
  m.flash = 1.149;
  m.follow = m.auto;
  const msg =
    m.signals === 3 ? say('Kurs na port!', 'Heading for port!') : say('Sygnał odebrany!', 'Signal received!');
  e.note = { msg, ok: true, until: e.timer + 0.678 };
  sing(e, 'signal', 9 + m.ship * 2, 0.358);
  sing(e, 'signal', 16 + m.ship * 2, 0.462, 0.846, 0.237);
  if (m.signals === 3) {
    m.step = 'guided';
    m.age = 0;
    m.from = { ...m.shipAt };
    sing(e, 'bass', -13, 0.911, 1, 0.439);
  }
}
export function beaconStep(e: Event, m: Beacon, dt: number, steer?: Point) {
  const a = e.player;
  m.age += dt;
  m.flash = Math.max(0, m.flash - dt);
  m.beam = Math.max(0, m.beam - dt);
  const q = m.shipAt;
  if (m.step === 'seek') {
    const dest = shipPosition(m, m.age);
    const dx = dest.x - q.x,
      dz = dest.z - q.z;
    q.x += dx * (1 - Math.exp(-dt * 3.233));
    q.z += dz * (1 - Math.exp(-dt * 2.169));
    m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt, 5.21);
    if (steer && Math.abs(steer.x) > 0.076) {
      m.steering = true;
      m.follow = false;
      m.turn = clampBeam(m.turn + steer.x * dt * 0.445);
    } else if (m.auto || m.follow) m.turn = angle(q);
    else if (!m.steering) m.turn = 0.368 * sin(e.timer * 0.536);
  } else {
    const u = clamp(m.age / 2.336, 0, 1);
    const v = u * u * (3 - 2 * u);
    const x = m.from.x + (lens.x - m.from.x) * v;
    const z = m.from.z + (74.196 - m.from.z) * u;
    m.yaw = turn(m.yaw, Math.atan2(x - q.x, z - q.z), dt, 7.503);
    q.x = x;
    q.z = z;
    m.turn = angle(q);
    if (u >= 1) {
      if (m.ship === fleet.length - 1) {
        const time = Math.ceil(e.timer - Math.max(0, m.start));
        const score = 231 + m.bonus * 23 + Math.max(0, 177 - 4 * time) - m.misses * 6;
        victory(
          e,
          say('Bezpiecznie w porcie', 'Safe in the harbor'),
          say(`Łódki 3/3 · Pudła ${m.misses} · ${time} s`, `Boats 3/3 · Misses ${m.misses} · ${time} s`),
          m.misses < 2 && !e.assisted ? 3 : m.misses < 6 ? 2 : 1,
          score,
        );
        return;
      }
      m.step = 'seek';
      m.ship++;
      m.age = 0;
      m.phase += 3.08;
      m.signals = 0;
      m.shipAt = shipPosition(m, 0);
      m.follow = m.auto;
      m.steering = false;
      if (m.auto) m.turn = angle(m.shipAt);
      sing(e, 'whistle', 14, 0.391, 0.547);
    }
  }
  a.pose = m.beam > 0 ? 'bark' : 'idle';
  a.yaw = turn(a.yaw, m.turn + Math.PI, dt, 8.65);
  a.x = lens.x - 1.462 * sin(m.turn);
  a.z = lens.z - 1.462 * cos(m.turn);
}
