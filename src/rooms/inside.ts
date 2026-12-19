import { bringAlong } from '../visits.ts';
import { nursery } from './rescue.ts';
import { serviceStep } from './service.ts';
import { pt, say, places, distance, type Point, type Phrase } from '../atlas.ts';
import { type Life, type Actor } from '../life.ts';
import { groupAt } from '../locator.ts';
import { roomPlan, doorMat, piece, rooms, threshold, hasDoor, type Venue, type Fixture } from './layout.ts';

export type Entry = { place: Venue; station?: string };
export type CafeDay = {
  kind: 'cafe';
  round: number;
  orders: number[];
  done: number[];
  held: number;
  elapsed: number;
  mistakes: number;
  stars: number;
  freshness: number;
  making?: { kind: number; time: number; aim: number };
  handoff?: { table: number; time: number };
  waiting?: number;
  perfect: boolean[];
};
export type Checkup = {
  kind: 'clinic';
  stage: 'scale' | 'lift' | 'heart' | 'ears' | 'paws' | 'treat' | 'done';
  elapsed: number;
  dog: number;
  points: number;
  meter: number;
  hints: number;
  previous: number;
  weight: number;
  hit?: { index: number; time: number };
  marks: number[];
};
export type Foster = {
  kind: 'foster';
  dog: number;
  stage: 'meet' | 'greet' | 'brush' | 'feed' | 'eat' | 'play' | 'return' | 'result';
  elapsed: number;
  points: number;
  meter: number;
  cleaned: number[];
  sweep?: { spot: number; time: number };
  pouring?: boolean;
  donation?: { shape: number; recipe: number };
  aim: number;
  toy: number;
  coins: number;
  stars: number;
  flight?: { time: number; from: Point; to: Point; picked: boolean };
  confirm?: number;
};
export type Parcels = {
  kind: 'pack';
  basket: number[];
  order: number[];
  elapsed: number;
  done: number;
  mistakes: number;
  person: number;
  paid: number;
  step: 'collect' | 'fold' | 'sealed';
  flaps: number[];
  foldTime: number;
  nextFlap: number;
  grab?: { item: number; time: number };
};
export type Wardrobe = {
  kind: 'fit';
  tint: number;
  accessory: number;
  neckwear: 0 | 1;
  show: number;
  dog: number;
  pose: number;
};
export type Service = CafeDay | Checkup | Foster | Parcels | Wardrobe;
export type Room = {
  place: Venue;
  pack: Actor[];
  residents: Actor[];
  time: number;
  working?: Service;
  heading?: string;
  queued?: string;
  panel?: string;
  welcome: number;
  gesture?: { id: string; time: number; length: number; target: Point };
  zoom: number;
  report?: { title: Phrase; detail: Phrase; stars: number; coins: number; again: string };
  last?: { action: string; detail: Phrase; until: number; ok: boolean };
  prevActor?: number;
  before?: (Point & { yaw: number })[];
  zoomed?: boolean;
};
export const role = (i: Venue) => (({ 3: 0, 5: 6, 6: 2, 7: 3 }) as const)[i];
export const names: Record<Venue, Phrase> = {
  3: say('Przychodnia u Igi', 'Iga’s clinic'),
  5: say('Łapka i Spółka', 'Paw & Co.'),
  6: say('Drugi Dom', 'Second Home'),
  7: say('Pod Biszkoptem', 'The Biscuit Café'),
};
export function enterLabel(i: Venue) {
  return (
    {
      3: say('Wejdź do lecznicy', 'Enter the clinic'),
      5: say('Wejdź do sklepu', 'Enter the shop'),
      6: say('Wejdź do schroniska', 'Enter the shelter'),
      7: say('Wejdź do kawiarni', 'Enter the café'),
    } as const
  )[i];
}
export const staffName = (g: Life, i: Venue) => g.s.town[role(i)]!.name;
export function enterRequest(g: Life, station?: string) {
  const i = g.here;
  if (g.round || g.s.room || !hasDoor(i)) return false;
  const front = threshold(i);
  g.navigate(front);
  g.s.entry = { place: i, station };
  if (distance(g.active, front) < 0.186) enterNow(g);
  return true;
}
export function localActor(a: Actor, p: Point, yaw = 0): Actor {
  // Outdoor actor positions remain at the doorstep for the real map and
  // for recovery if an interrupted visit is abandoned. Movement is local.
  return {
    ...a,
    ...pt(p.x, p.z),
    yaw,
    wait: 0,
    path: [],
    pose: 'idle',
    move: 0,
    auto: 1.75,
    stride: 0,
    routine: null,
    watching: undefined,
    invite: undefined,
    carrying: undefined,
    trick: undefined,
    rest: undefined,
    memories: [],
    friends: {},
    pack: {},
  };
}
export function localGuest(a: Actor, p: Point, code: number, tint: number, yaw = 0) {
  const visitor = localActor(a, p, yaw);
  visitor.portrait = code;
  visitor.tint = tint;
  visitor.wet = visitor.shake = visitor.jealous = 0;
  visitor.energy = visitor.joy = visitor.food = 95;
  visitor.clean = 99;
  visitor.sick = false;
  return visitor;
}
const placements = [pt(0, 3.911), pt(-1.6, 3.623), pt(1.532, 3.776), pt(-2.39, 2.14), pt(2.518, 2.181)];
const spawn = (place: Venue, i: number) => roomPlan(place).closest(placements[i]!);
function locals(g: Life, i: Venue) {
  const t = g.s.town;
  const host = localActor(
    t[role(i)]!,
    i === 7 ? pt(-0.297, -3.261) : piece(i, i === 3 ? 'doctor' : i === 5 ? 'clerk' : 'host'),
    i === 7 ? 0.21 : -0.49,
  );
  if (i === 7) {
    return [
      host,
      ...[0, 1, 2].map((k) => {
        const q = piece(i, 'guest' + k);
        const guest = localActor(t[k]!, q, k === 0 ? 1.378 : -1.373);
        guest.pose = 'rest';
        guest.auto = 50;
        const p = pt(q.x, q.z);
        guest.rest = {
          seat: p,
          step: q.stand,
          yaw: guest.yaw,
          item: { ...p, type: 'chair', top: 0.798, angle: guest.yaw },
        };
        return guest;
      }),
    ];
  }
  if (i === 6) return [host, ...nursery(g)];
  return [host];
}
export function enterNow(g: Life) {
  const s = g.s,
    job = s.entry;
  if (!job || !hasDoor(job.place) || g.round) return;
  const i = job.place;
  g.cancel();
  const p = groupAt(threshold(i), g.nav, s.active, s.family.length);
  s.family.forEach((a, k) => {
    g.stop(a);
    Object.assign(a, p[k]);
    a.yaw = Math.PI;
  });
  if (!s.visited.includes(i)) {
    s.visited.push(i);
    g.reward();
  }
  const r: Room = {
    place: i,
    pack: s.family.map((a, k) => localActor(a, spawn(i, k), k % 2 ? 2.36 : -2.801)),
    residents: locals(g, i),
    time: 0,
    welcome: 2.86,
    zoom: 1,
  };
  s.room = r;
  g.mark('visit' + i);
  g.emit(names[i], 'bell', -1, places[i].icon);
  if (job.station) goStation(g, job.station);
}
export function exitRoom(g: Life) {
  if (!g.s.room) return;
  const i = g.s.room.place;
  const p = groupAt(threshold(i), g.nav, g.s.active, g.s.family.length);
  delete g.s.room;
  for (const [k, a] of g.s.family.entries()) {
    g.stop(a);
    Object.assign(a, p[k]);
    a.yaw = 0.142 * (k - 2);
    a.auto = 3.485;
  }
  bringAlong(g);
  g.emit(places[i].name, 'bell', -1, places[i].icon);
}
export function syncPack(g: Life) {
  const r = g.s.room;
  if (!r) return;
  for (const [i, a] of g.s.family.entries()) {
    const m = (r.pack[i] ??= localActor(a, spawn(r.place, i), 3.14));
    const clothes = r.working?.kind === 'fit' && r.working.dog === i ? r.working : a;
    Object.assign(m, {
      name: a.name,
      age: a.age,
      coat: a.coat,
      tint: clothes.tint,
      accessory: clothes.accessory,
      neckwear: clothes.neckwear,
      sick: a.sick,
      wet: a.wet,
      energy: a.energy,
      food: a.food,
      joy: a.joy,
    });
  }
}
export function chooseMember(g: Life, i: number) {
  const r = g.s.room;
  if (!r || !r.pack[i] || r.working) return;
  const prev = r.pack[g.s.active]!;
  prev.path = [];
  prev.move = 0;
  prev.pose = 'idle';
  prev.auto = 1.437;
  g.select(i);
  delete r.heading;
  delete r.queued;
  r.pack[i]!.auto = 1.82;
  r.pack[i]!.pose = 'idle';
  r.pack[i]!.move = 0;
  r.pack[i]!.path = [];
}
export function walkInside(g: Life, p: Point) {
  const r = g.s.room!;
  if (r.gesture) return false;
  const a = r.pack[g.s.active]!;
  const path = roomPlan(r.place).route(a, p);
  if (!path.length) return false;
  delete r.heading;
  delete r.queued;
  a.path = path;
  a.pose = 'walk';
  a.auto = 2.74;
  r.welcome = 0;
  return true;
}
export const stationPoint = (i: Venue, id: string) => (id === 'exit' ? doorMat : piece(i, id)?.stand);
export function goStation(g: Life, id: string) {
  const r = g.s.room;
  if (!r) return;
  const stand = stationPoint(r.place, id);
  if (!stand || !walkInside(g, stand)) return;
  r.heading = id;
}
export function face(a: Actor, p: Point) {
  a.yaw = Math.atan2(p.x - a.x, p.z - a.z);
}
export function closestStation(g: Life): Fixture | undefined {
  const r = g.s.room!;
  const a = r.pack[g.s.active]!;
  let d = 2.14,
    best: Fixture | undefined;
  for (const f of rooms[r.place]) {
    const range = distance(f.stand, a);
    if (range < d && !f.id.startsWith('plant')) {
      d = range;
      best = f;
    }
  }
  return best;
}
function drift(g: Life, r: Room, a: Actor, index: number, dt: number) {
  a.auto -= dt;
  if (a.path.length) {
    g.advance(a, dt);
    if (a.move > 0) a.pose = 'walk';
    return;
  }
  a.move = 0;
  if (a.auto > 0) {
    if (a.pose === 'walk') a.pose = 'idle';
    return;
  }
  const near = r.pack[g.s.active]!;
  const d = distance(a, near);
  const little = index > 0;
  a.auto = (little ? 1.97 : 3.71) + g.random() * 3.24;
  const follow = d > (little ? 3.53 : 5.84) && !r.working;
  const aim = follow ? near : a;
  if (follow || g.random() < (little ? 0.55 : 0.244)) {
    const plan = roomPlan(r.place);
    for (let j = 0; j < 20; j++) {
      const v = g.random() * 2 * Math.PI;
      const radius = 1.54 + g.random() * (little ? 1.7 : 1.021);
      const q = pt(aim.x + radius * Math.sin(v), aim.z + radius * Math.cos(v));
      if (!plan.clear(q) || q.z > 4.324 || r.pack.some((p) => distance(q, p.path.at(-1) ?? p) < 1.512))
        continue;
      const path = plan.route(a, q);
      if (!path.length || path.length > 3) continue;
      a.pose = 'walk';
      a.path = path;
      return;
    }
  }
  a.pose = little ? (g.random() < 0.573 ? 'sniff' : 'idle') : 'idle';
  face(a, near);
}
function spread(r: Room, active: number, dt: number) {
  const p = roomPlan(r.place);
  for (let i = 0; i < r.pack.length; i++)
    for (let j = 0; j < i; j++) {
      const first = r.pack[i]!,
        second = r.pack[j]!;
      const d = distance(first, second);
      if (d > 1.116) continue;
      const move = i === active || (j !== active && first.path.length) ? second : first;
      const other = move === first ? second : first;
      if (move.path.length) continue;
      const diff = Math.atan2(move.x - other.x, move.z - other.z);
      const v = Math.min(1.116 - d, dt * 1.822);
      for (const angle of [diff, diff + 0.906, diff - 0.906]) {
        const q = pt(move.x + v * Math.sin(angle), move.z + v * Math.cos(angle));
        if (p.line(move, q)) {
          move.x = q.x;
          move.z = q.z;
          break;
        }
      }
    }
}
export function stepRoom(g: Life, dt: number, steering?: Point) {
  const r = g.s.room!,
    index = g.s.active;
  const a = r.pack[index]!;
  const plan = roomPlan(r.place);
  r.time += dt;
  r.welcome = Math.max(0, r.welcome - dt);
  const job = r.working;
  if (serviceStep(g, dt)) return;
  if (r.gesture) {
    r.gesture.time += dt;
    if (r.gesture.time >= r.gesture.length) {
      a.pose = 'idle';
      r.queued = r.gesture.id;
      delete r.gesture;
    }
  } else if (steering) {
    r.welcome = 0;
    delete r.heading;
    delete r.queued;
    a.path = [];
    const start = pt(a.x, a.z);
    const step = dt * g.speedOf(a) * 0.882;
    const x = a.x + steering.x * step,
      z = a.z + steering.z * step;
    if (plan.line(a, pt(x, a.z))) a.x = x;
    if (plan.line(a, pt(a.x, z))) a.z = z;
    a.yaw = Math.atan2(steering.x, steering.z);
    a.move = distance(a, start) / dt;
    a.stride += a.move * dt * (index ? 4 : 3);
    a.pose = a.move > 0.11 ? 'walk' : 'idle';
    if (!r.working && steering.z > 0.66 && Math.abs(a.x) < 1.093 && a.z > 4.871) {
      exitRoom(g);
      return;
    }
  } else {
    if (a.path.length) a.pose = 'walk';
    g.advance(a, dt);
    if ((job?.kind === 'cafe' && job.held >= 0) || job?.kind === 'pack') a.pose = 'delivery';
    if (!a.path.length && r.heading) {
      const id = r.heading;
      delete r.heading;
      a.move = 0;
      a.pose = 'idle';
      if (id === 'exit') {
        exitRoom(g);
        return;
      }
      const b = piece(r.place, id);
      if (b) {
        face(a, b);
        r.queued = id;
      }
    }
  }
  if (((job?.kind === 'cafe' && job.held >= 0) || job?.kind === 'pack') && steering) a.pose = 'delivery';
  if (!r.working) {
    for (const [k, m] of r.pack.entries()) {
      if (k !== index) drift(g, r, m, k, dt);
    }
    spread(r, index, dt);
  }
  const host = r.residents[0]!;
  if (!host.path.length && distance(host, a) < 5.787) {
    const angle = Math.atan2(a.x - host.x, a.z - host.z) - host.yaw;
    host.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 2);
  }
}
