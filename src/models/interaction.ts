import { playmate } from '../romp.ts';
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
  const wish = g.s.wish;
  if (wish?.ready) {
    const asker = family[wish.who]!;
    if (a === asker) return { x: g.human.x, y: 1.824, z: g.human.z };
    if (a === g.human && !a.move) return { x: asker.x, y: 0.79, z: asker.z };
  }
  const romp = task?.romp ?? g.s.meet?.route;
  if (romp) {
    if (a.watching) {
      const runner = family[romp.first]!;
      return { x: runner.x, y: 0.759, z: runner.z };
    }
    const other = playmate(g, romp.second);
    const rival = a === family[romp.first] ? other : a === other ? family[romp.first] : undefined;
    if (rival && !a.move) return { x: rival.x, y: 0.79, z: rival.z };
  }
  if (!task?.started) return;
  const lead = family[task.who]!;
  const pal = task.partner >= 0 ? family[task.partner] : town[-task.partner - 2];
  if (g.dip && a !== lead && family.includes(a)) return { x: g.dip.x, z: g.dip.z, y: 0.582 };
  if (task.act === 'wash' && a === lead) return;
  if (!pal) return;
  if (a === pal && a === g.human && dog(lead)) {
    const model = get(lead);
    if (model) {
      const look = partnerFocus(lead, model, g.pathBall ? task.time : undefined);
      if (task.act === 'wash') {
        const f = look.touch!;
        const rising = Math.min(1, Math.max(0, Math.min(task.time, task.duration - task.time) - 0.49) * 3);
        look.touch = {
          x: 5.601 + (f.x - 5.927) * rising,
          y: 1.074 + (f.y - 1.383) * rising,
          z: -1.291 + (f.z + 1.231) * rising,
        };
      }
      return look;
    }
  }
  if (a !== lead && a !== pal) return;
  if (task.act === 'play' || (task.act === 'fetch' && g.pathBall)) return;
  const other = a === lead ? pal : lead;
  const y = dog(other) ? 1.05 : task.act === 'pet' || task.act === 'treat' ? 1.593 : 1.961;
  return { x: other.x, y, z: other.z };
}
