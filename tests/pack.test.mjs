import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { distance, places, breeds } from '../src/town.ts';
const start = (...ids) =>
  new Life(
    fresh(
      'Ola',
      0,
      0,
      (ids.length ? ids : [0, 1, 2, 3]).map((breed) => ({ name: breeds[breed].dog, breed })),
    ),
  );
function until(g, ok, dt = 1 / 60) {
  for (let k = 0; k < 45 / dt; k++) {
    if (ok(g)) return;
    g.step(dt);
  }
  assert.fail('timeout ' + JSON.stringify(g.s.wish));
}
test('Both dogs bow, run and exchange roles at each of the 25 places, with the other family members out of their way', () => {
  let runs = 0;
  for (let i = 0; i < places.length; i++) {
    for (const sel of [0, 1, 2, 4]) {
      const g = start();
      g.select(sel);
      g.travel(i, true);
      const other = (g.s.buddy % 4) + 1;
      assert.ok(g.begin('play', other));
      const a = g.pup,
        b = g.s.family[other];
      const plan = g.s.task.romp;
      assert.ok(plan);
      const inviting = new Set();
      let moved = 0;
      until(
        g,
        () => {
          if (!g.s.task) return true;
          assert.ok(g.nav.walkable(a) && g.nav.walkable(b));
          if (g.s.task.started) {
            if (a.invite) inviting.add(a);
            if (b.invite) inviting.add(b);
            assert.ok(distance(a, b) > 1.44);
            if (a.move && b.move) moved++;
            for (const c of g.s.family) {
              if (c === a || c === b) continue;
              assert.ok(distance(c, a) > 0.72 && distance(c, b) > 0.72);
            }
          }
        },
        1 / 30,
      );
      assert.equal(inviting.size, 2);
      if (moved > 60) runs++;
      assert.equal(g.s.count.play, 1);
      assert.ok(g.s.family.concat(g.s.town).every((a) => !a.watching && !a.invite));
    }
  }
  assert.ok(runs > 96);
});
test('Choosing another dog interrupts a spontaneous invitation. A finished game only increases the friendship of its two players', () => {
  let g = start();
  const pos = { x: g.human.x, z: g.human.z };
  until(g, () => g.s.meet?.time >= 1.8);
  const k = g.s.meet.route.first,
    j = g.s.meet.route.second;
  const cancel = restore(JSON.stringify(g.s));
  cancel.select(k);
  assert.ok(!cancel.s.meet);
  assert.ok(cancel.s.family.every((m) => !m.watching && !m.invite));
  assert.equal(cancel.s.count.tag, undefined);
  g = restore(JSON.stringify(g.s));
  until(g, () => !g.s.meet);
  assert.equal(g.s.count.tag, 1);
  assert.equal(g.s.family[k].pack[j], g.s.family[j].pack[k]);
  assert.ok(g.s.family[k].pack[j] > 0);
  assert.equal(g.s.count.play, undefined);
  assert.ok(distance(g.human, pos) < 0.001);
  assert.ok(g.s.family.every((m) => !m.watching && !m.invite));
});
test('Older dogs have a gentle nose-to-nose greeting and skip the sprint', () => {
  const g = start(1, 7);
  g.s.family[2].age = 18;
  assert.ok(g.begin('play', 2));
  assert.ok(g.s.task.romp.slow);
  until(g, () => g.s.task.started);
  const a = { ...g.pup },
    b = { ...g.s.family[2] };
  until(g, () => !g.s.task);
  assert.ok(distance(g.pup, a) < 0.01 && distance(g.s.family[2], b) < 0.01);
  assert.equal(g.s.count.play, 1);
});
test('The wish follows temperament, place and physical needs and a save retains the dog’s own request', () => {
  for (const [breed, location, attrs, kind] of [
    [0, 4, {}, 'fetch'],
    [1, 4, {}, 'pet'],
    [2, 1, {}, 'fetch'],
    [3, 14, {}, 'dig'],
    [0, 4, { food: 29 }, 'meal'],
    [4, 4, { energy: 27 }, 'rest'],
    [6, 4, { clean: 24 }, 'wash'],
    [7, 1, { trait: 3 }, 'train'],
    [0, 1, { jealous: 18 }, 'pet'],
    [0, 1, { sick: true }, 'pet'],
    [1, 4, { lastRequest: 'pet' }, 'treat'],
  ]) {
    let g = start(breed);
    g.travel(location, true);
    g.s.wishSoon = 0;
    Object.assign(g.pup, attrs);
    until(g, () => g.s.wish?.ready);
    assert.equal(g.s.wish.kind, kind, 'Breed ' + breed + ' in ' + location);
    assert.equal(!!g.pup.carrying, kind === 'fetch');
    g = restore(JSON.stringify(g.s));
    const other = restore(JSON.stringify(g.s));
    other.travel(3, true);
    assert.ok(!other.s.wish && !other.pup.invite && !other.pup.carrying);
    assert.ok(g.respond());
    assert.equal(g.s.task.who, 1);
    assert.equal(g.s.task.act, kind);
    assert.ok(!g.s.wish);
    assert.equal(g.respond(), false);
    g = restore(JSON.stringify(g.s));
    until(g, () => !g.s.task);
    assert.equal(g.s.count.wish, 1);
    assert.equal(g.pup.wishes, 1);
    assert.ok(g.pup.bond >= 19);
  }
});
test('An ignored or cancelled wish has no penalty and can never consume supplies', () => {
  const g = start(1);
  g.pup.lastRequest = 'pet';
  g.s.wishSoon = 0.05;
  until(g, () => g.s.wish?.ready);
  const h = restore(JSON.stringify(g.s));
  const initial = g.s.snacks;
  assert.ok(h.respond());
  h.walk({ x: 1, z: 0 });
  assert.equal(h.s.snacks, initial);
  assert.ok(!h.s.count.wish);
  until(g, () => !g.s.wish);
  assert.equal(g.s.snacks, initial);
  assert.equal(g.pup.bond, 15);
  assert.ok(!g.pup.jealous && !g.pup.invite);
});
test('A selected pet never walks on its own to make a request. Manual answers count too', () => {
  const g = start(0);
  g.select(1);
  const p = { ...g.pup };
  until(g, () => g.s.wish?.ready);
  assert.ok(distance(p, g.pup) < 0.001);
  assert.ok(g.begin(g.s.wish.kind));
  until(g, () => !g.s.task);
  assert.equal(g.pup.wishes, 1);
  const r = start(0);
  r.select(1);
  until(r, () => r.s.wish?.ready);
  r.step(1 / 40, { x: 1, z: 0 });
  assert.ok(!r.s.wish && !r.pup.carrying);
  assert.ok(r.pup.move > 0);
});
