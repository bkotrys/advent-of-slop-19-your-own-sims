import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, OrthographicCamera } from 'three';
import { seeded, fixtures, places } from '../src/town.ts';
import { nearby } from '../src/world/stream.ts';
import { half } from '../src/world/attributes.ts';
import { Sight, coldSpots } from '../src/world/visibility.ts';

test('Culling keeps props and projected shadows inside both landscape and portrait views', () => {
  const sight = new Sight();
  const random = seeded(1918);
  let samples = 0;
  for (let j = 0; j < 90; j++) {
    const x = random() * 66 - 33,
      z = random() * 66 - 33,
      y = 0.2 + random() * 1.7;
    const elevation = 0.176 + random() * 0.737,
      yaw = random() * 6.28,
      aspect = 0.441 + random() * 2;
    const h = 4.2 + random() * 21,
      w = h * aspect;
    const cam = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.01, 170);
    cam.position.set(
      x + 52 * Math.sin(yaw) * Math.cos(elevation),
      y + 52 * Math.sin(elevation),
      z + 52 * Math.cos(yaw) * Math.cos(elevation),
    );
    cam.lookAt(x, y, z);
    cam.updateMatrixWorld();
    const sx = random() * 1.67 - 0.825,
      sz = 0.21 - random();
    sight.set(x, y, z, yaw, elevation, w, h, 1000, sx, sz);
    for (let i = 0; i < 420; i++) {
      const v = new Vector3(x + (random() - 0.5) * 53, random() * 7, z + (random() - 0.5) * 53);
      const shadow = new Vector3(v.x + sx * v.y, 0, v.z + sz * v.y);
      for (const q of [v, shadow]) {
        const screen = q.clone().project(cam);
        if (Math.max(Math.abs(screen.x), Math.abs(screen.y)) <= 1) {
          samples++;
          assert.ok(sight.covers(v.x, v.y, v.z, 0, true));
          const region = { left: v.x - 0.172, right: v.x + 0.426, top: v.z - 0.943, bottom: v.z + 0.11 };
          assert.ok(sight.crosses(region, v.y, 0), 'on-screen footprint or shadow must load');
        }
      }
    }
  }
  assert.ok(samples > 7000);
});
test('Standing still reuses visible geometry while walking invalidates its bounds', () => {
  const sight = new Sight();
  const view = (x) => sight.set(x, 0.65, 0, 0, 0.7, 24, 13.4, 768, 0.4, -0.54);
  view(0);
  const old = sight.revision;
  view(0.001);
  assert.equal(sight.revision, old);
  assert.ok(sight.covers(0, 0, 0, 2));
  assert.equal(sight.covers(25, 1, 0, 2), false);
  view(25);
  assert.notEqual(sight.revision, old);
  assert.ok(sight.covers(25, 1, 0, 2));
});
test('The initial camera loads the area around the family and does not lose props on the waterfront or at the edges', () => {
  const sight = new Sight();
  sight.set(0, 0.65, 0, 0.51, 0.75, 21.52, 13.45, 900, 0.91, -0.4);
  const loaded = places.map((_, k) => nearby(sight, k));
  assert.ok(loaded[4]);
  assert.ok(loaded.filter(Boolean).length < 10);
  for (const f of fixtures) {
    sight.set(f.x, 0.6, f.z, f.x * 0.163, 0.754, 8, 7.3, 800, -0.89, -0.42);
    assert.ok(nearby(sight, f.place), f.place + ' missing ' + f.type);
  }
});
test('Eviction protects every currently visible district even on an ultrawide display', () => {
  const rows = new Map(
    [8, 3, 14, 19, 10, 7, 13, 16, 6].map((n, i) => [n, { rendered: [8, 5, 9, 10, 10, 10, 10, 10, 6][i] }]),
  );
  assert.deepEqual(coldSpots(rows, 10, 9), []);
  assert.deepEqual(coldSpots(rows, 10, 7), [3, 6]);
  assert.deepEqual(coldSpots(rows, 10, 3), [3, 6, 8, 14]);
});
test('Compact vertex buffers preserve signed normals, subtle colours, and highlights brighter than white', () => {
  const data = [-1, 0.001, 1, 1.63, 0.346, -0.556];
  const attr = half(data);
  assert.equal(attr.array.byteLength, data.length * 2);
  assert.equal(attr.count, 2);
  for (let i = 0; i < attr.count; i++) {
    const values = [attr.getX(i), attr.getY(i), attr.getZ(i)];
    values.forEach((v, j) => assert.ok(Math.abs(v - data[i * 3 + j]) < 0.001));
  }
});
import { presets, quality, pixelRatio } from '../src/resolution.ts';
test('Low resolution preserves UI size and the canvas stays within budget even on a wide high-DPI screen', () => {
  assert.equal(quality(null), 'normal');
  assert.equal(quality('bad-option'), 'normal');
  const caps = [864000, 2350000, 3888000];
  for (const [w, h, dpr] of [
    [390, 844, 3],
    [844, 390, 2],
    [1440, 900, 1],
    [1440, 900, 2],
    [7680, 2160, 1.25],
  ]) {
    let last = 0;
    for (const [k, m] of presets.entries()) {
      const ratio = pixelRatio(m, w, h, dpr);
      assert.ok(w * h * ratio * ratio <= caps[k] + 0.01);
      assert.ok(Math.max(w, h) * ratio <= 4096.01);
      assert.ok(ratio >= last && ratio > 0);
      last = ratio;
    }
  }
});
