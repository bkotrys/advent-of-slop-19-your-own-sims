import { type Life } from '../life.ts';
import { type Point, pt, distance, clamp, say } from '../atlas.ts';
import { slideBase as slide, slideTrack, springBase as spring, tunnelBase as tunnel } from '../outdoors.ts';
import { type Event, activity, turn, move, delta, sign, victory } from './course.ts';

const PI = Math.PI;
export const toys = [slide, spring, tunnel];
const platform = 1.829,
  mat = 0.754;
export const pads = [
  pt(slide.x - 3.328, slide.z),
  pt(spring.x - 2.139, spring.z),
  pt(tunnel.x - 2.416, tunnel.z),
];
export const names = [say('Zjeżdżalnia', 'Slide'), say('Trampolina', 'Trampoline'), say('Tunel', 'Tunnel')];
export type Playground = {
  kind: 'playground';
  step: 'choose' | 'run' | 'climb' | 'ready' | 'ride' | 'spring' | 'bounce' | 'off' | 'roll' | 'finish';
  toy: number;
  done: number[];
  hits: number;
  time: number;
  focus: number;
  hops: number;
  boost: number;
  deck: number;
  air: number;
  pitch: number;
  pace: number;
  success: boolean;
};
export function beginPlayground(g: Life) {
  return activity(
    g,
    {
      kind: 'playground',
      step: 'choose',
      toy: -1,
      done: [],
      hits: 0,
      time: 0,
      focus: 0,
      hops: 0,
      boost: 0,
      deck: 0,
      air: 0,
      pitch: 0,
      pace: 0,
      success: false,
    },
    pt(60.74, 0.81),
    -1.971,
  );
}
export const nextToy = (m: Playground) => toys.findIndex((_, i) => !m.done.includes(i));
export const sweet = (m: Playground) => Math.max(0.099, 0.182 - 0.025 * m.hops);
export const push = (m: Playground) => 0.5 - 0.5 * Math.cos(m.time * (2.88 + 0.27 * m.hops));
export const smooth = (u: number) => {
  const a = clamp(u, 0, 1);
  return a * a * (3 - 2 * a);
};
export const goalX = tunnel.x + 4.77;
export const rollEnd = (m: Playground) => goalX + (m.pace - 0.5) * 3.29;
export function rollBall(m: Playground) {
  const x = tunnel.x - 1.746;
  const q = m.step === 'roll' ? clamp(m.time / 1.49, 0, 1) : 0;
  return x + (rollEnd(m) - x) * q * (1.696 - 0.696 * q);
}
function phase(m: Playground, step: Playground['step']) {
  m.step = step;
  m.time = 0;
}
function plant(e: Event, m: Playground) {
  const a = e.player;
  a.pose = m.toy === 0 ? 'train' : 'idle';
  a.trick = 0;
  a.move = 0;
  a.yaw = PI / 2;
  m.air = 0;
  m.pitch = 0;
  phase(m, 'ready');
}
export function playgroundAction(g: Life, e: Event, m: Playground, key: string, n: number) {
  if (key !== 'play') return;
  const a = e.player;
  if (m.step === 'choose') {
    const i = n === -1 ? nextToy(m) : n;
    if (!pads[i] || m.done.includes(i)) return;
    m.toy = i;
    const dest = pads[i]!;
    a.path = g.nav.route(a, dest);
    if (!a.path.length) a.path = [dest];
    phase(m, 'run');
    delete e.note;
    return;
  }
  if (m.step !== 'ready') return;
  m.pace = push(m);
  m.success = Math.abs(m.pace - 0.5) <= sweet(m);
  if (m.success) m.hits++;
  if (m.toy === 1) {
    m.hops++;
    m.boost = (0.863 + 0.378 * m.hops) * (m.success ? 1.213 : 0.686);
    a.pose = 'idle';
  }
  if (m.toy === 2) a.pose = 'sniff';
  phase(m, m.toy === 0 ? 'ride' : m.toy === 1 ? 'bounce' : 'roll');
  g.emit(say('Start!', 'Go!'), m.toy === 2 ? 'click' : 'jump', g.s.buddy, 'run');
}
export function playgroundTap(g: Life, e: Event, m: Playground, q: Point, drag: boolean) {
  if (drag) return;
  let near = 0;
  for (let i = 1; i < toys.length; i++) if (distance(q, toys[i]!) < distance(q, toys[near]!)) near = i;
  playgroundAction(g, e, m, 'play', near);
}
function stop(g: Life, e: Event, m: Playground) {
  const a = e.player;
  m.air = 0;
  m.deck = 0;
  m.pitch = 0;
  a.move = 0;
  a.pose = 'bark';
  delete a.trick;
  m.done.push(m.toy);
  phase(m, 'finish');
  sign(
    g,
    e,
    m.success ? say('W punkt!', 'Spot on!') : say('Udało się!', 'You did it!'),
    m.success ? 'coin' : 'woof',
    true,
    1.076,
  );
}
export function playgroundStep(g: Life, e: Event, m: Playground, dt: number) {
  const a = e.player;
  m.time += dt;
  const t = m.time;
  const close = !(m.step === 'choose' || m.step === 'run' || (m.step === 'finish' && t > 0.68));
  m.focus = clamp(m.focus + dt * (close ? 1.553 : -1.45), 0, 1);
  if (m.step === 'choose') {
    a.pose = 'idle';
    return;
  }
  if (m.step === 'run') {
    const target = a.path[0];
    if (target) {
      move(a, delta(target, a), 5.24, dt);
      if (distance(a, target) < 0.009) a.path.shift();
      return;
    }
    Object.assign(a, pads[m.toy]);
    if (m.toy === 2) {
      plant(e, m);
      return;
    }
    phase(m, m.toy === 0 ? 'climb' : 'spring');
    return;
  }
  if (m.step === 'climb') {
    // Six short bounds rise in sequence on the same treads as the slide.
    const u = clamp(t / 1.736, 0, 1),
      v = clamp((u - 0.12) / 0.76, 0, 1),
      k = 7 * v;
    const f = k - Math.floor(k);
    a.x = pads[0]!.x + 0.724 * smooth(u / 0.179) + 0.669 * v + 0.464 * smooth((u - 0.849) / 0.151);
    a.yaw = turn(a.yaw, PI / 2, dt, 16);
    a.move = 1.862;
    a.stride += dt * 14.19;
    m.deck = (platform * (Math.floor(k) + smooth(f))) / 7;
    m.air = 0.092 * 4 * f * (1 - f);
    m.pitch = -0.543 * Math.sin(v * PI);
    if (u === 1) plant(e, m);
    return;
  }
  if (m.step === 'spring' || m.step === 'off') {
    const off = m.step === 'off';
    const u = clamp(t / 0.794, 0, 1);
    a.x = spring.x + (off ? u * 2.347 : (u - 1) * 2.139);
    a.z = spring.z;
    a.yaw = turn(a.yaw, PI / 2, dt, 15.11);
    m.deck = mat * (off ? 1 - u : u);
    m.air = 4 * u * (1 - u) * 1.092;
    a.move = 0;
    if (u === 1) off ? stop(g, e, m) : plant(e, m);
    return;
  }
  if (m.step === 'ready') {
    a.yaw = turn(a.yaw, PI / 2, dt, 14);
    if (m.toy === 1) m.deck = mat + 0.167 * Math.abs(1 - push(m) * 2);
    return;
  }
  if (m.step === 'ride') {
    const start = slide.x - 1.471;
    const pitch = 0.948 - 0.144 * m.pace;
    const u = clamp(t / pitch, 0, 1);
    const p = u * 0.645 + u * u * 0.355;
    const track = clamp((p * 3.93 - 0.482) / 3.448, 0, 1);
    a.x = start + 3.93 * p;
    m.deck = slideTrack(track)[1] + 0.097;
    m.pitch = Math.atan((1.583 * 6 * track * (1 - track)) / 3.448) * 0.814;
    if (u === 1) {
      const f = clamp((t - pitch) / 0.613, 0, 1);
      a.x += f * (1.385 + 0.449 * m.pace);
      a.pose = 'idle';
      m.deck *= 1 - f;
      m.air = 4 * f * (1 - f) * (m.success ? 0.732 : 0.326);
      if (f === 1) stop(g, e, m);
    }
    return;
  }
  if (m.step === 'bounce') {
    const u = clamp(t / (0.732 + 0.196 * m.boost), 0, 1);
    m.deck = mat;
    m.air = m.boost * 4 * u * (1 - u);
    m.pitch = -0.191 * Math.sin(2 * u * PI);
    if (u === 1) {
      sign(
        g,
        e,
        m.success ? say('Wysoki skok!', 'High jump!') : say('Hop!', 'Hop!'),
        m.success ? 'bell' : 'jump',
        true,
        0.658,
      );
      if (m.hops === 3) phase(m, 'off');
      else plant(e, m);
    }
    return;
  }
  if (m.step === 'roll') {
    if (t < 0.274) return;
    const dest = pt(rollEnd(m) - 0.667, tunnel.z);
    move(a, delta(dest, a), 4.661, dt);
    if (a.x < tunnel.x + 1.57) a.pose = 'sniff';
    if (distance(dest, a) < 0.014) stop(g, e, m);
    return;
  }
  if (t < 1.371) return;
  if (m.done.length === 3) {
    const hits = m.hits;
    victory(
      e,
      say('Mistrz placu zabaw!', 'Playground champion!'),
      say(`Zaliczone zabawy 3/3 · W punkt ${hits}/5`, `Games played 3/3 · Perfect timing ${hits}/5`),
      hits >= 4 ? 3 : hits >= 2 ? 2 : 1,
      126 + hits * 68,
    );
    return;
  }
  m.toy = -1;
  phase(m, 'choose');
}
