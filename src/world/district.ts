import { T, Batch, shapes, type Group } from '../sculpt.ts';
import { sweepRate } from './lighthouse.ts';
import { streetSurface } from './sightline.ts';
import type { Sight } from './visibility.ts';

const medium = new T.SphereGeometry(0.5, 8, 5);
const small = new T.IcosahedronGeometry(0.527, 0);
const shortRod = new T.CylinderGeometry(0.5, 0.5, 1, 7);
const smallCup = new T.CylinderGeometry(0.5, 0.36, 1, 7);
const lowRing = new T.TorusGeometry(0.44, 0.06, 4, 16);
type Item = { mesh: T.Mesh; radius: number; thickness: number };
function shape({ mesh, radius, thickness }: Item, density: number) {
  const px = radius * density;
  const g = mesh.geometry;
  if (g === shapes.ball && px < 22) return px < 8 ? small : medium;
  if (g === shapes.bud && px < 11) return small;
  if (g === shapes.soft && px < 14) return shapes.box;
  if (g === shapes.ring && px < 37) return lowRing;
  if (thickness * density < 14) {
    if (g === shapes.cylinder) return shortRod;
    if (g === shapes.cup) return smallCup;
  }
  return g;
}

// Expensive traversal and matrix propagation happen only after a layout change.
// The moving camera filters a flat list of parts without rebuilding the lot.
export class District extends Batch {
  private items: Item[] = [];
  private key = 0;
  // Detailed trees and masonry already share one buffer per object. Keep
  // their own material and use the same parent transform as the instanced lot.
  private special = new Map<T.Mesh, T.Mesh>();
  private moving: { instance: T.Mesh; base: T.Matrix4; motion: string }[] = [];
  private offset = new T.Matrix4();
  private buckets = new Map<T.BufferGeometry, T.Mesh[]>();
  private bounds: { mesh: T.Mesh; sphere: T.Sphere }[] = [];
  // Furniture editing creates fresh geometry. Permanently drop the prior
  // room here, while ordinary visibility updates keep their cached meshes.
  replace(roots: Group[]) {
    for (const [source, instance] of this.special) {
      this.root.remove(instance);
      if (!source.userData.shared) source.geometry.dispose();
    }
    this.special.clear();
    this.update(roots);
  }
  unload() {
    this.root.visible = false;
    this.replace([]);
    this.buckets.clear();
  }
  protected override finish(m: T.Mesh) {
    return m.geometry === shapes.shadow ? m.material : streetSurface;
  }
  override update(roots: Group[]) {
    for (const node of this.special.values()) node.visible = false;
    this.items.length = 0;
    this.bounds.length = 0;
    this.moving.length = 0;
    this.key = -1;
    for (const root of roots) {
      root.updateMatrixWorld(true);
      root.traverseVisible((node) => {
        const mesh = node as T.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.userData.unique) {
          let instance = this.special.get(mesh);
          if (!instance) {
            instance = mesh.clone(false);
            instance.customDepthMaterial = mesh.customDepthMaterial;
            instance.matrixAutoUpdate = false;
            this.special.set(mesh, instance);
            this.root.add(instance);
          }
          instance.matrix.copy(mesh.matrixWorld);
          instance.matrixWorldNeedsUpdate = true;
          instance.visible = true;
          if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
          const sphere = mesh.geometry.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld);
          if (mesh.userData.motion) {
            this.moving.push({ instance, base: instance.matrix.clone(), motion: mesh.userData.motion });
            sphere.radius += 0.849;
          }
          this.bounds.push({ mesh: instance, sphere });
          return;
        }
        const m = mesh.matrixWorld.elements;
        const a = Math.hypot(m[0], m[1], m[2]);
        const b = Math.hypot(m[4], m[5], m[6]);
        const c = Math.hypot(m[8], m[9], m[10]);
        this.items.push({ mesh, radius: 0.5 * Math.hypot(a, b, c), thickness: Math.max(a, c) });
      });
    }
  }
  show(sight: Sight, time = 0, beacon?: number) {
    for (const { instance, base, motion } of this.moving) {
      const offset = this.offset;
      const phase = time + base.elements[12] * 0.819;
      if (motion === 'windmill') offset.makeRotationZ(-time * 0.697);
      else if (motion === 'beam') offset.makeRotationY(beacon ?? time * sweepRate);
      else {
        const afloat = motion === 'sailing';
        offset.makeRotationZ((afloat ? 0.064 : 0.024) * Math.sin(phase * (afloat ? 1.39 : 0.814)));
        offset.setPosition(0, (afloat ? 0.088 : 0.183) * Math.sin(phase * (afloat ? 2.16 : 0.912)), 0);
      }
      instance.matrix.multiplyMatrices(base, offset);
      instance.matrixWorldNeedsUpdate = true;
    }
    if (this.key === sight.revision) return;
    // Three culls the camera and shadow map independently. Hide whole
    // models whose silhouettes and projected shadows are both off screen.
    for (const { mesh, sphere } of this.bounds) {
      const { x, y, z } = sphere.center;
      mesh.visible = sight.covers(x, y, z, sphere.radius, mesh.castShadow);
    }
    for (const list of this.buckets.values()) list.length = 0;
    for (const item of this.items) {
      const { mesh, radius } = item;
      const m = mesh.matrixWorld.elements;
      if (
        radius * sight.units < 0.881 ||
        !sight.covers(m[12], m[13], m[14], radius, mesh.geometry !== shapes.shadow)
      )
        continue;
      const g = shape(item, sight.units);
      let list = this.buckets.get(g);
      if (!list) {
        list = [];
        this.buckets.set(g, list);
      }
      list.push(mesh);
    }
    this.drawBuckets(this.buckets);
    this.key = sight.revision;
  }
}
