import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { beginOuting, pointAt } from '../src/outings/play.ts';
import { eventKey, eventInput } from '../src/activities/play.ts';
import { nearestLamb, pressureSpot } from '../src/activities/herding.ts';
import { distance, pt } from '../src/atlas.ts';

function start(place, i = 0) {
  const g = new Life(fresh('Ola', 0, 0, [{ name: 'Fafik', breed: i % 8 }]));
  g.travel(place, true);
  for (let n = 0; n < i * 5; n++) g.random();
  assert.ok(beginOuting(g, 'event'));
  return g;
}
function tick(g, seconds) {
  for (let f = 0; f < seconds * 60; f++) g.step(1 / 60);
}
test('An assisted sheep drive and a hand-guided dog both work across starting positions, breeds and frame rates', () => {
  for (let trial = 0; trial < 40; trial++) {
    const g = start(12, trial),
      e = g.s.outing,
      h = e.game;
    const player = g.pup,
      from = pt(player.x, player.z),
      money = g.s.cash;
    const hz = [30, 45, 60, 90, 120][trial % 5];
    const assisted = trial % 2 === 0;
    let last = 0;
    for (let f = 0; f < hz * 74 && !e.result; f++) {
      if (f % Math.ceil(hz * 0.31) === 0 && h.tucked < 4) {
        if (assisted) {
          if (h.lead < 0) eventInput(g, 'lead');
        } else pointAt(g, pressureSpot(h.lambs[nearestLamb(e, h)]), true);
      }
      g.step(1 / hz);
      assert.ok(h.tucked >= last);
      last = h.tucked;
      assert.ok(g.nav.walkable(e.player));
    }
    assert.equal(h.tucked, 4);
    assert.ok(h.lambs.every((q) => q.home));
    assert.ok(e.result.stars >= 2);
    assert.equal(e.assisted, assisted);
    assert.equal(g.s.passport[12].play.visits, 1);
    assert.equal(g.s.passport[12].stars, e.result.stars);
    assert.equal(g.s.cash, money + e.result.paid);
    const credit = g.s.cash;
    const loaded = restore(JSON.stringify(g.s));
    tick(loaded, 1);
    assert.equal(loaded.s.cash, credit);
    loaded.cancel();
    assert.equal(loaded.s.outing, undefined);
    assert.equal(loaded.s.count.stamp, 1);
    assert.ok(distance(from, loaded.pup) < 0.001);
  }
});
test('An individual sheep responds to a tap. Moving cancels the guide and the bark has a cooldown', () => {
  let g = start(12);
  const e = g.s.outing,
    h = e.game;
  pointAt(g, h.lambs[2]);
  assert.equal(h.lead, 2);
  tick(g, 0.51);
  g.step(0.02, pt(1, 0));
  assert.equal(h.lead, -1);
  eventKey(g, '1');
  assert.equal(h.lead, 0);
  const d = h.lambs[0];
  Object.assign(e.player, pt(d.x, d.z + 1));
  eventKey(g, ' ');
  assert.ok(d.fright > 0);
  tick(g, 0.1);
  const t = h.bark;
  eventInput(g, 'woof');
  assert.equal(h.bark, t);
  g = restore(JSON.stringify(g.s));
  assert.equal(g.s.outing.game.lead, 0);
  tick(g, 2);
  assert.equal(g.s.outing.game.bark, 0);
  g.cancel();
  assert.equal(g.s.passport?.[12], undefined);
  assert.ok(beginOuting(g, 'hike'));
});
test('An empty place has no special mission, and sleepy or sick pets need care first', () => {
  const g = start(12);
  g.cancel();
  g.pup.energy = 3;
  assert.equal(beginOuting(g, 'event'), false);
  g.pup.energy = 100;
  g.pup.sick = true;
  assert.equal(beginOuting(g, 'event'), false);
  g.pup.sick = false;
  g.travel(13, true);
  assert.equal(beginOuting(g, 'event'), false);
});
import { perfect, catchTime, release, rise, flight } from '../src/activities/disc.ts';
test('The disc accounts for crosswind, leaves the palm and meets every breed in the catch zone', () => {
  for (let i = 0; i < 24; i++) {
    let g = start(15, i),
      e = g.s.outing,
      h = e.game;
    const assist = i % 2 === 0;
    if (assist) eventInput(g, 'assist');
    for (let j = 0; j < 3; j++) {
      assert.equal(h.step, 'aim');
      if (!assist) pointAt(g, pt(h.target.x, h.target.z - h.wind));
      tick(g, 0.15);
      eventKey(g, ' ');
      assert.equal(h.step, 'fly');
      const start = { x: 54.021, y: 1.83, z: -26 };
      const catchDisc = flight(h, start, 1);
      assert.ok(distance(h.target, catchDisc) < 1e-8);
      assert.deepEqual(flight(h, start, 0), start);
      assert.ok(flight(h, start, 0.5).y > catchDisc.y);
      assert.ok(catchTime(h) > release + 1);
      while (h.age < perfect(h)) tick(g, 0.016);
      if (!assist) eventInput(g, 'cast');
      if (j === 1) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        h = e.game;
      }
      while (h.step === 'fly') tick(g, 0.016);
      assert.ok(rise(h) > 0.891);
      assert.ok(h.caught);
      assert.equal(h.hits, j + 1);
      assert.equal(h.zones, j + 1);
      tick(g, 4);
    }
    assert.equal(e.result.stars, 3);
    assert.ok(e.result.score > 510);
    assert.equal(g.s.passport[15].play.best, e.result.score);
    assert.equal(g.s.count.disc, 1);
  }
});
test('A mistimed jump ends in a ground pickup and returns the disc for the next throw', () => {
  const g = start(15);
  const h = g.s.outing.game;
  for (let j = 0; j < 3; j++) {
    pointAt(g, pt(400, -600));
    eventInput(g, 'cast');
    eventInput(g, 'cast');
    tick(g, 0.17);
    eventInput(g, 'cast');
    assert.equal(h.leap, 0);
    tick(g, catchTime(h));
    assert.equal(h.step, 'miss');
    assert.equal(h.caught, false);
    tick(g, 4.4);
  }
  assert.equal(h.hits, 0);
  assert.equal(g.s.outing.result.stars, 1);
  assert.ok(!g.s.outing.player.carrying);
});
import { stone, frogAt, openStone, lastStone } from '../src/activities/brook.ts';
test('The frog makes every firefly reachable with Enter and a reload mid-jump keeps the same path', () => {
  for (let breed = 0; breed < 8; breed++) {
    let g = start(10, breed);
    let e = g.s.outing,
      h = e.game;
    for (let i = 0; i < lastStone; i++) {
      for (let f = 0; f < 350 && (h.step !== 'choose' || openStone(h) !== h.pads[i]); f++) g.step(1 / 60);
      assert.equal(h.step, 'choose');
      eventInput(g, 'leap');
      assert.equal(h.lane, h.pads[i]);
      assert.ok(!h.startle);
      tick(g, 0.255);
      if (i === 2) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        h = e.game;
      }
      tick(g, 0.456);
      assert.equal(h.light, i + 1);
      assert.ok(distance(e.player, stone(i + 1, h.lane)) < 0.001);
    }
    tick(g, 1.5);
    assert.equal(h.wet, 0);
    assert.equal(e.result.stars, 3);
    assert.ok(!g.pup.wet);
  }
});
test('A frog causes a splash instead of contact, the dog returns to the chosen rock and the trail continues', () => {
  const g = start(10, 4);
  const e = g.s.outing,
    h = e.game;
  const jump = frogAt(h).side;
  pointAt(g, stone(1, jump));
  tick(g, 0.874);
  assert.equal(h.step, 'splash');
  assert.ok(Math.abs(e.player.x - h.to.x) > 0.38);
  tick(g, 1.5);
  assert.equal(h.step, 'choose');
  assert.ok(distance(e.player, stone(1, jump)) < 0.01);
  assert.equal(h.wet, 1);
  assert.ok(g.pup.wet);
  assert.equal(h.light, 0);
  assert.equal(h.index, 1);
});
import { push, nextToy } from '../src/activities/playground.ts';
test('Every permutation of stations has a usable route, scores without timing help and can be saved on a jump', () => {
  for (const [index, order] of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 2, 0],
    [1, 0, 2],
    [2, 1, 0],
    [2, 0, 1],
  ].entries()) {
    let g = start(17, index);
    let jumps = false;
    for (let i = 0; i < 3800; i++) {
      const e = g.s.outing,
        m = e.game;
      if (e.result) break;
      if (m.step === 'choose') {
        const target = order[m.done.length];
        if (index === 0) {
          assert.equal(nextToy(m), target);
          assert.ok(eventKey(g, ' '));
        } else assert.ok(eventKey(g, String(target + 1)));
      } else if (m.step === 'ready' && (index % 2 === 0 || Math.abs(push(m) - 0.5) < 0.1)) {
        eventInput(g, 'play');
      }
      if (m.step === 'bounce' && m.air > 0.4 && !jumps) {
        jumps = true;
        g = restore(JSON.stringify(g.s));
      }
      if (m.step === 'run') assert.ok(g.nav.walkable(e.player), 'route must avoid other equipment');
      g.step(1 / 60);
    }
    const e = g.s.outing;
    assert.deepEqual(e.game.done, order);
    assert.ok(jumps);
    assert.equal(e.result.stars, index % 2 === 0 ? 1 : 3);
    assert.equal(e.game.hits, index % 2 === 0 ? 0 : 5);
    assert.equal(g.s.passport[17].play.best, e.result.score);
  }
});
import { picks, dropAt, fallX } from '../src/activities/orchard.ts';
test('The dog can rescue every dropped apple, even after a reload, while aimed catches earn the streak', () => {
  for (let trial = 0; trial < 24; trial++) {
    let g = start(14, trial);
    const mode = trial % 3,
      treats = g.s.snacks;
    let loaded = false;
    assert.ok(eventKey(g, ' '));
    for (let i = 0; i < 60 * 82 && !g.s.outing.result; i++) {
      const e = g.s.outing,
        m = e.game;
      if (m.step === 'drop' && mode === 0) pointAt(g, pt(fallX(m), 0));
      if (m.step === 'miss' && mode === 1) eventInput(g, 'basket');
      if (m.step === 'drop' && mode === 2) pointAt(g, pt(dropAt(m), 0), true);
      if (m.step === 'return' && !loaded) {
        g = restore(JSON.stringify(g.s));
        loaded = true;
      }
      g.step(1 / 60);
    }
    const e = g.s.outing;
    assert.equal(e.game.held.length, picks);
    assert.equal(e.game.direct, mode === 1 ? 0 : picks);
    assert.equal(e.game.record, e.game.direct);
    assert.equal(e.result.stars, mode === 1 ? 2 : 3);
    assert.equal(g.s.snacks, treats + 1);
    assert.equal(loaded, mode === 1);
    tick(g, 5);
    assert.equal(g.s.snacks, treats + 1);
  }
});
test('Missed fruit leaves the round playable, without granting a basket of snacks', () => {
  const g = start(14),
    treats = g.s.snacks;
  eventInput(g, 'basket');
  tick(g, 75);
  const e = g.s.outing;
  assert.equal(e.game.held.length, 0);
  assert.equal(g.s.snacks, treats);
  assert.ok(e.result);
});
