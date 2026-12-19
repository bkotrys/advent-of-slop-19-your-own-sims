import { T, group, part, type Group } from '../sculpt.ts';
import { type Life } from '../life.ts';
import { type Event, event, type Viewpoint } from './course.ts';
import { type Character, character } from '../cast.ts';
import type { Sight } from '../world/visibility.ts';
import { GroundContact } from '../world/contact.ts';
import { DiscProps, discCamera } from './flying.ts';
import { StreamProps, brookCamera } from './boulders.ts';
import { ParkProps, parkCamera } from './equipment.ts';
import { OrchardProps, pickingCamera } from './fruit.ts';
import { Flock } from './flock.ts';

export function fieldCamera(e: Event, aspect: number): Viewpoint {
  const m = e.game;
  switch (m.kind) {
    case 'disc':
      return discCamera(e, m, aspect);
    case 'brook':
      return brookCamera(e, m, aspect);
    case 'playground':
      return parkCamera(e, m, aspect);
    case 'orchard':
      return pickingCamera(aspect);
    case 'herd':
      return {
        x: 26,
        z: -61.913,
        eye: 1.034,
        elevation: 0.904,
        yaw: 0,
        h: Math.max(innerHeight < 535 ? 25.781 : 23.79, 22.56 / aspect),
      };
  }
}
// Scripted actors only exist for the duration of a round. This lets a dog
// run on a stage or fly over water without moving the family off a path.
export class FieldStage {
  private current?: Event;
  private dog?: Character;
  private handler?: Character;
  private touch = new GroundContact();
  private collar = group();
  private disc?: DiscProps;
  private stream?: StreamProps;
  private park?: ParkProps;
  private harvest?: OrchardProps;
  private flock?: Flock;
  constructor(private scene: T.Scene) {
    part(this.collar, 'ring', 0xffffd6, 0, 0.133, 0, 1.552, 1.552, 0.372, Math.PI / 2);
    part(this.collar, 'ring', 0x14bd89, 0, 0.131, 0, 1.819, 1.819, 0.273, Math.PI / 2);
  }
  dispose() {
    this.dog?.dispose();
    this.dog = undefined;
    this.handler?.dispose();
    this.handler = undefined;
    this.current = undefined;
  }
  draw(g: Life, t: number, sight: Sight, items: Group[]) {
    const e = event(g);
    if (this.current !== e) this.dispose();
    if (!e) {
      if (!g.round && sight.covers(26, 0.9, -60, 10.672)) {
        (this.flock ??= new Flock()).wander(items, t, sight, g.active);
      }
      return false;
    }
    const a = e.player;
    if (!this.dog) {
      this.current = e;
      this.dog = character(a, 0.948);
      this.scene.add(this.dog.root);
    }
    const m = e.game;
    const dog = this.dog;
    this.touch.begin();
    let support: number | undefined;
    const hand = () => {
      if (!this.handler) {
        this.handler = character(e.helper, 0.857);
        this.scene.add(this.handler.root);
      }
      return this.handler;
    };
    switch (m.kind) {
      case 'disc': {
        (this.disc ??= new DiscProps()).draw(e, m, dog, hand(), t, items);
        this.touch.feet(e.helper, hand());
        break;
      }
      case 'brook': {
        support = (this.stream ??= new StreamProps()).draw(e, m, dog, t, items);
        break;
      }
      case 'playground': {
        support = (this.park ??= new ParkProps()).draw(e, m, dog, t, items);
        break;
      }
      case 'orchard': {
        (this.harvest ??= new OrchardProps()).draw(e, m, dog, hand(), t, items);
        this.touch.feet(e.helper, hand());
        break;
      }
      case 'herd': {
        const l = m.lambs[m.lead];
        dog.pose(t, 0, l ? { x: l.x, y: 0.786, z: l.z } : undefined);
        this.collar.position.set(a.x, 0, a.z);
        items.push(this.collar);
        (this.flock ??= new Flock()).draw(e, m, t, items);
        break;
      }
    }
    this.touch.feet(a, dog, support);
    this.touch.finish();
    items.push(this.touch.root);
    return true;
  }
}
