import type { Life } from '../life.ts';
import { type Point } from '../atlas.ts';
import { cottageGarden, patchStep, tendGarden, bedAt } from './garden.ts';
export type Hobby = 'garden';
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
  if (kind !== 'garden') return false;
  g.cancel();
  for (const a of g.s.family) if (a.path.length) g.stop(a);
  g.s.hobby = kind;
  cottageGarden(g.s);
  g.round = hobbyRound();
  return true;
}
export function craft(g: Life, key: string, n = -1) {
  if (g.s.hobby === 'garden') return tendGarden(g, key, n);
  return false;
}
export function touchHobby(g: Life, pos: Point, drag?: Point) {
  if (g.s.hobby === 'garden' && !drag) return tendGarden(g, 'bed', bedAt(pos));
  return false;
}
export function hobbyKey(g: Life, key: string) {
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
}
