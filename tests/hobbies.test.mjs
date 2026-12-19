import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { atHome, craft, hobbyKey, touchHobby } from '../src/hobbies/play.ts';
import {
  actionFor,
  ripe,
  watered,
  cottageGarden,
  soil,
  bedAt,
  plants,
  flowers,
  plotProgress,
} from '../src/hobbies/garden.ts';
const family = (breed = 0) => new Life(fresh('Ola', 0, 1, [{ breed, name: 'Tobi' }]));
const reload = (g) => restore(JSON.stringify(g.s));
const advance = (g, seconds = 1.36) => {
  for (let k = 0; k < seconds * 50; k++) g.step(0.02);
};
function tap(g, key = 'use', n = -1) {
  assert.ok(craft(g, key, n), key + ' ' + n);
  advance(g);
}
test('Both rows of the kitchen garden can be planted, watered, helped and harvested by touch and keyboard', () => {
  let g = family();
  assert.ok(atHome(g, 'garden'));
  assert.equal(plotProgress(g), 2);
  assert.equal(hobbyKey(g, 'enter'), 'use');
  assert.equal(hobbyKey(g, 'arrowup'), 'slot/4');
  assert.ok(touchHobby(g, soil(0)));
  advance(g);
  tap(g, 'bed', 1);
  tap(g, 'bed', 3);
  advance(g, 14);
  tap(g, 'bed', 3);
  for (let i = 0; i < 6; i++) {
    assert.equal(bedAt(soil(i)), i);
    assert.equal(hobbyKey(g, String(i + 1)), 'slot/' + i);
    tap(g, 'choice', i);
    const stock = g.s.patch.basket[i];
    tap(g, 'bed', i);
    let b = g.s.patch.beds[i];
    assert.equal(b.crop, i);
    assert.equal(actionFor(b, g.s.minutes), 'water');
    assert.ok(craft(g, 'use'));
    g = reload(g);
    assert.equal(g.round.kind, 'home');
    assert.equal(g.s.patch.work.tool, 'water');
    advance(g);
    tap(g);
    g = reload(g);
    b = g.s.patch.beds[i];
    assert.ok(b.helped);
    advance(g, 10);
    assert.equal(ripe(b, g.s.minutes), 1);
    tap(g);
    assert.equal(g.s.patch.basket[i], stock + 2);
    assert.equal(g.s.patch.beds[i], null);
  }
  assert.equal(g.s.count.helper, 6);
  assert.equal(g.s.count.harvest, 9);
  assert.equal(g.s.planted.length, 6);
  assert.equal(g.s.daily, 1);
  assert.ok(g.pup.memories.some((m) => m.what === 'harvest'));
  assert.ok(!touchHobby(g, { x: -2, z: 0 }));
  assert.ok(!craft(g, 'choice', 7));
});
test('Dry beds persist until watered. Rain starts growth during a night away from home', () => {
  const g = family();
  atHome(g, 'garden');
  tap(g, 'choice', 4);
  tap(g, 'bed', 5);
  g.cancel();
  const b = g.s.patch.beds[5];
  g.travel(3, true);
  assert.ok(!atHome(g, 'garden'));
  g.addTime(1440);
  assert.equal(watered(b, g.s.minutes), undefined);
  assert.equal(ripe(b, g.s.minutes), 0);
  g.addTime(1440);
  assert.equal(watered(b, g.s.minutes), 2880);
  assert.equal(ripe(b, g.s.minutes), 1);
  const h = reload(g);
  h.travel(4, true);
  atHome(h, 'garden');
  const start = h.s.cash;
  tap(h, 'bed', 5);
  assert.equal(h.s.cash, start + 6);
  assert.equal(h.s.patch.basket[4], 1);
});
test('A mixed bouquet takes three flowers once and stays in the living room after saving', () => {
  let g = family(5);
  atHome(g, 'garden');
  const p = g.s.patch;
  assert.ok(!craft(g, 'bouquet'));
  p.basket = [2, 2, 1, 1, 1, 1];
  assert.deepEqual(flowers(p), [0, 2, 5]);
  const start = g.s.cash;
  tap(g, 'bouquet');
  g.cancel();
  g = reload(g);
  assert.deepEqual(g.s.patch.basket, [1, 2, 0, 1, 1, 0]);
  assert.deepEqual(g.s.patch.bouquet, [0, 2, 5]);
  assert.equal(g.s.cash, start + 25);
  assert.equal(g.s.count.bouquet, 1);
  assert.ok(!g.s.hobby && !g.round);
  assert.equal(g.human.memories[0].what, 'bouquet');
});
test('Old plantings keep the correct age and order. Quick watering never replaces crops that are ready', () => {
  const g = family(3);
  g.s.minutes = 500;
  g.s.count.garden = 8;
  g.s.planted = [454, 465, 470, 487, 491, 498];
  const p = cottageGarden(g.s);
  assert.equal(p.beds.length, plants.length);
  assert.equal(p.beds[2].crop, 2);
  assert.equal(ripe(p.beds[2], 500), 1);
  assert.ok(Math.abs(ripe(p.beds[1], 500) - 2 / 17) < 0.00001);
  const before = JSON.stringify(p.beds);
  assert.ok(g.begin('garden'));
  advance(g, 9);
  assert.equal(JSON.stringify(p.beds), before);
  assert.equal(g.s.count.garden, 9);
  assert.ok(!g.s.task);
});
