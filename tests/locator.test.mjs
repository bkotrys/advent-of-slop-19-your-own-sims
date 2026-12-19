import test from 'node:test';
import assert from 'node:assert/strict';
import { pt, distance, district, places, seeded, Navigation, walkable } from '../src/town.ts';
import { wholeTown, localMap, onMap, fromMap, zoomMap, paneAt, groupAt, walkPoint } from '../src/locator.ts';
import { Life, fresh, restore } from '../src/life.ts';
test('Every district projects to the same walkable point on the live map, zoom or local compass', () => {
  for (const place of places) {
    const p = place.p;
    const mini = localMap(p);
    for (const frame of [wholeTown(), mini, paneAt(p, 15), paneAt(p, 6)]) {
      const xy = onMap(p, frame);
      assert.ok(Math.max(Math.abs(xy.x - 0.5), Math.abs(xy.z - 0.5)) <= 0.5);
      assert.ok(distance(fromMap(xy.x, xy.z, frame), p) < 1e-8);
      // The fixed-radius compass extends into the open sea. Only the large chart zooms.
      if (frame === mini) continue;
      const zoom = zoomMap(frame, 1.548, xy.x, xy.z);
      assert.ok(distance(fromMap(xy.x, xy.z, zoom), p) < 1e-8);
    }
  }
});
test('Routes from the live map place the pack safely, including the end of the wooden pier', () => {
  const nav = new Navigation(),
    r = seeded(8353);
  const pier = pt(-61, 72);
  for (const q of [
    pier,
    ...places.map((x) => x.p),
    ...Array.from({ length: 930 }, () => pt(184 * r() - 92, 185 * r() - 95)),
  ]) {
    const a = walkPoint(nav, q),
      i = Math.floor(5 * r());
    const members = groupAt(q, nav, i, 5);
    assert.deepEqual(members[i], a);
    for (const [k, p] of members.entries()) {
      assert.ok(walkable(p));
      assert.ok(members.every((b, j) => j === k || distance(b, p) > 1.21));
      if (q === pier) assert.ok(Math.abs(p.x + 61) < 1.17 && p.z >= 65.6);
    }
  }
});
test('Retarget mid-route then save and resume an arbitrary spot between the landmark centres', () => {
  const g = new Life(fresh('Kate', 0, 0, [{ name: 'Tika', breed: 3 }]));
  g.navigate(pt(-61, 23));
  for (let i = 0; i < 80; i++) g.step(1 / 50);
  const point = pt(49.374, -25.101);
  g.navigate(point);
  assert.equal(g.s.travel, district(point));
  const resumed = restore(JSON.stringify(g.s));
  for (let i = 0; i < 2600 && resumed.s.travel !== -1; i++) resumed.step(1 / 50);
  assert.ok(distance(resumed.active, point) < 0.015);
  resumed.navigate(pt(-61, 72), true);
  assert.equal(resumed.here, 20);
  assert.ok(resumed.s.visited.includes(20));
  assert.ok(resumed.s.family.every((a) => a.path.length === 0));
});
