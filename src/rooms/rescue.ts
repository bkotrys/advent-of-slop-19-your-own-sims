import type { Life, Actor } from '../life.ts';
import { pt, say } from '../atlas.ts';
import { localGuest } from './inside.ts';
import { piece } from './layout.ts';

export type Guest = {
  id: number;
  name: string;
  breed: number;
  trait: number;
  coat: number;
  tint: number;
  neckwear: 0 | 1;
  age: number;
  trust: number;
  shifts: number;
  toy: number;
};
const litter = [
  ['Luna', 0, 0, 1, 7, 0],
  ['Drops', 7, 1, 4, 18, 2],
  ['Pestka', 1, 0, 0, 2, 1],
  ['Mokka', 3, 2, 2, 9, 0],
  ['Piko', 2, 1, 1, 6, 1],
  ['Trufla', 4, 0, 3, 7, 0],
  ['Kluska', 5, 1, 2, 1, 2],
  ['Echo', 6, 2, 0, 11, 1],
  ['Loki', 3, 1, 3, 1, 2],
  ['Tosia', 4, 2, 4, 19, 1],
  ['Tajga', 0, 1, 2, 8, 2],
  ['Irys', 1, 2, 1, 2, 0],
  ['Biszkopt', 5, 0, 1, 6, 0],
  ['Skra', 2, 2, 0, 2, 2],
  ['Kokos', 6, 0, 3, 8, 0],
  ['Tuptuś', 7, 2, 2, 6, 1],
] as const;
export const bios = [
  say(
    'Luna śpiewa do syren i zasypia z nosem pod ogonem.',
    'Luna sings along to sirens and sleeps with her nose under her tail.',
  ),
  say(
    'Drops zakopuje zabawki w kocu. Potem na nich zasypia.',
    'Drops buries his toys in his blanket, then falls asleep on them.',
  ),
  say(
    'Pestka nie lubi burzy. Pomaga jej ciepła dłoń.',
    'Thunder scares Pestka. A warm hand helps her settle.',
  ),
  say(
    'Mokka uwielbia zaglądać do toreb z zakupami.',
    'Mokka loves inspecting the contents of shopping bags.',
  ),
  say(
    'Piko przegania liście, ale z deszczu ucieka pod koc.',
    'Piko races the leaves and hides under a blanket when it rains.',
  ),
  say(
    'Trufla z każdym wita się dwa razy. Na wszelki wypadek.',
    'Trufla greets everyone twice, just to be sure.',
  ),
  say(
    'Kluska węszy tak długo, aż znajdzie wszystkie okruszki.',
    'Kluska keeps sniffing until she finds every crumb.',
  ),
  say(
    'Echo pilnuje kapci. Zawsze przynosi oba do pary.',
    'Echo looks after slippers and always brings back a matching pair.',
  ),
  say('Loki rozdaje buziaki i chowa nos w kieszeniach.', 'Loki gives kisses and noses around in pockets.'),
  say(
    'Tosia najchętniej śpi w słońcu przy otwartym oknie.',
    'Tosia likes sleeping in the sun by an open window.',
  ),
  say(
    'Tajga śledzi każdy ślad w śniegu, nawet własny.',
    'Tajga follows every track in the snow, even her own.',
  ),
  say(
    'Irys ćwiczy skoki przez kałuże. Nie zawsze wychodzi!',
    'Irys practises jumping over puddles. Sometimes he falls short!',
  ),
  say('Biszkopt ma krótkie łapki i bardzo długie spacery.', 'Biszkopt has little legs and loves long walks.'),
  say('Skra bez pytania pakuje się na kolana.', 'Skra climbs onto your lap without asking.'),
  say(
    'Kokos pilnuje, by nikt w parku nie bawił się sam.',
    'Kokos makes sure nobody plays alone in the park.',
  ),
  say('Tuptuś prowadzi wykopaliska w każdym ogródku.', 'Tuptuś digs for treasure in every garden.'),
];
export const toys = [say('Piłka', 'Ball'), say('Krążek', 'Disc'), say('Kość', 'Bone')];
export const toyIcons = ['ball', 'disc', 'bone'];
export const adopters = [1, 0, 6, 3, 2];
export function homes(g: Life) {
  return adopters.filter((i) => !g.s.town.some((p) => p.owner === i));
}
export function residentDogs(g: Life) {
  const s = g.s;
  const guests = (s.guests ??= []);
  for (let k = 0; k < 3; k++) {
    if (guests[k]) continue;
    replaceGuest(g, k);
  }
  return guests;
}
export function replaceGuest(g: Life, k: number) {
  const s = g.s,
    guests = s.guests!;
  const used = [...s.town, ...s.family, ...guests.filter(Boolean)];
  const available = litter.map((_, i) => i).filter((i) => !used.some((a) => a.name === litter[i]![0]));
  const different = (id: number) =>
    !used.some((a) => ('breed' in a ? a.breed : a.portrait) === litter[id]![1]);
  const absent = (id: number) => !guests.some((a) => a.breed === litter[id]![1]);
  const i = available.find(different) ?? available.find(absent) ?? available[0] ?? (k + 3) % litter.length;
  const [name, breed, coat, trait, age, toy] = litter[i]!;
  guests[k] = {
    id: i,
    name,
    breed,
    coat,
    trait,
    tint: ((i * 5 + 2) % 6) + 1,
    neckwear: i % 2 ? 0 : 1,
    age,
    trust: 0,
    shifts: 0,
    toy,
  };
  return guests[k]!;
}
export function nursery(g: Life) {
  return residentDogs(g).map((b, k) => {
    const p = piece(6, 'bed' + k);
    const a = localGuest(g.s.town[4]!, pt(p.x, p.z + 0.156), b.breed, b.tint, (1 - k) * 0.247);
    return Object.assign(a, {
      name: b.name,
      trait: b.trait,
      age: b.age,
      startAge: b.age,
      coat: b.coat,
      neckwear: b.neckwear,
      bond: b.trust,
      joy: 53 + Math.min(42, b.trust),
      auto: 0.976 + k * 1.194,
    });
  });
}
export function placeWithNeighbor(g: Life, k: number, owner: number) {
  if (!homes(g).includes(owner) || !g.s.guests?.[k]) return false;
  const a = nursery(g)[k]!;
  const parent = g.s.town[owner]!;
  const p = g.nav.nearest(pt(parent.x + 1.53, parent.z + 0.76));
  Object.assign(a, p);
  a.owner = owner;
  a.friends[parent.name] = 100;
  parent.friends[a.name] = 100;
  a.joy = 97;
  a.auto = 0.81;
  g.s.town.push(a);
  g.human.friends[a.name] = Math.max(31, a.bond);
  g.mark('homed');
  return true;
}
export function walkWithOwner(g: Life, a: Actor, i: number) {
  if (a.owner === undefined) return false;
  const parent = g.s.town[a.owner];
  if (!parent) return false;
  const next = parent.path[0] ?? parent;
  const d = Math.hypot(parent.x - a.x, parent.z - a.z);
  const shift = i % 2 ? -1 : 1;
  const r = parent.move ? 1.43 : 2.08;
  const aim = parent.yaw + shift * (parent.move ? 1.683 : 1.291 + g.random());
  const q = pt((parent.x + next.x) * 0.5 + r * Math.sin(aim), (parent.z + next.z) * 0.5 + r * Math.cos(aim));
  const chase = g.nav.nearest(d > 4.1 ? pt(parent.x, parent.z) : q);
  if (d > 3.18 || parent.move || g.random() > 0.644) g.go(a, chase);
  else {
    a.pose = a.trait === 4 ? 'rest' : a.trait === 2 ? 'sniff' : g.random() > 0.5 ? 'sniff' : 'idle';
    a.wait = 0.61 + g.random() * 1.274;
    a.yaw = Math.atan2(parent.x - a.x, parent.z - a.z);
  }
  a.auto = 0.43 + g.random() * 0.644;
  return true;
}
