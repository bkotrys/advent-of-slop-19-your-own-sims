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
import { SnowSingers, wolfCamera } from './snow.ts';
import { Band, concertCamera } from './band.ts';
import { Fleet, portCamera } from './fleet.ts';
import { PhotoBugs, flutterCamera } from './wings.ts';
import { Vault, vaultCamera } from './vault.ts';
import { RegattaScene, raceCamera } from './motor.ts';
import { Sandpit, beachCamera } from './sandpit.ts';
import { Hatchery, turtleCamera } from './hatchery.ts';
import { type Viewer, audience, watch } from './viewer.ts';
import { Flock } from './flock.ts';

function starCamera(aspect: number): Viewpoint {
  const wide = aspect > 1.183;
  const h = wide
    ? Math.max(innerHeight < 552 ? 9.147 : 7.712, 10.135 / aspect)
    : Math.max(14.768, 5.428 / aspect);
  return {
    x: wide ? -Math.min(h * aspect * 0.253, 5.14) : 0.094,
    z: -63.887,
    eye: wide ? 1.175 : h * 0.289,
    h,
    elevation: wide ? 0.251 : 0.388,
    yaw: 0,
    steady: true,
  };
}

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
    case 'echo':
      return wolfCamera(m, aspect);
    case 'concert':
      return concertCamera(m, aspect);
    case 'beacon':
      return portCamera(aspect);
    case 'stargaze':
      return starCamera(aspect);
    case 'flutter':
      return flutterCamera(e, m, aspect);
    case 'relic':
      return vaultCamera(m, aspect);
    case 'regatta':
      return raceCamera(m, aspect);
    case 'sand':
      return beachCamera(m, aspect);
    case 'hatch':
      return turtleCamera(m, aspect);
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
  private friend?: Viewer;
  private touch = new GroundContact();
  private collar = group();
  private disc?: DiscProps;
  private stream?: StreamProps;
  private park?: ParkProps;
  private harvest?: OrchardProps;
  private snowy?: SnowSingers;
  private band?: Band;
  private fleet?: Fleet;

  private bugs?: PhotoBugs;
  private vault?: Vault;
  private race?: RegattaScene;
  private beach?: Sandpit;
  private nest?: Hatchery;
  private flock?: Flock;
  constructor(private scene: T.Scene) {
    part(this.collar, 'ring', 0xffffd6, 0, 0.133, 0, 1.552, 1.552, 0.372, Math.PI / 2);
    part(this.collar, 'ring', 0x14bd89, 0, 0.131, 0, 1.819, 1.819, 0.273, Math.PI / 2);
  }
  dispose() {
    this.band?.dispose();
    this.bugs?.dispose();
    this.bugs = undefined;
    this.dog?.dispose();
    this.dog = undefined;
    this.handler?.dispose();
    this.handler = undefined;
    this.friend?.model.dispose();
    this.friend = undefined;
    this.current = undefined;
  }
  draw(g: Life, t: number, sight: Sight, items: Group[]) {
    const e = event(g);
    if (this.current !== e) this.dispose();
    if (!e) {
      if (g.s.sandwork && sight.covers(-3.847, 1.02, 65.526, 4.619))
        (this.beach ??= new Sandpit()).display(g.s.sandwork, items);
      if (!g.round && sight.covers(26, 0.9, -60, 10.672)) {
        (this.flock ??= new Flock()).wander(items, t, sight, g.active);
      }
      return false;
    }
    const a = e.player;
    if (!this.dog) {
      this.current = e;
      this.friend = audience(g, e, this.scene);
      this.dog = character(a, e.game.kind === 'flutter' ? 1.04 : 0.948);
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
      case 'echo': {
        (this.snowy ??= new SnowSingers()).draw(m, dog, t, items);
        break;
      }
      case 'concert': {
        support = (this.band ??= new Band(this.scene)).draw(e, m, dog, hand(), t, items);
        break;
      }
      case 'beacon': {
        support = (this.fleet ??= new Fleet()).draw(m, dog, t, items);
        break;
      }
      case 'stargaze': {
        dog.pose(t, 0, { x: 0.213, y: 5.971, z: -62.164 });
        hand().pose(t, 0, { x: 0.938, y: 3.119, z: -64.013 });
        this.touch.feet(e.helper, hand());
        break;
      }
      case 'flutter': {
        (this.bugs ??= new PhotoBugs(this.scene)).draw(e, m, dog, t, items);
        break;
      }
      case 'relic': {
        support = (this.vault ??= new Vault()).draw(m, dog, t, items);
        break;
      }
      case 'regatta': {
        support = (this.race ??= new RegattaScene()).draw(m, dog, hand(), t, items);
        break;
      }
      case 'sand': {
        (this.beach ??= new Sandpit()).draw(m, dog, hand(), t, items);
        this.touch.feet(e.helper, hand());
        break;
      }
      case 'hatch': {
        (this.nest ??= new Hatchery()).draw(m, dog, hand(), t, items);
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
    if (this.friend) watch(this.friend, e, this.touch, t);
    this.touch.feet(a, dog, support);
    this.touch.finish();
    items.push(this.touch.root);
    return true;
  }
}
