import * as T from 'three';
import { seeded } from '../town.ts';
import { clamp01, smooth } from './rig.ts';
import type { DogPlan } from './breeds.ts';

// Portraits get a pass of short, tapered guard hairs. Pick attachment points
// by surface area in the bind pose, then copy skin weights so the combed
// silhouette follows the ears, neck and tail without another draw call.
export function groom(mesh: T.SkinnedMesh, d: DogPlan, detail: number) {
  const geometry = mesh.geometry;
  const { position, normal, color, coat, skinWeight, skinIndex } = geometry.attributes;
  const triangles = geometry.getIndex();
  if (!triangles || !position || !normal || !color || !coat || !skinWeight || !skinIndex) return;
  const count = Math.floor((d.furry || d.corgi ? 36600 : 12500) * (detail > 1.1 ? 1 : 0.514));
  const budget = position.count + count * 3;
  const positions = new Float32Array(budget * 3),
    normals = new Float32Array(budget * 3),
    colors = new Float32Array(budget * 3);
  const types = new Float32Array(budget),
    joints = new Uint16Array(budget * 4),
    weights = new Float32Array(budget * 4);
  const indices = new Uint32Array(triangles.count + 3 * count);
  positions.set(position.array);
  normals.set(normal.array);
  colors.set(color.array);
  types.set(coat.array);
  joints.set(skinIndex.array);
  weights.set(skinWeight.array);
  indices.set(triangles.array);
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  const p = new T.Vector3(),
    n = new T.Vector3(),
    tangent = new T.Vector3();
  const width = new T.Vector3(),
    ink = new T.Vector3(),
    tip = new T.Vector3();
  const rand = seeded(191283);
  const headY = d.stand + d.rise,
    headZ = d.span * 0.5 + d.reach;
  const gain = detail > 1.1 ? 1 : 0.49;
  let base = position.count,
    last = triangles.count;
  for (let tri = 0; tri < triangles.count && base + 3 <= budget; tri += 3) {
    const u = indices[tri]!,
      v = indices[tri + 1]!,
      w = indices[tri + 2]!;
    if (types[u]! < 0.49) continue;
    const owner = mesh.skeleton.bones[joints[u * 4]!]!.name;
    if (['paw', 'hock', 'wrist', 'jaw'].includes(owner)) continue;
    const ear = owner.startsWith('ear'),
      head = owner === 'head' || owner === 'brow';
    const neck = owner === 'neck',
      tail = owner === 'tail' || owner === 'tail joint';
    const long = types[u]! > 0.89;
    const density = (long ? 1270 : 788) * gain * (head || ear || tail ? 1.76 : 1);
    a.fromArray(positions, u * 3);
    b.fromArray(positions, v * 3).sub(a);
    c.fromArray(positions, w * 3).sub(a);
    const copies = Math.floor(n.crossVectors(b, c).length() * 0.5 * density + rand());
    for (let i = 0; i < copies && base + 3 <= budget; i++) {
      let x = rand(),
        y = rand();
      if (x + y > 1) {
        x = 1 - x;
        y = 1 - y;
      }
      const r = 1 - x - y;
      p.copy(a).addScaledVector(b, x).addScaledVector(c, y);
      if (p.y < 0.16) continue;
      n.fromArray(normals, u * 3).multiplyScalar(r);
      n.addScaledVector(tip.fromArray(normals, v * 3), x)
        .addScaledVector(tip.fromArray(normals, w * 3), y)
        .normalize();
      if (n.lengthSq() < 0.5) continue;
      const s = Math.sign(p.x);
      const ax = Math.abs(p.x);
      let length = long ? 0.054 : 0.019;
      if (head) {
        const z = p.z - headZ,
          h = p.y - headY;
        const eye = Math.hypot((ax - 0.157 * d.skull) / 0.142, (h - 0.054) / 0.135);
        if (z > 0.173 && eye < 1.014 && owner !== 'brow') continue;
        if (z > 0.349 && h < -0.196 && !d.schn) continue;
        const beard = d.schn && h < -0.095 && z > 0.193;
        const short = smooth(0.14, 0.37, z) * smooth(-0.137, 0.132, h);
        length *= beard ? 1.145 : 1 - 0.588 * short;
        if (owner === 'brow') length *= 0.717;
        tangent.set(
          s * (0.19 + smooth(0.161, 0.38, ax) * 0.59),
          beard ? -1 : h > 0.122 ? 0.5 : -0.761,
          beard ? 0.157 : -0.82,
        );
      } else if (ear) {
        length *= 0.63;
        tangent.set(0.26 * s, d.husky || d.corgi ? 1 : -1, -0.377);
      } else if (tail) {
        length *= 1.33;
        tangent.set(0.143 * s, -0.478, d.husky && p.y > d.stand + 0.364 ? 0.84 : -1);
      } else if (neck) {
        tangent.set(0.277 * s, -1, -0.112);
      } else {
        length *= p.y < d.stand - 0.247 ? 0.584 : 1;
        tangent.set(
          0.11 * s,
          -0.55 - 0.748 * smooth(0, 0.381, d.stand - p.y),
          -0.905 + 0.441 * smooth(0, 0.257, d.stand - p.y),
        );
      }
      tangent.addScaledVector(n, -tangent.dot(n));
      if (tangent.lengthSq() < 0.01) continue;
      tangent.normalize();
      width.crossVectors(tangent, n).normalize();
      tangent.addScaledVector(width, 0.328 * (rand() - 0.5));
      length *= 0.646 + 0.757 * rand();
      const lift = length * (0.162 + 0.226 * rand());
      tip.copy(p).addScaledVector(tangent, length).addScaledVector(n, lift);
      width.multiplyScalar((long ? 0.00256 : 0.00197) * (0.623 + rand() * 0.764));
      ink.fromArray(colors, u * 3).multiplyScalar(r);
      for (let channel = 0; channel < 3; channel++) {
        ink.setComponent(
          channel,
          ink.getComponent(channel) + x * colors[v * 3 + channel]! + y * colors[w * 3 + channel]!,
        );
      }
      const light = 0.743 + 0.504 * rand();
      const bone = r > x && r > y ? u : x > y ? v : w;
      for (let j = 0; j < 3; j++) {
        const idx = base + j;
        if (j === 2) tip.toArray(positions, idx * 3);
        else {
          const sign = j === 0 ? -1 : 1;
          positions[idx * 3] = p.x + sign * width.x + n.x * 0.00027;
          positions[idx * 3 + 1] = p.y + sign * width.y + n.y * 0.00027;
          positions[idx * 3 + 2] = p.z + sign * width.z + n.z * 0.00027;
        }
        n.toArray(normals, idx * 3);
        const shade = j === 2 ? light + 0.137 : light;
        colors[idx * 3] = ink.x * shade;
        colors[idx * 3 + 1] = ink.y * shade;
        colors[idx * 3 + 2] = ink.z * shade;
        types[idx] = 1;
        for (let k = 0; k < 4; k++) {
          joints[idx * 4 + k] = joints[bone * 4 + k]!;
          weights[idx * 4 + k] = clamp01(weights[bone * 4 + k]!);
        }
        indices[last++] = idx;
      }
      base += 3;
    }
  }
  for (const [name, data, size] of [
    ['position', positions, 3],
    ['normal', normals, 3],
    ['color', colors, 3],
    ['coat', types, 1],
    ['skinIndex', joints, 4],
    ['skinWeight', weights, 4],
  ] as const)
    geometry.setAttribute(name, new T.BufferAttribute(data.subarray(0, base * size), size));
  geometry.setIndex(new T.BufferAttribute(indices.subarray(0, last), 1));
}
