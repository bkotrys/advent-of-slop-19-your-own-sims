import { type Life, type Actor } from '../life.ts';
import { say, pt, clamp } from '../atlas.ts';
import { localActor } from '../rooms/inside.ts';
import { type Event, activity, victory, turn } from './course.ts';
import { sing } from './melody.ts';

// One bar per line. A rest (-1) leaves room for the backing vocals.
// Each arrangement uses its own chord progression, piano and bass part.
export const tracks = [
  {
    name: say('Spacer nad morzem', 'Seaside stroll'),
    tempo: 86,
    chords: [0, 5, 7, 0, 9, 5, 7, 0],
    bars: [
      [0, -1, 4, -1],
      [5, 9, -1, 5],
      [2, -1, 7, 11],
      [7, -1, 4, -1],
      [9, -1, 4, 0],
      [5, 9, -1, 5],
      [7, 2, 11, -1],
      [12, -1, 0, -1],
    ],
  },
  {
    name: say('Cztery łapy', 'Four paws'),
    tempo: 111,
    chords: [2, 7, 0, 9, 2, 7, 4, 9],
    bars: [
      [2, 5, -1, 9],
      [7, 11, 7, -1],
      [12, 7, 4, 7],
      [9, -1, 12, 9],
      [5, 2, -1, 9],
      [7, 11, 2, 7],
      [4, -1, 7, 11],
      [9, 4, 9, -1],
    ],
  },
  {
    name: say('Gonitwa za ogonem', 'Chase your tail'),
    tempo: 136,
    chords: [0, 7, 9, 5, 0, 7, 5, 0],
    bars: [
      [0, 4, 7, 12],
      [11, 7, 2, -1],
      [0, 9, 4, 9],
      [5, 9, 12, 9],
      [7, 4, 0, 4],
      [2, 11, -1, 7],
      [9, 5, 0, 5],
      [12, 7, 4, 0],
    ],
  },
] as const;
export type Concert = {
  kind: 'concert';
  step: 'ready' | 'playing' | 'applause';
  track: number;
  time: number;
  beat: number;
  next: number;
  hits: number;
  chain: number;
  peak: number;
  last: number;
  grade: number;
  score: number;
  perfect: number;
  backing: Actor[];
  fan: Actor;
  sway: number;
  stray: number;
};
export const shellX = -26,
  shellZ = 55.491;
export const setList = tracks.map((t) => t.bars.flat().flatMap((note, k) => (note < 0 ? [] : [{ note, k }])));
export const sheet = (m: Concert) => setList[m.track]!;
export const song = (m: Concert) => tracks[m.track]!;
export const period = (m: Concert) => 60 / song(m).tempo;
export const timing = (m: Concert) => m.time / period(m) - 4;
export const range = (m: Concert) => [0.426, 0.392, 0.356][m.track]!;
export const concertHit = (m: Concert) => sheet(m)[m.next];
export const hitOffset = (m: Concert) => (concertHit(m)?.k ?? 99) - timing(m);
export function beginConcert(g: Life) {
  const family = g.s.family.slice(1).filter((d) => d !== g.pup);
  const others = g.s.town.filter((q) => q.portrait < 8 && q.name !== g.pup.name);
  const backing = [...family, ...others, g.pup, g.pup]
    .slice(0, 2)
    .map((a, i) => localActor(a, pt(shellX + (i ? 1 : -1) * 1.594, shellZ - 0.424), i ? -0.337 : 0.337));
  const e = activity(
    g,
    {
      kind: 'concert',
      step: 'ready',
      track: 0,
      time: 0,
      beat: -5,
      next: 0,
      hits: 0,
      chain: 0,
      peak: 0,
      last: -2,
      grade: -1,
      score: 0,
      perfect: 0,
      backing,
      fan: localActor(
        g.s.town.find((x) => x.portrait >= 8 && x.portrait !== g.human.portrait) ?? g.human,
        pt(shellX + 3.746, shellZ + 3.209),
        -2.329,
      ),
      sway: 0,
      stray: -10,
    },
    pt(shellX, shellZ),
  );
  Object.assign(e.helper, pt(shellX - 3.692, shellZ + 3.412), { yaw: 2.44 });
  return e;
}
export function concertAction(e: Event, m: Concert, key: string, n = -1) {
  if (m.step === 'ready') {
    if (key === 'track') {
      m.track = (m.track + (n === 0 ? -1 : 1) + tracks.length) % tracks.length;
      sing(e, 'chime', m.track * 4, 0.438, 0.68);
      return;
    }
    if (key === 'rhythm') m.step = 'playing';
    return;
  }
  if (key !== 'rhythm' || m.step !== 'playing' || m.time - m.last < 0.155) return;
  const q = concertHit(m),
    gap = Math.abs(hitOffset(m));
  if (!q || gap > range(m)) {
    if (timing(m) >= -0.94 && q && m.time - m.stray > 0.243) {
      m.grade = 0;
      m.stray = m.time;
      m.chain = 0;
      m.score = Math.max(0, m.score - 3);
      sing(e, 'signal', -11, 0.176, 0.318);
    }
    return;
  }
  m.next++;
  m.hits++;
  m.chain++;
  m.peak = Math.max(m.peak, m.chain);
  m.grade = gap < 0.192 ? 2 : 1;
  m.perfect += +(m.grade === 2);
  m.score += (m.grade === 2 ? 31 : 21) + Math.min(12, m.chain * 2);
  m.last = m.time;
  sing(e, 'dog', q.note, 0.618 * period(m), 1.016);
  if (m.chain % 5 === 0) sing(e, 'chime', q.note + 12, 0.697, 0.572, 0.063);
}
function backingTrack(e: Event, m: Concert) {
  const n = m.beat,
    d = period(m);
  if (n < 0) {
    sing(e, 'signal', n === -1 ? 19 : 12, 0.144, 0.664);
    return;
  }
  if (n >= 32) return;
  const root = song(m).chords[Math.floor(n / 4)]!;
  const minor = root === 2 || root === 9 || root === 4;
  const chord = [root, root + (minor ? 3 : 4), root + 7, root + 12];
  const bass = root > 5 ? root - 24 : root - 12;
  if (n % 2 === 0) sing(e, 'bass', bass + (n % 4 ? 7 : 0), d * 1.41, 0.917);
  if (m.track !== 0 || n % 2 === 0) sing(e, 'kit', n % 2 ? -6 : -12, 0.18, n % 2 ? 0.472 : 0.816);
  const patterns = [
    [0, 1, 2, 1],
    [0, 2, 3, 2],
    [0, 3, 1, 2],
  ];
  const voice = chord[patterns[m.track]![n % 4]!]!;
  sing(e, 'pluck', voice, d * 0.992, 0.763);
  sing(e, 'pluck', chord[(n % 3) + 1]!, d * 0.628, 0.516, d * 0.5);
  if (song(m).bars[Math.floor(n / 4)]![n % 4] === -1) sing(e, 'echo', voice - 5, d * 0.678, 0.551);
}
export function concertStep(e: Event, m: Concert, dt: number) {
  if (m.step === 'ready') return;
  m.time += dt;
  const t = timing(m),
    beat = Math.floor(t + 0.0001),
    swing = Math.sin(t * Math.PI);
  m.sway = swing;
  if (beat !== m.beat) {
    m.beat = beat;
    backingTrack(e, m);
  }
  const choir = m.step === 'applause';
  if (!choir && hitOffset(m) < -range(m)) {
    m.chain = 0;
    m.grade = -1;
    m.next++;
  }
  const hot = m.time - m.last < period(m) * 0.618;
  e.player.pose = hot || choir ? 'bark' : 'idle';
  e.player.yaw = turn(e.player.yaw, swing * 0.445, dt, 13.03);
  e.helper.pose = hot || choir || m.chain > 2 ? 'social' : 'idle';
  m.fan.pose = choir || beat % 4 === 0 || m.chain > 4 ? 'social' : 'idle';
  m.fan.yaw = -2.329 + swing * 0.122;
  for (const [k, b] of m.backing.entries()) {
    b.yaw = (k ? -0.325 : 0.325) + 0.303 * swing;
    b.pose = (beat + k) % 4 === 0 || choir ? 'bark' : 'idle';
  }
  if (t < 32.24) return;
  if (!choir) {
    m.step = 'applause';
    const final = song(m).chords[7]!;
    sing(e, 'echo', final, 0.937);
    sing(e, 'chime', final + 7, 0.846, 0.72, 0.061);
    sing(e, 'chime', final + 12, 1.429, 0.884, 0.164);
  }
  if (t < 32.24 + 1.723 / period(m)) return;
  const frac = clamp(m.hits / sheet(m).length, 0, 1);
  victory(
    e,
    m.hits > 11 ? say('Bis! Bis!', 'Encore!') : say('Debiut na scenie', 'Stage debut'),
    say(
      `Nuty ${m.hits}/${m.next} · Idealnie ${m.perfect} · Seria ${m.peak}`,
      `Notes ${m.hits}/${m.next} · Perfect ${m.perfect} · Streak ${m.peak}`,
    ),
    frac > 0.815 ? 3 : frac > 0.414 ? 2 : 1,
    m.score + m.peak * 3,
  );
}
