import { type Actor, type Life, dog } from '../life.ts';
import type { Character } from '../cast.ts';
import { numberOf, type Attention } from './motion.ts';
// The dog moves first. The caregiver can then follow an actual point on the
// moving skeleton, including a lifted paw, whatever its size, stance or breed.
export function partnerFocus(dog: Actor, partner: Character, ballTime?: number): Attention {
  const face = partner.at('gaze')!;
  const palm = dog.pose === 'train' && numberOf(dog) === 1 ? partner.at('paw') : undefined;
  return {
    x: face.x,
    y: face.y,
    z: face.z,
    touch: partner.at(dog.pose === 'treat' ? 'mouth' : 'head'),
    palm,
    ballTime,
  };
}
export function attention(
  g: Life,
  a: Actor,
  get: (a: Actor) => Character | undefined,
): Attention | undefined {
  const { task, family, town } = g.s;
  if (!task?.started) return;
  const lead = family[task.who]!;
  const pal = task.partner >= 0 ? family[task.partner] : town[-task.partner - 2];
  if (g.dip && a !== lead && family.includes(a)) return { x: g.dip.x, z: g.dip.z, y: 0.582 };
  if (!pal) return;
  if (a === pal && a === g.human && dog(lead)) {
    const model = get(lead);
    if (model) return partnerFocus(lead, model, g.pathBall ? task.time : undefined);
  }
  if (a !== lead && a !== pal) return;
  if (task.act === 'play' || (task.act === 'fetch' && g.pathBall)) return;
  const other = a === lead ? pal : lead;
  const y = dog(other) ? 1.05 : task.act === 'pet' || task.act === 'treat' ? 1.593 : 1.961;
  return { x: other.x, y, z: other.z };
}
