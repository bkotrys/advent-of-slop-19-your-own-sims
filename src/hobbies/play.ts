import {
  bakeInput,
  bakingKey,
  kitchenHeight,
  missing,
  oven,
  recipes,
  tickBakery,
  touchBakery,
} from './bakery.ts';
import type { Life } from '../life.ts';
import { type Point } from '../atlas.ts';
import { cottageGarden, patchStep, tendGarden, bedAt } from './garden.ts';
export type Hobby = 'garden' | 'bake';
export const lensHeight = (g: Life) => (g.s.hobby === 'garden' ? 0.546 : kitchenHeight(g));
export function hobbyRound() {
  return {
    kind: 'home' as const,
    hits: 0,
    index: 0,
    elapsed: 0,
    marks: [],
    pressed: false,
    pattern: [],
    jump: 0,
  };
}
export function atHome(g: Life, kind: string) {
  if (g.here !== 4 || g.s.room || (g.round && g.round.kind !== 'home')) return false;
  if (kind !== 'garden' && kind !== 'bake') return false;
  g.cancel();
  for (const a of g.s.family) if (a.path.length) g.stop(a);
  g.s.hobby = kind;
  const garden = cottageGarden(g.s);
  if (kind === 'bake') {
    const book = oven(g.s);
    if (book.step === 'choose' && (missing(g.s, book.recipe).length || book.recipe === 4))
      book.recipe = recipes.findIndex((_, i) => !missing(g.s, i).length);
  } else if (g.s.kitchen?.step === 'choose') {
    const crop = missing(g.s, g.s.kitchen.recipe)[0];
    if (crop !== undefined) {
      garden.choice = crop;
      const matching = garden.beds.findIndex((b) => b?.crop === crop);
      const empty = garden.beds.indexOf(null);
      if (matching >= 0) garden.slot = matching;
      else if (empty >= 0) garden.slot = empty;
    }
  }
  g.round = hobbyRound();
  return true;
}
export function craft(g: Life, key: string, n = -1) {
  if (g.s.hobby === 'bake') return bakeInput(g, key, n);
  if (g.s.hobby === 'garden') return tendGarden(g, key, n);
  return false;
}
export function touchHobby(g: Life, pos: Point, drag?: Point) {
  if (g.s.hobby === 'bake') return touchBakery(g, pos, drag);
  if (g.s.hobby === 'garden' && !drag) return tendGarden(g, 'bed', bedAt(pos));
  return false;
}
export function hobbyKey(g: Life, key: string) {
  if (g.s.hobby === 'bake') return bakingKey(g, key);
  if (g.s.hobby === 'garden') {
    const k = g.s.patch!.slot;
    if (/^[1-6]$/.test(key)) return 'slot/' + (Number(key) - 1);
    if (key === 'arrowleft' || key === 'a') return 'slot/' + ((k + 5) % 6);
    if (key === 'arrowright' || key === 'd') return 'slot/' + ((k + 1) % 6);
    if (['arrowup', 'arrowdown', 'w', 's'].includes(key)) return 'slot/' + ((k + 3) % 6);
    if (key === 'q' || key === 'e') return 'choice/' + ((g.s.patch!.choice + (key === 'q' ? 5 : 1)) % 6);
    if (key === 'b') return 'bouquet';
    if (key === 'enter' || key === ' ') return 'use';
  }
  return '';
}
export function homeStep(g: Life, dt: number) {
  g.round!.elapsed += dt;
  g.addTime(dt * 2.15);
  if (g.s.hobby === 'garden') patchStep(g, dt);
  else tickBakery(g, dt);
}
