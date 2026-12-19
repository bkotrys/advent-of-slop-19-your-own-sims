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
import { tins, extras, recipes, missing, stamped } from '../src/hobbies/bakery.ts';
import { enterRequest } from '../src/rooms/inside.ts';
import { beginFoster, invite, pour, sweep } from '../src/rooms/foster.ts';
import { residentDogs } from '../src/rooms/rescue.ts';
import { closet } from '../src/rooms/wardrobe.ts';
function press(g, n = 1) {
  for (let i = 0; i < n; i++) assert.equal(craft(g, hobbyKey(g, 'enter')), true);
}
function prepare(g, recipe = 4) {
  assert.ok(atHome(g, 'bake'));
  assert.ok(craft(g, 'recipe', recipe));
  press(g, 3);
  advance(g, 0.75);
  assert.equal(g.s.kitchen.step, 'stir');
  press(g, 5);
  press(g, 4);
  assert.equal(g.s.kitchen.step, 'cut');
  for (let i = 0; i < 6; i++) {
    assert.ok(craft(g, 'shape', i % 3));
    press(g);
  }
  assert.equal(stamped(g.s.kitchen), 6);
  press(g);
  assert.equal(g.s.kitchen.step, 'bake');
}
test('A complete Enter-only biscuit batch works even in an empty pantry, and the automatic timer protects the food', () => {
  let g = family(6);
  assert.ok(atHome(g, 'bake'));
  assert.equal(g.s.kitchen.recipe, 4);
  assert.ok(!craft(g, 'recipe', 5));
  assert.equal(hobbyKey(g, 'arrowright'), 'recipe/0');
  assert.equal(hobbyKey(g, '3'), 'recipe/2');
  assert.ok(craft(g, 'recipe', 3));
  assert.deepEqual(missing(g.s, 3), [1, 3, 4]);
  assert.ok(!craft(g, 'use'));
  assert.equal(g.s.kitchen.step, 'choose');
  prepare(g);
  assert.ok(!craft(g, 'use'));
  advance(g, 2);
  g = reload(g);
  assert.equal(g.s.kitchen.step, 'bake');
  assert.equal(g.s.hobby, 'bake');
  const cash = g.s.cash,
    snacks = g.s.snacks;
  advance(g, 34);
  assert.equal(g.s.count.bake, 1);
  assert.equal(g.s.kitchen.stars, 2);
  assert.equal(g.s.kitchen.step, 'serve');
  assert.equal(g.s.cash, cash + 11);
  assert.ok(!closet(g.s, 9));
  const amount = g.s.kitchen.servings;
  assert.ok(craft(g, 'jar'));
  assert.ok(!craft(g, 'jar'));
  assert.equal(g.s.snacks, snacks + amount);
  assert.equal(g.s.kitchen.step, 'choose');
});
test('Stir and roll gestures, individual stamps, three-star rewards and a shared chef’s hat survive a restart', () => {
  let g = family(1);
  assert.ok(atHome(g, 'garden'));
  tap(g, 'bed', 1);
  assert.ok(atHome(g, 'bake'));
  assert.equal(g.s.kitchen.recipe, 0);
  assert.equal(g.s.patch.basket[1], 1);
  press(g);
  assert.equal(g.s.patch.basket[1], 0);
  assert.ok(touchHobby(g, extras[1]));
  assert.ok(!touchHobby(g, extras[1]));
  assert.ok(touchHobby(g, extras[0]));
  advance(g, 1);
  const pt = (i) => ({ x: 0.6 * Math.cos(i * 0.381), z: 0.6 * Math.sin(i * 0.381) });
  assert.ok(!touchHobby(g, { x: 1.75, z: 0 }));
  for (let i = 1; i <= 17; i++) assert.ok(touchHobby(g, pt(i), pt(i - 1)));
  g = reload(g);
  for (let i = 18; i <= 33; i++) assert.ok(touchHobby(g, pt(i), pt(i - 1)));
  assert.equal(g.s.kitchen.step, 'roll');
  for (let i = 0; i < 4; i++)
    assert.ok(touchHobby(g, { x: 0, z: i % 2 ? 0.793 : -0.793 }, { x: 0, z: 0.54 }));
  assert.equal(g.s.kitchen.step, 'cut');
  assert.equal(hobbyKey(g, '2'), 'shape/1');
  for (const [i, t] of tins.entries()) {
    assert.ok(craft(g, 'shape', i % 3));
    assert.ok(touchHobby(g, t));
  }
  assert.deepEqual(g.s.kitchen.pieces, [0, 1, 2, 0, 1, 2]);
  assert.ok(craft(g, 'shape', 2));
  assert.ok(touchHobby(g, tins[0]));
  press(g);
  advance(g, 4.1);
  assert.ok(touchHobby(g, { x: 0.43, z: -0.45 }));
  assert.ok(closet(g.s, 9));
  assert.equal(g.s.kitchen.hat, true);
  assert.equal(g.s.kitchen.best[0], 3);
  const snacks = g.s.snacks + g.s.kitchen.servings - 1;
  g = reload(g);
  press(g);
  assert.deepEqual(g.s.task.cookie, { recipe: 0, shape: 2 });
  assert.ok(!g.s.hobby && !g.round);
  advance(g, 10);
  assert.equal(g.s.snacks, snacks);
  assert.equal(g.s.count.treat, 1);
  assert.equal(g.s.count.golden, 1);
  assert.deepEqual(g.s.wardrobe, [9]);
});
test('Every harvested flavour spends its own crops once. A recipe can be left and resumed without losing supplies', () => {
  let g = family();
  atHome(g, 'garden');
  g.s.patch.basket = [12, 10, 9, 10, 10, 8];
  for (let i = 0; i < recipes.length; i++) {
    prepare(g, i);
    advance(g, 1);
    const inventory = [...g.s.patch.basket];
    g.cancel();
    g = reload(g);
    atHome(g, 'bake');
    assert.equal(g.s.kitchen.step, 'bake');
    assert.deepEqual(g.s.patch.basket, inventory);
    assert.ok(!craft(g, 'recipe', 0));
    advance(g, 3.151);
    press(g);
    assert.equal(!!g.s.kitchen.hat, i === 0);
    assert.equal(g.s.kitchen.stars, 3);
    tap(g, 'jar');
  }
  assert.deepEqual(g.s.patch.basket, [12, 8, 9, 8, 8, 8]);
  assert.deepEqual(g.s.kitchen.best, [3, 3, 3, 3, 3]);
  assert.equal(g.s.count.bake, 5);
  assert.deepEqual(g.s.wardrobe, [9]);
});
test('A single box is handed over when a resident actually eats. All three rescue dogs gain trust', () => {
  let g = family(2);
  prepare(g);
  advance(g, 4.1);
  press(g);
  assert.ok(craft(g, 'give'));
  const box = structuredClone(g.s.hamper);
  assert.deepEqual(box.pieces, [0, 1, 2, 0, 1, 2]);
  assert.ok(!g.s.hobby && !g.round);
  prepare(g);
  advance(g, 6);
  assert.ok(!craft(g, 'give'));
  assert.deepEqual(g.s.hamper, box);
  assert.ok(craft(g, 'jar'));
  g.cancel();
  g.travel(6, true);
  assert.ok(enterRequest(g));
  advance(g, 2);
  const before = residentDogs(g).map((n) => n.trust);
  assert.ok(beginFoster(g, 1));
  invite(g);
  advance(g, 3.624);
  assert.equal(g.s.room.working.stage, 'brush');
  sweep(g);
  sweep(g);
  sweep(g);
  advance(g, 1.53);
  assert.equal(g.s.room.working.stage, 'feed');
  pour(g);
  advance(g, 0.171);
  assert.deepEqual(g.s.hamper, box);
  g = reload(g);
  advance(g, 3);
  assert.deepEqual(g.s.room.working.donation, { shape: 0, recipe: 4 });
  assert.deepEqual(
    residentDogs(g).map((n) => n.trust),
    before.map((n) => n + 10),
  );
  assert.equal(g.s.count.donation, 1);
  assert.ok(g.pup.memories.some((m) => m.what === 'share'));
  assert.ok(!g.s.hamper);
  pour(g);
  assert.equal(g.s.count.donation, 1);
});
test('The missing crop shortcut highlights the right plot. Malformed old trays cannot break the worktop', () => {
  let g = family(7);
  atHome(g, 'bake');
  craft(g, 'recipe', 1);
  atHome(g, 'garden');
  assert.equal(g.s.patch.choice, 3);
  assert.equal(g.s.patch.slot, 3);
  tap(g);
  advance(g, 20);
  tap(g);
  atHome(g, 'bake');
  assert.equal(g.s.kitchen.recipe, 1);
  press(g);
  g.s.kitchen.pieces = [];
  g.s.hamper = { recipe: 4, dog: 1, pieces: [], stars: 3 };
  g = reload(g);
  assert.ok(!g.s.kitchen && !g.s.hobby && !g.s.hamper && !g.round);
  assert.equal(g.s.family[1].name, 'Tobi');
  assert.ok(atHome(g, 'bake'));
  assert.equal(g.s.kitchen.recipe, 4);
});
