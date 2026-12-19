import test from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore, stage, mood, day, needs } from '../src/life.ts';
import {
  places,
  breeds,
  pt,
  walkable,
  route,
  distance,
  line,
  fixtures,
  seeded,
  nearest,
} from '../src/town.ts';
import { trail } from '../src/trail.ts';
const start = (...ids) =>
  new Life(
    fresh(
      'Ola',
      0,
      0,
      (ids.length ? ids : [0]).map((breed) => ({ name: breeds[breed].dog, breed })),
    ),
  );
function until(game, done, maxSeconds = 50) {
  for (let tick = 0; tick < maxSeconds * 60; tick++) {
    if (done()) return;
    game.step(1 / 60);
  }
  assert.fail('Timed out while playing ' + game.s.task?.act);
}
function act(game, key, other) {
  assert.ok(game.begin(key, other), key);
  until(game, () => game.s.task === null);
}
function race(game, hits = 3) {
  assert.ok(game.begin('race'));
  until(game, () => game.round);
  for (let i = 0; i < 3; i++) {
    until(game, () => game.round.index === i && game.beat >= 0.58);
    if (i < hits) game.input();
    until(game, () => game.beat >= 0.75);
    const hurdle = fixtures.filter((f) => f.type === 'hurdle')[i];
    assert.ok(Math.abs(game.pup.x - hurdle.x) < 0.07);
    if (i < hits) assert.ok(Math.abs(game.round.jump - 0.325) < 0.06);
  }
  until(game, () => !game.round);
}
test('all pairs of districts and 300 seeded destinations have a collision-free route', () => {
  const points = places.map((q) => q.p);
  const random = seeded(1919);
  const any = () => nearest(pt(random() * 168 - 84, random() * 157 - 84));
  for (const [a, b] of [
    ...points.flatMap((x) => points.map((y) => [x, y])),
    ...Array.from({ length: 300 }, () => [any(), any()]),
  ]) {
    let last = a;
    for (const p of route(a, b)) {
      assert.ok(walkable(p) && line(last, p));
      last = p;
    }
    assert.ok(distance(last, b) < 0.01);
  }
});
test('person and four distinct dogs, control, follower spacing and manual travel', () => {
  const g = start(0, 1, 2, 3);
  assert.equal(g.s.family.length, 5);
  assert.equal(new Set(g.s.family.map((a) => a.portrait)).size, 5);
  assert.ok(g.speedOf(g.s.family[3]) > g.speedOf(g.s.family[1]));
  for (const i of [1, 2, 3, 4, 0]) {
    g.select(i);
    assert.equal(g.active, g.s.family[i]);
  }
  assert.equal(g.pup.portrait, 3);
  g.travel(0);
  until(g, () => g.s.travel === -1);
  assert.equal(g.here, 0);
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    g.travel(i, true);
    for (let n = 0; n < 60; n++) g.step(1 / 60);
    assert.equal(g.here, i);
    for (const a of g.s.family) assert.ok(walkable(a));
  }
  assert.equal(g.s.visited.length, 9);
});
test('daily work and milestones pay once, consumption is per dog and jealousy wears off', () => {
  const g = start(0, 1);
  const balance = g.s.cash;
  act(g, 'garden');
  act(g, 'garden');
  assert.equal(g.s.cash, balance + 16 * 2 + 40);
  assert.equal(g.s.daily, 1);
  g.s.family[2].joy = 30;
  act(g, 'pet');
  assert.ok(g.pup.bond > 15);
  assert.equal(mood(g.s.family[2])[0], 'heart');
  act(g, 'pet');
  assert.equal(g.s.cash, balance + 16 * 2 + 40 + 20);
  g.select(2);
  act(g, 'meal');
  assert.equal(g.pup.jealous, 0);
  assert.equal(g.s.food, 9);
  assert.equal(g.pup.food, 100);
  act(g, 'treat');
  assert.equal(g.s.snacks, 3);
});
test('a puppy can become a senior, get treated, stay in the family and keep learning', () => {
  const g = start(6);
  assert.equal(stage(g.pup), 0);
  g.pup.clean = 4;
  for (let d = 0; d < 22; d++) {
    act(g, 'sleep');
    assert.equal(stage(g.pup), d < 2 ? 0 : d < 17 ? 1 : 2);
  }
  assert.equal(g.s.family.length, 2);
  assert.equal(day(g.s), 23);
  assert.ok(g.pup.sick);
  assert.equal(g.begin('race'), false);
  act(g, 'vet');
  assert.equal(g.pup.sick, false);
  act(g, 'train');
  assert.equal(g.pup.skill, 2);
});
test('friends are personal and friendship rewards cannot be collected twice', () => {
  const g = start(2, 3);
  g.travel(1, true);
  for (let i = 0; i < 4; i++) act(g, 'social', 4);
  assert.equal(g.human.friends.Toffi, 80);
  assert.equal(g.s.count.friend, 1);
  g.select(1);
  assert.equal(g.active.friends.Toffi, undefined);
  assert.ok(g.human.memories.some((m) => m.what === 'friend'));
});
test('adoption, earnings, furniture invalid overlaps and resale', () => {
  const g = start(0);
  assert.equal(g.adopt('Figa', 2), false);
  g.travel(6, true);
  act(g, 'volunteer');
  assert.equal(g.s.food, 14);
  assert.ok(g.adopt('Figa', 2));
  assert.equal(g.pup.name, 'Figa');
  assert.equal(g.s.awards.filter((k) => k === 'family2').length, 1);
  const p = { kind: 3, rot: 1, tint: 0, x: 0, z: 2 };
  const a = g.s.cash;
  assert.equal(g.place({ ...p, x: 22 }), false);
  assert.ok(g.place(p));
  assert.equal(g.place(p), false);
  assert.equal(g.s.cash, a);
  assert.ok(g.place({ ...p, x: 1 }, 0));
  g.sell(0);
  assert.equal(g.s.cash, a + 21);
  g.s.cash = 0;
  assert.equal(g.adopt('Nuka', 0), false);
  g.travel(7, true);
  const afterVisit = g.s.cash;
  assert.equal(afterVisit, 35);
  act(g, 'work');
  assert.equal(g.s.cash, afterVisit + 52);
});
test('parcel assignment and delivery require reaching the destination', () => {
  const g = start(1);
  act(g, 'delivery');
  assert.ok(g.s.delivery >= 0);
  assert.equal(g.begin('delivery'), false);
  g.travel(g.s.delivery, true);
  act(g, 'delivery');
  assert.equal(g.s.delivery, -1);
  assert.equal(g.s.snacks, 6);
});
test('scent skill, a recalled game and all twelve chapters of the Golden Paw Trail', () => {
  let g = start(1, 0, 2, 3);
  g.select(1);
  assert.equal(g.begin('hunt'), false);
  for (const [i, c] of trail.entries()) {
    assert.equal(g.s.chapter, i);
    g.travel(c.place, true);
    if (c.spot) {
      assert.ok(walkable(c.spot));
      g.walk(c.spot);
      until(g, () => !g.active.path.length);
      assert.ok(distance(g.active, c.spot) < 0.1);
      act(g, 'hunt');
    } else if (c.act === 'track') {
      assert.ok(g.begin('track'));
      until(g, () => g.round);
      g.input();
      assert.equal(g.round.index, 0);
      until(g, () => !g.reveal);
      for (const v of g.round.pattern.slice()) g.input(v);
    } else if (c.act === 'race') {
      race(g, 1);
      assert.equal(g.s.chapter, i);
      race(g);
    } else act(g, c.act);
    assert.equal(g.s.chapter, i + 1);
    if (c.prize) assert.equal(g.pup.accessory, c.prize);
    g = restore(JSON.stringify(g.s));
    assert.ok(g);
  }
  assert.equal(g.story, undefined);
  assert.equal(g.s.count.trophy, 1);
  assert.equal(g.pup.accessory, 3);
  assert.ok(g.pup.nose >= 6);
});
test('cancelled and resumed activities never grant duplicate prizes', () => {
  const g = start();
  g.travel(2, true);
  assert.ok(g.begin('race'));
  until(g, () => g.round);
  const h = restore(JSON.stringify(g.s));
  assert.equal(h.round, null);
  assert.equal(h.s.task, null);
  assert.equal(h.s.count.race, undefined);
  act(h, 'pet');
  assert.ok(h.begin('fetch'));
  until(h, () => h.pathBall);
  const resumed = restore(JSON.stringify(h.s));
  assert.ok(resumed.pathBall);
  until(resumed, () => !resumed.s.task);
  assert.equal(resumed.s.count.fetch, 1);
  for (const key of needs) assert.ok(resumed.pup[key] >= 0 && resumed.pup[key] <= 100);
  for (const raw of [null, '', '{', '{}', '{"version":1,"family":[]}']) assert.equal(restore(raw), null);
});
test('temperament changes the same dog, and siblings keep a mutual friendship', () => {
  const g = start(0, 1, 7);
  g.select(1);
  g.pup.trait = 0;
  act(g, 'pet');
  assert.equal(g.pup.bond, 28);
  assert.equal(g.begin('play', 1), false);
  g.pup.trait = 3;
  g.s.family[2].jealous = 32;
  for (let n = 0; n < 3; n++) act(g, 'play', 2);
  const saved = restore(JSON.stringify(g.s));
  assert.equal(saved.pup.pack[2], 75);
  assert.equal(saved.s.family[2].pack[1], 75);
  assert.equal(saved.s.family[2].jealous, 0);
  assert.equal(saved.s.family[3].pack[2], undefined);
  assert.equal(saved.pup.trait, 3);
});
test('new furniture blocks routes, leaves essential fixtures accessible and refunds on resale', () => {
  const g = start(1);
  const p = { kind: 4, rot: 1, tint: 0, x: 0, z: 2.5 };
  assert.equal(g.canPlace({ ...p, x: 2.62, z: -2.79 }), false);
  assert.ok(g.place(p));
  assert.equal(g.nav.walkable(p), false);
  g.walk(pt(0.1, 6));
  until(g, () => {
    assert.ok(g.nav.walkable(g.active));
    return g.active.path.length === 0;
  });
  assert.ok(distance(g.active, pt(0.1, 6)) < 0.01);
  const h = restore(JSON.stringify(g.s));
  assert.equal(h.nav.walkable(p), false);
  h.sell(0);
  assert.equal(h.nav.walkable(p), true);
});
test('the player controls a throw and an unattended throw also returns the ball', () => {
  const g = start(4);
  g.select(1);
  g.travel(0, true);
  assert.ok(g.begin('fetch'));
  until(g, () => g.aiming);
  const h = restore(JSON.stringify(g.s));
  assert.ok(h.aiming);
  h.throwBall(pt(-23, -26));
  assert.deepEqual(h.pathBall, pt(-23, -26));
  until(h, () => !h.s.task);
  act(h, 'fetch');
  assert.equal(h.pup.speed, 2);
});
test('autonomous dogs seek food and a bed and never consume negative inventory', () => {
  const g = start(2, 3);
  g.s.food = 1;
  g.s.family[1].food = 12;
  g.s.family[2].food = 11;
  until(g, () => g.s.family.some((a) => a.pose === 'meal'));
  until(g, () => g.s.family.some((a) => a.food > 90));
  assert.equal(g.s.food, 0);
  g.s.family[2].energy = 10;
  until(g, () => g.s.family[2].pose === 'rest');
  until(g, () => g.s.family[2].energy >= 90);
  assert.equal(g.s.food, 0);
});
test('park trick shows time out, reward six correct moves and remember a personal best', () => {
  const g = start(3, 0);
  g.travel(1, true);
  assert.equal(g.begin('show'), false);
  act(g, 'train');
  act(g, 'show');
  assert.equal(g.pup.bestShow, 0);
  assert.ok(g.begin('show'));
  until(g, () => g.round);
  for (let i = 0; i < 6; i++) {
    const cue = g.round.pattern[i];
    g.input(cue);
    g.input(cue);
    assert.equal(g.round.hits, i + 1);
    assert.equal(g.pup.trick, cue);
    until(g, () => !g.round || g.round.index > i);
  }
  assert.equal(g.s.count.ribbon, 1);
  assert.equal(g.pup.bestShow, 6);
  assert.equal(g.pup.trick, undefined);
  assert.equal(g.s.family[2].bestShow, undefined);
});
test('Fetch respects the aiming preview, stops at the toy and survives a reload during pickup and return', () => {
  for (const id of [0, 1, 2, 3, 7]) {
    let g = start(id);
    g.travel(1, true);
    g.select(1);
    assert.ok(g.begin('fetch'));
    until(g, () => g.aiming);
    const spot = pt(g.pup.x + 4.41, g.pup.z + 0.36);
    const anticipated = g.aim(spot);
    g.throwBall(spot);
    assert.deepEqual(g.pathBall, anticipated);
    assert.ok(g.nav.walkable(g.pathBall));
    assert.ok(g.nav.line(g.pup, g.pathBall));
    const original = pt(g.pup.x, g.pup.z);
    until(g, () => g.pup.pose === 'sniff');
    assert.ok(!g.pup.carrying);
    g = restore(JSON.stringify(g.s));
    until(g, () => g.pup.carrying);
    assert.ok(distance(g.pup, anticipated) < 1.53);
    g = restore(JSON.stringify(g.s));
    until(g, () => !g.s.task);
    assert.ok(!g.pup.carrying);
    assert.ok(distance(g.pup, original) < 0.01);
    assert.equal(g.s.count.fetch, 1);
  }
});
test('Cancelling a retrieval on the way home releases the toy and pays no reward', () => {
  const g = start(3);
  g.begin('fetch');
  until(g, () => g.pup.carrying);
  g.cancel();
  assert.equal(g.s.task, null);
  assert.equal(g.pathBall, null);
  assert.ok(!g.pup.carrying);
  assert.ok(!g.s.count.fetch);
});
