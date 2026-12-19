import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pt, distance, places } from '../src/atlas.ts';
import { Life, fresh, restore } from '../src/life.ts';
import { rooms, hasDoor, venues, doorMat, roomPlan, threshold } from '../src/rooms/layout.ts';
import { enterRequest, exitRoom, goStation, walkInside, chooseMember } from '../src/rooms/inside.ts';
import { beginCafe, finishRecipe, approach, recipeNeedle, menuIds, standDown } from '../src/rooms/service.ts';
import { tend, beginCheckup, scaleReading, gameWeight, onBeat, pulsePosition } from '../src/rooms/exam.ts';
import { residentDogs, homes } from '../src/rooms/rescue.ts';
import {
  beginFoster,
  pageDog,
  invite,
  sweep,
  pour,
  toss,
  chooseToy,
  askHome,
  moveIn,
} from '../src/rooms/foster.ts';
import { biography } from '../src/life.ts';
import { tryOn, beginFit, checkout, price, locked, closet } from '../src/rooms/wardrobe.ts';
import { beginOrders, following, shelves, fold } from '../src/rooms/orders.ts';
function base(place = 7) {
  const g = new Life(
    fresh(
      'Luca',
      1,
      2,
      [0, 1, 2, 3].map((breed) => ({ name: 'Pup' + breed, breed })),
    ),
  );
  g.travel(place, true);
  return g;
}
const tick = (g, n) => {
  for (let j = 0; j < n; j++) g.step(1 / 50);
};
test('Each room floor connects to the exit and every interactive station without crossing furniture', () => {
  for (const place of venues) {
    const plan = roomPlan(place);
    const reach = (q) => {
      let p = doorMat;
      const path = plan.route(p, q);
      assert.ok(path.length, place + ' ' + JSON.stringify(q));
      for (const to of path) {
        assert.ok(plan.line(p, to) && plan.line(to, p), 'bad segment');
        p = to;
      }
      assert.ok(distance(p, q) < 0.001);
    };
    for (const f of rooms[place]) reach(f.stand);
    for (let x = -7.25; x <= 7.25; x += 0.31)
      for (let z = -5; z <= 5; z += 0.31) {
        const p = pt(x, z);
        if (plan.clear(p)) reach(p);
      }
  }
});
test('Walk to a building, enter, move between counters, switch control, save indoors and leave', () => {
  for (const i of venues) {
    let g = base(i);
    assert.ok(hasDoor(g.here));
    assert.ok(enterRequest(g));
    assert.equal(g.s.entry.place, i);
    g = restore(JSON.stringify(g.s));
    tick(g, 80);
    let r = g.s.room;
    assert.equal(r.place, i);
    assert.equal(r.pack.length, 5);
    const p = roomPlan(i);
    for (const [k, a] of g.s.family.entries()) {
      assert.ok(g.nav.walkable(a) && distance(a, threshold(i)) < 4);
      assert.ok(p.clear(r.pack[k]));
    }
    chooseMember(g, 3);
    assert.equal(g.s.active, 3);
    const q = p.closest(pt(5.3, -1.23));
    walkInside(g, q);
    tick(g, 10);
    g = restore(JSON.stringify(g.s));
    tick(g, 310);
    r = g.s.room;
    assert.ok(distance(r.pack[3], q) < 0.061);
    goStation(g, 'exit');
    tick(g, 410);
    assert.ok(!g.s.room);
    assert.equal(g.here, i);
    assert.ok(g.s.family.every((a) => g.nav.walkable(a)));
  }
});
test('A new destination overrides a doorway request and map travel always returns to street space', () => {
  const g = base();
  enterRequest(g);
  g.navigate(places[3].p, true);
  assert.ok(!g.s.room && !g.s.entry);
  enterRequest(g);
  tick(g, 80);
  assert.equal(g.s.room.place, 3);
  g.navigate(pt(-61, 72), true);
  assert.equal(g.here, 20);
  assert.ok(!g.s.room && !g.s.entry);
  assert.ok(!enterRequest(g));
});
test('Walking through an entrance or out the front on the keyboard changes scenes once', () => {
  const g = base(5);
  for (let i = 0; i < 60 && !g.s.room; i++) g.step(0.02, pt(0, -1));
  assert.equal(g.s.room.place, 5);
  for (let i = 0; i < 80 && g.s.room; i++) g.step(0.02, pt(0, 1));
  assert.ok(!g.s.room && !g.s.entry);
  assert.ok(distance(g.active, threshold(5)) < 0.001);
});
test('New indoor services retain the festival, achievement and care effects', () => {
  const g = base(7);
  g.s.chapter = 2;
  enterRequest(g);
  tick(g, 80);
  const cash = g.s.cash;
  g.finishService('work');
  assert.equal(g.s.chapter, 3);
  assert.ok(g.s.cash >= cash + 52);
  assert.equal(g.s.count.work, 1);
  assert.ok(g.s.room);
  exitRoom(g);
  g.travel(6, true);
  enterRequest(g);
  tick(g, 80);
  g.finishService('volunteer');
  assert.equal(g.s.chapter, 4);
  assert.equal(g.pup.accessory, 1);
  assert.equal(g.s.room.pack[g.s.buddy].accessory, 1);
});
function until(g, check) {
  for (let f = 0; f < 740 && !check(); f++) g.step(1 / 50);
  assert.ok(check(), JSON.stringify(g.s.room.working));
}
test('Prepare three distinct orders at the bar and serve real tables, including a mistake and reload', () => {
  let g = base();
  enterRequest(g);
  tick(g, 80);
  const money = g.s.cash;
  assert.ok(beginCafe(g));
  let c = g.s.room.working;
  assert.deepEqual(c.orders.slice().sort(), [0, 1, 2]);
  for (let k = 0; k < 3; k++) {
    const table = c.orders.indexOf(k);
    approach(g, menuIds[k]);
    until(g, () => !!c.making);
    until(g, () => recipeNeedle(c) > c.making.aim);
    assert.equal(c.making.kind, k);
    finishRecipe(g);
    assert.equal(c.held, k);
    assert.ok(c.perfect[k]);
    if (k === 0) {
      approach(g, 'table' + ((table + 1) % 3));
      until(g, () => c.mistakes === 1);
      assert.equal(c.held, k);
      assert.deepEqual(c.done, []);
      g = restore(JSON.stringify(g.s));
      c = g.s.room.working;
      assert.equal(c.held, k);
    }
    approach(g, 'table' + table);
    until(g, () => c.done.length === k + 1);
    assert.ok(c.done.includes(table));
    assert.equal(c.held, -1);
  }
  until(g, () => g.s.room.report);
  assert.ok(g.s.cash >= money + 52 + 3 * 6);
  assert.equal(g.s.count.work, 1);
  assert.equal(g.s.room.report.stars, 2);
  const one = g.s.cash;
  tick(g, 180);
  assert.equal(g.s.cash, one);
  standDown(g);
  assert.ok(beginCafe(g));
  standDown(g);
  assert.equal(g.s.count.work, 1);
});
test('Cafe is forgiving when the player needs time and cannot serve twice', () => {
  const g = base();
  enterRequest(g);
  tick(g, 70);
  chooseMember(g, 2);
  beginCafe(g);
  assert.equal(g.s.active, 0);
  const c = g.s.room.working,
    k = c.orders[1];
  approach(g, menuIds[k]);
  tick(g, 420);
  assert.ok(!c.making && c.held === k);
  assert.equal(c.perfect[k], false);
  approach(g, 'table1');
  tick(g, 180);
  assert.deepEqual(c.done, [1]);
  approach(g, menuIds[k]);
  tick(g, 310);
  assert.equal(c.held, -1);
  standDown(g);
  assert.equal(g.s.active, 2);
  exitRoom(g);
  assert.equal(g.s.count.work, undefined);
});
test('The clinic weighs and treats the selected patient only, with distinct ear and paw targets', () => {
  let g = base(3);
  enterRequest(g);
  tick(g, 80);
  g.s.family[2].sick = true;
  g.s.family[4].sick = true;
  chooseMember(g, 2);
  const before = JSON.stringify(g.s.room.pack.map(({ x, z }) => ({ x, z })));
  assert.ok(beginCheckup(g));
  tick(g, 92);
  let c = g.s.room.working;
  assert.equal(scaleReading(c), gameWeight(g.pup));
  tend(g);
  tick(g, 79);
  assert.equal(c.stage, 'heart');
  const longGap = () => !onBeat(c);
  until(g, longGap);
  tend(g);
  assert.equal(c.points, 0);
  assert.equal(c.hints, 1);
  for (let i = 0; i < 3; i++) {
    until(g, () => onBeat(c) && Math.round(pulsePosition(c)) !== c.previous && !c.hit);
    tend(g);
    tend(g);
    assert.equal(c.points, i + 1);
  }
  tick(g, 62);
  assert.equal(c.stage, 'ears');
  tend(g, 1);
  tick(g, 32);
  tend(g, 1);
  tick(g, 33);
  assert.deepEqual(c.marks, [1]);
  g = restore(JSON.stringify(g.s));
  c = g.s.room.working;
  tend(g);
  tick(g, 39);
  assert.equal(c.stage, 'paws');
  tend(g, 0);
  tick(g, 43);
  tend(g);
  tick(g, 48);
  assert.equal(c.stage, 'treat');
  assert.ok(g.pup.sick);
  tend(g);
  tick(g, 65);
  assert.equal(g.s.count.vet, 1);
  assert.equal(g.s.room.report.stars, 2);
  assert.ok(g.s.family[4].sick && !g.pup.sick);
  assert.equal(g.pup.checkups[0].weight, c.weight);
  assert.equal(g.pup.checkups[0].ill, true);
  assert.equal(JSON.stringify(g.s.room.pack.map(({ x, z }) => ({ x, z }))), before);
});
test('A checkup can be cancelled or completed without rhythmic timing', () => {
  const g = base(3);
  enterRequest(g);
  tick(g, 72);
  chooseMember(g, 0);
  g.pup.sick = true;
  beginCheckup(g);
  tend(g);
  tick(g, 55);
  standDown(g);
  assert.equal(g.s.active, 0);
  assert.equal(g.pup.checkups, undefined);
  assert.ok(g.pup.sick);
  assert.ok(g.s.room.pack.every((p) => roomPlan(3).clear(p)));
  beginCheckup(g);
  tend(g);
  for (let k = 0; k < 57 && !g.s.room.report; k++) {
    tick(g, 26);
    tend(g);
  }
  assert.equal(g.s.count.vet, 1);
  assert.equal(g.pup.checkups.length, 1);
  assert.equal(g.s.active, 0);
  assert.ok(!g.pup.sick);
});
function helpAtShelter(g, k, good = true) {
  assert.ok(beginFoster(g, k));
  const b = residentDogs(g)[k],
    c = g.s.room.working;
  assert.equal(g.s.room.residents[k + 1].name, b.name);
  invite(g);
  until(g, () => c.stage === 'brush');
  sweep(g, 2);
  sweep(g, 2);
  sweep(g, 0);
  assert.equal(c.cleaned.length, 2);
  sweep(g);
  until(g, () => c.stage === 'feed');
  pour(g);
  if (good) {
    until(g, () => c.meter >= c.aim);
    pour(g);
  }
  until(g, () => c.stage === 'play');
  chooseToy(g, (b.toy + (good ? 0 : 1)) % 3);
  toss(g, pt(56, -12));
  assert.ok(c.flight.to.x < 5 && c.flight.to.z > -1);
  until(g, () => c.flight.picked);
  g = restore(JSON.stringify(g.s));
  until(g, () => g.s.room.working.stage === 'result');
  assert.equal(g.s.room.working.stars, good ? 3 : 1);
  assert.ok(g.s.room.working.coins >= 32);
  return g;
}
test('Shelter friends remember their visits and join the same family with all their features intact', () => {
  let g = new Life(fresh('Ola', 0, 0, [{ breed: 1, name: 'Mango' }]));
  g.travel(6, true);
  enterRequest(g);
  tick(g, 88);
  const b = { ...residentDogs(g)[1] };
  assert.ok(g.s.guests.every((q) => q.breed !== 1));
  beginFoster(g, 0);
  pageDog(g, 1);
  assert.equal(g.s.room.working.dog, 1);
  assert.equal(g.s.room.residents[2].name, b.name);
  assert.equal(moveIn(g), false);
  standDown(g);
  g = helpAtShelter(g, 1, true);
  assert.equal(g.s.count.volunteer, 1);
  standDown(g);
  exitRoom(g);
  g = restore(JSON.stringify(g.s));
  enterRequest(g);
  tick(g, 84);
  const trust = g.s.guests[1].trust;
  assert.ok(trust > 24);
  assert.equal(g.s.guests[1].shifts, 1);
  const money = g.s.cash;
  beginFoster(g, 1);
  askHome(g, -1);
  assert.ok(moveIn(g));
  assert.equal(g.s.family.length, 3);
  assert.equal(g.pup.name, b.name);
  assert.equal(g.pup.bond, trust);
  assert.equal(g.pup.portrait, b.breed);
  for (const key of ['age', 'neckwear', 'coat', 'trait', 'tint']) assert.equal(g.pup[key], b[key]);
  assert.ok(g.s.awards.includes('family2'));
  assert.equal(g.s.cash, money - 95 + 60);
  assert.equal(g.s.room.pack[2].name, b.name);
  assert.notEqual(g.s.room.residents[2].name, b.name);
  assert.equal(g.s.active, 2);
  assert.ok(!moveIn(g));
});
test('A full house can sponsor adoption by a neighbour, meet the dog again and play an unlimited number of shifts', () => {
  let g = base(6);
  enterRequest(g);
  tick(g, 80);
  g = helpAtShelter(g, 2, false);
  const b = g.s.guests[2];
  askHome(g, -1);
  assert.ok(!moveIn(g));
  const host = homes(g)[0];
  askHome(g, host);
  const money = g.s.cash;
  assert.ok(moveIn(g));
  assert.ok(!homes(g).includes(host));
  assert.equal(g.s.cash, money);
  assert.equal(g.s.family.length, 5);
  assert.equal(g.s.count.homed, 1);
  standDown(g);
  assert.ok(!g.s.guests.some((p) => p.name === b.name));
  exitRoom(g);
  tick(g, 1550);
  g = restore(JSON.stringify(g.s));
  const dog = g.s.town.at(-1),
    person = g.s.town[host];
  assert.equal(dog.name, b.name);
  assert.equal(dog.owner, host);
  assert.equal(dog.friends[person.name], 100);
  assert.ok(distance(dog, person) < 9);
  assert.ok(biography(g.s, g.s.town.length - 1).job[1].includes(person.name));
  g.travel(6, true);
  enterRequest(g);
  tick(g, 80);
  g = helpAtShelter(g, 2);
  assert.equal(g.s.count.volunteer, 2);
});
test('The fitting mirror only previews changes, shows story prizes and charges once per accessory for the family', () => {
  let g = base(5);
  enterRequest(g);
  tick(g, 80);
  chooseMember(g, 1);
  const wallet = g.s.cash;
  const before = { ...g.s.room.pack[1] };
  assert.ok(beginFit(g));
  tryOn(g, 'look', -1);
  assert.ok(locked(g, g.s.room.working));
  assert.ok(!checkout(g));
  tryOn(g, 'original', 0);
  tryOn(g, 'wrap', 0);
  tryOn(g, 'look', 1);
  tryOn(g, 'fabric', 4);
  tryOn(g, 'fitPose', 0);
  tryOn(g, 'twirl', 2.8);
  assert.equal(g.s.family[1].accessory, 0);
  assert.equal(g.s.room.pack[1].accessory, 4);
  assert.equal(price(g, g.s.room.working), 40);
  g = restore(JSON.stringify(g.s));
  assert.equal(g.s.room.pack[1].accessory, 4);
  assert.equal(g.s.room.pack[1].trick, 0);
  assert.equal(g.s.room.pack[1].tint, 4);
  standDown(g);
  for (const k of ['x', 'z', 'yaw', 'accessory', 'tint', 'neckwear'])
    assert.equal(g.s.room.pack[1][k], before[k]);
  assert.equal(g.s.cash, wallet);
  chooseMember(g, 0);
  assert.ok(beginFit(g));
  tryOn(g, 'look', 1);
  tryOn(g, 'wrap', 0);
  tryOn(g, 'fabric', 4);
  assert.ok(checkout(g));
  assert.ok(!checkout(g));
  assert.equal(g.s.active, 0);
  assert.ok(closet(g.s, 4));
  assert.equal(g.s.cash, wallet - 40);
  assert.equal(g.s.room.pack[1].neckwear, 0);
  assert.equal(g.s.family[1].neckwear, 0);
  g = restore(JSON.stringify(g.s));
  chooseMember(g, 4);
  assert.ok(beginFit(g));
  tryOn(g, 'look', 1);
  assert.equal(price(g, g.s.room.working), 0);
  assert.ok(checkout(g));
  assert.equal(g.s.family[4].accessory, 4);
  assert.equal(g.s.cash, wallet - 40);
  assert.deepEqual(g.s.wardrobe, [4]);
  g.s.cash = 20;
  beginFit(g);
  tryOn(g, 'look', 1);
  assert.ok(!checkout(g));
  assert.ok(!closet(g.s, 5));
  assert.equal(g.s.cash, 20);
  standDown(g);
  assert.equal(g.s.room.pack[4].accessory, 4);
});
test('Orders accept products and folds in either order. The player can set the parcel down and resume after reloading', () => {
  let g = base(5);
  enterRequest(g);
  tick(g, 90);
  chooseMember(g, 3);
  const wallet = g.s.cash;
  assert.ok(beginOrders(g));
  let c = g.s.room.working;
  const client = c.person;
  const missing = shelves.findIndex((_, i) => !c.order.includes(i));
  approach(g, shelves[missing]);
  until(g, () => c.mistakes);
  approach(g, 'packing');
  tick(g, 211);
  assert.equal(c.step, 'collect');
  assert.equal(g.s.cash, wallet);
  for (let i = 0; i < 2; i++) {
    assert.equal(c.order.length, 2 + i);
    assert.equal(new Set(c.order).size, 2 + i);
    for (const k of c.order.slice().reverse()) {
      approach(g, shelves[k]);
      until(g, () => c.grab);
      approach(g, 'packing');
      until(g, () => c.basket.includes(k));
      assert.equal(c.grab, undefined);
    }
    assert.equal(following(c), -1);
    const id = c.order[0];
    approach(g, shelves[id]);
    tick(g, 110);
    assert.equal(c.basket.length, 2 + i);
    approach(g, 'packing');
    until(g, () => c.step === 'fold');
    fold(g, 2);
    assert.equal(c.flaps.length, 0);
    fold(g, 1 - i);
    fold(g, i);
    assert.deepEqual(c.flaps, [1 - i]);
    tick(g, 27);
    fold(g, 1 - i);
    assert.equal(c.flaps.length, 1);
    fold(g);
    tick(g, 19);
    assert.equal(c.nextFlap, 2);
    fold(g);
    until(g, () => c.step === 'sealed');
    g = restore(JSON.stringify(g.s));
    c = g.s.room.working;
    assert.equal(c.step, 'sealed');
    tick(g, 82);
    assert.equal(g.s.count.packed, i + 1);
    if (!i) {
      assert.notEqual(c.person, client);
      assert.equal(c.step, 'collect');
      assert.equal(g.s.cash, wallet + 24);
      assert.deepEqual(c.basket, []);
    }
  }
  assert.equal(g.s.room.report.coins, 62);
  assert.equal(g.s.room.report.stars, 2);
  tick(g, 520);
  assert.equal(g.s.cash, wallet + 62);
  assert.equal(g.s.count.packed, 2);
  assert.equal(g.s.active, 3);
  assert.ok(g.s.count.packBest > 0);
});
test('Stoppage after the first parcel preserves the payment without a shift bonus', () => {
  const g = base(5);
  enterRequest(g, 'packing');
  tick(g, 261);
  const c = g.s.room.working,
    wallet = g.s.cash;
  for (const k of c.order) {
    approach(g, shelves[k]);
    until(g, () => c.basket.includes(k));
  }
  approach(g, 'packing');
  until(g, () => c.step === 'fold');
  for (let i = 0; i < 3; i++) {
    fold(g);
    tick(g, 22);
  }
  until(g, () => c.done === 1);
  standDown(g);
  exitRoom(g);
  assert.equal(g.s.cash, wallet + 24);
  assert.equal(g.s.count.packed, 1);
  assert.equal(g.s.count.packBest, undefined);
});
