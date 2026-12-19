import type { Actor } from '../life.ts';
import type { shadow } from '../sculpt.ts';
import { crewVest } from './jackets.ts';
import { animateKeeper, posture, hands, animateVisage } from './posture.ts';
import type { Attention } from './motion.ts';
import { Rig, landmarks } from './rig.ts';
import { visage } from './portrait.ts';
import { hair } from './hair.ts';
import { personPlan } from './people.ts';
import { staffHead } from './uniform.ts';
import { outfit } from './clothes.ts';

export function keeper(a: Actor, detail = 0.74, shadowPainter?: typeof shadow) {
  const d = personPlan(a);
  const rig = new Rig(detail);
  const body = outfit(rig, d);
  if (a.flotation) crewVest(rig, d, body.torso);
  const face = visage(rig, body.head, d);
  hair(rig, body.head, d, a.winterCap);
  staffHead(rig, body.head, d);
  const result = rig.finish();
  const { root } = result;
  root.name = a.name;
  const footprint = shadowPainter?.(root, 0, 0, 1.36, 1.11);
  const update = animateKeeper(a, d);
  const pose = (t: number, height = 0, subject?: Attention) => {
    root.position.set(a.x, 0.069 + height, a.z);
    const frame = update(t, subject);
    root.rotation.y = frame.heading;
    root.scale.setScalar(d.scale);
    if (footprint) footprint.position.y = 0.015 - height / d.scale;
    const look = posture(a, d, body, frame);
    hands(a, d, body, frame);
    animateVisage(a, d, body, face, frame, look);
  };
  const hand = body.arms[0]!.hand;
  const at = landmarks({
    head: [body.head, 0, 0.678, 0],
    gaze: [body.head, 0, 0.263, 0.26],
    leftEar: [body.head, -0.398, 0.172, 0.037],
    rightEar: [body.head, 0.398, 0.172, 0.037],
    rib: [body.torso, 0, -0.116, 0.397],
    mouth: [body.head, 0, 0.051, 0.343],
    palm: [hand, 0.047, -0.093, 0],
    fingers: [hand, 0.045, -0.156, 0],
    otherHand: [body.arms[1]!.hand, -0.047, -0.093, 0],
  });
  const soles = () =>
    body.legs.map((leg) => leg.foot.localToWorld(leg.foot.position.clone().set(0, -leg.footY, 0.064)));
  return { ...result, pose, at, soles, headJoint: body.head };
}
