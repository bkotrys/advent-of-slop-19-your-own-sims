import { coatFor } from '../coats.ts';
import type { Actor } from '../life.ts';
import { shirt, breeds } from '../town.ts';
import { surface } from './surface.ts';

import { frames } from '../anatomy.ts';
export function bodyPlan(a: Actor) {
  const i = a.portrait;
  const husky = i === 0,
    viz = i === 1,
    whip = i === 2,
    schn = i === 3,
    gold = i === 4,
    corgi = i === 5,
    collie = i === 6,
    dach = i === 7;
  const fur = husky || gold || collie || schn || corgi ? surface.plush : surface.short;
  return {
    ...frames[i]!,
    ...coatFor(a),
    fur,
    wrap: a.neckwear === 1,
    husky,
    viz,
    whip,
    schn,
    gold,
    corgi,
    collie,
    dach,
    tag: (a.tint ? shirt[a.tint - 1] : undefined) ?? breeds[i]!.accent,
    furry: husky || gold || collie || schn,
    short: corgi || dach,
    marked: husky || whip || collie || corgi,
  };
}
export type DogPlan = ReturnType<typeof bodyPlan>;
