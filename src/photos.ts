import { type Actor, type Life, dog, size } from './life.ts';
import { clamp, places, pt, say, type Point } from './town.ts';
import { frames } from './anatomy.ts';

export const sets = [
  say('W plenerze', 'On location'),
  say('Łąka', 'Meadow'),
  say('Urodziny', 'Birthday'),
  say('Noc', 'Night'),
];
export const poses = [
  say('Uśmiech', 'Smile'),
  say('Siad', 'Sit'),
  say('Łapa', 'Paw'),
  say('Ukłon', 'Bow'),
  say('Daj głos', 'Speak'),
  say('Drzemka', 'Nap'),
  say('Razem', 'Together'),
];
export const greeting = say('Pomachaj', 'Wave');
export type Frame = { h: number; eye: number; elevation: number };

export class Photo {
  index: number;
  origin: Point;
  cast: Actor[];
  private row: Actor[];
  solo: boolean;
  keeper: boolean;
  guest?: number;
  yaw = 0;
  zoom = 1;
  lift = 0;
  set: number;
  pose = 0;
  constructor(g: Life, index: number, prev?: Photo) {
    this.index = index;
    this.origin = { ...places[g.here]!.p };
    const group = index >= 100 && index < 200;
    const person = index >= 100 ? g.s.town[index % 100] : undefined;
    this.solo = index !== 0 && !group;
    this.keeper = person ? !group && !dog(person) : index === g.s.family.length;
    this.set = prev?.set ?? 1;
    let subjects = this.solo ? [person ?? g.s.family[index] ?? g.human] : g.s.family;
    if (group && person) {
      this.guest = index - 100;
      const trip = g.s.contacts?.[this.guest];
      const pet = g.s.family[trip?.dog ?? g.s.buddy] ?? g.pup;
      this.set = prev?.set ?? (this.guest % 2 ? 2 : 1);
      subjects = [{ ...g.human, tint: trip?.shirt ?? g.human.tint }, { ...pet, ...trip?.look }, person];
      this.pose = 6;
    }
    // Posing must never change a real household's task, animation or path.
    this.cast = subjects.map((a) => ({
      ...a,
      move: 0,
      carrying: false,
      pose: 'idle',
      watching: undefined,
      invite: undefined,
      rest: undefined,
      path: [],
      flotation: false,
    }));
    const shoulder = (a: Actor) => {
      const d = frames[a.portrait]!;
      return (d.rise + d.stand) * size(a) * d.scale;
    };
    this.row = this.cast.filter(dog).sort((a, b) => shoulder(b) - shoulder(a));
    if (prev && !this.keeper && !prev.keeper && (!this.solo || prev.pose !== 6)) this.pose = prev.pose;
  }
  reset() {
    this.yaw = 0;
    this.zoom = 1;
    this.lift = 0;
  }
  magnify(factor: number) {
    this.zoom = clamp(this.zoom * factor, 0.73, 2.24);
  }
  drag(dx: number, dy: number, w = innerWidth, h = innerHeight) {
    this.yaw += (dx * 5.81) / Math.min(w, h);
    this.lift = clamp(this.lift + dy / h, -0.34, 0.34);
  }
  compose(aspect: number): Frame {
    const compact = aspect < 0.962;
    const count = this.cast.length;
    const stagger = !this.solo && compact && count >= 4;
    for (const [i, a] of this.cast.entries()) {
      const pet = dog(a);
      let offset = pt(0, 0);
      if (!this.solo) {
        let x = i === 0 ? 0 : (i - count / 2) * 1.259;
        let z = i === 0 ? -0.583 : 1.021 + Math.abs(x) * 0.153;
        if (this.guest !== undefined && !dog(this.cast[2]!)) {
          x = i === 0 ? -0.777 : i === 1 ? 0 : 0.777;
          z = i === 1 ? 0.846 : -0.576;
        } else if (stagger) {
          // Shorter dogs take the front spots so a tall dog never hides
          // a smaller face behind it when the screen is narrow.
          const rank = this.row.indexOf(a);
          if (!i) z = -1.426;
          else if (rank < 2) {
            x = rank === 0 ? -1.153 : 1.153;
            z = -0.467;
          } else {
            x = count === 4 ? 0 : rank === 2 ? -0.582 : 0.582;
            z = 1.57;
          }
        } else if (count === 2) {
          x = i ? 0.621 : -0.497;
          z = i ? 0.53 : -0.1;
        }
        offset = pt(x, z);
      }
      a.x = this.origin.x + offset.x;
      a.z = this.origin.z + offset.z;
      a.yaw = this.yaw + (this.solo ? (pet ? 0.543 : 0.244) : -0.157 * offset.x + 0.03);
      if (pet) {
        const pose = this.pose === 6 ? [0, 1, 3, 2][(i - 1) % 4]! : this.pose;
        a.pose = pose === 4 ? 'bark' : pose === 5 ? 'sleep' : pose ? 'train' : 'idle';
        a.trick = pose === 1 ? 0 : pose === 2 ? 1 : 3;
      } else a.pose = this.pose === 6 || this.pose === 1 || this.pose === 4 ? 'social' : 'idle';
    }
    const a = this.cast[0]!;
    let eye = stagger ? 0.935 : 1.009,
      elevation = stagger ? 0.41 : 0.273;
    let minHeight = stagger ? 5.55 : 5.09,
      minWidth = stagger ? 4.4 : Math.max(3, 1.395 * (count - 1));
    if (this.keeper) {
      eye = 1.339;
      elevation = 0.11;
      minHeight = 4.4;
      minWidth = 2.53;
    } else if (this.solo) {
      const shape = frames[a.portrait]!;
      const scale = shape.scale * size(a);
      const tall = (shape.stand + shape.rise + 0.577) * scale;
      const nap = this.pose === 5;
      eye = 0.049 + (nap ? 0.285 : 0.44) * tall;
      elevation = nap ? 0.263 : 0.166;
      minHeight = (nap ? 1.465 : 1.748) * tall;
      minWidth = (shape.span + shape.snout + shape.reach + 1.236) * scale;
    }
    const h = Math.max(minHeight, minWidth / aspect) / this.zoom;
    eye += this.lift * h;
    // At higher magnification shift focus toward the eyes.
    if (this.zoom > 1 && this.pose !== 5)
      eye += Math.min(0.585, (this.zoom - 1) * 0.49) * (this.solo && !this.keeper ? 0.55 : 1);
    return { h, eye, elevation };
  }
  focus() {
    return {
      x: this.origin.x + (this.solo ? 0.35 : 0),
      y: this.keeper ? 2.45 : this.solo ? 2.0 : 2.86,
      z: this.origin.z + (this.solo ? 6.24 : 9.78),
      portrait: true,
    };
  }
}
