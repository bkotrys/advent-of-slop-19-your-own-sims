import test from 'node:test';
import assert from 'node:assert/strict';
import {
  pt,
  district,
  places,
  line,
  obstacles,
  seeded,
  Navigation,
  inside,
  walkable,
  edge,
  coast,
  sectors,
} from '../src/town.ts';
import { mazeCenter, maze } from '../src/outdoors.ts';
test('The new map has four times the original roaming area and preserves every saved town coordinate', () => {
  assert.equal(places.length, 25);
  assert.ok(2 * edge * (edge + coast) >= 4 * 80 * 80);
  for (let i = 0; i < places.length; i++) {
    const p = places[i].p,
      b = sectors[i];
    assert.equal(district(p), i);
    assert.ok(walkable(p));
    if (i < 9) assert.deepEqual(p, pt(((i % 3) - 1) * 26, (Math.floor(i / 3) - 1) * 26));
    for (const x of [b.left + 0.22, b.right - 0.22])
      for (const z of [b.top + 0.22, b.bottom - 0.22]) assert.equal(district(pt(x, z)), i);
  }
});
test('Every maze cell is accessible and open to the paths on both sides', () => {
  const nav = new Navigation();
  for (let i = 0; i < maze.w * maze.h; i++) {
    const q = mazeCenter(i);
    assert.ok(nav.walkable(q));
    for (const from of [pt(-41, 1), pt(-83, -6)]) {
      const path = nav.route(from, q);
      assert.deepEqual(path.at(-1), q);
    }
  }
});
test('Spatial grid agrees with the full collision list and permits a tangent to the fountain in both directions', () => {
  const r = seeded(191966);
  for (let k = 0; k < 20000; k++) {
    const p = pt((r() - 0.5) * edge * 2, r() * (edge + coast) - edge);
    assert.equal(walkable(p), !obstacles.some((f) => inside(p, f, f.w + 0.7, f.d + 0.7)));
  }
  const a = pt(2.5, -31),
    b = pt(1, -15.5);
  assert.ok(line(a, b) && line(b, a));
  assert.ok(!line(pt(2.49, -31), b));
});
import { meetingPoints } from '../src/outdoors.ts';
import { distance } from '../src/town.ts';
test('Every outdoor stop has dry room for all five family members regardless of their leader', () => {
  const nav = new Navigation();
  for (let i = 9; i < places.length; i++)
    for (let lead = 0; lead < 5; lead++) {
      const group = meetingPoints(i, 5, lead, nav);
      assert.deepEqual(group[lead], places[i].p);
      for (const [k, q] of group.entries()) {
        if (i === 10) assert.ok(q.x >= -26.689);
        assert.ok(nav.walkable(q));
        assert.ok(
          group.every((pos, j) => j === k || distance(q, pos) > 1.21),
          'crowded ' + i,
        );
      }
    }
});
