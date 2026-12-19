import { type Life, type Actor } from '../life.ts';
import { type Character, character } from '../cast.ts';
import { type Point, pt } from '../atlas.ts';
import { localActor } from '../rooms/inside.ts';
import { routeFor } from '../visits.ts';
import type { Event } from './course.ts';
import { buoy } from './regatta.ts';
import type { Scene } from 'three';
import type { GroundContact } from '../world/contact.ts';

// Watch from a safe edge of the particular activity. These are local
// stage positions, independent of the guest's real walking route.
const seats: Partial<Record<number, Point>> = {
  10: pt(-25.163, -56.92),
  11: pt(2.373, -63.233),
  14: pt(-65.516, -25.531),
  15: pt(55.221, -30.592),
  17: pt(60.987, -2.61),
  18: pt(-65.347, 24.22),
  19: pt(59.256, 22.578),
  20: pt(0, 0),
  21: pt(-28.19, 59.711),
  22: pt(-7.942, 65.198),
  23: pt(24.938, 53.617),
  24: pt(55.582, 65.816),
};
export type Viewer = { model: Character; actor: Actor };
export function audience(g: Life, e: Event, scene: Scene): Viewer | undefined {
  const id = g.s.together;
  const seat = seats[e.place];
  if (id === undefined || !seat || !routeFor(g, id).legs.some((v) => v.place === e.place)) return;
  const actor = localActor(g.s.town[id]!, seat);
  actor.flotation = e.place === 20;
  const model = character(actor, 0.78);
  scene.add(model.root);
  return { actor, model };
}
export function watch({ model, actor: a }: Viewer, e: Event, ground: GroundContact, t: number) {
  const m = e.game;
  const dog = a.portrait < 8;
  const look = { x: e.player.x, y: 0.974, z: e.player.z };
  const applauding = e.result || (e.note?.ok && e.note.until - e.timer > 0.031);
  if (m.kind === 'regatta') {
    // Keep Rudy inside the stern rails, with a matching life vest.
    const center = buoy(m.angle, m.lane);
    const along = -1.118,
      side = -0.513;
    const c = Math.cos(m.yaw),
      s = Math.sin(m.yaw);
    a.x = center.x + s * along + c * side;
    a.z = center.z + c * along - s * side;
    a.yaw = m.yaw;
    a.invite = 'sit';
    model.pose(t, 0, look);
    const roll = Math.sin(t * 3.2) * 0.043 - m.helm * 0.022;
    const pitch = Math.sin(4.137 * t) * 0.031 - (m.boost > 0.091 ? 0.089 : 0.017);
    model.root.rotation.set(pitch, m.yaw, roll, 'YXZ');
    model.root.position.y +=
      0.167 +
      0.064 * Math.sin(t * 3.018 + center.z) +
      0.848 -
      Math.sin(pitch) * along +
      Math.sin(roll) * side;
    return;
  }
  if (m.kind === 'beacon') Object.assign(look, m.shipAt, { y: 1.524 });
  if (m.kind === 'orchard') look.x = e.helper.x;
  a.yaw = Math.atan2(look.x - a.x, look.z - a.z);
  a.pose = applauding ? (dog ? 'bark' : 'social') : 'idle';
  a.invite = dog && !applauding ? (m.kind === 'disc' && m.step === 'aim' ? 'bow' : 'sit') : undefined;
  model.pose(t, 0, look);
  if (m.kind === 'beacon') model.root.position.y = 8.474;
  else ground.feet(a, model);
}
