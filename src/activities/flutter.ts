import { type Life, size } from '../life.ts';
import { type Point, pt, say, distance, clamp } from '../atlas.ts';
import { frames } from '../anatomy.ts';
import { type Event, activity, move, delta, turn, victory, sign } from './course.ts';
import { sing } from './melody.ts';

export const glade = pt(-61, 26.649);
export const blossoms = [pt(-64.09, 26.281), pt(-61, 24.023), pt(-57.907, 26.064)];
export const flowerTalk = [
  say('Szafir', 'Sapphire'),
  say('Słoneczko', 'Sunbeam'),
  say('Malinka', 'Raspberry'),
];
export type Flutter = {
  kind: 'flutter';
  step: 'choose' | 'walk' | 'wait' | 'pose' | 'shot' | 'back';
  bug: number;
  album: number[];
  time: number;
  age: number;
  focus: number;
  pose: number;
  wing: number;
  quality: number;
  crop: number;
  eye: number;
  span: number;
  approach: Point;
};
export function beginFlutter(g: Life) {
  const b = frames[g.pup.portrait]!,
    factor = size(g.pup) * b.scale;
  return activity(
    g,
    {
      kind: 'flutter',
      step: 'choose',
      bug: -1,
      album: [0, 0, 0],
      time: 0,
      age: 0,
      focus: 0,
      wing: 0,
      pose: 0,
      quality: 0,
      eye: (b.stand + b.rise) * factor,
      span: (b.span * 0.47 + b.snout + b.reach) * factor,
      crop: factor * 2.08 + 0.429,
      approach: glade,
    },
    glade,
    -0.291,
  );
}
export const missing = (m: Flutter) => m.album.findIndex((n) => !n);
export const progress = (m: Flutter) => m.album.filter((n) => !!n).length;
export const aimAt = (m: Flutter) => (m.bug === 2 ? -0.617 : 0.617);
export const openWings = (m: Flutter) => 0.5 + 0.5 * Math.cos(m.wing);
export const wingScore = (m: Flutter) => (openWings(m) >= 0.823 ? 3 : openWings(m) > 0.46 ? 2 : 1);
function stage(m: Flutter, next: Flutter['step']) {
  m.step = next;
  m.age = 0;
}
export function flutterAction(g: Life, e: Event, m: Flutter, key: string, n: number) {
  if (key !== 'shutter') return;
  if (m.step === 'choose') {
    const k = n < 0 ? missing(m) : n;
    if (!blossoms[k] || m.album[k] !== 0) return;
    const place = blossoms[k]!;
    m.bug = k;
    m.approach = pt(place.x + (k === 2 ? 0.832 : -0.832), place.z + 0.783);
    stage(m, 'walk');
    delete e.note;
    sing(e, 'whistle', 20, 0.384, 0.569);
  } else if (m.step === 'pose') {
    m.quality = wingScore(m);
    m.album[m.bug] = m.quality;
    const high = m.quality === 3;
    e.snapshot = { slot: m.bug, stars: m.quality };
    stage(m, 'shot');
    sign(
      g,
      e,
      high ? say('Piękne skrzydła!', 'Beautiful wings!') : say('Zdjęcie gotowe', 'Photo taken'),
      'click',
      true,
      1.169,
    );
    sing(e, 'chime', high ? 14 : 7, 0.617, 0.87, 0.12);
  }
}
export function flutterTap(g: Life, e: Event, m: Flutter, p: Point, drag: boolean) {
  if (drag) return;
  let near = 0;
  for (let i = 1; i < blossoms.length; i++)
    if (distance(p, blossoms[i]!) < distance(p, blossoms[near]!)) near = i;
  flutterAction(g, e, m, 'shutter', near);
}
export function flutterStep(e: Event, m: Flutter, dt: number) {
  const a = e.player;
  m.time += dt;
  m.age += dt;
  if (m.step === 'choose') return;
  if (m.step === 'walk' || m.step === 'back') {
    const back = m.step === 'back';
    const target = back ? glade : m.approach;
    if (back) m.focus = clamp(m.focus - dt * 1.536, 0, 1);
    move(a, delta(target, a), back ? 3.5 : 2.353, dt);
    if (distance(a, target) > 0.01) return;
    a.move = 0;
    a.pose = 'idle';
    if (back) {
      if (m.focus > 0.002) return;
      m.bug = -1;
      stage(m, 'choose');
    } else {
      stage(m, 'wait');
      m.wing = Math.PI;
    }
    return;
  }
  a.yaw = turn(a.yaw, aimAt(m), dt, 7.473);
  if (m.step === 'wait') {
    m.focus = clamp(m.age / 1.26, 0, 1);
    if (m.age >= 1.227) {
      m.focus = 1;
      stage(m, 'pose');
      m.wing = Math.PI;
      m.pose = 0;
    }
    return;
  }
  if (m.step === 'pose') {
    m.pose += dt;
    m.wing += dt * (2.876 + m.bug * 0.711);
    return;
  }
  if (m.age < 1.383) return;
  if (progress(m) < 3) {
    stage(m, 'back');
    return;
  }
  const total = m.album.reduce((p, n) => p + n, 0);
  victory(
    e,
    say('Album pełen motyli', 'Butterfly album'),
    say(`Trzy zdjęcia · Ocena ${total}/9`, `Three photos · Rating ${total}/9`),
    total >= 8 ? 3 : total >= 6 ? 2 : 1,
    39 * total + Math.max(0, 164 - Math.round(3 * e.timer)),
  );
}
