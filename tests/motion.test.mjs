import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { fresh, size } from '../src/life.ts';
import { breeds } from '../src/town.ts';
import { canine } from '../src/models/canine.ts';
import { bodyPlan } from '../src/models/breeds.ts';
import { footfall, gait, twoLink } from '../src/models/gait.ts';

function subject(i, age = 7) {
  const a = fresh('Ola', 0, 0, [{ name: breeds[i].dog, breed: i }]).family[1];
  Object.assign(a, { age, yaw: 0, x: 0, z: 0 });
  const model = canine(a, 0.65);
  let time = 0;
  function draw(pose, options = {}) {
    const { trick = 0, speed = 0, step = 0 } = options;
    Object.assign(a, { pose, trick, move: speed, stride: step });
    model.pose(++time);
    model.root.updateMatrixWorld(true);
  }
  return { a, draw, model };
}
test('Both elbow and stifle solvers reach the requested point, even when fully extended', () => {
  for (const fore of [true, false]) {
    for (const [y, z] of [
      [0.5, 0.11],
      [0.413, -0.175],
      [0.677, 0.23],
      [0, 0],
      [0.86, 0.098],
    ]) {
      const { top, bottom, delta } = twoLink(0.36, 0.329, y, z, fore);
      assert.ok(Number.isFinite(top) && Number.isFinite(bottom));
      const down = 0.36 * Math.cos(top) + 0.329 * Math.cos(bottom);
      const forward = 0.36 * Math.sin(top) + 0.329 * Math.sin(bottom);
      assert.ok(Math.abs(Math.hypot(down - y, forward - z) - Math.abs(delta)) < 1e-6);
    }
  }
});
test('Stance fixes the paw in world space at a walk, trot and gallop', () => {
  const v = new Vector3();
  for (const [i, breed] of breeds.entries()) {
    const { a, draw, model } = subject(i);
    const d = bodyPlan(a);
    const joints = model.mesh.skeleton.bones.filter((b) => b.name === 'paw');
    assert.equal(joints.length, 4);
    for (const speed of [1.32, 2.7, breed.speed]) {
      const g = gait(d, speed);
      let lastZ = [];
      const samples = [0, 0, 0, 0];
      for (let step = 0; step < 40; step++) {
        const phase = step / 40;
        const length = d.scale * size(a) * g.stride;
        a.z = phase * length;
        draw('walk', { speed, step: 4 * a.z });
        for (const [j, paw] of joints.entries()) {
          if (!footfall(g, phase, j >= 2, j % 2 === 0 ? -1 : 1).planted) {
            delete lastZ[j];
            continue;
          }
          paw.getWorldPosition(v);
          if (lastZ[j] !== undefined) {
            assert.ok(
              Math.abs(lastZ[j] - v.z) < (0.05 * length) / 40,
              breed.dog + ' slides on a planted foot at ' + speed,
            );
          }
          const bottom = v.y - 0.069 - d.paw * 0.781 * size(a) * d.scale;
          assert.ok(Math.abs(bottom) < 0.024, breed.dog + ' lost contact with the ground');
          lastZ[j] = v.z;
          samples[j]++;
        }
      }
      assert.ok(samples.every((n) => n > 8));
    }
    model.dispose();
  }
});
test('Snouts, ears, tags and tails stay out of the floor while sniffing or resting', () => {
  const v = new Vector3();
  for (let i = 0; i < breeds.length; i++) {
    for (const age of [1, 8]) {
      const { draw, model } = subject(i, age);
      const { mesh } = model;
      const positions = mesh.geometry.attributes.position;
      for (const [pose, trick] of [['idle'], ['sniff'], ['rest'], ['train', 0], ['train', 1], ['train', 3]]) {
        draw(pose, { trick });
        let lowest = Infinity;
        for (let index = 0; index < positions.count; index++) {
          mesh.applyBoneTransform(index, v.fromBufferAttribute(positions, index));
          lowest = Math.min(lowest, v.y);
        }
        assert.ok(
          Math.abs(lowest) < 0.037,
          breeds[i].dog + ' (' + age + ') ' + pose + ' floor offset ' + lowest,
        );
      }
      model.dispose();
    }
  }
});
test('A hand reaches each dog’s paw and food is offered at muzzle height', async () => {
  const { partnerFocus } = await import('../src/models/interaction.ts');
  const { keeper } = await import('../src/models/keeper.ts');
  const { partnerDistance } = await import('../src/life.ts');
  const people = Array.from({ length: 4 }, (_, i) => {
    const a = fresh('Home', i, i, [{ breed: 0, name: 'Dog' }]).family[0];
    return { a, model: keeper(a, 0.62) };
  });
  let now = 0;
  for (const age of [1, 8])
    for (let i = 0; i < 8; i++) {
      const { a, model } = subject(i, age);
      for (const action of ['train', 'pet', 'treat'])
        for (const { a: b, model: h } of people) {
          Object.assign(a, { x: 0, z: partnerDistance(a, action), yaw: Math.PI, pose: action, trick: 1 });
          Object.assign(b, { x: 0, z: 0, yaw: 0, pose: action });
          const prop = action === 'train' ? 'paw' : action === 'treat' ? 'mouth' : 'head';
          const limit = action === 'train' ? 0.085 : action === 'treat' ? 0.13 : 0.167;
          for (let frame = 0; frame < 6; frame++) {
            now += frame === 0 ? 1 : 0.11;
            model.pose(now, 0, { x: 0, z: 0, y: action === 'train' ? 1.961 : 1.591 });
            h.pose(now, 0, partnerFocus(a, model));
            const gap = h.at('palm').distanceTo(model.at(prop));
            assert.ok(gap < limit, action + ' with ' + a.name + ' and ' + b.portrait + ' gap ' + gap);
            assert.ok(model.at('mouth').distanceTo(h.at('mouth')) > 0.27);
          }
        }
      model.dispose();
    }
  for (const { model } of people) model.dispose();
});
