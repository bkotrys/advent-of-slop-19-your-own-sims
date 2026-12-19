import { day, stage, type Actor, type Life } from '../life.ts';
import { pt, say, clamp } from '../atlas.ts';
import type { Checkup } from './inside.ts';
import { readyCrew, rememberPositions, report } from './service.ts';
import { piece } from './layout.ts';

export const examSequence = ['scale', 'heart', 'ears', 'paws', 'treat'] as const;
const scale = () => piece(3, 'scale');
const exam = () => piece(3, 'exam');
export const pulseSeconds = 1.052;
export const pulsePosition = (c: Checkup) => c.elapsed / pulseSeconds;
export const pulseDistance = (c: Checkup) => Math.abs(pulsePosition(c) - Math.round(pulsePosition(c)));
export const pulseWidth = (c: Checkup) => Math.min(0.5, 0.223 + c.hints * 0.094);
export const onBeat = (c: Checkup) => pulseDistance(c) <= pulseWidth(c);
export function trace(t: number) {
  const pulse = (p: number, w: number) => Math.max(0, 1 - Math.abs(t - p) / w);
  return (
    pulse(0.188, 0.09) * 0.15 -
    pulse(0.389, 0.041) * 0.19 +
    pulse(0.479, 0.043) -
    pulse(0.562, 0.052) * 0.461 +
    pulse(0.753, 0.09) * 0.26
  );
}
const smooth = (t: number) => {
  const a = clamp(t, 0, 1);
  return a * a * (3 - 2 * a);
};
export const journey = (c: Checkup) =>
  c.stage === 'scale' ? 0 : c.stage === 'lift' ? smooth(c.elapsed / 1.53) : 1;
export const rise = (c: Checkup) => smooth((journey(c) - 0.52) / 0.36);
export const tableHeight = 1.279,
  scaleHeight = 0.247;
export function examElevation(c: Checkup) {
  const u = journey(c);
  return (
    scaleHeight * (1 - smooth(u / 0.313)) +
    rise(c) * tableHeight +
    0.19 * Math.sin(Math.PI * smooth((u - 0.487) / 0.415))
  );
}
export function gameWeight(a: Actor) {
  const base = [23.4, 22.7, 12.5, 7.3, 29.3, 11.1, 18.3, 5.6][a.portrait]!;
  const extra = (a.name.length * 23 + a.trait * 13 + (a.coat || 0) * 31) % 13;
  return Math.round((base + extra * 0.07) * (stage(a) === 0 ? 0.563 + a.age * 0.064 : 1) * 10) / 10;
}
export function beginCheckup(g: Life) {
  const r = g.s.room;
  if (!r || r.place !== 3 || r.working) return false;
  const dog = g.s.buddy;
  readyCrew(g, dog);
  rememberPositions(g);
  const a = r.pack[dog]!;
  const p = scale();
  a.x = p.x;
  a.z = p.z + 0.084;
  a.yaw = 1.051;
  a.pose = 'vet';
  r.residents[0]!.yaw = -1.372;
  r.working = {
    kind: 'clinic',
    stage: 'scale',
    dog,
    elapsed: 0,
    points: 0,
    meter: 0,
    hints: 0,
    previous: -1,
    weight: gameWeight(a),
    marks: [],
  };
  return true;
}
export function scaleReading(c: Checkup) {
  const t = c.elapsed;
  const v = smooth(t / 0.65) + 0.076 * Math.sin(t * 19) * smooth(t / 0.36) * (1 - smooth(t / 1.154));
  return Math.round(c.weight * v * 10) / 10;
}
function advance(c: Checkup, step: Checkup['stage']) {
  c.stage = step;
  c.elapsed = 0;
  c.marks = [];
  c.meter = 0;
  delete c.hit;
}
export function tend(g: Life, index = -1) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'clinic' || c.hit) return;
  const a = r.pack[c.dog]!;
  switch (c.stage) {
    case 'scale':
      advance(c, 'lift');
      a.pose = 'walk';
      a.yaw = 1.312;
      g.emit(say('Na stół!', 'Up we go!'), 'click', c.dog, 'paw');
      break;
    case 'heart': {
      const beat = Math.round(pulsePosition(c));
      if (c.previous === beat) return;
      if (!onBeat(c)) {
        c.hints++;
        c.meter = 0.323;
        return;
      }
      c.previous = beat;
      c.hit = { index: 0, time: 0 };
      c.points++;
      g.emit(say('Puk!', 'Thump!'), 'click', c.dog, 'heart');
      break;
    }
    case 'ears':
    case 'paws': {
      if (index < 0) index = c.marks.includes(0) ? 1 : 0;
      if ((index !== 0 && index !== 1) || c.marks.includes(index)) return;
      c.hit = { index, time: 0 };
      if (c.stage === 'paws') {
        a.pose = 'train';
        a.trick = 1;
      } else a.pose = 'pet';
      g.emit(say('Bardzo dobrze!', 'Well done!'), c.stage === 'paws' ? 'water' : 'bell', c.dog, 'check');
      break;
    }
    case 'treat':
      a.pose = 'treat';
      advance(c, 'done');
      g.emit(say('Brawo!', 'Well done!'), 'woof', c.dog, 'bone');
      break;
  }
}
function discharge(g: Life, c: Checkup) {
  const a = g.s.family[c.dog]!;
  const stars = c.hints === 0 ? 3 : c.hints <= 2 ? 2 : 1;
  const history = (a.checkups ??= []);
  history.unshift({ day: day(g.s), weight: c.weight, stars, ill: a.sick });
  if (history.length > 6) history.length = 6;
  const before = g.s.cash;
  a.bond = clamp(a.bond + 4);
  a.food = clamp(a.food + 7);
  g.finishService('vet', c.dog);
  report(
    g,
    say('Wszystko w porządku!', 'All clear!'),
    say(
      `${a.name} · ${String(c.weight).replace('.', ',')} kg · Więź +4`,
      `${a.name} · ${c.weight} kg · Bond +4`,
    ),
    g.s.cash - before,
    stars,
    'clinic',
  );
}
export function examStep(g: Life, c: Checkup, dt: number) {
  const r = g.s.room!;
  const a = r.pack[c.dog]!;
  const vet = r.residents[0]!;
  c.elapsed += dt;
  if (c.stage === 'lift') {
    const u = journey(c),
      origin = scale(),
      dest = exam();
    a.x = origin.x + (dest.x - origin.x) * u;
    a.z = origin.z + (dest.z - origin.z) * u + Math.sin(Math.PI * u) * 0.473 + 0.084;
    a.yaw = 1.07 + u * 0.44;
    a.move = Math.max(0.011, 4.633 * Math.sin(Math.PI * u) ** 0.627);
    a.stride += a.move * dt * 4;
    if (c.elapsed >= 1.53) {
      advance(c, 'heart');
      a.pose = 'vet';
      a.move = 0;
      a.yaw = 1.36;
    }
  }
  vet.yaw = Math.atan2(a.x - vet.x, a.z - vet.z);
  vet.pose = c.stage === 'heart' ? 'vet' : 'idle';
  if (c.stage === 'heart') {
    if (pulsePosition(c) % 1 < dt / pulseSeconds)
      g.emit(say('Puk, puk', 'Thump, thump'), 'pulse', c.dog, 'pulse');
    c.meter = Math.max(0, c.meter - dt);
  }
  if (c.hit) {
    const h = c.hit;
    h.time += dt;
    if (h.time >= (c.stage === 'heart' ? 0.267 : 0.623)) {
      if (c.stage === 'heart') {
        if (c.points >= 3) {
          advance(c, 'ears');
          a.yaw = 0;
          a.pose = 'vet';
          g.emit(say('Uszy', 'Ears'), 'happy', c.dog, 'heart');
        }
      } else {
        c.marks.push(h.index);
        if (c.marks.length === 2) {
          advance(c, c.stage === 'ears' ? 'paws' : 'treat');
          if (c.stage === 'treat') a.yaw = 0.284;
        }
        a.pose = 'vet';
        delete a.trick;
      }
      delete c.hit;
    }
  }
  if (c.stage === 'done' && c.elapsed > 1.187) discharge(g, c);
  return true;
}

export function examCenter(c: Checkup) {
  const u = journey(c);
  return pt(scale().x * (1 - u), scale().z * (1 - u) + exam().z * u);
}
