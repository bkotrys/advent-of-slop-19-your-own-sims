import { beginFoster, resting, residentStep, fosterStep } from './foster.ts';
import { beginFit } from './wardrobe.ts';
import { beginOrders, collect, orderStep } from './orders.ts';
import { beginCheckup, examStep } from './exam.ts';
import { type Life } from '../life.ts';
import { say, clamp, pt, distance, type Phrase } from '../atlas.ts';
import { piece, roomPlan } from './layout.ts';
import { type Room, type CafeDay, goStation, chooseMember, role, face, syncPack } from './inside.ts';

export const menuIds = ['cake', 'coffee', 'juice'];
export const recipes = [say('Szarlotka', 'Apple pie'), say('Kawa', 'Coffee'), say('Sok', 'Juice')];
export const servings = ['table0', 'table1', 'table2'];
export const picks = ['pie', 'cafe', 'juice'];
export function banner(r: Room, detail: Phrase, ok = true, action = '') {
  r.last = { action, detail, until: r.time + 2.55, ok };
}
export function readyCrew(g: Life, leader = 0) {
  const r = g.s.room!;
  r.prevActor ??= g.s.active;
  chooseMember(g, leader);
  delete r.heading;
  delete r.queued;
  delete r.last;
  delete r.report;
  delete r.gesture;
  r.welcome = 0;
  r.zoom = 1;
  r.zoomed = false;
  for (const a of r.pack) {
    g.stop(a);
    a.auto = 3;
  }
}
export function rememberPositions(g: Life) {
  const r = g.s.room!;
  r.before = r.pack.map((a) => ({ x: a.x, z: a.z, yaw: a.yaw }));
}
export function standDown(g: Life) {
  const r = g.s.room!;
  for (const [k, a] of r.pack.entries()) {
    g.stop(a);
    if (r.before?.[k]) Object.assign(a, r.before[k]);
    a.auto = 1.644;
  }
  delete r.before;
  if (r.working?.kind === 'foster') resting(r, r.working.dog);
  g.stop(r.residents[0]!);
  delete r.heading;
  delete r.working;
  delete r.queued;
  delete r.gesture;
  delete r.last;
  delete r.report;
  r.zoomed = false;
  r.zoom = 1;
  if (r.prevActor !== undefined) {
    chooseMember(g, r.prevActor);
    delete r.prevActor;
  }
  syncPack(g);
}
export function report(g: Life, title: Phrase, detail: Phrase, coins: number, stars: number, again: string) {
  const r = g.s.room!;
  standDown(g);
  r.report = { title, detail, coins, stars, again };
}
export function beginCafe(g: Life) {
  const r = g.s.room;
  if (!r || r.place !== 7 || r.working) return false;
  readyCrew(g);
  const first = Math.floor(g.random() * 3),
    dir = g.random() > 0.5 ? 1 : 2;
  r.working = {
    kind: 'cafe',
    round: g.s.count.work ?? 0,
    orders: [first, (first + dir) % 3, (first + dir * 2) % 3],
    done: [],
    held: -1,
    perfect: [],
    elapsed: 0,
    mistakes: 0,
    stars: 0,
    freshness: 0,
  };
  for (const [k, a] of r.pack.entries()) {
    if (!k) continue;
    const q = roomPlan(7).closest(pt([-5.033, -2.253, 2.573, 4.876][k - 1]!, 4.076));
    a.path = roomPlan(7).route(a, q);
    a.watching = pt(0, 0);
  }
  r.residents[0]!.pose = 'work';
  return true;
}
export function recipeNeedle(c: CafeDay) {
  return c.making?.time ? Math.min(1, c.making.time / (c.round < 2 ? 2.54 : 2.023)) : 0;
}
export function recipeRange(c: CafeDay) {
  return c.round < 1 ? 0.189 : c.round < 3 ? 0.149 : 0.114;
}
export function finishRecipe(g: Life) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'cafe' || !c.making) return;
  const m = c.making;
  const perfect = Math.abs(m.aim - recipeNeedle(c)) < recipeRange(c);
  c.perfect[m.kind] = perfect;
  banner(r, perfect ? say('W sam raz!', 'Just right!') : say('Gotowe. Czas podać!', 'Ready to serve!'), true);
  c.held = m.kind;
  c.freshness = 1;
  delete c.making;
  r.pack[0]!.pose = 'delivery';
  g.emit(perfect ? say('Świetnie!', 'Great!') : recipes[c.held]!, perfect ? 'happy' : 'click', 0, 'cafe');
}
function prepare(g: Life, c: CafeDay, k: number) {
  const r = g.s.room!;
  const table = c.orders.indexOf(k);
  if (c.done.includes(table)) {
    banner(r, say('To zamówienie już podano.', 'Already served.'), false);
    return;
  }
  if (c.held >= 0) {
    banner(r, say('Najpierw zanieś zamówienie do stolika.', 'Deliver your order first.'), false);
    return;
  }
  c.making = { kind: k, time: 0, aim: 0.41 + 0.33 * g.random() };
  delete r.last;
  r.pack[0]!.pose = 'work';
}
function serve(g: Life, c: CafeDay, k: number) {
  const r = g.s.room!;
  if (c.done.includes(k)) {
    banner(r, say('Ten stolik ma już zamówienie.', 'This table has its order.'), false);
    return;
  }
  if (c.held < 0) {
    const item = recipes[c.orders[k]!]!;
    banner(r, say('Przygotuj przy barze · ' + item[0], 'Prepare at the counter · ' + item[1]));
    return;
  }
  if (c.orders[k] !== c.held) {
    c.mistakes++;
    const item = recipes[c.orders[k]!]!;
    banner(
      r,
      say('Tutaj czekają na inne zamówienie · ' + item[0], 'This guest ordered something else · ' + item[1]),
      false,
    );
    g.emit(say('Sprawdź stolik', 'Check table'), 'click', -1, 'help');
    return;
  }
  r.pack[0]!.pose = 'delivery';
  c.handoff = { time: 0, table: k };
}
function endShift(g: Life, c: CafeDay) {
  const r = g.s.room!,
    before = g.s.cash;
  const ideal = c.perfect.filter(Boolean).length;
  const tips = ideal * 6 + Math.max(0, 12 - c.mistakes * 3) + c.stars * 3;
  const stars = 1 + Number(c.mistakes < 2) + Number(ideal >= 2 && c.mistakes === 0);
  r.residents[0]!.pose = 'idle';
  g.finishService('work');
  g.s.cash += tips;
  g.s.count.cafeTips = (g.s.count.cafeTips ?? 0) + tips;
  const best = g.s.count.cafeBest ?? 0;
  if (!best || best > c.elapsed) g.s.count.cafeBest = Math.ceil(c.elapsed);
  const t = Math.ceil(c.elapsed);
  const details = say(`3 stoliki w ${t} s · Napiwki +${tips}`, `3 tables in ${t} s · Tips +${tips}`);
  report(g, say('Goście obsłużeni', 'Orders served'), details, g.s.cash - before, stars, 'cafe');
}
function serving(g: Life, dt: number, c: CafeDay) {
  const r = g.s.room!;
  c.elapsed += dt;
  for (const a of r.pack.slice(1)) {
    if (a.path.length) {
      a.pose = 'walk';
      g.advance(a, dt);
    } else {
      a.move = 0;
      a.pose = 'idle';
      face(a, r.pack[0]!);
    }
  }
  if (c.making) {
    c.making.time += dt;
    if (recipeNeedle(c) >= 1) finishRecipe(g);
    return true;
  }
  if (c.held >= 0) c.freshness = clamp(c.freshness - dt / 7.185, 0, 1);
  if (c.handoff) {
    const t = c.handoff;
    t.time += dt;
    if (t.time > 0.52) {
      const guest = t.table;
      c.done.push(guest);
      c.stars += Number(c.freshness > 0);
      c.held = -1;
      delete c.handoff;
      r.pack[0]!.pose = 'idle';
      const msg = say('Smacznego!', 'Enjoy!');
      banner(r, msg, true, 'table' + guest);
      g.emit(msg, 'happy', 0, 'heart');
      if (c.done.length === 3) c.waiting = 1.114;
    }
    return true;
  }
  if (c.waiting !== undefined) {
    c.waiting -= dt;
    if (c.waiting <= 0) endShift(g, c);
    return true;
  }
  return false;
}
export function serviceBusy(r: Room) {
  const c = r.working;
  return !!(
    r.report ||
    r.gesture ||
    c?.kind === 'clinic' ||
    c?.kind === 'foster' ||
    c?.kind === 'fit' ||
    (c?.kind === 'pack' && (c.grab || c.step !== 'collect')) ||
    (c?.kind === 'cafe' && (c.handoff || c.making || c.waiting))
  );
}
export function approach(g: Life, id: string) {
  const r = g.s.room;
  if (!r || serviceBusy(r) || id.startsWith('plant')) return;
  if (id === 'exit' && r.working) return;
  const table = id.startsWith('guest') ? id.replace('guest', 'table') : id;
  goStation(g, table);
}
export function startJob(g: Life, id: string) {
  if (id === 'fit') return beginFit(g);
  if (id === 'pack') return beginOrders(g);
  if (id === 'foster') return beginFoster(g);
  if (id === 'clinic') return beginCheckup(g);
  if (id === 'cafe') return beginCafe(g);
  return false;
}
function host(g: Life) {
  const r = g.s.room!;
  const person = role(r.place);
  const host = r.residents[0]!;
  host.pose = 'social';
  g.finishService('social', g.s.active, -person - 2);
  const n = g.active.friends[host.name] || 0;
  banner(r, say(`${host.name} · Znajomość ${n}%`, `${host.name} · Friendship ${n}%`));
}
function useStation(g: Life, r: Room, id: string) {
  const job = r.working;
  if (job?.kind === 'pack') {
    collect(g, job, id);
    return;
  }
  const product = menuIds.indexOf(id);
  const table = servings.indexOf(id);
  if (job?.kind === 'cafe') {
    if (product >= 0) prepare(g, job, product);
    else if (table >= 0) serve(g, job, table);
    else
      banner(r, say('Wybierz danie przy barze lub stolik.', 'Pick a dish at the counter or a table.'), false);
    return;
  }
  if (r.place === 7) {
    if (product >= 0) {
      beginCafe(g);
      if (distance(r.pack[0]!, piece(7, id).stand) < 0.381) prepare(g, r.working as CafeDay, product);
      else goStation(g, id);
    } else if (table >= 0 || id === 'pastries') r.panel = 'tea';
    else if (id === 'treats') {
      const a = g.pup;
      a.food = clamp(a.food + 8);
      a.joy = clamp(a.joy + 5);
      g.emit(say(`Woda dla ${a.name}`, `Water for ${a.name}`), 'water', g.s.buddy, 'water');
    } else host(g);
    return;
  }
  if (r.place === 3) {
    if (id === 'doctor') host(g);
    else if (id === 'exam' || id === 'monitor' || id === 'scale') beginCheckup(g);
    else if (id === 'waiting' || id === 'reading') {
      r.pack[g.s.active]!.energy = g.active.energy = clamp(g.active.energy + 2);
      banner(r, say('Chwila odpoczynku · Energia +2', 'A short rest · Energy +2'));
    } else r.panel = 'patients';
    return;
  }
  if (['host', 'clerk'].includes(id)) host(g);
  if (r.place === 5 && id !== 'clerk') {
    if (id === 'mirror' || id === 'gear') beginFit(g);
    else if (id === 'packing') beginOrders(g);
    else r.panel = 'market';
  }
  if (r.place === 6 && id !== 'host') {
    if (id === 'books') r.panel = 'familyAds';
    else beginFoster(g, id.startsWith('bed') ? Number(id.slice(3)) : 0);
  }
}
export function serviceStep(g: Life, dt: number) {
  const r = g.s.room!;
  if (r.report) return true;
  if (r.last && r.last.until < r.time) delete r.last;
  if (!r.last && r.residents[0]?.pose === 'social') r.residents[0].pose = 'idle';
  if (r.queued) {
    const id = r.queued;
    delete r.queued;
    useStation(g, r, id);
  }
  if (r.working?.kind === 'fit') return true;
  if (r.working?.kind === 'pack') return orderStep(g, r.working, dt);
  if (r.place === 6) residentStep(g, r, dt);
  if (r.working?.kind === 'foster') return fosterStep(g, r.working, dt);
  if (r.working?.kind === 'clinic') return examStep(g, r.working, dt);
  if (r.working?.kind === 'cafe') return serving(g, dt, r.working);
  return false;
}
