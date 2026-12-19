import test from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { breeds, pt, distance } from '../src/town.ts';
import { pool, enter, guide, chooseTarget, comeBack, advanceSwim } from '../src/swim.ts';
import { jumpHeight, positionInWater } from '../src/world/lake.ts';
import { surface } from '../src/world/water.ts';
import { canine } from '../src/models/canine.ts';

function play(g, condition, seconds = 28) {
  for (let n = 0; n < seconds * 60; n++) {
    if (condition()) return;
    g.step(1 / 60);
  }
  assert.fail('Lake timeout ' + JSON.stringify(g.dip));
}
function start(breed = 0, n = 0) {
  const g = new Life(fresh('Ola', 0, 1, [{ breed, name: breeds[breed].dog }]));
  g.s.count.swim = n;
  g.travel(8, true);
  assert.ok(g.begin('swim'));
  play(g, () => g.dip);
  return g;
}
test('A swimmer can collect each duckling by hand and reload mid-route with no duplicate payment', () => {
  let g = start();
  const cash = g.s.cash;
  const speed = g.pup.speed;
  for (const i of [1, 0, 2]) {
    chooseTarget(g.dip, g.dip.ducks[i]);
    play(g, () => g.dip.following.includes(i));
    assert.equal(g.s.cash, cash);
    g = restore(JSON.stringify(g.s));
    assert.equal(g.round.kind, 'swim');
    assert.ok(g.dip.following.includes(i));
    assert.equal(g.round.hits, g.dip.following.length);
  }
  chooseTarget(g.dip, g.dip.mum);
  play(g, () => g.dip.delivered);
  g = restore(JSON.stringify(g.s));
  play(g, () => !g.round);
  assert.equal(g.s.count.swim, 1);
  assert.equal(g.s.count.ducklings, 1);
  assert.equal(g.s.cash, cash + 32);
  assert.equal(g.s.lastReunion, 1);
  assert.ok(g.pup.wet > 30 && g.pup.shake > 1);
  assert.ok(distance(g.human, g.pup) > 1.63);
  assert.equal(g.pup.speed, speed + 1);
  assert.ok(distance(g.pup, pool.deck) < 0.073);
  assert.ok(g.nav.walkable(g.pup));
  g = restore(JSON.stringify(g.s));
  for (let i = 0; i < 80; i++) g.step(1 / 30);
  assert.equal(g.dip, undefined);
  assert.equal(g.s.count.ducklings, 1);
  assert.equal(g.s.cash, cash + 32);
});
test('Route guidance finds the whole family for all six starting layouts and all eight breeds', () => {
  for (const [i, b] of breeds.entries()) {
    for (let n = 0; n < 6; n++) {
      const g = start(i, n);
      const cash = g.s.cash;
      guide(g.dip);
      play(g, () => !g.round, 20);
      assert.equal(g.s.count.swim, n + 1);
      assert.equal(g.s.count.ducklings, 1);
      assert.equal(g.s.cash - cash, b.likes === 'swim' ? 26 : 18);
    }
  }
});
test('Arrow steering stays inside the lake, interrupts help and works after an old save', () => {
  let g = start();
  delete g.s.task.dip;
  g = restore(JSON.stringify(g.s));
  play(g, () => g.dip.phase === 'swim');
  guide(g.dip);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      for (let i = 0; i < 300; i++) {
        g.step(1 / 45, pt(x, z));
        const d = g.dip;
        assert.ok(!d.assisted);
        assert.equal(d.chase, undefined);
        assert.ok(d.x >= pool.minX && d.x <= pool.maxX);
        assert.ok(d.z >= pool.minZ && d.z <= pool.maxZ);
      }
      assert.ok(distance(g.dip, pt(x > 0 ? pool.maxX : pool.minX, z > 0 ? pool.maxZ : pool.minZ)) < 0.047);
    }
  comeBack(g.dip);
  play(g, () => !g.round);
  assert.equal(g.s.count.swim, 1);
  assert.equal(g.s.count.ducklings, undefined);
});
test('Early return and idle swimming finish a bath, while cancelling it never grants prizes', () => {
  let g = start();
  guide(g.dip);
  comeBack(g.dip);
  guide(g.dip);
  play(g, () => !g.round, 3);
  assert.equal(g.s.count.swim, 1);
  assert.equal(g.s.count.ducklings, undefined);
  g = start();
  play(g, () => !g.round, 16);
  assert.equal(g.s.count.swim, 1);
  assert.equal(g.s.count.ducklings, undefined);
  g = start();
  guide(g.dip);
  play(g, () => g.dip.delivered);
  g.cancel();
  assert.equal(g.s.count.swim, 0);
  assert.equal(g.s.count.ducklings, undefined);
  assert.ok(g.nav.walkable(g.pup));
});
test('Muzzles stay above water even for the smallest puppies and the oldest dogs', () => {
  for (const [i, b] of breeds.entries())
    for (const startAge of [0, 6, 20]) {
      const a = fresh('Jan', 1, 1, [{ name: b.dog, breed: i, startAge }]).family[1];
      const model = canine(a, 0.59);
      const d = enter(0);
      a.pose = 'swim';
      guide(d);
      for (let k = 0; k < 380; k++) {
        advanceSwim(d, 1 / 60, 3.54);
        a.yaw = d.yaw;
        model.pose(d.elapsed, jumpHeight(d));
        positionInWater(d, model.root, i);
        if (d.phase === 'swim') {
          const y = model.at('mouth').y;
          assert.ok(y > surface + 0.052, b.dog + ' at ' + startAge + ' mouth at ' + y);
        }
      }
      model.dispose();
    }
});
