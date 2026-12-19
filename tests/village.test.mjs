import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Box3, Vector3 } from 'three';
import { landmark } from '../src/world/buildings.ts';
import { doghouse, bistro, stall } from '../src/world/plaza.ts';
import { District } from '../src/world/district.ts';
import { Scene } from 'three';

function inspect(g, name) {
  const box = new Box3().setFromObject(g);
  assert.ok(!box.isEmpty(), name);
  assert.ok(box.min.y > -0.11, name + ' under pavement');
  g.traverse((o) => {
    if (!o.isMesh || !o.userData.unique) return;
    const geo = o.geometry;
    const count = geo.attributes.position.count;
    for (const a of Object.values(geo.attributes)) {
      assert.equal(a.count, count, name + ' inconsistent attributes');
      assert.ok(a.array.every(Number.isFinite), name + ' malformed vertex');
    }
    assert.ok(
      geo.index.array.every((i) => i < count),
      name + ' missing vertex',
    );
    assert.ok(!o.material.transparent);
  });
  return box.getSize(new Vector3());
}
test('Buildings fit the street plan including eaves, ornaments and verandas', () => {
  const sizes = new Set();
  for (const i of [3, 5, 6, 7]) {
    const g = new Group();
    landmark(g, i);
    const v = inspect(g, 'district ' + i);
    assert.ok(v.x >= 10 && v.x < 12.5 && v.z > 7.2 && v.z < 9.91, 'footprint ' + i);
    assert.ok(v.y > 4.5 && v.y < 10, 'height ' + i);
    sizes.add(v.y.toFixed(2));
  }
  assert.equal(sizes.size, 4);
});
test('Stalls, shelters and parasols have complete, finite surfaces', () => {
  for (const [name, build] of [
    ['café', bistro],
    ['grocer', stall],
    ['doghouse', (g) => doghouse(g, 6)],
  ]) {
    const g = new Group();
    build(g);
    const size = inspect(g, name);
    assert.ok(size.x < 4.2 && size.y < 4.1 && size.z < 4.12);
  }
});
test('Replacing furniture releases private geometry without freeing live lot parts', () => {
  const g = new Group(),
    other = new Group(),
    district = new District(new Scene());
  doghouse(g, 6);
  doghouse(other, 4);
  let disposed = 0;
  g.traverse((o) => {
    if (o.userData.unique) o.geometry.addEventListener('dispose', () => disposed++);
  });
  district.replace([g]);
  district.update([g]);
  assert.equal(disposed, 0);
  district.replace([other]);
  assert.equal(disposed, 1);
  district.replace([]);
  assert.equal(disposed, 1);
});
test('The cutaway follows the dog in camera space and leaves distant shops clickable', async () => {
  const { OrthographicCamera } = await import('three');
  const { clearView, cutout } = await import('../src/world/sightline.ts');
  const cam = new OrthographicCamera(-12, 12, 8, -8, 0.1, 157);
  const position = new Vector3(12, 0.814, -34);
  clearView(position.x, position.y, position.z, 1.29);
  for (const angle of [0, 0.781, Math.PI * 0.5, Math.PI, 4.3]) {
    const direction = new Vector3(Math.sin(angle), 0.891, Math.cos(angle)).normalize();
    cam.position.copy(position).addScaledVector(direction, 52);
    cam.lookAt(position);
    cam.updateMatrixWorld();
    const hedge = position.clone().addScaledVector(direction, 3.8);
    assert.ok(cutout(hedge, cam));
    assert.ok(!cutout(position.clone().sub(direction), cam));
    hedge.add(new Vector3(3.55 * Math.cos(angle), 0, -3.55 * Math.sin(angle)));
    assert.ok(!cutout(hedge, cam));
  }
  clearView(0, 0, 0, 0);
});
test('The cutaway home and street furniture have complete solid surfaces', async () => {
  const { furniture } = await import('../src/scenery.ts');
  for (const name of [
    'bench',
    'mail',
    'garden',
    'lantern',
    'fence',
    'shelf',
    'desk',
    'table',
    'kitchen',
    'sofa',
    'chair',
    'rug',
    'tub',
    'lamp',
    'cushion',
    'bowl',
    'plant',
    'flower',
    'back',
    'side',
  ]) {
    const node = new Group();
    furniture(name, node);
    const size = inspect(node, name);
    assert.ok(size.x > 0 && size.y > 0 && size.z > 0);
  }
});
test('Meshes preserve their world position while leaving and re-entering the visible area', async () => {
  const { Sight } = await import('../src/world/visibility.ts');
  const g = new Group(),
    district = new District(new Scene()),
    sight = new Sight();
  g.position.set(13, 0, 9);
  doghouse(g, 4);
  district.update([g]);
  const special = district.root.children.find((n) => n.userData.unique);
  const show = (x, z) => {
    sight.set(x, 1, z, 0, 0.7, 12, 8, 720, 0.44, -0.45);
    district.show(sight);
    return special.visible;
  };
  assert.ok(show(13, 9));
  assert.ok(!show(-11, -22));
  assert.ok(show(14, 8));
  assert.equal(special.matrix.elements[12], 13);
  assert.equal(special.matrix.elements[14], 9);
});
