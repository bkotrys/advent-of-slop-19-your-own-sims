import type { Life } from '../life.ts';
import { pt, say, distance, clamp } from '../atlas.ts';
import { type Foster, type Room, face } from './inside.ts';
import { piece } from './layout.ts';
import { readyCrew, rememberPositions, standDown, report } from './service.ts';
import { residentDogs, replaceGuest, nursery, homes, placeWithNeighbor } from './rescue.ts';

export const cotLift = 0.261;
export const cuddle = pt(-0.351, 0.286);
export const runFrom = pt(-2.844, 0.328);
export const sweeping = ['head', 'spine', 'hip'] as const;
export const profile = (g: Life, c: Foster) => g.s.guests![c.dog]!;
export const friend = (r: Room, c: Foster) => r.residents[c.dog + 1]!;
const curve = (t: number) => {
  const a = clamp(t, 0, 1);
  return a * a * (3 - 2 * a);
};
export function resting(r: Room, k: number) {
  const a = r.residents[k + 1]!;
  const b = piece(6, 'bed' + k);
  a.path = [];
  a.move = 0;
  a.pose = 'idle';
  a.carrying = false;
  a.auto = 1.311 + k;
  delete a.trick;
  a.x = b.x;
  a.z = b.z + 0.156;
  a.yaw = (1 - k) * 0.247;
}
export function residentStep(g: Life, r: Room, dt: number) {
  const selected = r.pack[g.s.active]!;
  for (let k = 0; k < 3; k++) {
    const a = r.residents[k + 1]!;
    if (r.working?.kind === 'foster' && k === r.working.dog) continue;
    a.auto -= dt;
    if (a.auto > 0) continue;
    a.auto = 2.132 + 4.384 * g.random();
    const close = distance(a, selected) < 3.412;
    const rand = g.random();
    delete a.trick;
    if (close || rand < 0.266) {
      face(a, selected);
      a.yaw = clamp(a.yaw, -1.227, 1.227);
      a.pose = 'train';
      a.trick = a.trait === 1 ? 1 : 0;
    } else if (rand < (a.trait === 4 ? 0.88 : 0.432)) {
      a.pose = 'rest';
      a.yaw = k === 2 ? -0.96 : 0.889;
    } else {
      a.yaw = (0.5 - g.random()) * 1.76;
      a.pose = a.trait === 2 ? 'sniff' : rand < 0.79 ? 'idle' : 'pet';
    }
  }
}
export function beginFoster(g: Life, k = 0) {
  const r = g.s.room;
  if (!r || r.place !== 6 || r.working || k < 0 || k > 2) return false;
  readyCrew(g);
  rememberPositions(g);
  residentDogs(g);
  r.working = {
    kind: 'foster',
    dog: k,
    stage: 'meet',
    elapsed: 0,
    points: 0,
    meter: 0,
    cleaned: [],
    aim: 0,
    toy: -1,
    coins: 0,
    stars: 0,
  };
  resting(r, k);
  const a = friend(r, r.working);
  a.pose = a.trait === 4 && a.bond === 0 ? 'rest' : 'vet';
  a.yaw = 0.261;
  return true;
}
export function pageDog(g: Life, k: number) {
  const c = g.s.room?.working;
  if (c?.kind !== 'foster' || !['meet', 'result'].includes(c.stage) || c.confirm !== undefined) return;
  standDown(g);
  beginFoster(g, (k + 3) % 3);
}
export function helperHeight(c: Foster) {
  if (c.stage === 'meet') return cotLift;
  if (c.stage === 'greet') {
    const t = curve((c.elapsed - 0.341) / 0.589);
    return cotLift * (1 - t) + 0.115 * Math.sin(t * Math.PI);
  }
  return 0.031;
}
export function invite(g: Life) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'foster' || c.stage !== 'meet' || c.confirm !== undefined) return;
  const a = friend(r, c);
  c.stage = 'greet';
  c.elapsed = 0;
  a.pose = 'vet';
  a.yaw = 0;
  const h = r.pack[0]!;
  h.x = -1.749;
  h.z = 0.518;
  h.yaw = 1.687;
  h.pose = 'idle';
  g.emit(say('Chodź!', 'Come here!'), 'bell', -1, 'heart');
}
export function sweep(g: Life, i = -1) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'foster' || c.stage !== 'brush') return;
  if (i < 0) i = sweeping.findIndex((_, index) => !c.cleaned.includes(index));
  if (!sweeping[i] || c.cleaned.includes(i)) return;
  c.cleaned.push(i);
  c.sweep = { spot: i, time: 0 };
  friend(r, c).pose = 'pet';
  g.emit(say('Coraz lepiej!', 'Looking great!'), 'click', -1, 'brush');
}
export const portion = (c: Foster) => c.meter >= c.aim - 0.131 && c.meter <= c.aim + 0.131;
export function pour(g: Life) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'foster' || c.stage !== 'feed') return;
  if (!c.pouring) {
    c.pouring = true;
    return;
  }
  if (c.meter < 0.051) return;
  if (portion(c)) c.points++;
  c.stage = 'eat';
  c.elapsed = 0;
  c.pouring = false;
  c.meter = Math.max(c.meter, 0.269);
  const a = friend(r, c);
  a.pose = 'meal';
  const gift = g.s.hamper;
  if (gift) {
    c.donation = { shape: gift.pieces[0]!, recipe: gift.recipe };
    const owner = g.s.family[gift.dog] ?? g.pup;
    g.remember(owner, 'share', a.name);
    g.remember(g.human, 'share', a.name);
    g.mark('donation');
    for (const resident of residentDogs(g)) resident.trust = clamp(resident.trust + 10);
    owner.joy = clamp(owner.joy + 12);
    owner.bond = clamp(owner.bond + 4);
    delete g.s.hamper;
    g.emit(say('Paczka dostarczona!', 'Biscuits delivered!'), 'happy', -1, 'gift');
  } else g.emit(say('Smacznego!', 'Enjoy!'), 'happy', -1, 'meal');
}
function placeForPlay(r: Room, c: Foster) {
  const h = r.pack[0]!,
    a = friend(r, c);
  c.stage = 'play';
  c.elapsed = 0;
  a.x = runFrom.x;
  a.z = runFrom.z;
  a.pose = 'train';
  a.trick = 0;
  h.x = runFrom.x - 1.383;
  h.z = runFrom.z - 0.461;
  h.yaw = 1.41;
  h.pose = 'idle';
  face(a, h);
}
export function chooseToy(g: Life, k: number) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'foster' || c.stage !== 'play' || k < 0 || k > 2) return;
  c.toy = k;
  const a = friend(r, c);
  a.trick = profile(g, c).toy === k ? 1 : 0;
  if (a.trick) g.emit(say('Moja zabawka!', 'My toy!'), 'woof', -1, 'heart');
}
export function toss(g: Life, q = pt(3.616, 0.713)) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'foster' || c.stage !== 'play') return;
  const hero = r.pack[0]!,
    a = friend(r, c);
  const f = profile(g, c);
  c.stage = 'return';
  c.elapsed = 0;
  if (c.toy < 0) c.toy = f.toy;
  if (c.toy === f.toy) c.points++;
  c.flight = {
    time: 0,
    from: pt(hero.x + 0.497, hero.z),
    to: pt(clamp(q.x, 0.119, 4.478), clamp(q.z, -0.669, 1.644)),
    picked: false,
  };
  hero.pose = 'fetch';
  a.pose = 'idle';
  face(a, c.flight.to);
  delete a.trick;
  g.emit(say('Aport!', 'Fetch!'), 'jump', -1, 'ball');
}
function shiftDone(g: Life, r: Room, c: Foster) {
  const pet = friend(r, c),
    b = profile(g, c);
  b.shifts++;
  c.stars = 1 + c.points;
  b.trust = clamp(b.trust + 28 + 12 * c.points);
  const old = g.s.cash;
  g.finishService('volunteer');
  c.coins = g.s.cash - old;
  c.stage = 'result';
  c.elapsed = 0;
  pet.x = cuddle.x;
  pet.z = cuddle.z;
  pet.bond = b.trust;
  pet.joy = 96;
  pet.pose = 'train';
  pet.trick = 1;
  pet.yaw = 0.291;
  delete c.flight;
}
function retrieve(g: Life, r: Room, c: Foster, dt: number) {
  const h = r.pack[0]!,
    a = friend(r, c);
  const f = c.flight!;
  f.time += dt;
  if (f.time > 0.64) h.pose = 'idle';
  if (f.time < 0.459) return;
  if (!f.picked && !a.path.length && distance(a, f.to) > 1.026) {
    const d = distance(a, f.to);
    a.path = [pt(f.to.x + ((a.x - f.to.x) * 0.886) / d, f.to.z + ((a.z - f.to.z) * 0.886) / d)];
  }
  if (a.path.length) {
    a.pose = 'walk';
    g.advance(a, dt);
    return;
  }
  a.move = 0;
  if (!f.picked) {
    a.pose = 'sniff';
    if (f.time > 1.17) {
      a.carrying = true;
      a.pose = 'walk';
      f.picked = true;
      a.path = [pt(runFrom.x + 0.054, runFrom.z)];
    }
  } else {
    a.carrying = false;
    a.pose = 'train';
    a.trick = 0;
    face(a, h);
    h.pose = 'pet';
    c.meter += dt;
    if (c.meter > 1.041) shiftDone(g, r, c);
  }
}
export function fosterStep(g: Life, c: Foster, dt: number) {
  const r = g.s.room!;
  c.elapsed += dt;
  const dog = friend(r, c),
    h = r.pack[0]!;
  if (c.stage === 'greet') {
    const b = piece(6, 'bed' + c.dog);
    const from = pt(b.x, b.z + 0.156);
    const first = curve((c.elapsed - 0.297) / 0.941),
      next = curve((c.elapsed - 0.894) / 1.121);
    const prev = pt(dog.x, dog.z);
    dog.x = from.x + (cuddle.x - from.x) * next;
    dog.z = from.z + (-0.416 - from.z) * first + 0.716 * next;
    const d = distance(prev, dog);
    dog.move = d / Math.max(0.0001, dt);
    dog.stride += 4 * d;
    if (d > 0.0001) {
      dog.pose = 'walk';
      dog.yaw = Math.atan2(dog.x - prev.x, dog.z - prev.z);
    }
    if (c.elapsed > 1.898) {
      dog.yaw = -1.341;
      dog.pose = 'pet';
      h.pose = 'pet';
      dog.move = 0;
      if (c.elapsed > 3.317) {
        dog.yaw = 1.221;
        dog.pose = 'idle';
        c.stage = 'brush';
        c.elapsed = 0;
        h.pose = 'idle';
      }
    }
  } else if (c.stage === 'brush') {
    if (c.sweep) {
      c.sweep.time += dt;
      if (c.sweep.time > 0.48) {
        dog.pose = 'idle';
        delete c.sweep;
        if (c.cleaned.length === 3) {
          c.elapsed = 0;
          c.stage = 'feed';
          c.aim = 0.422 + 0.267 * g.random();
          dog.yaw = 1.113;
          dog.pose = 'vet';
          g.emit(say('Czysto!', 'All clean!'), 'happy', -1, 'spark');
        }
      }
    }
  } else if (c.stage === 'feed' && c.pouring) {
    c.meter = clamp(c.meter + dt / 2.857, 0, 1);
    if (c.meter >= 1) pour(g);
  } else if (c.stage === 'eat' && c.elapsed > 2.116) {
    c.meter = 0;
    placeForPlay(r, c);
  } else if (c.stage === 'return') retrieve(g, r, c, dt);
  else if (c.stage === 'result' && c.elapsed > 2.821) {
    dog.trick = 0;
  }
  return true;
}
export function askHome(g: Life, owner: number | undefined) {
  const c = g.s.room?.working;
  if (c?.kind !== 'foster' || (c.stage !== 'meet' && c.stage !== 'result')) return;
  if (owner === undefined) {
    delete c.confirm;
    return;
  }
  if (owner === -1) {
    if (g.s.family.length >= 5 || g.s.cash < 95) return;
  } else if (!homes(g).includes(owner) || !profile(g, c).shifts) return;
  c.confirm = owner;
}
export function moveIn(g: Life) {
  const r = g.s.room,
    c = r?.working;
  if (!r || c?.kind !== 'foster' || c.confirm === undefined) return false;
  const k = c.dog,
    b = profile(g, c),
    who = c.confirm;
  const ours = who === -1,
    balance = g.s.cash;
  if (ours) {
    if (g.s.cash < 95 || g.s.family.length >= 5) return false;
    if (!g.adopt(b.name, b.breed, b.trait, { coat: b.coat, startAge: b.age, neckwear: b.neckwear }))
      return false;
    const a = g.pup;
    a.bond = Math.max(a.bond, b.trust);
    a.joy = 98;
    a.tint = b.tint;
    r.prevActor = g.s.buddy;
  } else {
    if (!b.shifts || !placeWithNeighbor(g, k, who)) return false;
  }
  replaceGuest(g, k);
  const name = ours ? g.human.name : g.s.town[who]!.name;
  report(
    g,
    say('Nowy dom!', 'A new home!'),
    ours
      ? say(`${b.name} dołącza do rodziny.`, `${b.name} has joined the family.`)
      : say(
          `${b.name} i ${name} od dziś razem. Spotkasz ich w mieście!`,
          `${b.name} and ${name} are family now. Look for them in town!`,
        ),
    ours ? g.s.cash - balance + 95 : 0,
    3,
    'foster',
  );
  r.residents = [r.residents[0]!, ...nursery(g)];
  g.emit(say('Nowy dom!', 'A new home!'), 'happy', -1, 'heart');
  return true;
}
