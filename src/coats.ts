import { say, type Phrase } from './town.ts';
import { type Actor } from './life.ts';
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

type Colorway = { name: Phrase; tone: CoatTone };
function options(i: number, title: Phrase, choices: [Phrase, Partial<CoatTone>][]): Colorway[] {
  const tone = palette[i]!;
  return [{ name: title, tone }, ...choices.map(([name, other]) => ({ name, tone: { ...tone, ...other } }))];
}
export const coats = [
  options(0, say('Czarno-białe', 'Black & white'), [
    [say('Srebrne', 'Silver'), { back: 0x848897, ear: 0x666372, iris: 0x91d5e5 }],
    [say('Miedziane', 'Copper'), { back: 0x973b23, ear: 0x813621, iris: 0x81daca, nose: 0x633125 }],
  ]),
  options(1, say('Rdzawozłote', 'Golden rust'), [
    [
      say('Bursztynowe', 'Amber'),
      {
        back: 0xdb8537,
        light: 0xffb956,
        mouth: 0xe79156,
        limb: 0xdf8f48,
        ear: 0xbf6628,
        nose: 0x834326,
        iris: 0xefad62,
      },
    ],
    [
      say('Kasztanowe', 'Chestnut'),
      { back: 0x933d24, light: 0xb44e24, mouth: 0xad5029, limb: 0x9e431d, ear: 0x782911, nose: 0x562324 },
    ],
  ]),
  options(2, say('Płowe z bielą', 'Fawn & white'), [
    [say('Stalowoszare', 'Blue'), { back: 0x555c78, ear: 0x433f58, nose: 0x342f3b, iris: 0x789794 }],
    [say('Czarno-białe', 'Black & white'), { back: 0x1b1824, ear: 0x201c2b, iris: 0x895436 }],
  ]),
  options(3, say('Pieprz i sól', 'Salt & pepper'), [
    [
      say('Czarno-srebrne', 'Black & silver'),
      { back: 0x201f2a, ear: 0x171323, limb: 0xafaab0, light: 0xeee9e5, mouth: 0xf9f0e2 },
    ],
    [
      say('Białe', 'White'),
      { back: 0xe8e3d8, ear: 0xccc1b9, limb: 0xfff7f1, mouth: 0xfff9f0, light: 0xfffbf4, inner: 0xcf7f7b },
    ],
  ]),
  options(4, say('Złote', 'Gold'), [
    [
      say('Kremowe', 'Cream'),
      { back: 0xffe6be, ear: 0xe5bd8d, mouth: 0xffebce, light: 0xfff3da, limb: 0xffe5bc },
    ],
    [
      say('Ciemnozłote', 'Deep gold'),
      { back: 0xb65b1f, ear: 0x934519, mouth: 0xec9e51, light: 0xea9d48, limb: 0xd77932 },
    ],
  ]),
  options(5, say('Rude', 'Red'), [
    [say('Sobolowe', 'Sable'), { back: 0x935026, ear: 0x69341d, inner: 0xed9474 }],
    [say('Płowe', 'Fawn'), { back: 0xf2bc69, ear: 0xd58035 }],
  ]),
  options(6, say('Czarno-białe', 'Black & white'), [
    [say('Czekoladowe', 'Chocolate'), { back: 0x71412f, ear: 0x572a22, nose: 0x542a24, iris: 0xb29067 }],
    [say('Niebieskie', 'Blue'), { back: 0x64708a, ear: 0x434453, iris: 0xb1d1d2, nose: 0x33303c }],
  ]),
  options(7, say('Podpalane', 'Black & tan'), [
    [
      say('Czekoladowe', 'Chocolate'),
      { back: 0x693621, ear: 0x572514, limb: 0xb85e24, light: 0xe38138, mouth: 0xd47737, nose: 0x48251b },
    ],
    [say('Rude', 'Red'), { back: 0xc05321, ear: 0x8c3216, limb: 0xd4641b, light: 0xe97a2f, mouth: 0xe47928 }],
  ]),
];
export function coatFor(a: Actor) {
  const variants = coats[a.portrait]!;
  const tone = (variants[a.coat ?? 0] ?? variants[0]!).tone;
  if (a.age < 18) return tone;
  // Silver tips appear around the muzzle when a dog reaches old age.
  const silver = (c: number, amount: number) => {
    const channel = (shift: number) =>
      Math.round(((c >> shift) & 255) * (1 - amount) + 235 * amount) << shift;
    return channel(16) + channel(8) + channel(0);
  };
  return {
    ...tone,
    back: silver(tone.back, 0.094),
    mouth: silver(tone.mouth, 0.524),
    light: silver(tone.light, 0.21),
    ear: silver(tone.ear, 0.126),
  };
}
