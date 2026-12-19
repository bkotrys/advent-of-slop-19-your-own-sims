import type { Actor } from '../life.ts';
import { shirt, breeds } from '../town.ts';
import { surface } from './surface.ts';

import { frames } from '../anatomy.ts';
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
