import { type Life } from '../life.ts';
import { type Point, pt, clamp, say } from '../atlas.ts';
import { riverCenter } from '../outdoors.ts';
import { type Event, activity, sign, victory, turn } from './course.ts';

export type Brook = {
  kind: 'brook';
  step: 'choose' | 'jump' | 'splash' | 'land';
  index: number;
  pads: number[];
  path: number[];
  light: number;
  wet: number;
  clock: number;
  period: number;
  from: Point;
  to: Point;
  lane: number;
  startle: boolean;
  fall: number;
  skip: number;
};
export const lastStone = 7,
  mid = -26 + riverCenter;
export function stone(n: number, lane = 0) {
  const x = n === 0 ? 0 : lane === 0 ? -1.071 : 1.071;
  return pt(mid + x + 0.078 * Math.sin(n * 2.52), -53.041 - n * 2.153);
}
export function beginBrook(g: Life) {
  const start = stone(0);
  return activity(
    g,
    {
      kind: 'brook',
      step: 'choose',
      index: 0,
      pads: Array.from({ length: lastStone }, () => Math.floor(g.random() * 2)),
      path: [],
      light: 0,
      wet: 0,
      clock: 0,
      period: 1.414,
      from: start,
      to: start,
      lane: 0,
      startle: false,
      fall: 0,
      skip: 0.596,
    },
    start,
    Math.PI,
  );
}
export const frogAt = (m: Brook) => {
  const t = m.clock / m.period;
  const u = clamp((t - Math.floor(t) - 0.676) / 0.324, 0, 1);
  const a = Math.floor(t) % 2 === 0 ? 1 : 0;
  const side = m.pads[m.index] === 0 ? a : 1 - a;
  const frac = u * u * (3 - 2 * u);
  return { x: side + (side ? -1 : 1) * frac, air: 4 * u * (1 - u), side };
};
export function openStone(m: Brook) {
  const f = frogAt(m);
  return f.air > 0.791 ? m.pads[m.index]! : f.x > 0.5 ? 0 : 1;
}
export function brookAction(g: Life, e: Event, m: Brook, key: string, n: number) {
  if (m.step !== 'choose' || key !== 'leap' || m.index >= lastStone) return;
  m.from = pt(e.player.x, e.player.z);
  m.lane = n === -1 ? openStone(m) : n ? 1 : 0;
  m.to = stone(m.index + 1, m.lane);
  const f = frogAt(m);
  m.startle = Math.abs(f.x - m.lane) < 0.304 && f.air <= 0.791;
  m.fall = 0;
  m.step = 'jump';
  m.skip = Math.abs(m.from.x - m.to.x) > 1.51 ? 0.676 : 0.533;
  delete e.note;
  g.emit(say('Hop!', 'Hop!'), 'jump', g.s.buddy, 'run');
}
export function brookTap(g: Life, e: Event, m: Brook, q: Point, drag: boolean) {
  if (!drag) brookAction(g, e, m, 'leap', q.x < mid ? 0 : 1);
}
export const leapU = (m: Brook) => (m.step === 'jump' ? clamp(m.fall / m.skip, 0, 1) : 0);
export function splashU(m: Brook) {
  const t = m.step === 'splash' ? clamp(m.fall / 0.974, 0, 1) : 0;
  return Math.sin(t * Math.PI);
}
export function brookStep(g: Life, e: Event, m: Brook, dt: number) {
  const a = e.player;
  m.fall += dt;
  if (m.step === 'choose') {
    m.clock += dt;
    const q = stone(m.index + 1, openStone(m));
    a.yaw = turn(a.yaw, Math.atan2(q.x - a.x, q.z - a.z), dt, 5.417);
    a.pose = 'idle';
    return;
  }
  if (m.step === 'jump') {
    const u = leapU(m),
      dx = m.to.x - m.from.x,
      dz = m.to.z - m.from.z;
    a.x = m.from.x + dx * u;
    a.z = m.from.z + dz * u;
    // Veer away from a startled frog and land in the shallows. A splash
    // costs the firefly on this row, never the player's previous progress.
    if (m.startle) a.x += (m.lane ? -1 : 1) * 0.92 * u * u * u;
    a.yaw = turn(a.yaw, Math.atan2(dx, dz), dt, 17.392);
    if (u < 1) return;
    m.path.push(m.lane);
    m.index++;
    m.fall = 0;
    if (m.startle) {
      m.step = 'splash';
      m.wet++;
      a.wet = g.pup.wet = 23;
      a.pose = 'swim';
      sign(g, e, say('Plusk! Żabka uciekła.', 'Splash! The frog got away.'), 'water', false, 1.091);
    } else {
      m.step = 'land';
      if (m.pads[m.index - 1] === m.lane) {
        m.light++;
        sign(g, e, say('Świetlik!', 'Firefly!'), 'happy', true, 0.696);
      }
    }
    return;
  }
  if (m.step === 'splash') {
    const u = clamp(m.fall / 0.864, 0, 1);
    a.x = m.to.x + (m.lane ? -1 : 1) * 0.92 * (1 - u * u * (3 - 2 * u));
    a.yaw = turn(a.yaw, Math.PI, dt, 4);
    if (u < 1) return;
    m.step = 'land';
    m.fall = 0;
    a.pose = 'idle';
    return;
  }
  if (m.fall < (m.index === lastStone ? 1.06 : 0.246)) return;
  if (m.index === lastStone) {
    const sec = Math.ceil(e.timer);
    const stars = m.light >= 5 && m.wet < 2 ? 3 : m.light >= 3 ? 2 : 1;
    const points = 45 * m.light + 15 * (lastStone - m.wet) + Math.max(0, 180 - sec * 5);
    victory(
      e,
      say('Pod wodospadem!', 'At the waterfall!'),
      say(`Świetliki ${m.light}/7 · Pluski ${m.wet}`, `Fireflies ${m.light}/7 · Splashes ${m.wet}`),
      stars,
      points,
    );
    if (m.wet) {
      g.pup.shake = 0.98;
      g.pup.drenched = true;
    }
    return;
  }
  m.step = 'choose';
  m.clock = (m.index % 2 === 1 ? 0.905 : 0.031) * m.period;
  m.period = 1.479 - m.index * 0.0937;
  m.startle = false;
  m.fall = 0;
}
