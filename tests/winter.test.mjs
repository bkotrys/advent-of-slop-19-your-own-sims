import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { openSled, runAction, steerSled, routes, tracks, road, slope, tangent } from '../src/winter/run.ts';
const family = (size = 4) =>
  new Life(
    fresh(
      'Lena',
      1,
      3,
      Array.from({ length: size }, (_, breed) => ({ breed, name: 'Dog ' + breed })),
    ),
  );
function start(route = 0, size = 4) {
  const g = family(size);
  g.travel(9, true);
  assert.ok(openSled(g));
  assert.ok(runAction(g, 'course', route));
  return g;
}
function step(g, seconds, x = 0, z = 0) {
  for (let k = 0; k < Math.round(50 * seconds); k++) g.step(0.02, { x, z });
}
const reload = (g) => restore(JSON.stringify(g.s));
test('A sled run only starts at Wolf Peak and leaves the family at the same place', () => {
  const g = family();
  assert.equal(openSled(g), false);
  g.travel(9, true);
  const positions = g.s.family.map((a) => [a.x, a.z]);
  assert.ok(openSled(g));
  assert.equal(openSled(g), false);
  assert.equal(g.round.kind, 'sled');
  assert.ok(runAction(g, 'go'));
  step(g, 2, 1);
  g.cancel();
  assert.equal(g.s.sled, undefined);
  assert.equal(g.round, null);
  assert.deepEqual(
    g.s.family.map((a) => [a.x, a.z]),
    positions,
  );
  assert.equal(g.s.snowCup, undefined);
  assert.ok(openSled(g));
});
test('Every trail is continuous with reachable gates, distinct daylight and a clear run-out', () => {
  for (const [i, course] of routes.entries()) {
    assert.equal(tracks[i].length, course.count);
    for (const gate of tracks[i]) {
      assert.ok(Math.abs(gate.lane) + course.width < 5.68);
      assert.ok(gate.at > 0 && gate.at < course.length - 8);
    }
    for (let d = -10; d < course.length + 10; d += 0.5) {
      assert.ok(Math.abs(road(d, i)) < 14);
      assert.ok(Math.abs(tangent(d, i)) < 0.7);
      assert.ok(Math.abs(slope(d + 0.5, i) - slope(d - 0.5, i)) < 0.17);
    }
  }
});
test('Touch overrides assistance, the arrow keys override touch, and braking replenishes stamina', () => {
  const g = start();
  runAction(g, 'assist');
  runAction(g, 'go');
  const s = g.s.sled;
  step(g, 1.5);
  runAction(g, 'go');
  assert.ok(s.rush > 0);
  const value = s.stamina;
  assert.ok(!runAction(g, 'go'));
  assert.equal(value, s.stamina);
  steerSled(s, 0.84);
  step(g, 0.9);
  assert.equal(s.autopilot, false);
  assert.ok(s.offset > 3);
  assert.ok(s.tail < s.offset + 0.5);
  step(g, 0.831, -1);
  assert.equal(s.target, undefined);
  assert.ok(s.side < 0);
  step(g, 0.4);
  const before = s.speed;
  step(g, 0.86, 0, 1);
  assert.ok(s.speed < before);
  assert.ok(s.stamina > value);
});
test('Runs can be paused and restored without advancing distance or losing progress', () => {
  let g = start(2, 1);
  runAction(g, 'go');
  step(g, 4);
  assert.ok(g.s.sled.meters > 25 && g.s.sled.passed > 0);
  runAction(g, 'camera');
  runAction(g, 'pause');
  const state = structuredClone(g.s.sled);
  g = reload(g);
  assert.equal(g.round.kind, 'sled');
  step(g, 4);
  assert.deepEqual(g.s.sled, state);
  assert.equal(runAction(g, 'course', 1), false);
  runAction(g, 'go');
  step(g, 2);
  assert.ok(g.s.sled.meters > state.meters);
  g.s.sled.results = [];
  g = reload(g);
  assert.equal(g.round, null);
  assert.equal(g.s.sled, undefined);
});
test('The pack can guide all three tracks and earn a single pompom hat, with records kept on replay', () => {
  let g = start(0, 3);
  runAction(g, 'assist');
  const initial = g.s.cash;
  let earnings = 0;
  for (let i = 0; i < routes.length; i++) {
    assert.equal(g.s.sled.route, i);
    runAction(g, 'go');
    for (let k = 0; k < 70 && g.s.sled.phase === 'ride'; k++) {
      if (k % 3 === 0) runAction(g, 'go');
      step(g, 1);
    }
    const s = g.s.sled,
      record = g.s.snowCup[i];
    earnings += s.coins;
    assert.equal(s.phase, 'score');
    assert.equal(s.stars, 3);
    assert.equal(s.hit, routes[i].count);
    assert.equal(record.best, s.score);
    assert.equal(record.time, s.time);
    assert.equal(record.name, g.pup.name);
    assert.equal(record.rides, 1);
    assert.ok(record.best > 0);
    assert.equal(g.s.cash, initial + earnings);
    assert.ok(g.s.family.every((a) => a.memories[0].what === 'sled'));
    assert.equal(!!s.victory, i === 0);
    g = reload(g);
    step(g, 2);
    assert.equal(g.s.cash, initial + earnings);
    assert.equal(g.s.sled.phase, 'score');
    runAction(g, 'go');
  }
  assert.deepEqual(g.s.wardrobe, [6]);
  assert.equal(g.s.count.sled, 3);
  const old = g.s.snowCup[0].best;
  runAction(g, 'go');
  step(g, 1);
  steerSled(g.s.sled, 1);
  step(g, 85);
  assert.equal(g.s.sled.phase, 'score');
  assert.equal(g.s.sled.stars, 1);
  assert.equal(g.s.snowCup[0].best, old);
  assert.equal(g.s.snowCup[0].rides, 2);
  assert.equal(g.s.snowCup[0].stars, 3);
});
test('An interrupted save with missing podium information or an invalid camera returns safely to Wolf Peak', () => {
  const g = start(1);
  g.s.sled.phase = 'score';
  assert.equal(reload(g).s.sled, undefined);
  g.s.sled.phase = 'ready';
  g.s.sled.camera = 4;
  const loaded = reload(g);
  assert.equal(loaded.here, 9);
  assert.equal(loaded.round, null);
  assert.equal(openSled(loaded), true);
});
