import { shadow } from './sculpt.ts';
import { type Actor, dog } from './life.ts';
import { canine } from './models/canine.ts';
import { keeper } from './models/keeper.ts';
export { attention, partnerFocus } from './models/interaction.ts';

export function character(a: Actor, detail = 0.74): Character {
  return dog(a) ? canine(a, detail, shadow) : keeper(a, detail, shadow);
}
export type Character = ReturnType<typeof canine> | ReturnType<typeof keeper>;
