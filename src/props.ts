import { T, bar, group, part, shadow, type Group } from './sculpt.ts';
import { type Life, type Actor, size } from './life.ts';
import type { Character } from './cast.ts';
import { type Point, clamp } from './town.ts';
import { type Flight, planThrow, thrownBall, release, pickupAt } from './fetch.ts';
import { frames } from './anatomy.ts';

type Lookup = (a: Actor) => Character | undefined;

function tennis() {
  const ball = group();
  part(ball, 'ball', 0xffb915, 0, 0, 0, 0.257, 0.257, 0.257);
  for (const sign of [-1, 1]) {
    const seam = group(ball);
    seam.rotation.z = sign * 0.157;
    // A stitched tennis seam wraps around the ball rather than rotating
    // a texture to face the camera.
    for (let i = 0; i < 16; i++) {
      const p = (j: number): [number, number, number] => {
        const t = (j * Math.PI) / 8;
        const y = 0.531 + 0.327 * cos2(t);
        const r = 0.127 * Math.sqrt(1 - y * y);
        return [r * Math.cos(t), y * 0.127 * sign, r * Math.sin(t)];
      };
      bar(seam, 0xfffaeb, ...p(i), ...p(i + 1), 0.012);
    }
  }
  return ball;
}
function cos2(t: number) {
  return Math.cos(t * 2);
}

function biscuit() {
  const treat = group();
  part(treat, 'soft', 0xc87b29, 0, 0, 0, 0.193, 0.054, 0.084);
  for (const s of [-1, 1])
    for (const w of [-1, 1]) {
      part(treat, 'ball', 0xe8a347, s * 0.087, 0, w * 0.034, 0.083, 0.061, 0.079);
    }
  for (let i = -1; i <= 1; i++) part(treat, 'ball', 0x894720, 0.041 * i, 0.024, 0, 0.016, 0.009, 0.017);
  return treat;
}

export class Props {
  private tennis = tennis();
  private groundSpot = group();
  private trail = group();
  private goal = group();
  private treat = biscuit();
  private crumbs = group();
  private last?: Flight;
  private releaseSpot = new T.Vector3();
  aim?: Point;
  constructor() {
    shadow(this.groundSpot, 0, 0, 0.74, 0.57, 0.084);
    for (let i = 0; i < 17; i++) part(this.trail, 'bud', i % 2 === 1 ? 0xffd351 : 0xfff9d1, 0, 0, 0, 1, 1, 1);
    part(this.goal, 'ring', 0xf3b332, 0, 0, 0, 1.176, 1.176, 0.261, -Math.PI / 2);
    part(this.goal, 'ring', 0xfffae7, 0, 0.008, 0, 0.923, 0.923, 0.368, -Math.PI / 2);
    part(this.goal, 'cylinder', 0xffdb46, 0, 0.011, 0, 0.359, 0.027, 0.359);
    for (let j = 0; j < 7; j++) part(this.crumbs, 'bud', j % 2 ? 0xd07937 : 0xffc276, 0, 0, 0, 1, 1, 1);
  }
  private toss(g: Life, items: Group[], get: Lookup, t: number) {
    const task = g.s.task;
    if (!task || task.act !== 'fetch' || !task.started) {
      this.aim = undefined;
      this.last = undefined;
      return;
    }
    const human = g.human;
    const pup = g.s.family[task.who]!;
    const glove = get(human)?.at('palm');
    const mouth = get(pup)?.at('mouth');
    const ball = this.tennis;
    const flight = task.flight;
    const k = size(pup) * frames[pup.portrait]!.scale;
    const scale = clamp(0.431 + 0.516 * k, 0.674, 1);
    const radius = 0.129 * scale;
    const floor = 0.069 + radius;
    ball.scale.setScalar(scale);
    const start = glove ?? new T.Vector3(human.x, 1.683, human.z);
    if (g.aiming) {
      const dest = g.aim(this.aim);
      const plan = planThrow(pup, human, pup.portrait, size(pup), dest);
      const spin = t * 2.48;
      ball.position.copy(start);
      ball.rotation.set(spin, 0, 0.19);
      this.goal.position.set(dest.x, 0.114, dest.z);
      this.goal.scale.setScalar(0.927 + 0.097 * Math.sin(5.61 * t));
      for (const [i, dot] of this.trail.children.entries()) {
        const u = (i + 1) / (this.trail.children.length + 1);
        const next = thrownBall(start, dest, release + plan.time * u, plan.time, floor);
        dot.position.copy(next);
        dot.scale.setScalar(0.074 + 0.024 * Math.cos(i * 0.86 - t * 6.37));
      }
      items.push(ball, this.goal, this.trail);
      return;
    }
    const p = g.pathBall;
    if (!p) return;
    if (!flight) {
      // A game from the first edition may have been saved during a throw.
      if (mouth && pup.path.length < 2) ball.position.copy(mouth);
      else ball.position.set(p.x, floor, p.z);
    } else {
      if (task.time <= release || this.last !== flight) {
        this.last = flight;
        this.releaseSpot.copy(start);
      }
      const position = thrownBall(this.releaseSpot, p, task.time, flight.time, floor);
      const catchTime = pickupAt(flight);
      const catchBlend = clamp((task.time - catchTime + 0.041) / 0.146, 0, 1);
      const spin = Math.min(task.time, release + flight.time + 0.417) * 16.84;
      ball.position.copy(position);
      ball.rotation.set(spin, spin * 0.693, spin * 0.234);
      if (mouth) ball.position.lerp(mouth, catchBlend * catchBlend * (3 - 2 * catchBlend));
      if (catchBlend < 1 && task.time >= release) {
        const height = ball.position.y - floor;
        const spread = 0.813 + 0.237 * height;
        this.groundSpot.position.set(position.x, 0, position.z);
        this.groundSpot.scale.set(spread, 1, spread);
        items.push(this.groundSpot);
      }
    }
    items.push(ball);
  }
  draw(g: Life, items: Group[], get: Lookup, t: number) {
    this.toss(g, items, get, t);
    const task = g.s.task;
    if (task?.act === 'treat' && task.started) {
      const reach = get(g.human)?.at('palm');
      if (!reach) return;
      const mouth = get(g.s.family[task.who]!)?.at('mouth');
      const u = task.time / task.duration;
      this.treat.position.copy(reach);
      this.treat.position.y += 0.041;
      if (mouth) this.treat.position.lerp(mouth, clamp((u - 0.321) * 3, 0, 1));
      this.treat.rotation.y = g.human.yaw;
      this.treat.scale.setScalar(clamp(3.21 - u * 4.371, 0.002, 1));
      this.crumbs.position.copy(this.treat.position);
      for (const [i, crumb] of this.crumbs.children.entries()) {
        const q = clamp((u - 0.46 - i * 0.026) * 3.94, 0, 1);
        crumb.position.set(
          q * 0.147 * Math.sin(i * 2.613),
          -0.434 * q * q + 0.081 * q,
          q * 0.173 * Math.cos(i * 2.613),
        );
        crumb.scale.setScalar((1 - q) * 0.031);
      }
      items.push(this.treat, this.crumbs);
    }
  }
}
