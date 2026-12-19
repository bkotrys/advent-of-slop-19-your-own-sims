import type { Actor } from '../life.ts';
import { shirt, breeds } from '../town.ts';
import { surface } from './surface.ts';

export type Anatomy = {
  // The height of the shoulder joint and distance between shoulders and hips
  // set leg leverage, stride length and the lean of the back.
  stand: number;
  span: number;
  chest: number;
  depth: number;
  waist: number;
  rise: number;
  reach: number;
  neck: number;
  skull: number;
  cheek: number;
  snout: number;
  bridge: number;
  ankle: number;
  paw: number;
  foot: number;
  scale: number;
};

const frames: Anatomy[] = [
  // Husky. Deep chest, substantial wrists, pronounced double coat.
  {
    stand: 0.76,
    span: 0.81,
    chest: 0.326,
    depth: 0.34,
    waist: 0.82,
    rise: 0.468,
    reach: 0.235,
    neck: 0.269,
    skull: 1.04,
    cheek: 1.03,
    snout: 0.542,
    bridge: 0.169,
    ankle: 0.068,
    paw: 0.104,
    foot: 0.133,
    scale: 1.03,
  },
  // Vizsla. Lean and high on the leg, long neck, square muzzle.
  {
    stand: 0.825,
    span: 0.854,
    chest: 0.268,
    depth: 0.309,
    waist: 0.698,
    rise: 0.482,
    reach: 0.265,
    neck: 0.197,
    skull: 0.88,
    cheek: 0.99,
    snout: 0.634,
    bridge: 0.159,
    ankle: 0.057,
    paw: 0.086,
    foot: 0.125,
    scale: 1.045,
  },
  // Whippet. Sprinter's deep keel, tucked abdomen and long arched loin.
  {
    stand: 0.864,
    span: 0.898,
    chest: 0.215,
    depth: 0.305,
    waist: 0.52,
    rise: 0.538,
    reach: 0.279,
    neck: 0.16,
    skull: 0.758,
    cheek: 0.864,
    snout: 0.717,
    bridge: 0.132,
    ankle: 0.044,
    paw: 0.075,
    foot: 0.114,
    scale: 0.98,
  },
  // Mini schnauzer. Compact square stance, furnishings on the legs.
  {
    stand: 0.621,
    span: 0.704,
    chest: 0.261,
    depth: 0.287,
    waist: 0.85,
    rise: 0.376,
    reach: 0.198,
    neck: 0.197,
    skull: 0.929,
    cheek: 0.943,
    snout: 0.532,
    bridge: 0.187,
    ankle: 0.085,
    paw: 0.102,
    foot: 0.126,
    scale: 0.86,
  },
  // Golden retriever. Round ribs, feathered chest and limbs.
  {
    stand: 0.765,
    span: 0.842,
    chest: 0.316,
    depth: 0.334,
    waist: 0.8,
    rise: 0.456,
    reach: 0.236,
    neck: 0.24,
    skull: 1.01,
    cheek: 1.01,
    snout: 0.574,
    bridge: 0.182,
    ankle: 0.073,
    paw: 0.103,
    foot: 0.13,
    scale: 1.048,
  },
  // Corgi. Sturdy short legs and generous hindquarters.
  {
    stand: 0.497,
    span: 0.835,
    chest: 0.305,
    depth: 0.311,
    waist: 0.95,
    rise: 0.34,
    reach: 0.197,
    neck: 0.248,
    skull: 1.046,
    cheek: 1.031,
    snout: 0.503,
    bridge: 0.151,
    ankle: 0.083,
    paw: 0.111,
    foot: 0.131,
    scale: 0.928,
  },
  // Border collie. Longer body and silky ruff.
  {
    stand: 0.752,
    span: 0.862,
    chest: 0.284,
    depth: 0.316,
    waist: 0.763,
    rise: 0.448,
    reach: 0.253,
    neck: 0.221,
    skull: 0.938,
    cheek: 0.98,
    snout: 0.59,
    bridge: 0.155,
    ankle: 0.058,
    paw: 0.091,
    foot: 0.126,
    scale: 0.995,
  },
  // Dachshund. Long rib cage, low elbows, pronounced forefeet.
  {
    stand: 0.418,
    span: 1.038,
    chest: 0.232,
    depth: 0.255,
    waist: 0.78,
    rise: 0.323,
    reach: 0.207,
    neck: 0.163,
    skull: 0.803,
    cheek: 0.91,
    snout: 0.699,
    bridge: 0.151,
    ankle: 0.068,
    paw: 0.093,
    foot: 0.124,
    scale: 0.881,
  },
];

type CoatTone = {
  back: number;
  light: number;
  mouth: number;
  inner: number;
  iris: number;
  nose: number;
  limb: number;
  ear: number;
};
const palette: CoatTone[] = [
  {
    back: 0x202235,
    light: 0xfff6e1,
    mouth: 0xfff8eb,
    inner: 0xcf7c75,
    iris: 0x58c5ed,
    nose: 0x211c22,
    limb: 0xfff2d9,
    ear: 0x1b1b2c,
  },
  {
    back: 0xbd5521,
    light: 0xe98e48,
    mouth: 0xcd682d,
    inner: 0x86371c,
    iris: 0xe09b49,
    nose: 0x692d25,
    limb: 0xcd692b,
    ear: 0x9e3f17,
  },
  {
    back: 0xcd8c57,
    light: 0xfff9ef,
    mouth: 0xfff7eb,
    inner: 0xbd7463,
    iris: 0xab6231,
    nose: 0x261d25,
    limb: 0xfff6e9,
    ear: 0x93542e,
  },
  {
    back: 0x51515a,
    light: 0xd9d3c8,
    mouth: 0xf7eed4,
    inner: 0x934846,
    iris: 0xa85b27,
    nose: 0x231e21,
    limb: 0xcec3b0,
    ear: 0x303141,
  },
  {
    back: 0xe89433,
    light: 0xffdb87,
    mouth: 0xffce81,
    inner: 0xb46127,
    iris: 0x955423,
    nose: 0x382323,
    limb: 0xfab657,
    ear: 0xcf7124,
  },
  {
    back: 0xdc7526,
    light: 0xfff3d9,
    mouth: 0xfff9e9,
    inner: 0xe99172,
    iris: 0xb0652f,
    nose: 0x261b20,
    limb: 0xfff3da,
    ear: 0xd26c2b,
  },
  {
    back: 0x222334,
    light: 0xfff4e3,
    mouth: 0xfff9eb,
    inner: 0xa55d54,
    iris: 0xce7f37,
    nose: 0x171625,
    limb: 0xfff6e2,
    ear: 0x181929,
  },
  {
    back: 0x38232c,
    light: 0xce6b25,
    mouth: 0xda7431,
    inner: 0x71372f,
    iris: 0xcd8841,
    nose: 0x20161a,
    limb: 0xbd5520,
    ear: 0x2d1f24,
  },
];

export function bodyPlan(a: Actor) {
  const i = a.portrait;
  const husky = i === 0,
    viz = i === 1,
    whip = i === 2,
    schn = i === 3,
    gold = i === 4,
    corgi = i === 5,
    collie = i === 6,
    dach = i === 7;
  const fur = husky || gold || collie || schn || corgi ? surface.plush : surface.short;
  return {
    ...frames[i]!,
    ...palette[i]!,
    fur,
    wrap: a.neckwear === 1,
    husky,
    viz,
    whip,
    schn,
    gold,
    corgi,
    collie,
    dach,
    tag: (a.tint ? shirt[a.tint - 1] : undefined) ?? breeds[i]!.accent,
    furry: husky || gold || collie || schn,
    short: corgi || dach,
    marked: husky || whip || collie || corgi,
  };
}
export type DogPlan = ReturnType<typeof bodyPlan>;
