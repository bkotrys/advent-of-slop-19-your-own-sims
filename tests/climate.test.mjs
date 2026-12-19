import test from 'node:test';
import assert from 'node:assert/strict';
import { skyAt, underCover, rainCoat } from '../src/climate.ts';
import { fresh, Life } from '../src/life.ts';
import { fixtures } from '../src/town.ts';
const young = () => new Life(fresh('Pat', 1, 0, [{ breed: 0, name: 'Taro' }]));
test('The shadow crosses the lawn, the lamps light up, and night has no seam at midnight', () => {
  assert.ok(skyAt(480).x < 0);
  assert.ok(skyAt(1020).x > 0);
  assert.equal(skyAt(660).lamps, 0);
  assert.equal(skyAt(1321).lamps, 1);
  for (let m = 1440; m < 1440 * 8; m += 1440) {
    const before = skyAt(m - 0.001),
      after = skyAt(m);
    for (const key of ['day', 'twilight', 'shower', 'cloud', 'wind', 'x', 'z', 'lamps']) {
      assert.ok(Math.abs(before[key] - after[key]) < 0.0001, key);
    }
  }
});
test('A night ends on the right morning and uses the new forecast', () => {
  assert.equal(skyAt(60, 1).hour, 7.5);
  assert.equal(skyAt(60, 1).date, 1);
  assert.equal(skyAt(449.93, 1).date, 1);
  assert.equal(skyAt(450, 1).date, 2);
  const morning = skyAt(2800, 1);
  assert.equal(morning.hour, 7.5);
  assert.equal(morning.date, 3);
  assert.equal(morning.shower, 1);
  const g = young();
  g.begin('sleep');
  for (let i = 0; i < 2200 && !g.s.task?.started; i++) g.step(0.025);
  assert.equal(g.s.task?.started, true);
  g.s.minutes = 449.93;
  for (let i = 0; i < 250 && g.s.task; i++) g.step(0.025);
  assert.equal(g.s.minutes, 450);
});
test('A dog gets wet only outside shelter, shakes once on return and gradually dries', () => {
  for (const b of fixtures.filter((f) => f.type === 'cafeTable')) assert.equal(underCover(b), true);
  assert.equal(underCover({ x: 0, z: 30.15 }), false);
  const a = { pose: 'walk', x: 0, z: 2 };
  for (let i = 0; i < 16; i++) assert.equal(rainCoat(a, true, 0.1), false);
  assert.equal(a.wet, undefined);
  a.z = 9;
  for (let i = 0; i < 124; i++) rainCoat(a, true, 0.1);
  assert.equal(a.wet, 20);
  assert.ok(a.drenched);
  a.z = 2;
  rainCoat(a, true, 0.1);
  assert.equal(a.shake, 1.42);
  for (let i = 0; i < 70; i++) rainCoat(a, true, 0.1);
  assert.equal(a.shake, 0);
  assert.ok(a.wet > 10);
  for (let i = 0; i < 164; i++) rainCoat(a, false, 0.1);
  assert.equal(a.wet, 0);
});
test('Rain no longer dirties dogs resting indoors', () => {
  const atDate = (n) => {
    const g = young();
    g.s.minutes += n * 1440;
    g.pup.auto = 100;
    for (let i = 0; i < 100; i++) g.step(0.04);
    return g.pup;
  };
  const sun = atDate(0),
    storm = atDate(2);
  assert.equal(storm.clean, sun.clean);
  assert.equal(storm.wet, undefined);
});
