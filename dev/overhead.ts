/**
 * Generate the north-up relief texture for both navigators from the live
 * mesh definitions. In the Vite dev page, call
 *   (await import('./dev/overhead.ts')).buildOverhead().toBlob(...)
 * to re-bake it when the terrain or town layout changes.
 * This module is excluded from the shipped app.
 */
import * as T from 'three';
import { District } from '../src/world/district.ts';
import { Sight } from '../src/world/visibility.ts';
import { Life, fresh } from '../src/life.ts';
import { lot, interior } from '../src/scenery.ts';
import { places, pt } from '../src/town.ts';
import { terrain } from '../src/world/terrain.ts';
import { garden } from '../src/world/garden.ts';
import { sea } from '../src/world/surf.ts';
import { ridge } from '../src/world/ridge.ts';
import { Lake } from '../src/world/lake.ts';
import { Daylight } from '../src/world/daylight.ts';
import { clearView } from '../src/world/sightline.ts';
import { chartExtent } from '../src/locator.ts';

export function buildOverhead(res = 3072) {
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(res, res);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const field = terrain();
  scene.add(field.plane, sea());
  const cover = garden(scene, field.meadow, []);
  const g = new Life(fresh('Map', 0, 0, [{ breed: 0, name: 'Dog' }]));
  g.s.minutes = 658;
  const light = new Daylight(scene),
    target = pt(0, 0);
  const a = 1.247,
    extent = chartExtent,
    h = extent * Math.sin(a);
  const cam = new T.OrthographicCamera(-extent, extent, h, -h, 0.5, 445);
  cam.position.set(0, Math.sin(a) * 194, Math.cos(a) * 194);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld(true);
  const sight = new Sight();
  const shadow = light.position(g, target);
  sight.set(0, 0, 0, 0, a, extent * 2, h * 2, res, shadow.x, shadow.z);
  light.draw(g, 0, target, sight, cam, true);
  scene.fog = null;
  for (const node of scene.children) {
    if (node instanceof T.DirectionalLight && node.castShadow) {
      node.position.multiplyScalar(5);
      const c = node.shadow.camera;
      Object.assign(c, { left: -155, right: 155, top: 155, bottom: -155, far: 402 });
      c.updateProjectionMatrix();
      node.shadow.mapSize.set(4096, 4096);
      node.shadow.normalBias = 0.108;
    }
  }
  clearView(0, 0, 0, 0);
  cover(sight);
  new Lake(scene).draw([], sight, 1.43, g);
  const surfaces = [ridge(), ...places.map((_, i) => lot(i)), interior(0, [])];
  for (const root of surfaces) {
    const l = new District(scene);
    l.update([root]);
    l.show(sight, 0);
  }
  renderer.render(scene, cam);
  const buffer = renderer.domElement;
  const result = document.createElement('canvas');
  result.width = result.height = res;
  const ink = result.getContext('2d')!;
  ink.filter = 'saturate(117%) contrast(106%)';
  ink.drawImage(buffer, 0, 0);
  renderer.dispose();
  renderer.forceContextLoss();
  return result;
}
