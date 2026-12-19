import { frames, type Anatomy } from './anatomy.ts';
import { clamp, pt } from './town.ts';

export const feeder = { x: 2.65, z: -3.37, radius: 0.48 };
export const waterDish = pt(feeder.x - feeder.radius, feeder.z);
export const foodDish = pt(feeder.x + feeder.radius, feeder.z);
export const mealHeight = 0.321;
export const floorHeight = 0.069;

// The dog's mouth is a point below the nose, offset from the head joint.
// For a given bowl height solve for the head tilt and free neck extension
// together. Short-legged puppies lean across the rim more horizontally.
export function diningPose(
  d: Anatomy,
  scale: number,
  front: number,
  headY: number,
  headZ: number,
  nibble = 0,
) {
  const bite = (mealHeight - floorHeight + nibble) / scale;
  const neck = Math.hypot(d.reach - 0.018, d.rise - 0.043);
  const x = 0.224 * headY,
    z = (d.snout - 0.064) * headZ;
  const available = 0.788 * neck + front + 0.043 - bite;
  const limit = Math.asin(clamp(available / Math.hypot(x, z), -0.674, 0.981)) - Math.atan2(x, z);
  const angle = clamp(limit, -0.126, 0.683);
  const reachY = bite + z * Math.sin(angle) + x * Math.cos(angle);
  const up = reachY - front - 0.043;
  const forward = Math.sqrt(Math.max(0, neck * neck - up * up));
  const reach = d.span * 0.5 + 0.018 + forward + z * Math.cos(angle) - x * Math.sin(angle);
  return { angle, reachY, distance: reach * scale };
}
export function approachBowl(breed: number, growth: number) {
  const d = frames[breed]!;
  if (!d) return pt(4.427, -3.509);
  const pup = growth === 0.81 ? 1.115 : 1;
  const { distance } = diningPose(d, d.scale * growth, d.stand * 0.851 - 0.008, d.cheek * pup, 0.953 * pup);
  return pt(foodDish.x, foodDish.z + distance);
}
export const washMat = pt(4.888, -2.473);
export const helperMat = pt(5.036, -1.236);
export const bathtub = pt(5.919, -2.082);
export function bathMotion(time: number, duration: number, breed: number, growth: number) {
  const d = frames[breed]!;
  const end = duration - time;
  const u = clamp(Math.min(time - 0.079, end - 0.095) / 0.562, 0, 1);
  const blend = u * u * (3 - 2 * u);
  const aim = -0.182;
  const turn = (time < end ? 1 : -1) * Math.PI * 0.5 * (1 - blend) + blend * aim;
  const y = 0.831 - 0.414 * d.stand * d.scale * growth;
  const floor = floorHeight + (y - floorHeight) * blend;
  return {
    x: washMat.x + (bathtub.x - washMat.x) * blend,
    z: washMat.z + (bathtub.z - washMat.z) * blend,
    air: 3.774 * u * (1 - u),
    turn,
    floor,
    blend,
  };
}
