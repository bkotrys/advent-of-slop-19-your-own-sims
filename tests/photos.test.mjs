import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Photo } from '../src/photos.ts';
import { Life, fresh, dog } from '../src/life.ts';
import { breeds } from '../src/town.ts';
import { canine } from '../src/models/canine.ts';
import { keeper } from '../src/models/keeper.ts';

const household = (first = 0, person = 0) =>
  new Life(
    fresh(
      'Ola',
      person,
      0,
      breeds.slice(first, first + 4).map((b, i) => ({ name: b.dog, breed: first + i })),
    ),
  );
const subject = (d) => (dog(d) ? canine(d, 0.61) : keeper(d, 0.61));
const aspectRatios = [320 / 568, 390 / 844, 1, 16 / 9];

test('Studio shots leave a real task and the original family untouched', () => {
  const g = household();
  g.select(1);
  g.begin('fetch');
  const before = structuredClone(g.s);
  const photo = new Photo(g, 0);
  photo.set = 2;
  photo.pose = 6;
  photo.drag(192, 97, 320, 568);
  photo.magnify(1.38);
  photo.compose(0.54);
  assert.notEqual(photo.cast[0].pose, g.human.pose);
  const next = new Photo(g, 3, photo);
  assert.equal(next.set, 2);
  assert.equal(next.pose, 0);
  assert.deepEqual(g.s, before);
});

test('All eight dogs and four humans fit a default portrait in both orientations', () => {
  const point = new Vector3();
  for (const first of [0, 4]) {
    const g = household(first);
    for (const i of [1, 2, 3, 4, 5, 6]) {
      if (i > 4) g.human.portrait = 8 + first / 2 + i - 5;
      const shot = new Photo(g, Math.min(i, 5));
      const a = shot.cast[0];
      const model = subject(a);
      const positions = model.mesh.geometry.attributes.position;
      let t = 0;
      for (const ratio of aspectRatios) {
        const { h, eye, elevation } = shot.compose(ratio);
        model.pose((t += 2), 0, shot.focus());
        model.root.updateMatrixWorld(true);
        let x = 0,
          y = 0;
        for (let j = 0; j < positions.count; j += 5) {
          model.mesh.applyBoneTransform(j, point.fromBufferAttribute(positions, j));
          model.mesh.localToWorld(point);
          x = Math.max(x, Math.abs(point.x) / (ratio * h));
          y = Math.max(
            y,
            Math.abs((point.y - eye) * Math.cos(elevation) - point.z * Math.sin(elevation)) / h,
          );
        }
        assert.ok(x < 0.485 && y < 0.47, `${a.name} at ${ratio} occupies ±${x} × ±${y}`);
      }
      model.dispose();
    }
  }
});

test('Group photos separate faces when switching between a row and two rows', () => {
  for (const first of [0, 4]) {
    const shot = new Photo(household(first), 0);
    const actors = shot.cast.map(subject);
    for (const ratio of aspectRatios) {
      const { h, eye, elevation } = shot.compose(ratio);
      const seen = [];
      for (const model of actors) {
        model.pose(2, 0, shot.focus());
        const face = model.at('gaze');
        const x = face.x,
          y = (face.y - eye) * Math.cos(elevation) - face.z * Math.sin(elevation);
        assert.ok(Math.abs(y) + 0.54 < h * 0.5 && Math.abs(x) + 0.42 < ratio * h * 0.5);
        for (const [u, v] of seen) assert.ok(Math.hypot(u - x, v - y) > 0.696);
        seen.push([x, y]);
      }
    }
    actors.forEach((model) => model.dispose());
  }
});
