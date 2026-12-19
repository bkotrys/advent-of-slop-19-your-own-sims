import type { Life, State } from '../life.ts';
import { pt, say, clamp, type Point, type Phrase } from '../atlas.ts';
import { weather } from '../climate.ts';

export const plants = [
  { name: say('Stokrotki', 'Daisies'), time: 18, flower: true, color: '#faf7e2' },
  { name: say('Marchew', 'Carrots'), time: 19, flower: false, color: '#f78025' },
  { name: say('Słoneczniki', 'Sunflowers'), time: 25, flower: true, color: '#ffca25' },
  { name: say('Truskawki', 'Strawberries'), time: 22, flower: false, color: '#ea443e' },
  { name: say('Dynia', 'Pumpkin'), time: 29, flower: false, color: '#ef7127' },
  { name: say('Kosmosy', 'Cosmos'), time: 21, flower: true, color: '#f586a2' },
];
export const seedOrder = [1, 3, 4, 0, 2, 5];
export const soil = (i: number) => pt(((i % 3) - 1) * 1.063, i < 3 ? -0.371 : 0.371);
export const bedAt = (p: Point) => {
  if (Math.abs(p.x) > 1.636 || Math.abs(p.z) > 0.856) return -1;
  return Math.round(p.x / 1.125) + 1 + (p.z > 0 ? 3 : 0);
};
export type Plant = { crop: number; seeded: number; wet?: number; helped?: boolean };
export type Tool = 'seed' | 'water' | 'sniff' | 'pick';
export type GardenAction = {
  tool: Tool;
  slot: number;
  crop: number;
  time: number;
  length: number;
  gain?: number;
};
export type Patch = {
  beds: (Plant | null)[];
  basket: number[];
  slot: number;
  choice: number;
  age: number;
  work?: GardenAction;
  bouquet?: number[];
  note?: { msg: Phrase; until: number };
};
const fingers = (n: number) => Number.isInteger(n) && n >= 0 && n < 6;
const filled = (crop: number, now: number) => ({ crop, seeded: now - 36, wet: now - 35 });
export function cottageGarden(s: State): Patch {
  if (s.patch) return s.patch;
  const count = s.count.garden ?? 0;
  // Earlier households keep the same six plants and watering times.
  const beds = plants.map((_, i) => {
    if (!count) {
      if (i === 0 || i === 1) return filled(i, s.minutes);
      if (i === 3) return { crop: i, seeded: s.minutes };
    }
    if (i >= count) return null;
    const offset = (count - i + 5) % 6;
    const at = s.planted?.at(-1 - offset);
    if (at === undefined) return filled(i, s.minutes);
    const wet = s.minutes - ((s.minutes - at) * plants[i]!.time) / 17;
    return { crop: i, seeded: wet, wet };
  });
  return (s.patch = { beds, basket: [0, 0, 0, 0, 0, 0], slot: count ? 0 : 1, choice: 1, age: 0 });
}
// Rain still waters a dry bed while the family is out, across an overnight
// skip and when loading after several in-game days. Forecast repeats in six.
export function watered(p: Plant, now: number) {
  if (p.wet !== undefined) return p.wet;
  const d = Math.floor(p.seeded / 1440);
  for (let i = d; i <= Math.min(d + 6, Math.floor(now / 1440)); i++) {
    if (weather(i + 1) === 2) return Math.max(p.seeded, i * 1440);
  }
  return undefined;
}
export function ripe(p: Plant, now: number) {
  const wet = watered(p, now);
  return wet === undefined ? 0 : clamp((now - wet) / plants[p.crop]!.time + (p.helped ? 0.63 : 0), 0, 1);
}
export function actionFor(p: Plant | null | undefined, now: number): Tool | 'wait' {
  return !p
    ? 'seed'
    : watered(p, now) === undefined
      ? 'water'
      : ripe(p, now) >= 1
        ? 'pick'
        : p.helped
          ? 'wait'
          : 'sniff';
}
export const nextBed = (s: State) => {
  const patch = s.patch;
  if (!patch) return (s.count.garden ?? 0) % 6;
  const dry = patch.beds.findIndex((p) => p && watered(p, s.minutes) === undefined);
  if (dry !== -1) return dry;
  const empty = patch.beds.findIndex((p) => !p);
  return empty === -1 ? patch.slot : empty;
};
export function waterLocal(s: State) {
  const patch = s.patch;
  if (!patch) return;
  const i = nextBed(s);
  const p = (patch.beds[i] ??= { crop: patch.choice, seeded: s.minutes });
  if (watered(p, s.minutes) === undefined) p.wet = s.minutes;
}
export function plotProgress(g: Life) {
  const p = g.s.patch;
  if (!p) return 0;
  return p.beds.filter((b) => b && ripe(b, g.s.minutes) >= 1).length;
}
export function flowers(p: Patch) {
  const picked: number[] = [];
  for (let n = 0; n < 3; n++)
    for (const i of [0, 2, 5]) {
      if (p.basket[i]! > n && picked.length < 3) picked.push(i);
    }
  return picked;
}
function tell(p: Patch, msg: Phrase) {
  p.note = { msg, until: p.age + 2.36 };
}
function pairReward(g: Life) {
  const a = g.pup;
  a.bond = clamp(a.bond + 2);
  a.joy = clamp(a.joy + 5);
  a.lastCare = g.s.minutes;
  a.jealous = 0;
}
function bouquet(g: Life, p: Patch) {
  const picks = flowers(p);
  if (picks.length !== 3) {
    tell(p, say('Zbierz trzy kwiaty do wazonu.', 'Pick three flowers for the vase.'));
    return false;
  }
  for (const i of picks) p.basket[i]!--;
  p.bouquet = picks;
  g.s.cash += 25;
  g.human.joy = clamp(g.human.joy + 11);
  g.mark('bouquet');
  g.remember(g.human, 'bouquet', g.pup.name);
  tell(p, say('Bukiet stoi na stoliku w domu!  +25', 'Flowers for your living room!  +25'));
  g.emit(p.note!.msg, 'coin', 0, 'flower');
  return true;
}
export function tendGarden(g: Life, cmd: string, n = -1) {
  const s = g.s,
    p = s.patch;
  if (!p || s.hobby !== 'garden') return false;
  if (cmd === 'choice' && fingers(n)) {
    p.choice = n;
    if (p.beds[p.slot]) {
      const empty = p.beds.findIndex((b) => !b);
      if (empty >= 0) p.slot = empty;
    }
    delete p.note;
    return true;
  }
  if (cmd === 'slot' && fingers(n)) {
    p.slot = n;
    delete p.note;
    return true;
  }
  if (cmd === 'bouquet') return bouquet(g, p);
  if (p.work && p.work.time < 0.14 && p.work.slot === (cmd === 'bed' ? n : p.slot)) return false;
  if (cmd === 'bed' && fingers(n)) p.slot = n;
  else if (cmd !== 'use') return false;
  const i = p.slot;
  const bed = p.beds[i];
  const tool = actionFor(bed, s.minutes);
  if (tool === 'wait') {
    const next = p.beds.findIndex((b, k) => k !== i && actionFor(b, s.minutes) !== 'wait');
    if (next >= 0) p.slot = next;
    return next >= 0;
  }
  const crop = bed?.crop ?? p.choice;
  const label = plants[crop]!.name;
  delete p.note;
  const a = (p.work = {
    tool,
    crop,
    slot: i,
    time: 0,
    length: tool === 'water' ? 0.976 : tool === 'sniff' ? 1.29 : 0.663,
  } as GardenAction);
  if (tool === 'seed') {
    p.beds[i] = { crop, seeded: s.minutes };
    g.emit(label, 'click', 0, 'flower');
  } else if (tool === 'water' && bed) {
    bed.wet = s.minutes;
    g.mark('garden');
    (s.planted ??= []).push(s.minutes);
    s.planted = s.planted.slice(-6);
    const value = 4 + g.dailyBonus('garden');
    s.cash += value;
    g.human.joy = clamp(g.human.joy + 2);
    g.emit(label, 'water', 0, 'water');
    if (value > 4) tell(p, say('Zadanie dnia  +44', 'Daily goal  +44'));
  } else if (tool === 'sniff' && bed) {
    bed.helped = true;
    pairReward(g);
    g.mark('helper');
    tell(p, say(`${g.pup.name} pomaga! Podwójny zbiór.`, `${g.pup.name} helps! Double harvest.`));
    g.emit(label, 'happy', s.buddy, 'paw');
  } else if (tool === 'pick' && bed) {
    a.gain = bed.helped ? 2 : 1;
    p.basket[crop]! += a.gain;
    p.beds[i] = null;
    g.mark('harvest');
    if ((s.count.harvest ?? 0) % 6 === 1) g.remember(g.pup, 'harvest', g.human.name);
    pairReward(g);
    const value = bed.helped ? 8 : 6;
    s.cash += value;
    tell(p, say(`${label[0]} × ${a.gain}   +${value}`, `${label[1]} × ${a.gain}   +${value}`));
    g.emit(label, 'coin', 0, 'basket');
  }
  g.reward();
  return true;
}
export function patchStep(g: Life, dt: number) {
  const p = g.s.patch!;
  p.age += dt;
  if (p.work) {
    p.work.time += dt;
    if (p.work.time >= p.work.length) delete p.work;
  }
  if (p.note && p.note.until < p.age) delete p.note;
}
// All nonvisual state is small enough to validate before resuming.
export function repairPatch(s: State) {
  const p = s.patch;
  if (!p) return;
  if (
    !Array.isArray(p.beds) ||
    p.beds.length !== 6 ||
    !Array.isArray(p.basket) ||
    p.basket.length !== 6 ||
    p.beds.some((v) => v && (!fingers(v.crop) || !Number.isFinite(v.seeded))) ||
    p.basket.some((v) => !Number.isInteger(v) || v < 0) ||
    !fingers(p.choice) ||
    !fingers(p.slot)
  ) {
    delete s.patch;
    return;
  }
  if (
    p.work &&
    (!fingers(p.work.slot) || !fingers(p.work.crop) || !(p.work.length > 0) || !Number.isFinite(p.work.time))
  )
    delete p.work;
  if (
    p.bouquet &&
    (!Array.isArray(p.bouquet) || p.bouquet.length !== 3 || p.bouquet.some((i) => !fingers(i)))
  )
    delete p.bouquet;
}
