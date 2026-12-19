import test from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore, size } from '../src/life.ts';
import { breeds, pt, distance } from '../src/town.ts';
import { foodDish, approachBowl, mealHeight } from '../src/home.ts';
import { canine } from '../src/models/canine.ts';

function home(...ids) {
  return new Life(
    fresh(
      'Ola',
      0,
      0,
      ids.map((breed) => ({ name: 'Pup ' + breed, breed })),
    ),
  );
}
function run(g, done, seconds = 15) {
  for (let i = 0; i < 60 * seconds; i++) {
    if (done()) return;
    g.step(1 / 60);
  }
  assert.fail('Timed out waiting for ' + (g.s.task?.act ?? 'routine'));
}
test('Every size of dog ends the approach with its jaws at the serving, feet at rest', () => {
  for (const id of breeds.keys())
    for (const age of [2, 6, 19]) {
      const g = home(id);
      g.select(1);
      const a = g.active;
      a.age = age;
      const rig = canine(a, 0.52);
      g.begin('meal');
      run(g, () => g.s.task.started);
      assert.ok(distance(a, approachBowl(id, size(a))) < 0.003);
      assert.equal(a.move, 0);
      for (let i = 0; i < 32; i++) {
        rig.pose(1 + i / 19);
        const mouth = rig.at('mouth');
        assert.ok(
          distance(mouth, foodDish) < 0.245,
          'breed ' + id + ' age ' + age + ' mouth distance ' + distance(mouth, foodDish),
        );
        assert.ok(Math.abs(mouth.y - mealHeight) < 0.074);
      }
      rig.dispose();
    }
});

test('Three hungry dogs share the same bowl, with one player joining mid-meal and saving', () => {
  let g = home(1, 2, 3);
  g.s.food = 3;
  for (const a of g.s.family.slice(1)) a.food = 8;
  run(g, () => g.s.family[1].pose === 'meal');
  g.select(2);
  assert.ok(g.begin('meal'));
  assert.ok(g.s.task.waitingForBowl);
  g = restore(JSON.stringify(g.s));
  assert.ok(g.s.task.waitingForBowl);
  const served = [];
  run(
    g,
    () => {
      const now = g.s.family.slice(1).filter((a) => a.pose === 'meal');
      assert.ok(now.length <= 1);
      if (now.length && !served.includes(now[0].portrait)) served.push(now[0].portrait);
      return g.s.family.slice(1).every((a) => a.food > 90);
    },
    25,
  );
  assert.deepEqual(served, [1, 2, 3]);
  assert.equal(g.s.food, 0);
});

test('A paired interaction releases both strides when the second participant arrives', () => {
  const g = home(0, 1);
  g.walk(pt(0.8, 2));
  g.step(0.044);
  g.begin('train');
  run(g, () => g.s.task.started);
  assert.equal(g.pup.move, 0);
  assert.equal(g.human.move, 0);
});
test('Four dogs sleep on separate spots, a human takes the sofa and every approach stays walkable', () => {
  let g = home(0, 1, 2, 3);
  assert.ok(g.begin('sleep'));
  run(g, () => g.s.task.started);
  assert.equal(g.human.rest.item.type, 'sofa');
  assert.equal(g.pup.rest.item.type, 'cushion');
  const spots = g.s.family.map((a) => a.rest.seat);
  for (const [i, a] of g.s.family.entries()) {
    assert.equal(a.pose, 'sleep');
    assert.ok(g.nav.walkable(a));
    assert.equal(a.move, 0);
    for (const seat of spots.slice(i + 1)) assert.ok(distance(seat, a.rest.seat) > 1.235);
  }
  g = restore(JSON.stringify(g.s));
  run(g, () => !g.s.task);
  assert.equal(g.s.minutes % 1440, 450);
  assert.ok(g.s.family.every((a) => a.energy === 100 && !a.rest));
});

test('Rotated chairs and dog beds face their approach. Selling the occupied chair wakes the sitter', () => {
  for (const rot of [0, 1, 2, 3]) {
    for (const kind of [4, 2]) {
      const g = home(2);
      const f = { kind, rot, tint: 1, x: -2.34, z: 6.492 };
      assert.ok(g.place(f));
      if (kind === 2) g.select(1);
      g.begin('rest', -1, f);
      run(g, () => g.s.task.started);
      const a = g.active;
      assert.equal(a.rest.item.type, kind === 4 ? 'chair' : 'cushion');
      assert.ok(g.nav.walkable(a));
      const angle = (Math.PI * rot) / 2;
      assert.ok((a.x - f.x) * Math.sin(angle) + (a.z - f.z) * Math.cos(angle) > 0.3);
      assert.ok(distance(a.rest.seat, f) < 0.461);
      g.sell(0);
      assert.ok(!a.rest);
      assert.equal(a.pose, 'idle');
      assert.equal(g.s.task, null);
    }
  }
});

test('Washing waits for both family members and leaves the landing area clear', () => {
  let g = home(1, 2, 3, 7);
  g.select(1);
  g.begin('wash');
  run(g, () => g.s.task.started);
  assert.equal(g.human.pose, 'wash');
  assert.ok(distance(g.pup, g.human) > 1.181);
  const x = g.pup.x,
    z = g.pup.z;
  run(g, () => g.s.task.time > 1.3);
  g = restore(JSON.stringify(g.s));
  run(g, () => g.s.task.time > 4);
  for (const pal of g.s.family.slice(2)) {
    assert.ok(pal.watching);
    assert.ok(distance(pal, pt(x, z)) > 1.33);
  }
  run(g, () => !g.s.task);
  assert.ok(g.s.family.every((p) => !p.watching));
  assert.equal(g.pup.clean, 100);
  assert.ok(g.pup.wet > 20);
});
test('Watering the garden keeps the six most recent plantings on disk', () => {
  let g = home(3);
  for (let i = 0; i < 8; i++) {
    assert.ok(g.begin('garden'));
    run(g, () => !g.s.task);
    g = restore(JSON.stringify(g.s));
    assert.equal(g.s.planted.length, Math.min(6, i + 1));
    assert.equal(g.s.planted.at(-1), g.s.minutes);
    assert.equal(g.s.count.garden, i + 1);
  }
});
