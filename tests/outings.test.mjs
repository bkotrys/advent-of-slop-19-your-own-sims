import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { pt, distance, walkable, places } from '../src/town.ts';
import { beginOuting, pointAt, chooseLanding, suggest, stamps } from '../src/outings/play.ts';
import { makeHike, exit, hikeStart } from '../src/outings/hike.ts';
const start = (i, breed = 0) => {
  const g = new Life(
    fresh('Zuzia', 2, 3, [
      { name: 'Bąbel', breed },
      { name: 'Filipek', breed: 1 },
    ]),
  );
  g.travel(i, true);
  assert.ok(beginOuting(g, i === 13 ? 'balloon' : 'hike'));
  return g;
};
function advance(g, time) {
  for (let f = 0; f < time * 60 && g.s.outing; f++) g.step(1 / 60);
}
test('Collect three physical keepsakes in each district. Assisted path also solves the maze', () => {
  for (let i = 9; i <= 24; i++) {
    if (i === 13) continue;
    const g = start(i, i % 8),
      o = g.s.outing;
    const money = g.s.cash;
    assert.equal(o.spots.length, 3);
    for (let j = 0; j < 90 && g.round; j++) {
      suggest(g);
      for (let k = 0; k < 8 * 60 && g.s.outing && (g.pup.path.length || o.stage === 'finish'); k++) {
        g.step(1 / 60);
        assert.ok(walkable(g.pup), 'Blocked position at ' + i + ' ' + JSON.stringify(pt(g.pup.x, g.pup.z)));
      }
    }
    assert.equal(o.taken.length, 3, 'Failed in ' + i + ' ' + JSON.stringify(o));
    assert.ok(!g.s.outing && !g.round, i);
    assert.ok(g.s.cash > money);
    assert.ok(g.pup.nose > 0);
    assert.equal(stamps(g.s.passport), 1);
    assert.equal(g.s.passport[i].dog, 'Bąbel');
    assert.equal(g.s.passport[i].visits, 1);
    assert.ok(g.s.passport[i].stars <= 2);
    if (i === 16) assert.ok(distance(g.pup, exit) < 1.07);
  }
});
test('A tap cannot take a shortcut through hedges. Reload resumes the same game', () => {
  let g = start(16);
  pointAt(g, exit);
  advance(g, 10);
  assert.ok(distance(g.pup, exit) > 8);
  assert.ok(distance(g.pup, hikeStart(16)) > 0);
  assert.ok(g.nav.line(hikeStart(16), g.pup));
  suggest(g);
  advance(g, 0.3);
  const old = g;
  g = restore(JSON.stringify(g.s));
  assert.deepEqual(g.s.outing, old.s.outing);
  assert.ok(g.round);
  g.cancel();
  assert.equal(g.s.outing, undefined);
  assert.ok(!g.round);
  assert.equal(stamps(g.s.passport), 0);
});
test('Every trail has three reachable objects and the orchards move between days', () => {
  for (let place = 9; place <= 24; place++) {
    if (place === 13) continue;
    const g = start(place);
    for (let day = 1; day <= 70; day++) {
      const o = makeHike(place, day);
      assert.equal(o.spots.length, 3);
      for (const a of o.spots) {
        assert.ok(walkable(a));
        const path = g.nav.route(hikeStart(place), a);
        assert.ok(path.length && distance(a, path.at(-1)) < 0.03, place);
      }
    }
    if (place === 14) assert.notDeepEqual(makeHike(14, 4).spots, makeHike(14, 5).spots);
  }
});
test('Balloon can fly home alone, be steered and land at a selected spot after reload', () => {
  const auto = start(13);
  advance(auto, 26);
  assert.ok(!auto.round && auto.here === 4);
  assert.equal(stamps(auto.s.passport), 1);
  const manual = start(13, 2);
  pointAt(manual, places[19].p);
  advance(manual, 7);
  const f = manual.s.outing;
  assert.equal(f.arrival, -1);
  assert.ok(f.z > -20);
  const g = restore(JSON.stringify(manual.s));
  assert.equal(g.s.outing.kind, 'balloon');
  const target = pt(-61, 72);
  chooseLanding(g, target);
  advance(g, 26);
  assert.equal(g.here, 20);
  assert.ok(distance(g.active, target) < 0.001);
  assert.ok(g.s.family.every((q) => walkable(q)));
  assert.equal(g.s.passport[13].stars, 3);
});
test('Cancel flight or refuse an exhausted dog without leaving another game running', () => {
  const g = start(13);
  advance(g, 4);
  g.cancel();
  assert.equal(g.here, 13);
  assert.ok(!g.s.outing && !g.round);
  assert.equal(stamps(g.s.passport), 0);
  assert.ok(!beginOuting(g, 'hike'));
  g.travel(21, true);
  g.pup.energy = 2;
  assert.ok(!beginOuting(g, 'hike'));
});
