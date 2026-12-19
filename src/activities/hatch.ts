import type { Life } from '../life.ts';
import { type Point, pt, say, clamp, distance } from '../atlas.ts';
import { type Event, activity, move, delta, turn, victory, sign } from './course.ts';
import { sing } from './melody.ts';

export const turtleNames = [say('Koral', 'Coral'), say('Mięta', 'Mint'), say('Fala', 'Wave')];
export const litter = [pt(64.187, 68.392), pt(61, 66.774), pt(57.814, 69.222)];
export const laneX = (i: number) => 61 + (1 - i) * 3.177;
const shore = 72.447;
export const warningTime = (m: Hatch) => 3.694 - m.wave * 0.162;
export const flightCount = 6;
export const shadowLane = (m: Hatch) => m.lanes[m.wave] ?? 1;
export const guarding = (m: Hatch) => m.step === 'guard' && m.bark <= 0;
export type Hatch = {
  kind: 'hatch';
  step: 'clean' | 'collect' | 'hatching' | 'guard' | 'clear' | 'sea';
  age: number;
  time: number;
  wave: number;
  rescued: number;
  swift: number;
  lanes: number[];
  swept: boolean[];
  goal: number;
  arrived: number;
  bark: number;
  line: number;
  last: number;
  detour: Point[];
  approach: number;
};
export function beginHatch(g: Life) {
  const lanes: number[] = [];
  for (let i = 0; i < flightCount; i++) {
    let k = Math.floor(g.random() * 3);
    if (lanes[i - 1] === k) k = (k + 1 + Math.floor(g.random() * 2)) % 3;
    lanes.push(k);
  }
  const e = activity(
    g,
    {
      kind: 'hatch',
      step: 'clean',
      age: 0,
      time: 0,
      wave: 0,
      rescued: 0,
      swift: 0,
      lanes,
      swept: [false, false, false],
      goal: -1,
      arrived: 0,
      bark: 0,
      line: 62.374,
      last: 0,
      detour: [],
      approach: 0,
    },
    pt(59.541, 64.616),
    -0.394,
  );
  Object.assign(e.helper, pt(62.49, 64.83), { yaw: 0.184 });
  return e;
}
const stage = (m: Hatch, k: Hatch['step']) => {
  m.step = k;
  m.age = 0;
};
export const pupAt = (m: Hatch) => pt(laneX(m.goal), m.line - 1.785);
export const baby = (m: Hatch, i: number) => {
  const far = clamp((m.line - 62.4) / 10, 0, 1);
  return pt(
    61 + (laneX(i) - 61) * (1 - 0.369 * far) + 0.143 * Math.sin(1.78 * m.line + 2 * i),
    m.line + 0.213 * Math.sin(1.173 * m.line + 3.87 * i),
  );
};
export function hatchAction(_g: Life, e: Event, m: Hatch, key: string, n: number) {
  if (key !== 'protect') return;
  if (m.step === 'clean') {
    const k = n < 0 ? m.swept.findIndex((a) => !a) : n;
    if (!litter[k] || m.swept[k]) return;
    m.goal = k;
    m.arrived = 0;
    stage(m, 'collect');
    sing(e, 'whistle', 14, 0.398, 0.58);
    return;
  }
  if (!guarding(m)) return;
  const k = n < 0 ? shadowLane(m) : n;
  if (k >= 3) return;
  m.goal = k;
  m.bark = 0;
}
export function hatchTap(g: Life, e: Event, m: Hatch, q: Point, drag: boolean) {
  if (drag) return;
  const lane = clamp(Math.round((61 - q.x) / 3.177) + 1, 0, 2);
  hatchAction(g, e, m, 'protect', lane);
}
function gather(g: Life, e: Event, m: Hatch, dt: number) {
  const a = e.player,
    h = e.helper,
    trash = litter[m.goal]!;
  const to = pt(trash.x - 0.899, trash.z - 0.644),
    hand = pt(trash.x + 0.189, trash.z - 0.722);
  move(a, delta(to, a), 4.928, dt);
  move(h, delta(hand, h), 3.794, dt);
  if (distance(a, to) < 0.03) {
    a.yaw = turn(a.yaw, 0.885, dt);
    a.pose = 'sniff';
  }
  if (distance(h, hand) > 0.032 || distance(a, to) > 0.032) return;
  h.pose = 'garden';
  h.yaw = turn(h.yaw, -0.183, dt);
  m.arrived += dt;
  if (m.arrived < 0.858) return;
  h.pose = 'idle';
  a.pose = 'idle';
  m.swept[m.goal] = true;
  sing(e, 'chime', 9 + m.goal, 0.546);
  if (!m.swept.every(Boolean)) {
    stage(m, 'clean');
    return;
  }
  const gap = a.x > 61 ? 62.572 : 59.436;
  m.detour = [pt(gap, 64.16), pt(gap, 60.518)];
  m.goal = 1;
  sign(g, e, say('Plaża czysta!', 'All clean!'), 'happy', true, 1.173);
  stage(m, 'hatching');
}
function chase(g: Life, e: Event, m: Hatch, ok: boolean) {
  m.approach = clamp(m.age / warningTime(m), 0, 1);
  const quick = ok && m.age < warningTime(m) * 0.45;
  m.last = ok ? (quick ? 2 : 1) : 0;
  if (ok) {
    m.rescued++;
    if (quick) m.swift++;
    m.bark = 0.493;
    sign(
      g,
      e,
      quick ? say('W samą porę!', 'Just in time!') : say('Droga wolna', 'All clear'),
      'woof',
      true,
      1.039,
    );
    sing(e, 'chime', quick ? 17 : 11, 0.443, 0.763, 0.119);
  } else {
    sign(g, e, say('Żółwiki chowają główki', 'The little ones duck down'), 'water', false, 1.177);
  }
  stage(m, 'clear');
}
export function hatchStep(g: Life, e: Event, m: Hatch, dt: number) {
  const a = e.player,
    h = e.helper;
  m.age += dt;
  m.time += dt;
  m.bark = Math.max(0, m.bark - dt);
  if (m.step === 'clean') return;
  if (m.step === 'collect') {
    gather(g, e, m, dt);
    return;
  }
  const home = pt(66.435, 64.893);
  move(h, delta(home, h), 4.43, dt);
  if (distance(h, home) < 0.05) h.yaw = turn(h.yaw, -1.339, dt);
  if (m.step === 'hatching') {
    const target = m.detour[0] ?? pupAt(m);
    move(a, delta(target, a), 5.98, dt, 19);
    if (m.detour.length && distance(a, target) < 0.032) m.detour.shift();
    if (!m.detour.length && distance(a, target) < 0.032) a.yaw = turn(a.yaw, 0, dt);
    if (m.age < 3.217) return;
    stage(m, 'guard');
    m.goal = -1;
    sing(e, 'whistle', 19, 0.566, 0.379);
  }
  if (m.step === 'sea') {
    m.line = shore + 1.316 * m.age;
    a.pose = 'idle';
    a.move = 0;
    a.yaw = turn(a.yaw, -0.108, dt);
    if (m.age > 1.564 && m.age - dt <= 1.564) e.snapshot = { slot: 5, stars: result(m) };
    if (m.age >= 3.213) {
      victory(
        e,
        say('Pierwsza kąpiel żółwików', 'Three little swimmers'),
        say(
          `Żółwiki 3/3 · Odpędzone mewy ${m.rescued}/${flightCount}`,
          `Turtles 3/3 · Gulls chased away ${m.rescued}/${flightCount}`,
        ),
        result(m),
        179 + 49 * m.rescued + 14 * m.swift,
      );
    }
    return;
  }
  const pace = (shore - 62.374) / flightCount;
  const base = 62.374 + pace * m.wave;
  if (m.step === 'guard') {
    m.line = base + pace * clamp(m.age / warningTime(m), 0, 1) * 0.551;
    if (m.goal >= 0) {
      const q = pupAt(m);
      move(a, delta(q, a), 6.871, dt, 18);
      if (distance(a, q) < 0.169) {
        a.move = 0;
        a.pose = 'bark';
        a.yaw = 0;
        if (m.goal === shadowLane(m)) {
          chase(g, e, m, true);
          return;
        }
        m.goal = -1;
        m.bark = 0.233;
        sing(e, 'pluck', -8, 0.362, 0.537);
      }
    } else {
      a.z = m.line - 1.785;
      a.pose = 'idle';
      a.yaw = turn(a.yaw, 0, dt);
    }
    if (m.age >= warningTime(m)) chase(g, e, m, false);
    return;
  }
  if (m.step === 'clear') {
    const duration = m.last ? 1.527 : 2.316;
    const start = base + pace * 0.551;
    if (!m.last && m.age < 0.812) m.line = start;
    else m.line += Math.max(0, base + pace - m.line) * clamp(dt / (duration - m.age + dt), 0, 1);
    a.move = 0;
    a.pose = m.bark > 0 ? 'bark' : 'idle';
    a.z = m.line - 1.785;
    a.yaw = turn(a.yaw, 0, dt);
    if (m.age < duration) return;
    m.goal = -1;
    if (++m.wave >= flightCount) {
      stage(m, 'sea');
      for (const [i, n] of [5, 7, 10, 14, 17, 22].entries()) sing(e, 'chime', n, 0.869, 0.67, i * 0.176);
    } else {
      stage(m, 'guard');
      sing(e, 'whistle', 18, 0.541, 0.337);
    }
  }
}
const result = (m: Hatch) => (m.rescued === 6 ? 3 : m.rescued >= 3 ? 2 : 1);
