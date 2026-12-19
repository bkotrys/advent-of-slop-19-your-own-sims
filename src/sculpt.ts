import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { T };
export type Group = T.Group;
export const shapes = {
  soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.118),
  box: new T.BoxGeometry(),
  ball: new T.SphereGeometry(0.5, 12, 9),
  bud: new T.IcosahedronGeometry(0.527, 1),
  cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 16),
  cup: new T.CylinderGeometry(0.5, 0.36, 1, 12),
  cone: new T.ConeGeometry(0.5, 1, 12),
  fir: new T.CylinderGeometry(0.053, 0.5, 1, 10),
  ring: new T.TorusGeometry(0.44, 0.06, 7, 32),
  shadow: new T.PlaneGeometry(),
};
export type Shape = keyof typeof shapes;
export function group(parent?: T.Object3D, x = 0, y = 0, z = 0, angle = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = angle;
  parent?.add(g);
  return g;
}
const matte = new T.MeshStandardMaterial({ roughness: 0.88 });
const shadowMap = () => {
  const el = document.createElement('canvas');
  el.width = el.height = 64;
  const g = el.getContext('2d')!,
    v = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  v.addColorStop(0, 'rgba(49,26,17,.47)');
  v.addColorStop(0.4, 'rgba(52,37,29,.28)');
  v.addColorStop(1, 'rgba(53,42,38,0)');
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  return map;
};
let shade: T.MeshBasicMaterial | undefined;
function shadowMaterial() {
  return (shade ??= new T.MeshBasicMaterial({ map: shadowMap(), depthWrite: false, transparent: true }));
}
const paint = new Map<number, T.Color>();
export function part(
  parent: T.Object3D,
  type: Shape,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  const m = new T.Mesh(shapes[type], type === 'shadow' ? shadowMaterial() : matte);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, ry, rz, 'YXZ');
  m.userData.ink = c;
  parent.add(m);
  return m;
}
export function shadow(p: T.Object3D, x: number, z: number, w: number, d: number, y = 0.015) {
  return part(p, 'shadow', 0xffffff, x, y, z, w, d, 1, -Math.PI / 2);
}
export function bar(
  p: T.Object3D,
  c: number,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  r: number,
  type: Shape = 'cylinder',
) {
  const dir = new T.Vector3(x2 - x1, y2 - y1, z2 - z1);
  const m = part(p, type, c, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, r, dir.length(), r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
  return m;
}
// Articulate parts in local space, batch by shared geometry.
export class Batch {
  root = new T.Group();
  private cache = new Map<T.BufferGeometry, T.InstancedMesh>();
  constructor(scene: T.Scene) {
    scene.add(this.root);
  }
  update(nodes: Group[]) {
    const buckets = new Map<T.BufferGeometry, T.Mesh[]>();
    for (const node of nodes) {
      node.updateMatrixWorld(true);
      node.traverseVisible((object) => {
        const m = object as T.Mesh;
        if (!m.isMesh) return;
        let bucket = buckets.get(m.geometry);
        if (!bucket) {
          bucket = [];
          buckets.set(m.geometry, bucket);
        }
        bucket.push(m);
      });
    }
    this.drawBuckets(buckets);
  }
  protected finish(m: T.Mesh) {
    return m.material;
  }
  protected drawBuckets(buckets: Map<T.BufferGeometry, T.Mesh[]>) {
    for (const mesh of this.cache.values()) mesh.visible = false;

    for (const [geo, items] of buckets) {
      if (!items.length) continue;
      let mesh = this.cache.get(geo);
      if (!mesh || items.length > mesh.instanceMatrix.count) {
        if (mesh) {
          this.root.remove(mesh);
          mesh.dispose();
        }
        mesh = new T.InstancedMesh(geo, this.finish(items[0]!), Math.max(8, Math.ceil(items.length * 1.28)));
        mesh.frustumCulled = false;
        mesh.receiveShadow = mesh.castShadow = geo !== shapes.shadow;
        this.cache.set(geo, mesh);
        this.root.add(mesh);
      }
      mesh.visible = true;
      mesh.count = items.length;
      for (const [i, m] of items.entries()) {
        mesh.setMatrixAt(i, m.matrixWorld);
        const c = m.userData.ink as number;
        if (!paint.has(c)) paint.set(c, new T.Color(c));
        mesh.setColorAt(i, paint.get(c)!);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  dispose() {
    for (const mesh of this.cache.values()) mesh.dispose();
    this.root.removeFromParent();
  }
}
