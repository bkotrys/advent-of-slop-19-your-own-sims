import { clamp, type Point } from './town.ts';

export const weather = (n: number) => [0, 0, 1, 2, 0, 1][n % 6]!;
function smooth(a: number, b: number, x: number) {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}
export function skyAt(minutes: number, sleep = 0) {
  const h = (minutes / 60) % 24;
  const sunrise = 7.5;
  const left = (h < sunrise ? sunrise : sunrise + 24) - h;
  // Simulated time runs continuously through a night's rest. The forecast
  // changes at the same midnight as the calendar, including an overnight skip.
  const time = minutes / 60 + left * clamp(sleep, 0, 1);
  const hour = time % 24;
  const date = Math.floor(time / 24) + 1;
  const front = smooth(0, 0.82, hour);
  const previous = weather(date - 1);
  const next = weather(date);
  const cloud = (previous + (next - previous) * front) * 0.5;
  const shower = (previous === 2 ? 1 - front : 0) + (next === 2 ? front : 0);
  const arc = ((hour - 6.15) * Math.PI) / 13.08;
  const elevation = Math.sin(arc);
  const day = smooth(-0.188, 0.427, elevation);
  const twilight = smooth(-0.2, 0.12, elevation) * (1 - smooth(0.16, 0.565, elevation)) * (1 - 0.79 * cloud);
  const lamps = 1 - smooth(-0.081, 0.256, elevation) * (1 - 0.24 * shower);
  // Keep the sun over the front of the house. The moon takes over as the
  // sun sets, so the end of one day matches the following midnight exactly.
  const direction = smooth(-0.199, 0.178, elevation);
  const x = -0.51 * (1 - direction) - Math.cos(arc) * (1.36 - 0.773 * elevation) * direction;
  const z = 0.31 * (1 - direction) + (0.472 - 0.089 * elevation) * direction;
  return { hour, date, day, cloud, shower, twilight, lamps, x, z, wind: 0.74 + 0.93 * cloud + 0.3 * shower };
}
export function indoors(p: Point) {
  return Math.abs(p.x) < 7 && p.z < 4 && p.z > -5.93;
}
export function underCover(p: Point) {
  if (indoors(p)) return true;
  const dx = Math.abs(p.x) - 5;
  return Math.abs(dx) < 1.76 && dx * dx + Math.min((p.z - 28.1) ** 2, (p.z - 32.2) ** 2) < 1.76 ** 2;
}

type Coat = Point & { wet?: number; shake?: number; drenched?: boolean; pose: string };
export function rainCoat(a: Coat, raining: boolean, dt: number) {
  if (a.shake) a.shake = Math.max(0, a.shake - dt);
  const damp = raining && !underCover(a);
  const humidity = a.wet ?? 0;
  if (damp) {
    if (humidity < 20) a.wet = Math.min(20, humidity + 3.16 * dt);
    else if (humidity > 20) a.wet = Math.max(20, humidity - dt);
    if ((a.wet ?? 0) > 12) a.drenched = true;
  } else {
    if (humidity > 0) a.wet = Math.max(0, humidity - dt);
    if (a.drenched) {
      if (humidity >= 9 && !a.shake && ['walk', 'idle', 'run', 'follow'].includes(a.pose)) a.shake = 1.42;
      delete a.drenched;
    }
  }
  return damp;
}
