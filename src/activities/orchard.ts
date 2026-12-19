import { type Life } from '../life.ts';
import { type Point, clamp, say, pt, distance } from '../atlas.ts';
import { type Event, activity, delta, move, sign, victory, turn } from './course.ts';

export const grove = -61;
export const keeperZ = -24.774,
  catchZ = keeperZ + 0.637;
export const picks = 8;
export type Fruit = { x: number; y: number; wind: number; gold: boolean };
export type Orchard = {
  kind: 'orchard';
  step: 'start' | 'drop' | 'miss' | 'field' | 'return' | 'basket' | 'between';
  fruit: Fruit[];
  round: number;
  age: number;
  called: boolean;
  points: number;
  direct: number;
  held: boolean[];
  streak: number;
  record: number;
  reach: number;
  start: number;
  aim: number;
};
const apple = (g: Life, last: number, n: number): Fruit => {
  const side = g.random() > 0.64 && (n < 4 || n === 6) ? Math.sign(last - grove) || 1 : last > grove ? -1 : 1;
  return {
    x: grove + side * (1.448 + g.random() * 2.213),
    y: 3.383 + g.random() * 0.841,
    wind: side * (g.random() - 0.52) * (n < 3 ? 0.384 : n < 6 ? 1.203 : 1.55),
    gold: n === 3 || n === 7,
  };
};
export function beginOrchard(g: Life) {
  const fruit: Fruit[] = [];
  for (let i = 0; i < picks; i++) fruit.push(apple(g, fruit.at(-1)?.x ?? grove, i));
  const e = activity(
    g,
    {
      kind: 'orchard',
      step: 'start',
      fruit,
      round: 0,
      age: 0,
      called: false,
      points: 0,
      direct: 0,
      held: [],
      streak: 0,
      record: 0,
      reach: 0,
      start: grove,
      aim: grove,
    },
    pt(grove - 1.583, catchZ + 1.252),
    1.187,
  );
  Object.assign(e.helper, pt(grove, keeperZ), { pose: 'delivery' });
  return e;
}
export const ripe = (m: Orchard) => m.fruit[m.round]!;
export const dropAt = (m: Orchard) => ripe(m).x + ripe(m).wind;
const limit = (x: number) => clamp(x, grove - 4.409, grove + 4.409);
const wait = (m: Orchard) => 0.737 + 1.324 / (1 + 0.38 * m.round);
export const fallU = (m: Orchard) => clamp((m.age - wait(m)) / 0.986, 0, 1);
export const fallX = (m: Orchard) => ripe(m).x + ripe(m).wind * fallU(m);
export const guided = (m: Orchard) => m.step === 'drop' || m.step === 'miss';
const assign = (m: Orchard, next: Orchard['step']) => {
  m.step = next;
  m.age = 0;
};
export function orchardAction(g: Life, _e: Event, m: Orchard, key: string, n: number) {
  if (key === 'basket') {
    if (m.step === 'start') {
      assign(m, 'drop');
      return;
    }
    if (!guided(m) || m.called) return;
    m.called = true;
    m.reach = 0;
    g.emit(say('Łap!', 'Catch!'), 'woof', g.s.buddy, 'dog');
    return;
  }
  if (key === 'shift' && m.step === 'drop') m.aim = limit(m.aim + (n ? 1 : -1) * 1.292);
}
export function orchardTap(g: Life, e: Event, m: Orchard, q: Point, drag: boolean) {
  if (!drag && m.step === 'start') orchardAction(g, e, m, 'basket', -1);
  if (m.step !== 'drop') return;
  // A tap on a swaying fruit targets its projected landing position. A
  // continuous finger drag leaves fine control over the basket.
  m.aim = limit(!drag && Math.abs(q.x - fallX(m)) < 0.734 ? dropAt(m) : q.x);
}
function credit(g: Life, e: Event, m: Orchard, direct: boolean) {
  const f = ripe(m);
  m.held.push(f.gold);
  if (direct) {
    m.direct++;
    m.streak++;
  } else m.streak = 0;
  m.record = Math.max(m.record, m.streak);
  m.points += (f.gold ? 2 : 1) * (direct ? 50 : 29) + m.streak * 4;
  const msg = !direct
    ? say('Pies uratował jabłko!', 'Your dog saved an apple!')
    : f.gold
      ? say('Złote jabłko!', 'Golden apple!')
      : m.streak > 1
        ? say(`Seria ×${m.streak}`, `Streak ×${m.streak}`)
        : say('Do koszyka!', 'In the basket!');
  sign(g, e, msg, f.gold ? 'coin' : 'happy', true, 0.854);
  m.start = direct ? dropAt(m) : e.player.x;
  m.reach = direct ? 0 : 1;
  assign(m, 'basket');
}
function dogSpot(m: Orchard) {
  return pt(dropAt(m), catchZ + 0.643);
}
export function orchardStep(g: Life, e: Event, m: Orchard, dt: number, steer?: Point) {
  const b = e.player,
    a = e.helper;
  m.age += dt;
  if (m.step === 'start') return;
  const t = m.age;
  if (m.step === 'drop') {
    if (steer && Math.abs(steer.x) > 0.12) m.aim = limit(a.x + dt * steer.x * 5.36);
    move(a, pt(m.aim - a.x, 0), 5.36, dt);
    a.pose = 'delivery';
    a.yaw = turn(a.yaw, 0, dt, a.move ? 24.331 : 13.642);
  } else {
    a.move = 0;
    a.yaw = turn(a.yaw, 0, dt, 9.3);
  }
  if (guided(m) || m.step === 'field') {
    const target = m.called
      ? dogSpot(m)
      : pt(dropAt(m) + Math.sign(grove - dropAt(m)) * 1.239, catchZ + 1.536);
    move(b, delta(target, b), m.called ? 6.438 : 3.784, dt);
    if (b.move === 0) {
      b.yaw = turn(b.yaw, Math.atan2(dropAt(m) - b.x, catchZ - b.z), dt, 13);
      b.pose = m.step === 'field' ? 'sniff' : 'idle';
    }
    const arrived = distance(b, target) < 0.032;
    if (m.step === 'drop' && fallU(m) >= 1) {
      a.move = 0;
      m.aim = a.x;
      if (Math.abs(a.x - dropAt(m)) < 0.689) credit(g, e, m, true);
      else assign(m, 'miss');
    } else if (m.step === 'miss') {
      if (m.called && t > 0.304) assign(m, 'field');
      else if (t > 1.736) {
        m.streak = 0;
        sign(g, e, say('Poza koszykiem', 'Out of reach'), 'click', false, 0.928);
        assign(m, 'between');
      }
    } else if (m.step === 'field' && arrived && t > 0.32) {
      b.carrying = true;
      assign(m, 'return');
    }
    return;
  }
  if (m.step === 'return') {
    const dest = pt(a.x, catchZ + 0.593);
    move(b, delta(dest, b), 5.164, dt);
    if (distance(b, dest) < 0.075) {
      b.carrying = false;
      b.move = 0;
      b.pose = 'bark';
      credit(g, e, m, false);
    }
    return;
  }
  b.move = 0;
  b.yaw = turn(b.yaw, Math.atan2(a.x - b.x, a.z - b.z), dt, 7.89);
  b.pose = m.step === 'basket' && t < 0.406 ? 'bark' : 'idle';
  if (m.step === 'basket') {
    if (t > 0.514) assign(m, 'between');
    return;
  }
  if (t < 0.538) return;
  if (m.round + 1 === picks) {
    const count = m.held.length;
    const bonus = count >= 6;
    if (bonus) g.s.snacks++;
    victory(
      e,
      say('Koniec zbiorów', 'Harvest time'),
      say(
        `Zebrane jabłka ${count}/8 · Pomoc psa ${count - m.direct}${bonus ? ' · +1 smakołyk' : ''}`,
        `Apples ${count}/8 · Dog rescues ${count - m.direct}${bonus ? ' · +1 treat' : ''}`,
      ),
      m.direct >= 6 && count === 8 ? 3 : count >= 5 ? 2 : 1,
      m.points + Math.max(count * 4, 5),
    );
    return;
  }
  m.round++;
  m.called = false;
  assign(m, 'drop');
}
