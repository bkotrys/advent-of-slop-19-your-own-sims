import { type Life } from '../life.ts';
import { type Point, pt, distance, say } from '../atlas.ts';
import { type Event, activity, victory } from './course.ts';
import { sing } from './melody.ts';

// A child's sky atlas of the valley. Coordinates live in a unit circle,
// independent of the device resolution and of the 3D camera.
const stars = (...points: [number, number][]) => points.map(([x, z]) => pt(x / 100, z / 100));
export const constellations = [
  {
    name: say('Złota kość', 'Golden Bone'),
    stars: stars(
      [-65, 10],
      [-52, -14],
      [-22, -7],
      [19, -34],
      [27, -61],
      [53, -59],
      [60, -33],
      [74, -10],
      [54, 13],
      [25, 7],
      [-12, 35],
      [-19, 61],
      [-45, 61],
      [-53, 37],
    ),
  },
  {
    name: say('Psi domek', 'The Kennel'),
    stars: stars(
      [-62, 49],
      [-62, -15],
      [-76, -15],
      [0, -72],
      [76, -15],
      [62, -15],
      [62, 49],
      [21, 49],
      [21, 18],
      [0, 2],
      [-21, 18],
      [-21, 49],
    ),
  },
  {
    name: say('Strażnik nocy', 'Night Watchdog'),
    stars: stars(
      [-57, -17],
      [-73, -35],
      [-48, -48],
      [-35, -27],
      [-7, -23],
      [16, -26],
      [19, -54],
      [35, -71],
      [41, -49],
      [67, -38],
      [74, -17],
      [45, -11],
      [32, 20],
      [35, 52],
      [12, 54],
      [8, 19],
      [-20, 18],
      [-29, 53],
      [-54, 51],
      [-49, 15],
    ),
  },
];
export type Stargaze = {
  kind: 'stargaze';
  step: 'trace' | 'shine';
  level: number;
  count: number;
  help: number;
  missteps: number;
  age: number;
  time: number;
  error: number;
  preview: boolean;
};
export function beginStargaze(g: Life) {
  const e = activity(
    g,
    {
      kind: 'stargaze',
      step: 'trace',
      level: 0,
      count: 0,
      help: 0,
      missteps: 0,
      age: 0,
      time: 0,
      error: -1,
      preview: false,
    },
    pt(1.184, -63.664),
    -0.629,
  );
  e.player.pose = 'train';
  e.player.trick = 0;
  Object.assign(e.helper, pt(-1.183, -63.673), { yaw: 2.254 });
  return e;
}
export const constellation = (m: Stargaze) => constellations[m.level]!;
export const nextStar = (m: Stargaze) => constellation(m).stars[m.count];
function connect(e: Event, m: Stargaze, hint = false) {
  if (m.step !== 'trace') return;
  if (hint) m.help++;
  const tones = [0, 5, 7, 9, 12, 16, 19, 21];
  sing(e, 'chime', tones[(m.level + m.count) % tones.length]!, 0.5, 0.728);
  m.error = -1;
  m.count++;
  m.age = 0;
  if (m.count === constellation(m).stars.length) {
    m.step = 'shine';
    m.time = 0;
    for (const [k, v] of [7, 11, 14, 19, 23].entries()) sing(e, 'chime', v, 1.56, 0.74, 0.1 + k * 0.132);
  }
}
export function stargazeAction(e: Event, m: Stargaze, key: string) {
  if (m.step !== 'trace') return;
  if (key === 'trace') connect(e, m, true);
  if (key === 'guide') m.preview = !m.preview;
}
export function stargazeTap(e: Event, m: Stargaze, q: Point, drag: boolean) {
  if (m.step !== 'trace' || Math.hypot(q.x, q.z) > 1.017) return;
  const path = constellation(m).stars;
  const next = nextStar(m)!;
  if (distance(q, next) < (drag ? 0.174 : 0.206)) {
    connect(e, m);
    return;
  }
  if (drag || m.age < 0.162) return;
  for (let i = m.count + 1; i < path.length; i++) {
    if (distance(q, path[i]!) < 0.102) {
      m.error = i;
      m.age = 0;
      m.missteps++;
      sing(e, 'signal', -5, 0.345, 0.258);
      return;
    }
  }
}
export function stargazeStep(e: Event, m: Stargaze, dt: number) {
  const a = e.player;
  m.time += dt;
  m.age += dt;
  if (m.error >= 0 && m.age > 0.809) m.error = -1;
  if (m.step === 'trace') {
    a.pose = 'train';
    a.trick = 0;
    a.yaw = -0.701 + (nextStar(m)?.x ?? 0) * 0.357;
    e.helper.pose = m.age < 0.47 ? 'train' : 'idle';
    return;
  }
  a.pose = 'bark';
  e.helper.pose = 'social';
  if (m.time < 2.136) return;
  if (m.level === constellations.length - 1) {
    const total = constellations.reduce((all, c) => all + c.stars.length, 0);
    const cost = m.missteps + m.help * 0.44;
    victory(
      e,
      say('Atlas psiego nieba', 'Atlas of the dog sky'),
      say(`Gwiazdy ${total} · Gwiazdozbiory 3/3`, `Stars ${total} · Constellations 3/3`),
      cost < 5 ? 3 : cost < 16 ? 2 : 1,
      Math.max(127, 698 - m.missteps * 11 - m.help * 7 - Math.ceil(e.timer)),
    );
    return;
  }
  m.count = 0;
  m.level++;
  m.step = 'trace';
  m.time = 0;
  m.age = 0;
}
