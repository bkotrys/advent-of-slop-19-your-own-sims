import type { Actor } from '../life.ts';
import { shirt } from '../town.ts';
import { mix } from './rig.ts';

const features = [
  {
    skin: 0xffba8b,
    flush: 0xff6348,
    shadow: 0xb94f37,
    hair: 0x85341d,
    shine: 0xd67438,
    iris: 0x74803e,
    brows: 0x63271c,
    leg: 0.883,
    torso: 0.667,
    broad: 0.347,
    wide: 0.954,
    scale: 1.027,
    denim: 0x2a4663,
    sole: 0xcd542d,
  },
  {
    skin: 0xe79860,
    flush: 0xc95131,
    shadow: 0x8c3424,
    hair: 0x382020,
    shine: 0x804222,
    iris: 0x79472a,
    brows: 0x39211d,
    leg: 0.924,
    torso: 0.726,
    broad: 0.416,
    wide: 1.012,
    scale: 1.053,
    denim: 0x233d55,
    sole: 0xc24432,
  },
  {
    skin: 0x99533a,
    flush: 0xd93e37,
    shadow: 0x572331,
    hair: 0x21161f,
    shine: 0x5d3634,
    iris: 0x81501d,
    brows: 0x2b1721,
    leg: 0.887,
    torso: 0.689,
    broad: 0.355,
    wide: 0.975,
    scale: 1,
    denim: 0x334a6b,
    sole: 0xea9832,
  },
  {
    skin: 0xf6b080,
    flush: 0xff673a,
    shadow: 0x923521,
    hair: 0xcac1b6,
    shine: 0xfff8de,
    iris: 0x996028,
    brows: 0x97857c,
    leg: 0.847,
    torso: 0.693,
    broad: 0.436,
    wide: 1.078,
    scale: 1.038,
    denim: 0x56352e,
    sole: 0x612d1b,
  },
];
export function personPlan(a: Actor) {
  const id = a.portrait - 8;
  const f = features[id]!;
  const uniform = a.uniform;
  const looks = {
    vet: { top: 0xedfffc, denim: 0x148b8a, sole: 0x44a9a1, hair: 0xa74729, shine: 0xdf8d42 },
    coach: { top: 0xe5472c, denim: 0x303443, sole: 0xdee4dd, hair: 0x39211b, shine: 0x9a4f26 },
    care: { top: 0xffae33, denim: 0x257469, sole: 0xdb4533, hair: 0x351523, shine: 0x844044 },
    barista: { top: 0xe26648, denim: 0x49302a, sole: 0x864532, hair: 0xc9c3ac, shine: 0xffefcf },
    store: { top: 0x745395, denim: 0x32485e, sole: 0x513627, hair: 0x4d3023, shine: 0x955222 },
  };
  const top = uniform ? looks[uniform].top : (shirt[a.tint] ?? shirt[0]!);
  const trim = mix(top, 0xffebc3, 0.58);
  return {
    ...f,
    ...(uniform ? looks[uniform] : {}),
    ...(uniform === 'store'
      ? { brows: 0x503225, iris: 0x49453a, wide: 0.951, scale: 1.101, broad: 0.392 }
      : {}),
    uniform,
    id,
    top,
    trim,
    ola: id === 0,
    leon: id === 1,
    maja: id === 2,
    roman: id === 3,
    slim: id === 0 || id === 2,
  };
}
export type HumanPlan = ReturnType<typeof personPlan>;
