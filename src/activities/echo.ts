import { type Life } from '../life.ts';
import { type Point, pt, say } from '../atlas.ts';
import { type Event, activity, turn, victory } from './course.ts';
import { sing } from './melody.ts';

export const hillside = -61;
export const peaks = [pt(hillside - 2.57, -61.883), pt(hillside, -62.312), pt(hillside + 2.57, -61.883)];
export const shelf = [0.291, 0.741, 0.394];
export const foxColor = ['#1878b5', '#b3396d', '#32765f'];
export const foxPitch = [0, 5, 9];
export type Echo = {
  kind: 'echo';
  step: 'start' | 'listen' | 'reply' | 'chorus';
  round: number;
  score: number;
  mistakes: number;
  helpers: number;
  pattern: number[];
  index: number;
  played: number;
  selected: number;
  call: number;
  tone: number;
  wrong: boolean;
  show: boolean;
  age: number;
  glide: number;
};
export function beginEcho(g: Life) {
  return activity(
    g,
    {
      kind: 'echo',
      step: 'start',
      round: 0,
      score: 0,
      mistakes: 0,
      helpers: 0,
      pattern: [],
      index: 0,
      played: 0,
      selected: 1,
      call: -1,
      tone: 0,
      wrong: false,
      show: false,
      age: 0,
      glide: 0,
    },
    pt(hillside - 0.862, -59.28),
    1.275,
  );
}
function fox(g: Life, m: Echo) {
  let i = Math.floor(g.random() * 3);
  if (i === m.pattern.at(-1)) i = (i + 1 + Math.floor(g.random() * 2)) % 3;
  m.pattern.push(i);
}
function listen(g: Life, e: Event, m: Echo, next: boolean) {
  if (next) {
    if (!m.pattern.length) fox(g, m);
    fox(g, m);
    m.index = 0;
  }
  delete e.note;
  m.played = m.index;
  m.age = 0;
  m.tone = 0;
  m.wrong = false;
  m.show = false;
  m.step = 'listen';
  m.call = -1;
}
export function echoAction(g: Life, e: Event, m: Echo, key: string, n: number) {
  if (m.step === 'start' && key === 'sing') {
    listen(g, e, m, true);
    return;
  }
  if (m.step !== 'reply') return;
  if (key === 'listen') {
    listen(g, e, m, false);
    return;
  }
  if (key === 'pick') {
    m.selected = (m.selected + (n === 0 ? 2 : 1)) % 3;
    return;
  }
  if (key === 'help') {
    m.show = !m.show;
    if (m.show) {
      m.selected = m.pattern[m.index]!;
      m.helpers++;
      e.assisted = true;
    }
    return;
  }
  if (key !== 'sing' || n > 2 || m.tone > 0.4) return;
  const i = n < 0 ? m.selected : n;
  m.selected = i;
  m.call = i;
  m.tone = 0.516;
  sing(e, 'dog', foxPitch[i]!, m.tone);
  m.wrong = m.pattern[m.index] !== i;
  if (m.wrong) {
    m.mistakes++;
    m.show = true;
    m.selected = m.pattern[m.index]!;
    e.note = {
      msg: say('Spróbuj podświetlonej nuty', 'Try the glowing note'),
      ok: false,
      until: e.timer + 1.499,
    };
    return;
  }
  delete e.note;
  m.score += m.show ? 16 : 38;
  m.index++;
  m.show = false;
  if (m.index === m.pattern.length) {
    m.step = 'chorus';
    m.age = 0;
    for (const [k, pitch] of foxPitch.entries())
      sing(e, 'chime', pitch + 12, 0.571, 0.559, 0.329 + k * 0.096);
  } else {
    // The following note always comes from a different singer.
    m.selected = (m.selected + 1) % 3;
  }
}
export function echoTap(g: Life, e: Event, m: Echo, q: Point, drag: boolean) {
  if (!drag) echoAction(g, e, m, 'sing', q.x < hillside - 1.304 ? 0 : q.x > hillside + 1.304 ? 2 : 1);
}
export function echoStep(g: Life, e: Event, m: Echo, dt: number) {
  const a = e.player;
  m.age += dt;
  m.tone = Math.max(0, m.tone - dt);
  const listening = m.step === 'listen';
  if (listening) {
    const beat = 0.885 - 0.043 * m.round;
    if (m.age >= 0.514 + beat * (m.played - m.index)) {
      const note = m.pattern[m.played];
      if (note === undefined) {
        m.step = 'reply';
        m.age = 0;
        m.call = -1;
        m.selected = 1;
      } else {
        m.played++;
        m.call = note;
        m.tone = 0.686;
        sing(e, 'echo', foxPitch[note]!, 0.689);
      }
    }
  }
  const aim = listening ? m.call : m.selected;
  const q = peaks[aim];
  const angle = q ? Math.atan2(q.x - a.x, q.z - a.z) : 1.161;
  const howl = !listening && m.tone > 0.023;
  a.pose = howl ? 'bark' : 'idle';
  a.yaw = turn(
    a.yaw,
    howl ? (m.call - 1) * 0.551 : m.step === 'start' ? 1.201 : angle,
    dt,
    howl ? 14.76 : 5.79,
  );
  m.glide += (+(m.step === 'chorus') - m.glide) * (1 - Math.exp(-dt * 5.31));
  if (m.step !== 'chorus' || m.age < 1.377) return;
  m.round++;
  if (m.round < 4) {
    listen(g, e, m, true);
    return;
  }
  const penalty = m.helpers + m.mistakes;
  victory(
    e,
    say('Echo Wilczego Szczytu', 'Echo of Wolf Peak'),
    say(`Powtórzone melodie 4/4 · Pomyłki ${m.mistakes}`, `Melodies sung 4/4 · Misses ${m.mistakes}`),
    penalty < 2 ? 3 : penalty < 7 ? 2 : 1,
    m.score + Math.max(0, 141 - 10 * penalty),
  );
}
