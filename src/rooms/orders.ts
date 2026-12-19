import type { Life } from '../life.ts';
import { pt, say } from '../atlas.ts';
import { roomPlan } from './layout.ts';
import { type Parcels, face, goStation } from './inside.ts';
import { readyCrew, banner, report } from './service.ts';
export const shelves = ['food', 'snack', 'gear', 'toys', 'stand'];
export const stock = [
  say('Karma', 'Food'),
  say('Przekąski', 'Treats'),
  say('Obroże', 'Collars'),
  say('Zabawki', 'Toys'),
  say('Miski', 'Bowls'),
];
export const stockIcons = ['meal', 'treat', 'shirt', 'ball', 'water'];
export const folds = [say('Lewy bok', 'Left side'), say('Prawy bok', 'Right side'), say('Wieko', 'Lid')];
export function following(c: Parcels) {
  return c.order.find((k) => !c.basket.includes(k)) ?? -1;
}
function request(g: Life, c: Parcels) {
  const choices = [0, 1, 2, 3, 4];
  const count = c.done ? 3 : 2;
  c.order = [];
  c.basket = [];
  c.flaps = [];
  c.nextFlap = 0;
  c.foldTime = 0;
  for (let k = 0; k < count; k++) {
    const i = Math.floor(g.random() * choices.length);
    c.order.push(choices.splice(i, 1)[0]!);
  }
  const customers = g.s.town.map((_, i) => i).filter((i) => i !== 6 && i !== c.person);
  c.person = customers[Math.floor(g.random() * customers.length)]!;
  c.step = 'collect';
}
export function beginOrders(g: Life) {
  const r = g.s.room;
  if (!r || r.place !== 5 || r.working) return false;
  readyCrew(g);
  const c: Parcels = {
    kind: 'pack',
    basket: [],
    order: [],
    elapsed: 0,
    done: 0,
    mistakes: 0,
    person: 2,
    paid: 0,
    step: 'collect',
    flaps: [],
    nextFlap: 0,
    foldTime: 0,
  };
  r.working = c;
  request(g, c);
  for (let i = 1; i < r.pack.length; i++) {
    const a = r.pack[i]!;
    const q = roomPlan(5).closest(
      [pt(-2.376, 4.353), pt(-0.609, 4.359), pt(1.312, 4.175), pt(6.852, 1.771)][i - 1]!,
    );
    a.path = roomPlan(5).route(a, q);
    a.watching = { x: r.pack[0]!.x, z: r.pack[0]!.z };
  }
  r.pack[0]!.pose = 'delivery';
  return true;
}
export function collect(g: Life, c: Parcels, id: string) {
  const r = g.s.room!;
  if (c.step !== 'collect' || c.grab) return;
  if (id === 'packing' || id === 'checkout') {
    if (following(c) !== -1) {
      banner(r, say('Zbierz pozostałe produkty.', 'Pick the remaining items.'), false);
      return;
    }
    if (id === 'checkout') {
      goStation(g, 'packing');
      return;
    }
    c.step = 'fold';
    delete r.last;
    r.pack[0]!.pose = 'work';
    return;
  }
  const k = shelves.indexOf(id);
  if (k < 0) return;
  if (!c.order.includes(k)) {
    c.mistakes++;
    banner(
      r,
      say('Tego nie ma na liście. Sprawdź zamówienie.', 'That’s not on the list. Check the order.'),
      false,
    );
    return;
  }
  if (c.basket.includes(k)) {
    banner(r, say('To już jest w koszyku!', 'Already in the basket!'), false);
    return;
  }
  delete r.last;
  c.grab = { item: k, time: 0 };
  r.pack[0]!.pose = 'work';
}
export function fold(g: Life, index = -1) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'pack' || c.step !== 'fold' || c.foldTime > 0) return;
  const i = index === -1 ? c.nextFlap : index;
  if (i < 0 || i > 2 || c.flaps.includes(i)) return;
  if (i === 2 && c.flaps.length < 2) {
    banner(r, say('Złóż oba boki przed zamknięciem.', 'Fold both sides before closing.'), false);
    return;
  }
  delete r.last;
  c.flaps.push(i);
  c.foldTime = 0.37;
  c.nextFlap = [0, 1, 2].find((k) => !c.flaps.includes(k)) ?? -1;
  g.emit(say('Gotowe!', 'Done!'), 'click', 0, 'pack');
}
function payout(g: Life, c: Parcels) {
  const r = g.s.room!;
  const paid = 24 + 4 * c.done;
  c.done++;
  g.s.cash += paid;
  c.paid += paid;
  g.mark('packed');
  g.human.joy = Math.min(100, g.human.joy + 6);
  g.human.energy = Math.max(0, g.human.energy - 4);
  g.addTime(11);
  const msg = say('Paczka wysłana · +' + paid, 'Parcel shipped · +' + paid);
  g.emit(msg, 'coin', 0, 'parcel');
  if (c.done < 2) {
    request(g, c);
    r.pack[0]!.pose = 'delivery';
    banner(r, msg);
    return;
  }
  const tip = Math.max(0, 14 - 4 * c.mistakes);
  g.s.cash += tip;
  const t = Math.ceil(c.elapsed);
  g.s.count.packBest = Math.min(g.s.count.packBest ?? t, t);
  const line = say(`Dwie paczki w ${t} s · Premia +${tip}`, `Two parcels in ${t} s · Bonus +${tip}`);
  report(
    g,
    say('Paczki w drodze!', 'Parcels on the way!'),
    line,
    c.paid + tip,
    c.mistakes === 0 ? 3 : c.mistakes < 3 ? 2 : 1,
    'pack',
  );
}
export function orderStep(g: Life, c: Parcels, dt: number) {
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
  if (c.grab) {
    c.grab.time += dt;
    if (c.grab.time > 0.342) {
      c.basket.push(c.grab.item);
      g.emit(stock[c.grab.item]!, 'bell', 0, 'basket');
      r.pack[0]!.pose = 'delivery';
      delete c.grab;
    }
    return true;
  }
  if (c.step === 'collect') return false;
  if (c.foldTime > 0) {
    c.foldTime = Math.max(0, c.foldTime - dt);
    if (!c.foldTime && c.flaps.length === 3) {
      if (c.step === 'sealed') payout(g, c);
      else {
        c.step = 'sealed';
        c.foldTime = 1.114;
      }
    }
  }
  return true;
}
