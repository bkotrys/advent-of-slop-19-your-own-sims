import type { Life, Round } from '../life.ts';
import { clamp, say, type Point } from '../atlas.ts';
const { sin, cos, abs, exp } = Math;
export const routes = [
  {
    title: say('Świerkowy Las', 'Spruce Woods'),
    length: 240,
    count: 10,
    width: 2.027,
    pace: 7.6,
    curve: 1,
    icon: 'trees',
  },
  {
    title: say('Złota Dolina', 'Golden Valley'),
    length: 315,
    count: 13,
    width: 1.75,
    pace: 8.543,
    curve: 1.246,
    icon: 'dawn',
  },
  {
    title: say('Zorza polarna', 'Northern Lights'),
    length: 396,
    count: 17,
    width: 1.54,
    pace: 9.397,
    curve: 1.412,
    icon: 'moon',
  },
];
export type Gate = { at: number; lane: number; bonus: boolean };
export const tracks = routes.map(({ length, count }, i) =>
  Array.from({ length: count }, (_, k) => {
    const at = 19 + k * ((length - 33) / (count - 1));
    const lane =
      k === 0
        ? 0
        : Math.round(
            (sin(k * 1.592 + i * 0.32) * 1.977 + cos(k * 0.91 + 1.315 * i) * 0.861) * (1 + i * 0.141) * 10,
          ) * 0.1;
    return { at, lane, bonus: k % 3 === 2 };
  }),
);
export type RaceBook = { best: number; time: number; name: string; stars: number; rides: number };
export type Sled = {
  place: 9;
  route: number;
  phase: 'ready' | 'ride' | 'score';
  meters: number;
  time: number;
  speed: number;
  offset: number;
  side: number;
  tail: number;
  tailVelocity: number;
  stamina: number;
  rush: number;
  passed: number;
  hit: number;
  all: number;
  chain: number;
  bestCombo: number;
  score: number;
  stars: number;
  coins: number;
  autopilot: boolean;
  camera: number;
  target?: number;
  paused?: boolean;
  results: number[];
  stepped: number;
  victory?: boolean;
  best?: boolean;
  alert?: 'boost' | 'tired' | 'snow' | 'brake' | 'gate' | 'gift' | 'wide' | 'center';
  until: number;
};
export function road(d: number, i: number) {
  const k = routes[i]!.curve;
  return (
    k * (4.117 * sin(d * 0.0546 + i * 0.203) + 1.85 * sin(d * 0.0924 + i) + 2.817 * sin(d * 0.0278 + 1.136))
  );
}
export function slope(d: number, i: number) {
  return 1.091 * sin(d * 0.072 + i) + 0.421 * cos(0.144 * d + i * 0.33) - 0.021 * d;
}
export function tangent(d: number, i: number) {
  return (road(d + 0.324, i) - road(d - 0.324, i)) / 0.648;
}
export const nextGate = (s: Sled) => tracks[s.route]![s.passed];
export function sledRound(): Round {
  return { kind: 'sled', hits: 0, index: 0, elapsed: 0, marks: [], pressed: false, pattern: [], jump: 0 };
}
export function createRun(i = 0, autopilot = false, camera = 0): Sled {
  return {
    place: 9,
    route: i,
    phase: 'ready',
    meters: 0,
    time: 0,
    speed: 0,
    offset: 0,
    side: 0,
    tail: 0,
    tailVelocity: 0,
    stamina: 100,
    rush: 0,
    passed: 0,
    hit: 0,
    all: 0,
    chain: 0,
    bestCombo: 0,
    score: 0,
    stars: 0,
    coins: 0,
    autopilot,
    camera,
    results: [],
    stepped: 0,
    until: 0,
  };
}
export function openSled(g: Life) {
  if (g.here !== 9 || g.round || g.s.room) return false;
  g.cancel();
  for (const a of g.s.family) g.stop(a);
  g.s.sled = createRun();
  g.round = sledRound();
  return true;
}
export function validRun(s: Sled, book?: RaceBook) {
  if (
    !Number.isInteger(s.route) ||
    !Number.isInteger(s.camera) ||
    s.camera < 0 ||
    s.camera > 2 ||
    (s.target !== undefined && !Number.isFinite(s.target)) ||
    s.place !== 9 ||
    (s.phase === 'score' && (!book || typeof book.name !== 'string' || !Number.isFinite(book.best)))
  )
    return false;
  const r = routes[s.route];
  return (
    r &&
    ['ready', 'ride', 'score'].includes(s.phase) &&
    Array.isArray(s.results) &&
    s.results.length === s.passed &&
    [
      s.meters,
      s.time,
      s.speed,
      s.offset,
      s.side,
      s.tail,
      s.tailVelocity,
      s.stamina,
      s.rush,
      s.passed,
      s.score,
      s.camera,
      s.stepped,
      s.hit,
      s.all,
      s.coins,
      s.chain,
      s.bestCombo,
      s.stars,
      s.until,
    ].every(Number.isFinite) &&
    s.meters >= 0 &&
    s.meters <= r.length &&
    s.passed >= 0 &&
    s.passed <= r.count &&
    s.speed >= 0 &&
    s.speed <= 20 &&
    s.stamina >= 0 &&
    s.stamina <= 100 &&
    abs(s.offset) < 7 &&
    abs(s.tail) < 7
  );
}
function note(s: Sled, kind: Sled['alert'], len = 0.989) {
  s.alert = kind;
  s.until = s.time + len;
}
export function steerSled(s: Sled, frac: number) {
  if (s.phase !== 'ride' || s.paused || !Number.isFinite(frac)) return;
  s.autopilot = false;
  s.target = clamp((frac - 0.5) * 12, -5.51, 5.51);
}
export function runAction(g: Life, key: string, i = -1) {
  const s = g.s.sled;
  if (!s) return false;
  if (key === 'pause' && s.phase === 'ride') {
    s.paused = !s.paused;
    return true;
  }
  if (key === 'course' && routes[i] && Number.isInteger(i) && s.phase !== 'ride') {
    g.s.sled = createRun(i, s.autopilot, s.camera);
    return true;
  }
  if (key === 'camera') {
    s.camera = (s.camera + 1) % 3;
    return true;
  }
  if (key === 'assist') {
    s.autopilot = !s.autopilot;
    delete s.target;
    return true;
  }
  if (key === 'left' || key === 'right') {
    const dest = s.offset + (key === 'left' ? -1 : 1) * 1.826;
    steerSled(s, dest / 12 + 0.5);
    return true;
  }
  if (key !== 'go') return false;
  if (s.phase === 'score') {
    g.s.sled = createRun((s.route + 1) % routes.length, s.autopilot, s.camera);
    return true;
  }
  if (s.phase === 'ready') {
    s.phase = 'ride';
    s.speed = 2.561;
    g.emit(say('Ruszamy!', 'Off we go!'), 'woof', -1, 'paw');
    return true;
  }
  if (s.paused) {
    s.paused = false;
    return true;
  }
  if (s.rush > 0.05) return false;
  if (s.stamina < 24) {
    note(s, 'tired');
    return false;
  }
  s.stamina -= 24;
  s.rush = 1.858;
  note(s, 'boost', 1.31);
  g.emit(say('Szybciej!', 'Mush!'), 'jump', -1, 'fast');
  return true;
}
const core = (gap: number, width: number) => abs(gap) < width * 0.415;
function gate(g: Life, s: Sled, b: Gate) {
  const delta = s.offset - b.lane;
  const ok = abs(delta) <= routes[s.route]!.width;
  const centered = core(delta, routes[s.route]!.width);
  const hit = ok ? (centered ? 2 : 1) : 0;
  s.results.push(hit);
  s.stepped = s.meters;
  s.passed++;
  if (!ok) {
    s.chain = 0;
    note(s, 'wide');
    s.speed *= 0.868;
    return;
  }
  s.hit++;
  s.chain++;
  s.bestCombo = Math.max(s.bestCombo, s.chain);
  if (centered) s.all++;
  s.stamina = Math.min(100, s.stamina + (b.bonus ? 26 : centered ? 6 : 3));
  s.score += 100 + (centered ? 45 : 0) + (b.bonus ? 60 : 0) + 10 * Math.min(s.chain - 1, 5);
  note(s, b.bonus ? 'gift' : centered ? 'center' : 'gate');
  g.emit(say('Bramka', 'Gate'), b.bonus ? 'coin' : 'bell', -1, 'flag');
}
function winterFinish(g: Life, s: Sled) {
  const course = routes[s.route]!,
    dog = g.pup;
  s.phase = 'score';
  s.speed = 0;
  s.side = 0;
  s.rush = 0;
  delete s.alert;
  const stars =
    s.hit >= course.count - 1 && s.all >= course.count * 0.42 ? 3 : s.hit >= course.count * 0.53 ? 2 : 1;
  s.stars = stars;
  s.score += Math.max(0, Math.round(((course.length / course.pace) * 1.32 - s.time) * 13));
  s.coins = 12 + 4 * s.route + 8 * stars + s.hit;
  const table = (g.s.snowCup ??= {}),
    old = table[s.route];
  s.best = !old || s.score > old.best;
  table[s.route] = {
    best: Math.max(s.score, old?.best ?? 0),
    time: Math.min(old?.time ?? Infinity, s.time),
    stars: Math.max(stars, old?.stars ?? 0),
    name: s.best ? dog.name : old!.name,
    rides: (old?.rides ?? 0) + 1,
  };
  if (!g.s.wardrobe?.includes(6) && stars === 3) {
    (g.s.wardrobe ??= []).push(6);
    s.victory = true;
  }
  g.s.cash += s.coins;
  g.mark('sled');
  for (const a of g.s.family) {
    a.joy = clamp(a.joy + 11);
    if (a !== g.human) {
      a.energy = clamp(a.energy - 4);
      a.bond = clamp(a.bond + 4);
      g.remember(a, 'sled', g.human.name);
    }
  }
  g.remember(g.human, 'sled', dog.name);
  g.emit(course.title, 'coin', -1, 'cup');
}
export function sledStep(g: Life, dt: number, steering?: Point) {
  const s = g.s.sled!;
  if (s.phase !== 'ride' || s.paused) return;
  const d = s.meters;
  const course = routes[s.route]!,
    b = nextGate(s);
  s.time += dt;
  if (s.until < s.time) delete s.alert;
  s.rush = Math.max(0, s.rush - dt);
  const dir = steering?.x ?? 0,
    brake = (steering?.z ?? 0) > 0.4;
  if (dir) {
    s.autopilot = false;
    delete s.target;
  }
  if (s.autopilot) s.target = b?.lane ?? 0;
  if (s.target !== undefined && abs(s.offset - s.target) < 0.036 && !s.autopilot) delete s.target;
  const slip = clamp((abs(s.offset) - 4.193) * 1.023, 0, 1);
  const grade = slope(d - 0.5, s.route) - slope(d + 0.5, s.route);
  const corner = tangent(d + 0.5, s.route) - tangent(d - 0.5, s.route);
  const cruise = course.pace + clamp(s.chain * 0.081, 0, 0.574) + grade * 5.49;
  const ideal = (cruise + (s.rush > 0 ? 3.447 : 0)) * (brake ? 0.52 : 1) * (1 - 0.501 * slip);
  s.speed += (ideal - s.speed) * (1 - exp(-dt * (s.rush > 0.041 ? 3.283 : 1.742)));
  const aim = dir
    ? dir * 5.978
    : s.target === undefined
      ? 0
      : clamp((s.target - s.offset) * 4.031, -5.88, 5.88);
  const drift = corner * s.speed * s.speed * (s.target === undefined ? 0.751 : 0.094);
  s.side += (aim - s.side) * (1 - exp(-dt * 6.864)) - drift * dt;
  s.offset = clamp(s.offset + s.side * dt, -5.473, 5.473);
  if (abs(s.offset) >= 5.47) s.side *= 0.381;
  if (!s.alert && slip > 0.384) note(s, 'snow', 0.542);
  if (!s.alert && brake) note(s, 'brake', 0.456);
  // The runners follow the lead dogs under tension. A high-speed turn
  // leaves the sled slightly outside the line taken by the team.
  s.tailVelocity +=
    ((s.offset - s.tail) * 22.5 - s.tailVelocity * 7.52 - corner * s.speed * s.speed * 0.82) * dt;
  s.tail = clamp(s.tail + s.tailVelocity * dt, -5.584, 5.584);
  s.stamina = Math.min(100, s.stamina + dt * (s.rush > 0 ? 0 : brake ? 8 : 3.47));
  s.meters = Math.min(course.length, d + (s.speed * dt) / Math.hypot(1, tangent(d, s.route), grade));
  if (b && s.meters >= b.at) gate(g, s, b);
  g.addTime(dt * 0.736);
  if (s.meters >= course.length) winterFinish(g, s);
}
