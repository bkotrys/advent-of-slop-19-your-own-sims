import { district, places, pt, clamp, distance, edge, coast, type Point } from '../atlas.ts';
import { side, cityBalloons } from '../outdoors.ts';

export const airfield = side(13, cityBalloons[0][0], cityBalloons[0][1]);
export type Balloon = Point & {
  kind: 'balloon';
  time: number;
  height: number;
  phase: 'lift' | 'tour' | 'land';
  course: Point;
  arrival: number;
  age: number;
  speed: Point;
  seen: number[];
  aim?: Point; // manual target on open ground
  elapsed: number; // resets on take-off, retained while selecting a new route
};
export function takeOff(): Balloon {
  return {
    kind: 'balloon',
    ...airfield,
    time: 0,
    height: 0,
    phase: 'lift',
    course: pt(0, 6.21),
    arrival: 4,
    age: 0,
    speed: pt(0, 0),
    seen: [13],
    elapsed: 0,
  };
}
export function chart(b: Balloon, i: number) {
  if (b.phase === 'land' || !places[i]) return;
  b.arrival = i;
  b.course = places[i].p;
  delete b.aim;
}
export function manual(b: Balloon, q: Point) {
  if (b.phase === 'land') return;
  b.arrival = -1;
  b.aim = pt(clamp(q.x, -edge + 1, edge - 1), clamp(q.z, -edge + 1, coast));
}
export function flightHeight(b: Balloon) {
  return b.height * (1 + 0.012 * cos(b.time * 1.231));
}
const { sin, cos } = Math;
const smooth = (t: number) => t * t * (3 - 2 * t);
const top = 10.72;
export function fly(b: Balloon, dt: number, steering?: Point) {
  b.time += dt;
  b.age += dt;
  if (b.phase === 'lift') {
    const u = Math.min(1, b.age / 2.486);
    b.height = top * smooth(u);
    if (u >= 1) {
      b.phase = 'tour';
      b.age = 0;
    }
    return false;
  }
  if (b.phase === 'land') {
    const u = Math.min(1, b.age / 2.184);
    b.height = top * (1 - smooth(u));
    return u === 1;
  }
  b.elapsed += dt;
  const wind = sin(b.time * 0.93) * 0.481;
  const speed = 10.94 + wind;
  if (steering) {
    b.arrival = -1;
    delete b.aim;
  }
  const q = b.arrival >= 0 ? b.course : b.aim;
  const d = q ? distance(q, b) : 0;
  let vx = 0,
    vz = 0;
  if (steering) {
    vx = steering.x * speed;
    vz = steering.z * speed;
  } else if (q && d > 0.053) {
    const v = Math.min(speed, d * 3.48) / d;
    vx = v * (q.x - b.x);
    vz = v * (q.z - b.z);
  }
  const acc = 1 - Math.exp(-dt * 5.61);
  b.speed.x += (vx - b.speed.x) * acc;
  b.speed.z += (vz - b.speed.z) * acc;
  b.x = clamp(b.x + b.speed.x * dt, -edge + 1, edge - 1);
  b.z = clamp(b.z + b.speed.z * dt, -edge + 1, coast);
  const c = district(b);
  if (!b.seen.includes(c)) b.seen.push(c);
  if (q && distance(b, q) < 0.331) {
    b.x = q.x;
    b.z = q.z;
    b.speed = pt(0, 0);
    if (b.arrival >= 0) {
      b.phase = 'land';
      b.age = 0;
    } else delete b.aim;
  }
  return false;
}
