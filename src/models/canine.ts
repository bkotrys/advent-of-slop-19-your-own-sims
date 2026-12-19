import type { Actor } from '../life.ts';
import { pupVest } from './jackets.ts';
import { damp } from './surface.ts';
import { size, stage } from '../life.ts';
import type { shadow } from '../sculpt.ts';
import { strideState, stance, type Attention } from './motion.ts';
import { facePose, wag } from './gesture.ts';
import { groom } from './coat.ts';
import { bodyPlan } from './breeds.ts';
import { Rig, landmarks } from './rig.ts';
import { torso, brush, pawAndLeg } from './body.ts';
import { collar, accessory } from './gear.ts';
import { face, sides } from './expression.ts';

export function canine(a: Actor, detail = 0.74, shadowPainter?: typeof shadow) {
  const rig = new Rig(detail);
  const d = bodyPlan(a);
  const body = torso(rig, d);
  if (a.flotation) pupVest(rig, d, body);
  const { hips, chest, head } = body;
  const expression = face(rig, head, d);
  const ring = collar(rig, d, body.neck);
  const angle = ring.rotation.x;
  accessory(rig, head, a.accessory);
  const tail = brush(rig, hips, d);
  const legs = [false, true].flatMap((front) =>
    sides.map((s) => pawAndLeg(rig, front ? chest : hips, d, front, s)),
  );
  const result = rig.finish();
  if (detail >= 1) groom(result.mesh, d, detail);
  const { root } = result;
  const coat = damp();
  result.mesh.material = coat.material;
  root.name = a.name;
  const footprint = shadowPainter?.(root, 0, 0, d.chest * 5, 2.1);
  const noseSize = expression.nose.scale.x;
  const update = strideState(a, d);
  const pose = (t: number, height = 0, target?: Attention) => {
    coat.wetness.value = a.pose === 'swim' || a.pose === 'wash' ? 1 : Math.min(1, (a.wet ?? 0) / 24);
    const scale = size(a) * d.scale;
    root.position.set(a.x, 0.069 + height, a.z);
    root.scale.setScalar(scale);
    const frame = update(t, scale, height);
    root.rotation.y = frame.yaw;
    if (footprint) footprint.position.y = 0.015 - height / scale;
    const pup = stage(a) === 0 ? 1.115 : 1;
    head.scale.set(pup * d.skull, pup * d.cheek, pup * 0.953);
    const b = stance(body, legs, d, frame);
    facePose(a, d, body, expression, noseSize, frame, b, target);
    wag(tail, d, body, ring, angle, frame);
  };
  const at = landmarks({
    gaze: [head, 0, 0.043, 0.254],
    head: [head, 0.125, 0.271, 0.204],
    mouth: [head, 0, -0.224, d.snout - 0.064],
    paw: [legs[3]!.foot, 0, -d.paw * 0.689, d.foot * 0.469],
    otherPaw: [legs[2]!.foot, 0, -d.paw * 0.689, d.foot * 0.469],
    leftEar: [expression.ears[0]!.tip, -0.044, 0.014, 0.039],
    rightEar: [expression.ears[1]!.tip, 0.044, 0.014, 0.039],
    rib: [chest, -d.chest * 0.964, -0.043, -0.119],
    spine: [chest, 0, d.depth * 0.868, -d.span * 0.372],
    hip: [hips, 0, d.depth * 0.858, -0.051],
  });
  const feet = () =>
    legs.map((leg) => leg.foot.localToWorld(leg.foot.position.clone().set(0, -leg.sole, 0.023)));
  return {
    ...result,
    pose,
    at,
    feet,
    dispose() {
      coat.material.dispose();
      result.dispose();
    },
  };
}
