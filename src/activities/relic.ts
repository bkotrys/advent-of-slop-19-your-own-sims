import type { Life } from '../life.ts';
import { type Point, pt, say, distance } from '../atlas.ts';
import { activity, type Event, delta, move, sign, turn, victory } from './course.ts';
import { seeded } from '../town.ts';
import { sing } from './melody.ts';

const cols = 7,
  rows = 5;
export const tiles = Array.from({ length: cols * rows }, (_, i) => i);
export const tileSize = 1.692;
export const cell = (i: number) =>
  pt(61 + ((i % cols) - 3) * tileSize, 26.975 + (Math.floor(i / cols) - 2) * tileSize);
const stride = [-cols, 1, cols, -1];
const shift = (i: number, d: number) => {
  const j = i + (stride[d] ?? 0);
  return j < 0 || j >= cols * rows || Math.abs((j % cols) - (i % cols)) > 1 ? -1 : j;
};
const reverse = (d: number) => (d + 2) % 4;
export type Board = { walls: number[]; goal: number; stone: number; dog: number };
type Move = { d: number; path: number[]; dest: number };
export type Relic = {
  kind: 'relic';
  level: number;
  age: number;
  step: 'plan' | 'walk' | 'push' | 'unlock' | 'treasure';
  floor: Board;
  moves: Move[];
  queue: number[];
  direction: number;
  slide: number;
  past: { stone: number; dog: number }[];
  hints: number;
  cost: number;
  par: number;
  stuck: boolean;
};

// Search on the dog's side of the block. Walking round a corner costs
// no pushes, but the square behind the gem must actually be reachable.
export function options(b: Board) {
  const paths: (number[] | undefined)[] = [];
  const empty = (v: number) => v >= 0 && v !== b.stone && !b.walls.includes(v);
  const queue = [b.dog];
  paths[b.dog] = [];
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i]!;
    for (let d = 0; d < 4; d++) {
      const q = shift(p, d);
      if (empty(q) && !paths[q]) {
        paths[q] = [...paths[p]!, q];
        queue.push(q);
      }
    }
  }
  const list: Move[] = [];
  for (let d = 0; d < 4; d++) {
    const at = shift(b.stone, reverse(d)),
      dest = shift(b.stone, d);
    const path = paths[at];
    if (path && empty(dest)) list.push({ d, dest, path });
  }
  return list;
}
export function solution(floor: Board) {
  const nodes = [{ at: floor, sequence: [] as number[] }],
    seen = new Set<number>();
  for (let i = 0; i < nodes.length; i++) {
    const { at, sequence } = nodes[i]!;
    if (at.stone === floor.goal) return sequence;
    const id = at.stone * tiles.length + at.dog;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const o of options(at)) {
      const next = { ...floor, dog: at.stone, stone: o.dest };
      nodes.push({ at: next, sequence: [...sequence, o.d] });
    }
  }
  return [];
}
function arrange(g: Life, level: number): Board {
  const easy = { dog: 31, stone: 17, goal: 3, walls: [9, 11, 23, 25] };
  if (level === 0) return easy;
  // Give each floor a separate stream so nearby game seeds can't simply
  // step into the same group of candidates.
  const r = seeded(Math.floor(g.random() * 0x10000000) ^ 0x79b9f);
  let best: Board = easy;
  let quality = 0;
  for (let trial = 0; trial < 34; trial++) {
    const interior = [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26];
    const stone = interior[Math.floor(r() * interior.length)]!;
    const goal = tiles[Math.floor(r() * tiles.length)]!;
    if (stone === goal || goal === 31) continue;
    const floor: Board = { stone, goal, dog: 31, walls: [] };
    for (let k = 0; k < 8 + level * 2; k++) {
      const n = Math.floor(r() * tiles.length);
      if (![goal, stone, 31, ...floor.walls].includes(n)) floor.walls.push(n);
      if (floor.walls.length === level + 3) break;
    }
    const route = solution(floor);
    if (!route.length || route.length < 3 || route.length > 10) continue;
    const q = route.length + new Set(route).size;
    if (q > quality) {
      quality = q;
      best = floor;
    }
    if (quality >= (level === 1 ? 6 : 9)) break;
  }
  return best;
}
export function beginRelic(g: Life) {
  const floor = arrange(g, 0);
  return activity(
    g,
    {
      kind: 'relic',
      level: 0,
      age: 0,
      step: 'plan',
      floor,
      moves: options(floor),
      queue: [],
      direction: 0,
      slide: 0,
      past: [],
      hints: 0,
      cost: 0,
      par: solution(floor).length,
      stuck: false,
    },
    cell(floor.dog),
    Math.PI,
  );
}
const stage = (m: Relic, next: Relic['step']) => {
  m.step = next;
  m.age = 0;
};
function resetDog(e: Event, m: Relic) {
  const a = e.player;
  Object.assign(a, cell(m.floor.dog));
  a.move = 0;
  a.pose = 'idle';
  const p = delta(cell(m.floor.stone), a);
  a.yaw = Math.atan2(p.x, p.z);
  m.slide = 0;
  m.queue = [];
  m.moves = options(m.floor);
  m.stuck = !solution(m.floor).length;
  stage(m, 'plan');
}
export function relicAction(g: Life, e: Event, m: Relic, key: string, n: number) {
  if (m.step !== 'plan') return;
  if (key === 'undo' || (key === 'solve' && m.stuck)) {
    const state = m.past.pop();
    if (!state) return;
    Object.assign(m.floor, state);
    resetDog(e, m);
    delete e.note;
    sing(e, 'pluck', -4);
    return;
  }
  if (key !== 'push' && key !== 'solve') return;
  const hint = key === 'solve';
  const dir = hint ? solution(m.floor)[0] : n;
  const opt = m.moves.find((v) => v.d === dir);
  if (!opt) {
    sign(g, e, say('Spróbuj z innej strony', 'Try another side'), 'click', false, 0.767);
    return;
  }
  if (hint) m.hints++;
  m.direction = opt.d;
  m.queue = opt.path.slice();
  m.past.push({ stone: m.floor.stone, dog: m.floor.dog });
  if (m.past.length > 64) m.past.shift();
  m.cost++;
  stage(m, 'walk');
  delete e.note;
  sing(e, 'pluck', 7, 0.21, 0.51);
}
export function relicTap(g: Life, e: Event, m: Relic, p: Point, drag: boolean) {
  if (drag || m.step !== 'plan') return;
  const move = m.moves.find((v) => distance(cell(v.dest), p) < tileSize * 0.594);
  if (move) relicAction(g, e, m, 'push', move.d);
}
export function relicStep(g: Life, e: Event, m: Relic, dt: number) {
  const a = e.player,
    b = m.floor;
  m.age += dt;
  if (m.step === 'plan') return;
  if (m.step === 'walk') {
    const next = m.queue[0];
    if (next !== undefined) {
      const q = cell(next);
      move(a, delta(q, a), 6.981, dt, 27);
      if (distance(q, a) < 0.015) {
        m.queue.shift();
        b.dog = next;
        Object.assign(a, q);
      }
      return;
    }
    a.pose = 'idle';
    a.move = 0;
    const yaw = Math.PI - (m.direction * Math.PI) / 2;
    a.yaw = turn(a.yaw, yaw, dt, 18);
    if (Math.cos(a.yaw - yaw) > 0.972) {
      stage(m, 'push');
      sing(e, 'bass', -7, 0.287, 0.59);
    }
    return;
  }
  if (m.step === 'push') {
    const end = cell(b.stone);
    move(a, delta(end, a), 3.292, dt, 26);
    m.slide = Math.min(1, 1 - distance(a, end) / tileSize);
    if (m.slide < 0.998) return;
    b.dog = b.stone;
    b.stone = shift(b.stone, m.direction);
    a.pose = 'idle';
    a.move = 0;
    Object.assign(a, end);
    m.slide = 0;
    if (b.stone === b.goal) {
      stage(m, 'unlock');
      for (const [i, pitch] of [7, 11, 14, 19].entries()) sing(e, 'chime', pitch, 0.5, 0.87, 0.11 * i);
      return;
    }
    m.moves = options(b);
    m.stuck = !solution(b).length;
    stage(m, 'plan');
    sing(e, 'pluck', 3, 0.299, 0.57);
    return;
  }
  if (m.step === 'unlock') {
    if (m.age < 1.453) return;
    if (m.level === 2) {
      stage(m, 'treasure');
      Object.assign(a, pt(60.177, 22.64));
      a.yaw = 0.521;
      a.pose = 'idle';
      sing(e, 'chime', 16, 1.628, 1);
      return;
    }
    m.floor = arrange(g, ++m.level);
    m.past = [];
    m.par += solution(m.floor).length;
    resetDog(e, m);
    return;
  }
  if (m.age >= 1.631 && m.age - dt < 1.631) e.snapshot = { slot: 3, stars: rating(m) };
  if (m.age <= 2.943) return;
  const extra = m.cost - m.par;
  victory(
    e,
    say('Skarb z ruin', 'Treasure of the ruins'),
    say(
      `Pchnięcia: ${m.cost} · Najkrócej: ${m.par} · Pomoc: ${m.hints}`,
      `Pushes: ${m.cost} · Best route: ${m.par} · Hints: ${m.hints}`,
    ),
    rating(m),
    Math.max(145, 570 - extra * 17 - m.hints * 12 - Math.min(84, e.timer * 0.8)),
  );
}
const rating = (m: Relic) =>
  m.hints === 0 && m.cost <= m.par + 2 ? 3 : m.hints < 6 && m.cost < m.par + 9 ? 2 : 1;
