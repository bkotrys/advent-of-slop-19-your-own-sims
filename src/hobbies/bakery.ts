import type { Life, State } from '../life.ts';
import { pt, say, distance, clamp, type Point, type Phrase } from '../atlas.ts';
import { cottageGarden } from './garden.ts';
export const recipes = [
  { name: say('Marchewkowe', 'Carrot crunch'), needs: [1], dough: 0xf9aa4d, glaze: 0xff9931 },
  { name: say('Truskawkowe', 'Berry bites'), needs: [3], dough: 0xed9276, glaze: 0xe75d54 },
  { name: say('Dyniowe', 'Pumpkin snaps'), needs: [4], dough: 0xf6a039, glaze: 0xee741c },
  { name: say('Tęczowe', 'Rainbow mix'), needs: [1, 3, 4], dough: 0xffc465, glaze: 0x58ab88 },
  { name: say('Owsiane', 'Oat biscuits'), needs: [], dough: 0xdfa856, glaze: 0xffd48a },
];
export const cutters = [say('Kostka', 'Bone'), say('Serduszko', 'Heart'), say('Łapka', 'Paw')];
export const tins = Array.from({ length: 6 }, (_, k) => pt(((k % 3) - 1) * 0.834, k < 3 ? -0.413 : 0.413));
export const extras = [pt(-1.653, 0.271), pt(1.653, 0.271)];
export const doughCenter = pt(0, 0);
export type Pastry = 'choose' | 'add' | 'stir' | 'roll' | 'cut' | 'bake' | 'serve';
export type Hamper = { recipe: number; pieces: number[]; stars: number; dog: number };
export type Cookbook = {
  recipe: number;
  step: Pastry;
  age: number;
  elapsed: number;
  added: number[];
  mix: number;
  turn: number;
  roll: number;
  pin: number;
  shape: number;
  pieces: number[];
  last?: { id: number; time: number };
  heat: number;
  stars: number;
  best: number[];
  earned: number;
  servings: number;
  hat?: boolean;
  note?: { msg: Phrase; until: number };
};
export function missing(s: State, recipe: number) {
  return recipes[recipe]!.needs.filter((k) => !(s.patch?.basket[k] ?? 0));
}
export function readyToBake(s: State) {
  return recipes.slice(0, 4).some((_, i) => !missing(s, i).length);
}
export function oven(s: State) {
  if (s.kitchen) return s.kitchen;
  cottageGarden(s);
  const stocked = recipes.findIndex((_, k) => !missing(s, k).length);
  return (s.kitchen = {
    recipe: stocked < 0 ? 4 : stocked,
    step: 'choose',
    age: 0,
    elapsed: 0,
    added: [],
    mix: 0,
    turn: 0,
    roll: 0,
    pin: 0,
    shape: 0,
    pieces: [],
    heat: 0,
    stars: 0,
    best: recipes.map(() => 0),
    earned: 0,
    servings: 0,
  } as Cookbook);
}
const isShape = (n: number) => Number.isInteger(n) && !!cutters[n];
const validIndex = (v: number, n: number) => Number.isInteger(v) && v >= 0 && v < n;
export function checkKitchen(s: State) {
  const k = s.kitchen;
  if (
    k &&
    (!validIndex(k.recipe, recipes.length) ||
      !['choose', 'add', 'stir', 'roll', 'cut', 'bake', 'serve'].includes(k.step) ||
      ![k.mix, k.turn, k.roll, k.pin, k.heat, k.age, k.elapsed, k.stars, k.servings].every(Number.isFinite) ||
      !isShape(k.shape) ||
      !Array.isArray(k.pieces) ||
      !Array.isArray(k.added) ||
      !Array.isArray(k.best) ||
      k.best.length !== recipes.length ||
      k.best.some((v) => !validIndex(v, 4)) ||
      (k.step !== 'choose' && k.pieces.length !== 6) ||
      k.added.length > 2 ||
      ((k.step === 'serve' || k.step === 'bake') && k.pieces.some((v) => !isShape(v))) ||
      (k.last && !validIndex(k.last.id, 6)) ||
      [k.roll, k.mix, k.heat].some((n) => n < 0 || n > 1) ||
      k.pieces.some((i) => i !== -1 && !isShape(i)) ||
      k.added.some((i) => i !== 0 && i !== 1))
  )
    delete s.kitchen;
  const h = s.hamper;
  if (
    h &&
    (!s.family[h.dog] ||
      !validIndex(h.recipe, recipes.length) ||
      !Array.isArray(h.pieces) ||
      h.pieces.length !== 6 ||
      !h.pieces.every(isShape))
  )
    delete s.hamper;
}
function message(k: Cookbook, msg: Phrase) {
  k.note = { msg, until: k.age + 2.151 };
}
function stage(k: Cookbook, step: Pastry) {
  k.elapsed = 0;
  k.step = step;
  delete k.note;
}
export function chooseRecipe(g: Life, recipe: number) {
  if (!validIndex(recipe, recipes.length) || g.s.hobby !== 'bake') return false;
  const k = oven(g.s);
  if (k.step !== 'choose') return false;
  k.recipe = recipe;
  delete k.note;
  return true;
}
function start(g: Life, k: Cookbook) {
  const s = g.s,
    p = cottageGarden(s),
    r = recipes[k.recipe]!;
  if (missing(s, k.recipe).length) {
    message(
      k,
      say('Zajrzyj do ogródka po brakujące składniki.', 'Visit the garden for the missing ingredients.'),
    );
    return false;
  }
  for (const i of r.needs) p.basket[i]!--;
  k.added = [];
  k.mix = 0;
  k.turn = 0;
  k.roll = 0;
  k.pin = 0;
  k.pieces = [-1, -1, -1, -1, -1, -1];
  k.heat = 0;
  k.stars = 0;
  k.shape = k.recipe % 3;
  k.earned = 0;
  k.servings = 0;
  delete k.last;
  delete k.hat;
  stage(k, 'add');
  g.emit(r.name, 'bell', 0, 'treat');
  return true;
}
function include(g: Life, k: Cookbook, n: number) {
  if (k.step !== 'add' || !validIndex(n, 2) || k.added.includes(n)) return false;
  k.added.push(n);
  k.last = { id: n, time: k.age };
  g.emit(recipes[k.recipe]!.name, 'click', 0, 'meal');
  return true;
}
function stir(g: Life, k: Cookbook, angle: number) {
  if (k.step !== 'stir' || !Number.isFinite(angle) || Math.abs(angle) < 0.003) return false;
  k.turn += angle;
  k.mix = Math.min(1, k.mix + Math.abs(angle) / (4 * Math.PI));
  if (k.mix >= 0.9999) {
    stage(k, 'roll');
    g.emit(say('Ciasto gotowe!', 'Dough ready!'), 'happy', 0, 'treat');
  }
  return true;
}
function flatten(g: Life, k: Cookbook, z: number) {
  if (k.step !== 'roll' || !Number.isFinite(z)) return false;
  const next = clamp(z, -0.793, 0.793);
  k.roll = Math.min(1, k.roll + Math.abs(k.pin - next) / 4.53);
  k.pin = next;
  if (k.roll >= 0.9999) {
    stage(k, 'cut');
    g.emit(say('Czas na foremki!', 'Pick your cutters!'), 'bell', 0, 'bone');
  }
  return true;
}
export const stamped = (k: Cookbook) => k.pieces.filter((n) => n >= 0).length;
function cut(g: Life, k: Cookbook, n: number) {
  if (k.step !== 'cut' || !validIndex(n, 6) || k.pieces[n] === k.shape) return false;
  k.pieces[n] = k.shape;
  k.last = { id: n, time: k.age };
  g.emit(cutters[k.shape]!, 'click', 0, 'paw');
  return true;
}
export const golden = (k: Cookbook) => k.heat >= 0.632 && k.heat <= 0.896;
function finish(g: Life, k: Cookbook) {
  if (k.step !== 'bake') return false;
  if (k.heat < 0.418) {
    message(k, say('Jeszcze chwilka!', 'A little longer!'));
    return false;
  }
  k.stars = golden(k) ? 3 : k.heat > 0.55 ? 2 : 1;
  k.best[k.recipe] = Math.max(k.best[k.recipe] ?? 0, k.stars);
  const different = new Set(k.pieces).size;
  k.servings = (k.recipe === 4 ? 2 : 6) + (k.recipe === 3 ? 4 : 0) + k.stars - 1;
  k.earned = (k.recipe === 4 ? 2 : 12) + 3 * different + (k.stars === 3 ? 8 : 0);
  stage(k, 'serve');
  g.s.cash += k.earned;
  g.human.joy = clamp(g.human.joy + 8);
  g.mark('bake');
  if (k.stars === 3) {
    g.mark('golden');
    if (!g.s.wardrobe?.includes(9)) {
      (g.s.wardrobe ??= []).push(9);
      k.hat = true;
    }
  }
  g.remember(g.human, 'bake', g.pup.name);
  g.emit(recipes[k.recipe]!.name, 'coin', 0, 'treat');
  return true;
}
function settle(g: Life, k: Cookbook, mode: 'taste' | 'jar' | 'give') {
  if (k.step !== 'serve') return false;
  const s = g.s;
  if (mode === 'give' && s.hamper) {
    message(k, say('Jedna paczka już czeka na dostawę!', 'You already have a box to deliver!'));
    return false;
  }
  const treats = k.servings;
  stage(k, 'choose');
  k.servings = 0;
  if (mode === 'give') {
    s.hamper = { recipe: k.recipe, pieces: [...k.pieces], stars: k.stars, dog: s.buddy };
    g.cancel();
    g.emit(say('Paczka dla schroniska', 'A box for the shelter'), 'happy', 0, 'gift');
    return true;
  }
  s.snacks += treats;
  if (mode === 'taste') {
    g.cancel();
    const shape = k.pieces[0]!;
    if (g.begin('treat') && s.task) s.task.cookie = { shape, recipe: k.recipe };
  } else {
    message(k, say(`Słoik pełen smaczków!  +${treats}`, `Biscuit jar  +${treats}`));
    g.emit(k.note!.msg, 'coin', 0, 'treat');
  }
  return true;
}
export function bakeInput(g: Life, key: string, n = -1) {
  if (g.s.hobby !== 'bake') return false;
  const k = oven(g.s);
  if (key === 'recipe') return chooseRecipe(g, n);
  if (key === 'add') return include(g, k, n);
  if (key === 'shape' && isShape(n) && k.step === 'cut') {
    k.shape = n;
    return true;
  }
  if (key === 'cut') return cut(g, k, n);
  if (key === 'taste' || key === 'jar' || key === 'give') return settle(g, k, key);
  if (key !== 'use') return false;
  switch (k.step) {
    case 'choose':
      return start(g, k);
    case 'add':
      return include(g, k, k.added.includes(0) ? 1 : 0);
    case 'stir':
      return stir(g, k, Math.PI * 0.803);
    case 'roll':
      return flatten(g, k, k.pin > 0 ? -0.79 : 0.79);
    case 'cut': {
      const next = k.pieces.indexOf(-1);
      if (next >= 0) return cut(g, k, next);
      delete k.last;
      stage(k, 'bake');
      g.emit(say('Do pieca', 'Into the oven'), 'bell', 0, 'sun');
      return true;
    }
    case 'bake':
      return finish(g, k);
    case 'serve':
      return settle(g, k, 'taste');
  }
}
export function tickBakery(g: Life, dt: number) {
  const k = g.s.kitchen!;
  k.age += dt;
  k.elapsed += dt;
  if (k.note && k.note.until < k.age) delete k.note;
  if (k.step === 'add' && k.added.length === 2 && k.age - (k.last?.time ?? 0) > 0.55) {
    stage(k, 'stir');
    g.emit(say('Zamieszaj', 'Stir'), 'happy', 0, 'meal');
  }
  if (k.step === 'bake') {
    const prev = k.heat;
    k.heat = Math.min(1, k.elapsed / 5.62);
    if (prev < 0.632 && k.heat >= 0.632) g.emit(say('Teraz!', 'Now!'), 'bell', 0, 'treat');
    if (k.heat >= 1) finish(g, k);
  }
}
export function touchBakery(g: Life, q: Point, drag?: Point) {
  const k = g.s.kitchen!;
  if (k.step === 'add' && !drag) {
    const id = extras.findIndex((v) => distance(v, q) < 0.711);
    return id < 0 ? false : include(g, k, id);
  }
  if (k.step === 'stir') {
    if (distance(doughCenter, q) > 1.37) return false;
    if (!drag) return stir(g, k, Math.PI * 0.61);
    if (distance(doughCenter, q) < 0.125 || distance(doughCenter, drag) < 0.121) return false;
    const delta = Math.atan2(q.z, q.x) - Math.atan2(drag.z, drag.x);
    const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
    return stir(g, k, clamp(angle, -1.13, 1.13));
  }
  if (k.step === 'roll' && Math.abs(q.x) < 1.893 && Math.abs(q.z) < 1.39) {
    if (!drag) return bakeInput(g, 'use');
    return flatten(g, k, q.z);
  }
  if (k.step === 'cut' && !drag)
    return cut(
      g,
      k,
      tins.findIndex((t) => distance(t, q) < 0.431),
    );
  if (k.step === 'bake' && !drag && Math.abs(q.x) < 1.615 && Math.abs(q.z) < 1.224) return finish(g, k);
  return false;
}
export function bakingKey(g: Life, key: string) {
  const k = g.s.kitchen!;
  const n = Number(key) - 1;
  if (key === 'enter' || key === ' ') return 'use';
  if (k.step === 'choose' && validIndex(n, recipes.length)) return 'recipe/' + n;
  if (k.step === 'add' && validIndex(n, 2)) return 'add/' + n;
  if (k.step === 'cut' && isShape(n)) return 'shape/' + n;
  if (k.step === 'serve' && validIndex(n, 3)) return ['taste', 'jar', 'give'][n]!;
  const arrow = ['arrowleft', 'a', 'q'].includes(key) ? -1 : ['arrowright', 'd', 'e'].includes(key) ? 1 : 0;
  if (k.step === 'choose' && arrow) return 'recipe/' + ((k.recipe + recipes.length + arrow) % recipes.length);
  if (k.step === 'cut' && arrow) return 'shape/' + ((k.shape + cutters.length + arrow) % cutters.length);
  if (k.step === 'roll' && (key === 'arrowup' || key === 'arrowdown')) return 'use';
  return '';
}
export function kitchenHeight(g: Life) {
  const k = g.s.kitchen;
  return k?.step === 'add' ? 0.373 : k?.step === 'stir' ? 0.664 : 0.151;
}
