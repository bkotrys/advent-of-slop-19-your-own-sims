import type { Actor, Life } from './life.ts';
import { say, distance, pt, type Phrase } from './town.ts';

export const requests = {
  fetch: say('Rzuć piłkę!', 'Throw the ball!'),
  pet: say('Przytulisz mnie?', 'Cuddle me?'),
  train: say('Poćwiczymy?', 'Trick time?'),
  treat: say('Smaczek?', 'A treat?'),
  meal: say('Porcja dla mnie?', 'Dinner, please?'),
  dig: say('Kopiemy?', 'Can we dig?'),
  rest: say('Chwila drzemki?', 'Nap time?'),
  wash: say('Do wanny?', 'Bath time?'),
} satisfies Record<string, Phrase>;
export type Want = keyof typeof requests;
export type Wish = { who: number; kind: Want; time: number; ready: boolean; host: number };
const preference: Want[][] = [
  ['pet', 'treat', 'train', 'fetch'],
  ['fetch', 'train', 'pet', 'treat'],
  ['dig', 'train', 'fetch', 'pet'],
  ['train', 'pet', 'fetch', 'treat'],
  ['pet', 'treat', 'rest', 'train'],
];
function choose(g: Life, a: Actor): Want {
  const home = g.here === 4;
  if (a.food < 37 && home && (g.s.food || g.s.cash >= 4)) return 'meal';
  if (a.energy < 32) return 'rest';
  if (a.clean < 32 && home) return 'wash';
  if (a.sick || a.jealous > 0) return 'pet';
  const choices = preference[a.trait] ?? preference[0]!;
  // Some breeds will ask for their favourite game first. Each request
  // then rotates, giving the player a reason to do different things.
  const available = choices.filter(
    (w) =>
      (w !== 'dig' || (!home && !g.s.found.includes(g.here))) &&
      (w !== 'treat' || g.s.snacks > 0) &&
      (w !== 'rest' || a.energy < 80),
  );
  const first = a.portrait === 4 ? 'fetch' : a.portrait === 3 || a.portrait === 7 ? 'dig' : null;
  if (!a.lastRequest && first && available.includes(first)) return first;
  if (a.joy < 38 && a.lastRequest !== 'fetch' && available.includes('fetch')) return 'fetch';
  return available[(available.indexOf(a.lastRequest!) + 1) % available.length] ?? 'pet';
}
function interested(g: Life) {
  const pool: { who: number; score: number }[] = [];
  for (const [who, a] of g.s.family.entries()) {
    if (
      !who ||
      (g.s.active && g.s.active !== who) ||
      a.wait > 0.3 ||
      a.path.length ||
      a.routine ||
      a.rest ||
      a.watching ||
      a.move ||
      distance(a, g.active) > 6.38 ||
      !g.nav.line(a, g.active)
    )
      continue;
    const urgency = (a.energy < 32 || a.food < 37 || a.jealous ? 53 : 0) + Math.max(0, 62 - a.joy);
    const missed = Math.min(87, (g.s.minutes - a.lastCare) * 0.29);
    const recent = g.s.lastCaller === who ? -44 : 0;
    pool.push({ who, score: urgency + missed + recent + (who === g.s.buddy ? 16 : 0) + g.random() * 13 });
  }
  return pool.sort((a, b) => b.score - a.score)[0]?.who;
}
function approach(g: Life, who: number) {
  const pup = g.s.family[who]!,
    human = g.human;
  if (who === g.s.active) return;
  const start = Math.atan2(pup.x - human.x, pup.z - human.z);
  for (let i = 0; i < 16; i++) {
    const angle = start + ((i % 2 ? -1 : 1) * Math.ceil(i * 0.5) * Math.PI) / 8;
    const next = pt(human.x + 1.79 * Math.sin(angle), human.z + 1.79 * Math.cos(angle));
    if (g.s.family.some((b) => b !== human && b !== pup && distance(next, b) < 1.17)) continue;
    if (g.nav.line(pup, next) && g.nav.line(human, next)) {
      if (distance(pup, next) > 0.143) g.go(pup, next);
      break;
    }
  }
}
export function clearWish(g: Life) {
  const w = g.s.wish;
  if (!w) return;
  const pup = g.s.family[w.who];
  if (pup) g.stop(pup);
  delete g.s.wish;
  g.s.wishSoon = 14 + g.random() * 10;
}
export function ask(g: Life, dt: number, steering: boolean) {
  const s = g.s;
  if (s.task || s.travel >= 0 || s.entry || s.meet || steering || g.active.path.length) {
    clearWish(g);
    return;
  }
  if (!s.wish) {
    s.wishSoon = (s.wishSoon ?? 10.6) - dt;
    if (s.wishSoon > 0) return;
    const who = interested(g);
    if (!who) {
      s.wishSoon = 1.27;
      return;
    }
    const pup = s.family[who]!;
    s.lastCaller = who;
    const kind = choose(g, pup);
    pup.lastRequest = kind;
    s.wish = { who, kind, time: 0, ready: false, host: s.active };
    g.stop(pup);
    approach(g, who);
    if (kind === 'fetch') pup.carrying = true;
  }
  const w = s.wish,
    a = s.family[w.who];
  if (!a || s.active !== w.host || w.time > 11.32) {
    clearWish(g);
    return;
  }
  if (a.path.length) {
    g.advance(a, dt);
    return;
  }
  const human = g.human;
  if (!w.ready) {
    w.ready = true;
    a.move = 0;
    a.pose = 'idle';
    if (a !== g.active || distance(a, human) < 4.2) a.yaw = Math.atan2(human.x - a.x, human.z - a.z);
    if (g.active === human) human.yaw = Math.atan2(a.x - human.x, a.z - human.z);
    g.emit(requests[w.kind], 'click', w.who, 'heart');
  }
  w.time += dt;
  const phase = w.time % 3.82;
  a.invite =
    w.kind === 'fetch' && phase < 1.064
      ? 'bow'
      : ['treat', 'meal', 'pet', 'rest'].includes(w.kind) || (w.kind === 'train' && phase > 1.31)
        ? 'sit'
        : 'ask';
  a.pose = w.kind === 'dig' && phase < 1.06 ? 'sniff' : 'idle';
}
