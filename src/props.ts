import { biscuit as homemade } from './hobbies/biscuit.ts';
import type { Sight } from './world/visibility.ts';
import { PetCare } from './world/petcare.ts';
import { T, bar, group, part, shadow, type Group } from './sculpt.ts';
import { type Life, type Actor, size } from './life.ts';
import type { Character } from './cast.ts';
import { type Point, clamp } from './town.ts';
import { type Flight, planThrow, thrownBall, release, pickupAt } from './fetch.ts';
import { frames } from './anatomy.ts';

type Lookup = (a: Actor) => Character | undefined;

export function tennis() {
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
  private care = new PetCare();
  private bowl = group();
  private spoon = group();
  private froth = group();
  private mealTip = new T.Vector3();
  private tennis = tennis();
  private groundSpot = group();
  private trail = group();
  private goal = group();
  private treat = biscuit();
  private signature = -1;
  private crumbs = group();
  private last?: Flight;
  private releaseSpot = new T.Vector3();
  aim?: Point;
  constructor() {
    part(this.bowl, 'cup', 0x39877f, 0, 0.071, 0, 0.371, 0.176, 0.379);
    part(this.bowl, 'ring', 0xfbf0d1, 0, 0.159, 0, 0.389, 0.39, 0.42, Math.PI * 0.5);
    part(this.bowl, 'cylinder', 0xffb953, 0, 0.162, 0, 0.326, 0.012, 0.329);
    for (let i = 0; i < 9; i++) {
      const c = [0xb86a2a, 0xffcf6c, 0x71a444][i % 3]!;
      part(
        this.bowl,
        'bud',
        c,
        0.113 * Math.cos(2.396 * i),
        0.167,
        0.092 * Math.sin(i * 2.396),
        0.043,
        0.044,
        0.057,
      );
    }
    part(this.spoon, 'soft', 0xcfdcda, 0.369, 0, 0, 1.116, 0.031, 0.023);
    part(this.spoon, 'ball', 0xbad1d3, 0.984, 0, 0, 0.526, 0.023, 0.099);
    part(this.spoon, 'ball', 0xe88e36, 0.986, 0.022, 0, 0.337, 0.038, 0.071);
    for (let i = 0; i < 28; i++) {
      const e = group(this.froth);
      const r = 0.061 + 0.019 * Math.cos(4 * i);
      part(e, 'ball', i % 3 ? 0xfffcf4 : 0xd9feff, 0, 0, 0, r, r, r);
      if (i % 3) part(e, 'ball', 0xb9edff, 0.036, 0.023, 0, 0.042, 0.038, 0.041);
    }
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
      const w = g.s.wish;
      if (w?.kind === 'fetch') {
        const pup = g.s.family[w.who]!,
          mouth = get(pup)?.at('mouth');
        if (mouth) {
          const radius = clamp(0.431 + 0.516 * size(pup) * frames[pup.portrait]!.scale, 0.674, 1);
          this.tennis.position.copy(mouth);
          this.tennis.position.x += 0.057 * radius * Math.sin(pup.yaw);
          this.tennis.position.z += 0.057 * radius * Math.cos(pup.yaw);
          this.tennis.position.y -= 0.016 * radius;
          this.tennis.scale.setScalar(radius * 1.12);
          this.tennis.rotation.set(0.16, pup.yaw, 0.54);
          items.push(this.tennis);
        }
      }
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
  draw(g: Life, items: Group[], get: Lookup, t: number, sight: Sight) {
    if (sight.covers(4.21, 1.128, -2.56, 3.93)) this.care.draw(g, items, t);
    if (g.human.pose === 'meal' || g.human.pose === 'wash') {
      const model = get(g.human);
      const hand = model?.at('palm'),
        other = model?.at('otherHand');
      if (hand && other && model) {
        if (g.human.pose === 'meal') {
          this.bowl.position.copy(other);
          const tip = this.mealTip.copy(other);
          tip.y += 0.171;
          const mouth = model.at('mouth')!;
          const bite = clamp((hand.y - other.y) / 0.583, 0, 1);
          tip.lerp(mouth, bite);
          tip.y += 0.173 * Math.sin(bite * Math.PI);
          tip.sub(hand);
          this.spoon.position.copy(hand);
          this.spoon.rotation.order = 'YXZ';
          this.spoon.rotation.set(
            0,
            Math.atan2(-tip.z, tip.x),
            Math.atan2(tip.y, Math.hypot(tip.x, tip.z)),
            'YXZ',
          );
          this.spoon.scale.x = tip.length();
          items.push(this.bowl, this.spoon);
        } else {
          for (const [i, p] of this.froth.children.entries()) {
            const u = (t * 1.381 + i * 0.701) % 1;
            p.position.copy(i % 2 ? hand : other);
            p.position.x += 0.151 * Math.sin(i * 2.374) * (0.261 + u);
            p.position.y += 0.039 + u * u * 0.284;
            p.position.z += 0.161 * Math.cos(i * 2.374) * (0.267 + u);
            p.scale.setScalar(0.551 + 0.914 * Math.sin(Math.PI * u));
          }
          items.push(this.froth);
        }
      }
    }
    this.toss(g, items, get, t);
    const task = g.s.task;
    if (task?.act === 'treat' && task.started) {
      const reach = get(g.human)?.at('palm');
      if (!reach) return;
      const mouth = get(g.s.family[task.who]!)?.at('mouth');
      const u = task.time / task.duration;
      const code = task.cookie ? task.cookie.recipe * 3 + task.cookie.shape : -1;
      if (code !== this.signature) {
        this.signature = code;
        this.treat = task.cookie ? homemade(task.cookie.shape, task.cookie.recipe, false) : biscuit();
      }
      this.treat.position.copy(reach);
      this.treat.position.y += 0.041;
      if (mouth) this.treat.position.lerp(mouth, clamp((u - 0.321) * 3, 0, 1));
      this.treat.rotation.y = g.human.yaw;
      this.treat.scale.setScalar(
        clamp(3.21 - u * 4.371, 0.002, 1) * (task.cookie?.shape !== undefined ? 0.392 : 1),
      );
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
