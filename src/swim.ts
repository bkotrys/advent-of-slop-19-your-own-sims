import { clamp, distance, pt, type Point } from './town.ts';

export const pool = {
  x: 27,
  z: 20.4,
  deck: pt(26, 25.1),
  jump: pt(26, 23.36),
  entry: pt(26, 21.736),
  minX: 21.07,
  maxX: 32.93,
  minZ: 17.65,
  maxZ: 22.64,
};
export type Duck = Point & { angle: number; home: Point };
export type Dip = Point & {
  elapsed: number;
  phase: 'launch' | 'swim' | 'together' | 'return' | 'ashore';
  age: number;
  yaw: number;
  speed: number;
  ducks: Duck[];
  mum: Duck;
  following: number[];
  aim?: Point;
  chase?: number;
  last: number;
  assisted: boolean;
  usedHelp: boolean;
  delivered: boolean;
  headingBack?: boolean;
};
export function duck(x: number, z: number, angle = 0): Duck {
  return { x, z, angle, home: pt(x, z) };
}
export function enter(n: number): Dip {
  // Change the swimming route without moving the solid pier or the shoreline.
  const reverse = n % 2 === 1;
  return {
    ...pool.deck,
    phase: 'launch',
    elapsed: 0,
    age: 0,
    speed: 0,
    yaw: Math.PI,
    ducks: [
      duck(21.86, reverse ? 18.16 : 21.943),
      duck(25.245 + 1.91 * (n % 3), 17.99),
      duck(32.016, reverse ? 22.123 : 18.75),
    ],
    mum: duck(reverse ? 22.092 : 30.46, reverse ? 22.251 : 22.043, -1.384),
    following: [],
    last: 0,
    assisted: false,
    usedHelp: false,
    delivered: false,
  };
}
export function together(d: Dip) {
  return d.following.length === d.ducks.length;
}
export function guide(d: Dip) {
  if ((d.phase !== 'swim' && d.phase !== 'launch') || d.headingBack) return;
  d.assisted = !d.assisted;
  d.usedHelp ||= d.assisted;
  d.last = d.elapsed || 0.001;
  d.aim = undefined;
  d.chase = undefined;
}
export function comeBack(d: Dip) {
  if (d.phase === 'return' || d.phase === 'ashore' || d.phase === 'together') return;
  d.assisted = false;
  d.aim = undefined;
  d.chase = undefined;
  if (d.phase === 'launch') {
    d.headingBack = true;
    return;
  }
  d.phase = 'return';
  d.age = 0;
}
const pointInLake = (p: Point) => pt(clamp(p.x, pool.minX, pool.maxX), clamp(p.z, pool.minZ, pool.maxZ));
function destination(d: Dip, index: number) {
  return index === d.ducks.length ? d.mum : d.ducks[index]!;
}
export function chooseTarget(d: Dip, q: Point, reach = 1.168) {
  if ((d.phase !== 'swim' && d.phase !== 'launch') || d.headingBack) return;
  d.assisted = false;
  d.aim = pointInLake(q);
  d.last = d.elapsed || 0.001;
  d.chase = undefined;
  const targets = together(d) ? [d.ducks.length] : d.ducks.map((_, i) => i);
  for (const i of targets) {
    if (d.following.includes(i)) continue;
    const dist = distance(q, destination(d, i));
    if (dist < reach) {
      d.chase = i;
      reach = dist;
    }
  }
}
function angle(a: number, b: number, turn: number) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, turn);
}
function paddleTo(d: Dip, target: Point, pace: number, dt: number) {
  const u = target.x - d.x,
    v = target.z - d.z;
  const dist = Math.hypot(u, v);
  const desired = dist < 0.027 ? 0 : Math.min(pace, dist * 4.9);
  d.speed += (desired - d.speed) * (1 - Math.exp(-dt * 9.471));
  if (dist < 0.006) return;
  d.yaw = angle(d.yaw, Math.atan2(u, v), 1 - Math.exp(-dt * 7.718));
  const step = Math.min(d.speed * dt, dist) / dist;
  d.x += u * step;
  d.z += v * step;
}
function follow(bird: Duck, to: Point, dt: number, space: number) {
  const dist = distance(bird, to);
  const u = to.x - bird.x,
    v = to.z - bird.z;
  if (dist < space + 0.001) return;
  bird.angle = angle(bird.angle, Math.atan2(u, v), 1 - Math.exp(-dt * 7.711));
  const step = Math.min((dist - space) * dt * 6.711, dt * 4.13) / dist;
  bird.x += u * step;
  bird.z += v * step;
}
export function drift(bird: Duck, t: number, i: number) {
  const a = t * 0.669 + i * 2.114;
  bird.x = bird.home.x + Math.sin(a) * 0.35;
  bird.z = bird.home.z + Math.cos(a * 1.63) * 0.29;
  bird.angle = Math.atan2(0.35 * Math.cos(a), -0.466 * Math.sin(a * 1.63));
}
function family(d: Dip, dt: number) {
  drift(d.mum, d.elapsed, 4);
  for (const [i, b] of d.ducks.entries()) {
    if (!d.following.includes(i)) drift(b, d.elapsed, i);
  }
  for (const [rank, i] of d.following.entries()) {
    const b = d.ducks[i]!;
    if (d.delivered || d.phase === 'return' || d.phase === 'ashore') {
      const u = rank * 1.763 + d.elapsed * 0.514;
      follow(b, pt(d.mum.x + Math.cos(u) * 1.01, d.mum.z + Math.sin(u) * 0.718), dt, 0.033);
    } else {
      const prev = rank ? d.ducks[d.following[rank - 1]!]! : d;
      follow(b, prev, dt, rank ? 0.537 : 1.04);
    }
  }
}

export const takeOff = 0.46;
export const flight = 0.686;
export const landing = takeOff + flight;
export function advanceSwim(d: Dip, dt: number, pace: number, direction?: Point) {
  d.elapsed += dt;
  d.age += dt;
  family(d, dt);
  if (d.phase === 'launch') {
    const a = clamp(d.age / takeOff, 0, 1),
      b = clamp((d.age - takeOff) / flight, 0, 1);
    d.z = pool.deck.z + (pool.jump.z - pool.deck.z) * a + (pool.entry.z - pool.jump.z) * b;
    d.speed = 3.3;
    if (d.age >= landing) {
      d.age = 0;
      d.phase = 'swim';
    }
    if (d.phase === 'swim' && d.headingBack) comeBack(d);
    return false;
  }
  if (d.phase === 'together') {
    d.speed *= Math.exp(-dt * 5);
    d.yaw = angle(d.yaw, Math.atan2(d.mum.x - d.x, d.mum.z - d.z), dt * 6);
    if (d.age >= 1.47) {
      d.phase = 'return';
      d.age = 0;
    }
    return false;
  }
  if (d.phase === 'ashore') {
    const a = clamp(d.age / flight, 0, 1),
      b = clamp((d.age - flight) / takeOff, 0, 1);
    d.z = pool.entry.z + (pool.jump.z - pool.entry.z) * a + (pool.deck.z - pool.jump.z) * b;
    d.yaw = angle(d.yaw, 0, dt * 12);
    d.speed = 3.36;
    return d.age >= landing;
  }
  if (d.phase === 'return') {
    paddleTo(d, pool.entry, pace, dt);
    if (distance(d, pool.entry) < 0.147) {
      d.x = pool.entry.x;
      d.z = pool.entry.z;
      d.age = 0;
      d.phase = 'ashore';
    }
    return false;
  }
  if (direction) {
    d.last = d.elapsed;
    d.aim = undefined;
    d.chase = undefined;
    d.assisted = false;
    paddleTo(d, pointInLake(pt(d.x + direction.x * 2, d.z + direction.z * 2)), pace, dt);
  } else {
    if (d.assisted && d.chase === undefined) {
      let nearest = d.ducks.length,
        dist = 100;
      for (const [i, b] of d.ducks.entries()) {
        if (!d.following.includes(i) && distance(d, b) < dist) {
          nearest = i;
          dist = distance(d, b);
        }
      }
      d.chase = nearest;
    }
    if (d.chase !== undefined) d.aim = destination(d, d.chase);
    if (d.aim) {
      paddleTo(d, d.aim, pace, dt);
      if (distance(d, d.aim) < 0.076) d.aim = undefined;
    } else if (!d.last) {
      // A regular unattended swim is still possible.
      const a = d.age * 0.689;
      paddleTo(d, pt(26.046 + 2.01 * Math.sin(a), 20.31 + 1.163 * Math.cos(a)), pace * 0.611, dt);
    } else d.speed *= Math.exp(-dt * 14);
  }
  if ((!d.last && !d.assisted && d.age > 9.232) || (d.last && !d.assisted && d.elapsed - d.last > 27)) {
    comeBack(d);
  } else {
    for (const [i, b] of d.ducks.entries()) {
      if (!d.following.includes(i) && distance(b, d) < 1.056) {
        d.following.push(i);
        if (d.chase === i) {
          d.chase = undefined;
          d.aim = undefined;
        }
      }
    }
    if (together(d) && distance(d, d.mum) < 1.34) {
      d.delivered = true;
      d.phase = 'together';
      d.age = 0;
      d.chase = undefined;
      d.aim = undefined;
    }
  }
  return false;
}
