export type Phrase = readonly [string, string];
export type Lang = 'pl' | 'en';
export const say = (pl: string, en: string): Phrase => [pl, en];
export type Point = { x: number; z: number };
export const pt = (x: number, z: number) => ({ x, z });
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (a: number, l = 0, h = 100) => Math.min(h, Math.max(l, a));

// Keep the original nine identifiers stable in saves and in festival chapters.
// The two outer strips are wider than the blocks in the centre of town.
export const edge = 84;
export const coast = 73;
export const paper = 192;
export const mapOrder = [
  [9, 10, 11, 12, 13],
  [14, 0, 1, 2, 15],
  [16, 3, 4, 5, 17],
  [18, 6, 7, 8, 19],
  [20, 21, 22, 23, 24],
] as const;
export const places = [
  {
    name: say('Leśny szlak', 'Pine trail'),
    desc: say('Tropy i ukryte skarby', 'Scents and hidden treasure'),
    icon: 'trees',
    p: pt(-26, -26),
    color: '#467e55',
  },
  {
    name: say('Psi park', 'Dog park'),
    desc: say('Przyjaciele i aportowanie', 'Friends and fetch'),
    icon: 'tree',
    p: pt(0, -26),
    color: '#5a9940',
  },
  {
    name: say('Tor agility', 'Agility arena'),
    desc: say('Trening i puchary', 'Training and trophies'),
    icon: 'cup',
    p: pt(26, -26),
    color: '#da7b29',
  },
  {
    name: say('Weterynarz', 'Vet clinic'),
    desc: say('Badania i leczenie', 'Checkups and treatment'),
    icon: 'vet',
    p: pt(-26, 0),
    color: '#e05962',
  },
  {
    name: say('Nasz dom', 'Home'),
    desc: say('Opieka, odpoczynek i wystrój', 'Care, rest and decorating'),
    icon: 'home',
    p: pt(0, 0),
    color: '#dc7e38',
  },
  {
    name: say('Psi sklep', 'Pet shop'),
    desc: say('Akcesoria, karma i zabawki', 'Gear, food and toys'),
    icon: 'shop',
    p: pt(26, 0),
    color: '#a460af',
  },
  {
    name: say('Schronisko', 'Shelter'),
    desc: say('Adopcje i wolontariat', 'Adopt or volunteer'),
    icon: 'paw',
    p: pt(-26, 26),
    color: '#259e91',
  },
  {
    name: say('Kawiarnia', 'Café'),
    desc: say('Praca i nowe znajomości', 'Jobs and new friends'),
    icon: 'cafe',
    p: pt(0, 26),
    color: '#a56b43',
  },
  {
    name: say('Jezioro', 'Lake'),
    desc: say('Kaczątka, kąpiel i piknik', 'Ducklings, swimming and picnics'),
    icon: 'water',
    p: pt(26, 26),
    color: '#328eb8',
  },
  {
    name: say('Wilczy Szczyt', 'Wolf Peak'),
    desc: say('Zaśpiewaj echem wśród śnieżnych skał', 'Sing back to the snowy peaks'),
    icon: 'peak',
    p: pt(-61, -61),
    color: '#4083ac',
  },
  {
    name: say('Wodospad', 'Waterfall'),
    desc: say('Przeskakuj po kamieniach przez potok', 'Hop across the brook on stepping stones'),
    icon: 'drop',
    p: pt(-26, -61),
    color: '#317eb5',
  },
  {
    name: say('Pod gwiazdami', 'Stargazing'),
    desc: say('Wypatrz gwiazdozbiory przez teleskop', 'Spot constellations through the telescope'),
    icon: 'scope',
    p: pt(0, -61),
    color: '#5362aa',
  },
  {
    name: say('Pastwisko', 'Pasture'),
    desc: say('Zagoń owce do zagrody', 'Herd the sheep into their pen'),
    icon: 'farm',
    p: pt(26, -61),
    color: '#539844',
  },
  {
    name: say('Balony', 'Balloons'),
    desc: say('Zobacz Przystań z lotu ptaka', 'See the whole Haven from above'),
    icon: 'balloon',
    p: pt(61, -61),
    color: '#bc4a63',
  },
  {
    name: say('Sad', 'Orchard'),
    desc: say('Zbierz jabłka do koszyka', 'Fill a basket with apples'),
    icon: 'food',
    p: pt(-61, -26),
    color: '#d75e40',
  },
  {
    name: say('Frisbee', 'Disc field'),
    desc: say('Rzuć dysk i złap go w locie', 'Throw a flying disc and catch it in mid-air'),
    icon: 'disc',
    p: pt(61, -26),
    color: '#3774bd',
  },
  {
    name: say('Labirynt', 'Maze'),
    desc: say('Znajdź wyjście między żywopłotami', 'Solve the hedge maze'),
    icon: 'maze',
    p: pt(-61, 0),
    color: '#2c8263',
  },
  {
    name: say('Plac zabaw', 'Playground'),
    desc: say('Trampolina, tunel i zabawy z psem', 'Bounce, crawl and play together'),
    icon: 'run',
    p: pt(61, 0),
    color: '#db6238',
  },
  {
    name: say('Łąka motyli', 'Butterfly field'),
    desc: say('Obserwuj motyle pośród polnych kwiatów', 'Watch butterflies among the wildflowers'),
    icon: 'flower',
    p: pt(-61, 26),
    color: '#b1467f',
  },
  {
    name: say('Ruiny zamku', 'Castle ruins'),
    desc: say('Odszukaj pamiątki wśród ruin', 'Uncover keepsakes in the ruins'),
    icon: 'castle',
    p: pt(61, 26),
    color: '#856595',
  },
  {
    name: say('Marina', 'Marina'),
    desc: say('Stań na starcie regat z psem', 'Race around the bay with your dog'),
    icon: 'boat',
    p: pt(-61, 67),
    color: '#336e93',
  },
  {
    name: say('Muszla', 'Bandstand'),
    desc: say('Wystąp w psim koncercie', 'Put on a canine concert'),
    icon: 'music',
    p: pt(-26, 59),
    color: '#b8487b',
  },
  {
    name: say('Plaża', 'Beach'),
    desc: say('Piaskowe zamki i zakopane muszelki', 'Sandcastles and buried shells'),
    icon: 'shell',
    p: pt(0, 67),
    color: '#cb7629',
  },
  {
    name: say('Latarnia', 'Lighthouse'),
    desc: say('Naucz się sygnałów świetlnych', 'Learn to signal with the light'),
    icon: 'light',
    p: pt(26, 59),
    color: '#c35437',
  },
  {
    name: say('Zatoka', 'Cove'),
    desc: say('Pomóż żółwikom dotrzeć do wody', 'Help baby turtles reach the water'),
    icon: 'turtle',
    p: pt(61, 67),
    color: '#188c87',
  },
] as const;
export type Place = (typeof places)[number];
const strip = (x: number) => (x < -39 ? 0 : x < -13 ? 1 : x < 13 ? 2 : x < 39 ? 3 : 4);
export const district = (p: Point) => mapOrder[strip(p.z)]![strip(p.x)]!;
export function bounds(i: number) {
  const p = places[i]!.p;
  const c = strip(p.x),
    r = strip(p.z);
  const line = [-edge, -39, -13, 13, 39, edge];
  const left = line[c]!,
    right = line[c + 1]!,
    top = line[r]!,
    bottom = r === 4 ? coast : line[r + 1]!;
  const radius = Math.hypot(Math.max(p.x - left, right - p.x), Math.max(p.z - top, bottom - p.z));
  return { left, right, top, bottom, c, r, radius };
}
export const sectors = places.map((_, i) => bounds(i));
