import { Life, fresh, restore, day, needs } from '../src/life.ts';
import { breeds, pt, seeded } from '../src/town.ts';
import assert from 'node:assert/strict';
const random = seeded(2819),
  pick = (a) => a[Math.floor(random() * a.length)];
let g = new Life(
  fresh(
    'Ola',
    0,
    1,
    [0, 1, 2, 3].map((breed) => ({ name: breeds[breed].dog, breed })),
  ),
);
let ttl = 0,
  issues = 0;
for (let n = 0; n < 1000; n++) {
  if (n % 7 === 0) g = restore(JSON.stringify(g.s));
  if (n % 3 === 0) g.select(pick([0, 1, 2, 3, 4]));
  if (n % 6 === 0) g.travel(Math.floor(random() * 25), random() > 0.5);
  else if (n % 9 === 1) g.walk(pt(random() * 168 - 84, random() * 157 - 84));
  else {
    const act = pick([
      'meal',
      'train',
      'rest',
      'wash',
      'pet',
      'fetch',
      'race',
      'dig',
      'sleep',
      'bark',
      'social',
      'swim',
      'vet',
      'garden',
      'delivery',
      'track',
      'show',
      'work',
      'play',
      'volunteer',
      'treat',
    ]);
    g.begin(act, act === 'play' ? pick([1, 2, 3, 4]) : 0);
  }
  for (let step = 0; step < 5600; step++) {
    if (g.round && random() < 0.12) g.input(Math.floor(random() * 4));
    g.step(1 / 30);
    ttl++;
    if (step % 6 === 0)
      for (const p of g.s.family) {
        if (!g.nav.walkable(p)) {
          issues++;
          if (issues < 4) console.log(n, step, p.name, p.pose, p.x, p.z);
        }
        for (let need of needs) assert.ok(Number.isFinite(p[need]) && p[need] >= 0 && p[need] <= 100);
      }
    if (!g.s.task && g.s.travel < 0 && !g.active.path.length) break;
    if (step >= 5599) throw new Error('task stuck ' + JSON.stringify(g.s.task));
  }
  g.news.length = 0;
}
console.log({ commands: 1000, frames: ttl, collisions: issues, day: day(g.s), bank: g.s.cash });
assert.equal(issues, 0);
