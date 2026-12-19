import * as T from 'three';
import { skinMaterial, surface } from './surface.ts';

export type V3 = [number, number, number];
export type Joint = T.Bone;
export type Pigment = number | T.Color;
export type Paint = Pigment | ((x: number, y: number, z: number, along: number, theta: number) => Pigment);
export type Section = [number, number, number, number, number?];
type Influence = readonly [Joint, Joint, number];
export type Skinning = (u: number) => Influence;
type Finish = {
  sides?: number;
  steps?: number;
  material?: number;
  rotate?: V3;
  shape?: number;
  skin?: Skinning;
};
export const tau = Math.PI * 2;
export const clamp01 = (v: number) => Math.max(0, Math.min(v, 1));
export const smooth = (min: number, max: number, value: number) => {
  const n = clamp01((value - min) / (max - min));
  return n * n * (3 - 2 * n);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const swatch = new Map<number, T.Color>();
function resolve(color: Pigment): T.Color {
  if (typeof color !== 'number') return color;
  let known = swatch.get(color);
  if (!known) {
    known = new T.Color(color);
    swatch.set(color, known);
  }
  return known;
}
export const tint = (c: Pigment, s: number) => resolve(c).clone().multiplyScalar(s);
export const mix = (a: Pigment, b: Pigment, t: number) => resolve(a).clone().lerp(resolve(b), clamp01(t));
const roundPow = (v: number, n: number) => (n === 1 ? v : Math.sign(v) * Math.pow(Math.abs(v), n));
const radial = (a: number, e: number): [number, number] => [
  roundPow(Math.sin(a), e),
  roundPow(Math.cos(a), e),
];

// Cubic interpolation through hand-authored cross sections. Radii stay positive
// even next to an abrupt taper (the tip of a whisker, ear or toe).
function sample(curve: Section[], u: number) {
  const n = curve.length - 1,
    progress = clamp01(u) * n,
    index = Math.min(n - 1, Math.floor(progress)),
    t = progress - index;
  const a = curve[Math.max(0, index - 1)]!,
    b = curve[index]!,
    c = curve[index + 1]!,
    d = curve[Math.min(index + 2, n)]!;
  function cubic(i: number) {
    const u = a[i] ?? a[3],
      v = b[i] ?? b[3],
      w = c[i] ?? c[3],
      x = d[i] ?? d[3];
    return v + 0.5 * t * (w - u + t * (2 * u - 5 * v + 4 * w - x + t * (3 * (v - w) + x - u)));
  }
  return {
    p: new T.Vector3(cubic(0), cubic(1), cubic(2)),
    rx: Math.max(0.0002, cubic(3)),
    ry: Math.max(0.0002, cubic(4)),
  };
}
const basis = (rotate?: V3) =>
  rotate ? new T.Quaternion().setFromEuler(new T.Euler(...rotate, 'YXZ')) : null;
export function chainWeights(joints: Joint[], positions?: number[]): Skinning {
  const marks = positions || joints.map((_, i) => i / (joints.length - 1));
  return (u) => {
    let a = 0;
    while (a < marks.length - 2 && marks[a + 1]! < u) a++;
    const blend = clamp01((u - marks[a]!) / (marks[a + 1]! - marks[a]!));
    return [joints[a]!, joints[a + 1]!, blend];
  };
}

export class Rig {
  root = new T.Group();
  private joints: Joint[] = [];
  private positions: number[] = [];
  private colors: number[] = [];
  private coats: number[] = [];
  private indices: number[] = [];
  private weights: number[] = [];
  private bones: number[] = [];
  private space: number[] = [];
  readonly detail: number;
  constructor(detail = 1) {
    this.detail = detail;
  }
  joint(parent: Joint | null, x = 0, y = 0, z = 0, label = '') {
    const joint = new T.Bone();
    joint.name = label;
    joint.userData.index = this.joints.length;
    joint.position.set(x, y, z);
    this.joints.push(joint);
    (parent ?? this.root).add(joint);
    return joint;
  }
  private vertex(bone: Joint, p: T.Vector3, c: Pigment, type: number, influence?: Influence) {
    this.positions.push(p.x, p.y, p.z);
    const v = resolve(c);
    this.colors.push(v.r, v.g, v.b);
    this.coats.push(type);
    const main = bone.userData.index;
    this.space.push(main);
    if (influence) {
      const [a, b, t] = influence;
      this.bones.push(a.userData.index, b.userData.index, 0, 0);
      this.weights.push(1 - t, t, 0, 0);
    } else {
      this.bones.push(main, 0, 0, 0);
      this.weights.push(1, 0, 0, 0);
    }
  }
  private connect(sides: number) {
    const start = this.space.length - sides * 2;
    for (let j = 0; j < sides; j++) {
      const a = start + j,
        b = start + ((j + 1) % sides);
      this.indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  // Coordinate convention: positive Z is forward. A loop starts on the nose
  // (+Z for a vertical loft) and proceeds toward +X.
  oval(bone: Joint, at: V3, r: V3, color: Paint, options: Finish = {}) {
    const sides = Math.max(7, Math.round((options.sides ?? 12) * this.detail));
    const steps = Math.max(5, Math.round((options.steps ?? 8) * this.detail));
    const shape = options.shape ?? 1,
      rotation = basis(options.rotate);
    const origin = new T.Vector3(...at);
    const v = new T.Vector3();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        u = (t - 0.5) * Math.PI;
      const height = roundPow(Math.sin(u), shape),
        radius = roundPow(Math.cos(u), shape);
      const weight = options.skin?.(t);
      for (let j = 0; j < sides; j++) {
        const angle = (tau * j) / sides,
          [dx, dz] = radial(angle, shape);
        const x = dx * radius,
          z = dz * radius;
        v.set(r[0] * x, r[1] * height, r[2] * z);
        if (rotation) v.applyQuaternion(rotation);
        v.add(origin);
        const ink = typeof color === 'function' ? color(x, height, z, t, angle) : color;
        this.vertex(bone, v, ink, options.material ?? surface.velvet, weight);
      }
      if (i) this.connect(sides);
    }
  }
  // Sweep elliptical sections down the supplied centre line. A moving normal
  // frame avoids kinks at the top of a curled tail and in folded ears.
  loft(
    bone: Joint,
    curve: Section[],
    color: Paint,
    options: Finish & { axis?: 'y' | 'z' | 'x'; up?: V3; closed?: boolean } = {},
  ) {
    const sides = Math.max(5, Math.round((options.sides ?? 12) * this.detail));
    const steps = Math.max(
      curve.length - 1,
      Math.round((options.steps ?? (curve.length - 1) * 2) * this.detail),
    );
    const shape = options.shape ?? 1,
      rotation = basis(options.rotate);
    const v = new T.Vector3(),
      a = new T.Vector3(...(options.up ?? (options.axis === 'x' ? [0, 1, 0] : [1, 0, 0]))),
      b = new T.Vector3();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const { p, rx, ry } = sample(curve, t);
      let tangent: T.Vector3;
      if (options.axis)
        tangent = new T.Vector3().setComponent(options.axis === 'x' ? 0 : options.axis === 'y' ? 1 : 2, 1);
      else
        tangent = sample(curve, t + 0.001)
          .p.sub(sample(curve, t - 0.001).p)
          .normalize();
      if (!tangent.lengthSq()) tangent.set(0, 1, 0);
      if (Math.abs(tangent.dot(a)) > 0.998)
        a.set(Math.abs(tangent.y) > 0.9 ? 1 : 0, Math.abs(tangent.y) > 0.9 ? 0 : 1, 0);
      a.addScaledVector(tangent, -a.dot(tangent)).normalize();
      b.crossVectors(a, tangent);
      const weight = options.skin?.(t);
      const cap = (options.closed ?? true) && (i === 0 || i === steps) ? 0.001 : 1;
      for (let j = 0; j < sides; j++) {
        const angle = (tau * j) / sides,
          [dx, dz] = radial(angle, shape);
        v.copy(p)
          .addScaledVector(a, rx * dx * cap)
          .addScaledVector(b, ry * dz * cap);
        if (rotation) v.applyQuaternion(rotation);
        const ink = typeof color === 'function' ? color(dx, 2 * t - 1, dz, t, angle) : color;
        this.vertex(bone, v, ink, options.material ?? surface.velvet, weight);
      }
      if (i) this.connect(sides);
    }
  }
  finish() {
    this.root.updateMatrixWorld(true);
    const local = new T.Vector3();
    for (let i = 0; i < this.space.length; i++) {
      local.fromArray(this.positions, i * 3);
      local.applyMatrix4(this.joints[this.space[i]!]!.matrixWorld);
      local.toArray(this.positions, i * 3);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('coat', new T.Float32BufferAttribute(this.coats, 1));
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.bones, 4));
    geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    const skeleton = new T.Skeleton(this.joints);
    const model = new T.SkinnedMesh(geometry, skinMaterial);
    // A conservative bound avoids recalculating it by skinning thousands of
    // vertices on CPU whenever an actor appears at the edge of the scene.
    model.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 3.7);
    model.castShadow = model.receiveShadow = true;
    model.bind(skeleton);
    const root = this.root;
    root.add(model);
    this.positions = [];
    this.colors = [];
    this.coats = [];
    this.bones = [];
    this.space = [];
    this.weights = [];
    this.indices = [];
    return {
      root,
      mesh: model,
      direct: true as const,
      dispose() {
        root.removeFromParent();
        geometry.dispose();
        skeleton.dispose();
      },
    };
  }
}
export type Anchor =
  | 'head'
  | 'gaze'
  | 'mouth'
  | 'paw'
  | 'otherPaw'
  | 'leftEar'
  | 'rightEar'
  | 'rib'
  | 'spine'
  | 'hip'
  | 'palm'
  | 'otherHand'
  | 'fingers';
type Location = [Joint, number, number, number];
export function landmarks(points: Partial<Record<Anchor, Location>>) {
  return (key: Anchor) => {
    const node = points[key];
    return node?.[0].localToWorld(new T.Vector3(node[1], node[2], node[3]));
  };
}
