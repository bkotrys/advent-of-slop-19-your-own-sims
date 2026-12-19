import { type Point, type Navigation, pt, clamp, distance } from './town.ts';
import { frames } from './anatomy.ts';
export const release = 0.224;
export const pickup = 0.24;
export type Flight = {
  time: number;
  target: Point;
  landing: Point;
  runner: Point;
  launch: Point;
  settled?: number;
};
type Ball = { x: number; y: number; z: number };

// Follow a clear line. Shorten the requested throw before trying neighbouring
// bearings. The same solver drives both the aiming preview and the actual ball.
export function landing(nav: Navigation, dog: Point, human: Point, heading: number, target?: Point) {
  let dest = pt(dog.x, dog.z);
  const angle = target ? Math.atan2(target.x - dog.x, target.z - dog.z) : heading + Math.PI;
  const desired = target ? clamp(distance(dog, target), 1.2, 9) : 5;
  for (let i = 0; i < 16; i++) {
    const bearing = angle + ((i % 2 === 1 ? -1 : 1) * Math.ceil(i * 0.5) * Math.PI) / 8;
    for (let len = desired; len > distance(dest, dog) + 0.001; len -= 0.4) {
      const q = pt(dog.x + len * Math.sin(bearing), dog.z + len * Math.cos(bearing));
      if (nav.walkable(q) && nav.line(dog, q) && distance(q, human) > 1.1) {
        dest = q;
        break;
      }
    }
    if (distance(dog, dest) >= (target ? 1.15 : 4.9)) break;
  }
  return dest;
}
export function planThrow(dog: Point, human: Point, breed: number, size: number, dest: Point): Flight {
  const d = distance(dog, dest);
  const f = frames[breed]!;
  const muzzle = (f.span * 0.5 + Math.hypot(f.reach, f.rise) + f.snout * 0.507) * size * f.scale;
  const t = Math.max(0, 1 - Math.min(muzzle * 0.944, d * 0.921) / Math.max(d, 0.001));
  const runner = pt(dog.x + (dest.x - dog.x) * t, dog.z + (dest.z - dog.z) * t);
  const air = clamp(0.467 + distance(human, dest) * 0.034, 0.519, 0.869);
  return { time: air, target: dest, landing: pt(dog.x, dog.z), runner, launch: pt(human.x, human.z) };
}
export function pickupAt(f: Flight) {
  return Math.max(release + f.time + 0.184, (f.settled ?? Infinity) + pickup);
}
const blend = (a: number, b: number, q: number) => a + (b - a) * q;
export function thrownBall(start: Ball, end: Point, t: number, air: number, floor: number): Ball {
  const elapsed = t - release;
  const flight = clamp(elapsed / air, 0, 1);
  const bounce = clamp((elapsed - air) / 0.217, 0, 1);
  const roll = clamp((elapsed - air - 0.217) / 0.178, 0, 1);
  const dist = 0.874 * flight + 0.097 * bounce + 0.029 * roll * (2 - roll);
  const y =
    blend(start.y, floor, flight) +
    0.5 * 16.5 * air * air * flight * (1 - flight) +
    0.517 * bounce * (1 - bounce);
  return { x: blend(start.x, end.x, dist), y, z: blend(start.z, end.z, dist) };
}
