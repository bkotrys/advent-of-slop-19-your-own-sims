import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Joint } from './rig.ts';

const down = new Vector3(0, -1, 0);
const first = new Vector3(),
  second = new Vector3(),
  axis = new Vector3(),
  bend = new Vector3();
const upperQ = new Quaternion(),
  lowerQ = new Quaternion(),
  away = new Quaternion();
const mount = new Vector3();

// Two segments meet at a chosen bend plane, like a shin under a knee or
// a forearm pointing up to meet the dog's paw. Work in the actor's local
// space so a turn on the street cannot change which way an elbow bends.
export function reach(
  frame: Matrix4,
  upper: Joint,
  lower: Joint,
  end: Joint,
  a: number,
  b: number,
  target: Vector3,
  pole: Vector3,
  rotation: Quaternion,
) {
  mount.copy(upper.position).applyMatrix4(frame);
  axis.subVectors(target, mount);
  const distance = axis.length();
  if (distance < 1e-5) axis.copy(down);
  else axis.divideScalar(distance);
  const length = Math.max(Math.abs(a - b) + 0.0001, Math.min(distance, a + b - 0.0001));
  bend.copy(pole).addScaledVector(axis, -pole.dot(axis));
  if (bend.lengthSq() < 0.0001) {
    bend.set(Math.abs(axis.x) < 0.8 ? 1 : 0, Math.abs(axis.x) < 0.8 ? 0 : 1, 0);
    bend.addScaledVector(axis, -bend.dot(axis));
  }
  bend.normalize();
  const along = (length * length + a * a - b * b) / (2 * length);
  first
    .copy(axis)
    .multiplyScalar(along)
    .addScaledVector(bend, Math.sqrt(Math.max(0, a * a - along * along)));
  second.copy(axis).multiplyScalar(length).sub(first);
  upperQ.setFromUnitVectors(down, first.normalize());
  lowerQ.setFromUnitVectors(down, second.normalize());
  away.setFromRotationMatrix(frame).invert();
  upper.quaternion.copy(away).multiply(upperQ);
  lower.quaternion.copy(upperQ.invert()).multiply(lowerQ);
  end.quaternion.copy(lowerQ.invert()).multiply(rotation);
  return distance - length;
}
