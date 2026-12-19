import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, Life } from '../src/life.ts';
import { fixtures, Navigation, pt, edge, coast, distance } from '../src/town.ts';
const pack = () =>
  new Life(
    fresh('Dan', 2, 1, [
      { breed: 3, name: 'Borys' },
      { breed: 1, name: 'Tobi' },
    ]),
  );
test('The corner paths are walkable all the way to the new rail and never wrap across the map', () => {
  const nav = new Navigation();
  let from = pt(0, 0);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const destination = pt(95 * x, 95 * z);
      const path = nav.route(from, destination);
      assert.deepEqual(path.at(-1), pt(x * edge, z > 0 ? coast : -edge));
      assert.ok(!nav.walkable(destination));
      for (const to of path) {
        assert.ok(nav.line(from, to));
        from = to;
      }
    }
});
test('The forest log supports a nap and keeps the safe walkable point off its bark', () => {
  const g = pack();
  const wood = fixtures.find((f) => f.type === 'log');
  g.travel(0, true);
  g.select(1);
  assert.ok(g.begin('rest', -1, wood));
  assert.equal(g.pup.rest.item.type, 'bench');
  assert.ok(distance(g.pup.rest.step, wood) > 0.7);
  for (let i = 0; i < 1200 && !g.s.task?.started; i++) g.step(0.03);
  assert.equal(g.s.task?.started, true);
  assert.equal(g.pup.pose, 'rest');
});
test('Asking another dog to lie in the same bed does not send them into the sleeper', () => {
  const g = pack();
  const bed = fixtures.find((f) => f.type === 'cushion');
  g.select(1);
  assert.ok(g.begin('rest', -1, bed));
  const sleeper = g.pup;
  const reservation = sleeper.rest;
  g.select(2);
  assert.ok(reservation);
  sleeper.rest = reservation;
  sleeper.routine = 'rest';
  sleeper.pose = 'rest';
  sleeper.wait = 3;
  assert.equal(g.begin('rest', -1, bed), false);
  assert.equal(sleeper.rest, reservation);
  assert.equal(g.pup.rest, undefined);
});
