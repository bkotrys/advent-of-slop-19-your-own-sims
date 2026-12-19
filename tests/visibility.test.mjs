import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, OrthographicCamera } from 'three';
import { seeded } from '../src/town.ts';
import { Sight } from '../src/world/visibility.ts';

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
