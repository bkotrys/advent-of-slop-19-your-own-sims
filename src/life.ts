import { sledRound, sledStep, validRun, type Sled, type RaceBook } from './winter/run.ts';
import { type Hamper, type Cookbook, checkKitchen } from './hobbies/bakery.ts';
import { type Patch, waterLocal, repairPatch } from './hobbies/garden.ts';
import { type Hobby, hobbyRound, homeStep } from './hobbies/play.ts';
import {
  type TripNote,
  bringAlong,
  checkStop,
  companion,
  walkNextTo,
  seats,
  cheer,
  leaveTrack,
} from './visits.ts';
import { type Wish, type Want, ask, clearWish } from './wishes.ts';
import {
  type Meet,
  type Romp,
  planRomp,
  playmate,
  runRomp,
  spontaneousPlay,
  dismissPair,
  makeRoom,
  clearViewers,
  onSidelines,
} from './romp.ts';
import type { Sandwork } from './activities/sand.ts';
import type { Postcard } from './album.ts';
import { type Guest, walkWithOwner } from './rooms/rescue.ts';
import { type Entry, type Room, enterNow, exitRoom, stepRoom, syncPack, walkInside } from './rooms/inside.ts';
import { hasDoor, nearDoor } from './rooms/layout.ts';
import { type Outing, type Passport, outingStep, openRound } from './outings/play.ts';
import { groupAt } from './locator.ts';
import { meetingPoints } from './outdoors.ts';
import { rainCoat, weather } from './climate.ts';
import { type RestSpot, restSpot } from './rest.ts';
import { type Dip, enter, advanceSwim, pool } from './swim.ts';
import { type Flight, landing, planThrow, pickupAt, release } from './fetch.ts';
import {
  Navigation,
  footprint,
  breeds,
  pt,
  clamp,
  say,
  decor,
  places,
  district,
  distance,
  nearest,
  inside,
  obstacles,
  type Point,
  type Decor,
  type Phrase,
} from './town.ts';

import { approachBowl, foodDish, waterDish, washMat, helperMat, bathtub } from './home.ts';
import { frames } from './anatomy.ts';
import { trail, gifts } from './trail.ts';
export const actions = {
  hunt: say('Szukaj', 'Search'),
  show: say('Pokaz sztuczek', 'Trick show'),
  meal: say('Posiłek', 'Eat'),
  rest: say('Drzemka', 'Nap'),
  wash: say('Kąpiel', 'Bath'),
  pet: say('Przytul', 'Cuddle'),
  train: say('Sztuczki', 'Tricks'),
  fetch: say('Aport', 'Fetch'),
  dig: say('Kopanie', 'Dig'),
  race: say('Zawody', 'Compete'),
  track: say('Tropienie', 'Track'),
  swim: say('Kąpiel w jeziorze', 'Swim'),
  vet: say('Badanie', 'Checkup'),
  work: say('Praca', 'Work'),
  volunteer: say('Wolontariat', 'Volunteer'),
  social: say('Przywitaj się', 'Say hello'),
  sleep: say('Śpij do rana', 'Sleep until morning'),
  sniff: say('Węszenie', 'Sniffing'),
  play: say('Wspólna zabawa', 'Play together'),
  bark: say('Daj głos', 'Speak'),
  walk: say('Spacer', 'Walking'),
  idle: say('Odpoczynek', 'Relaxing'),
  garden: say('Podlej ogródek', 'Water garden'),
  delivery: say('Dostarcz paczkę', 'Deliver parcel'),
  treat: say('Smaczek', 'Treat'),
};
export const traits = [
  {
    name: say('Przylepa', 'Cuddly'),
    desc: say(
      'Szuka bliskości. Przytulanie szybciej buduje zaufanie.',
      'Stays close. Cuddles build trust faster.',
    ),
  },
  {
    name: say('Sportowiec', 'Athletic'),
    desc: say(
      'Ma więcej siły na długie spacery i łatwiej pokonuje przeszkody.',
      'Lasts longer on walks and clears hurdles more easily.',
    ),
  },
  {
    name: say('Odkrywca', 'Curious'),
    desc: say(
      'Węszy w nowych miejscach. Rozpoznaje zapachy z daleka.',
      'Explores new places and picks up scents from farther away.',
    ),
  },
  {
    name: say('Dusza towarzystwa', 'Friendly'),
    desc: say(
      'Podbiega do sąsiadów i szybciej nawiązuje przyjaźnie.',
      'Seeks out neighbors and makes friends faster.',
    ),
  },
  {
    name: say('Śpioch', 'Sleepyhead'),
    desc: say(
      'Lubi legowisko i drzemki. Po odpoczynku ma lepszy humor.',
      'Loves curling up in bed. Naps give an extra mood boost.',
    ),
  },
];
export const traitDefault = (id: number) => [1, 0, 1, 2, 3, 3, 0, 4][id] ?? 0;
export type Act = keyof typeof actions;
export const needs = ['food', 'energy', 'joy', 'clean'] as const;
export type Need = (typeof needs)[number];
export const needNames: Record<Need, Phrase> = {
  food: say('Sytość', 'Food'),
  energy: say('Energia', 'Energy'),
  joy: say('Zabawa', 'Fun'),
  clean: say('Higiena', 'Hygiene'),
};
export const ages = [say('Szczeniak', 'Puppy'), say('Dorosły pies', 'Adult dog'), say('Senior', 'Senior')];
export type Memory = {
  day: number;
  what: keyof typeof memoryNames;
  who: string;
};
export type Uniform = 'vet' | 'coach' | 'care' | 'barista' | 'store';
const uniforms: (Uniform | undefined)[] = ['vet', 'coach', 'care', 'barista', undefined, undefined, 'store'];
export type Actor = Point &
  Record<Need, number> & {
    name: string;
    uniform?: Uniform;
    owner?: number;
    portrait: number;
    accessory: number;
    neckwear?: 0 | 1;
    coat?: number;
    startAge?: number;
    trait: number;
    tint: number;
    routine: 'meal' | 'rest' | null;
    yaw: number;
    path: Point[];
    move: number;
    stride: number;
    pose: Act;
    trick?: number;
    carrying?: boolean;
    watching?: Point;
    invite?: 'bow' | 'sit' | 'ask';
    rest?: RestSpot;
    wet?: number;
    flotation?: boolean;
    winterCap?: boolean;
    drenched?: boolean;
    shake?: number;
    bestShow?: number;
    wait: number;
    auto: number;
    age: number;
    bond: number;
    skill: number;
    speed: number;
    nose: number;
    jealous: number;
    sick: boolean;
    memories: Memory[];
    friends: Record<string, number>;
    pack: Record<number, number>;
    lastCare: number;
    lastRequest?: Want;
    wishes?: number;
    checkups?: { day: number; weight: number; stars: number; ill: boolean }[];
  };
type Task = {
  act: Act;
  time: number;
  duration: number;
  ball?: Point;
  romp?: Romp;
  requested?: boolean;
  flight?: Flight;
  dip?: Dip;
  who: number;
  partner: number;
  started: boolean;
  cookie?: { shape: number; recipe: number };
  waitingForBowl?: boolean;
  to: Point;
};
export type SoundName =
  'bell' | 'click' | 'happy' | 'coin' | 'woof' | 'howl' | 'water' | 'jump' | 'sleep' | 'start' | 'pulse';
export type News = { msg: Phrase; sound: SoundName; who: number; symbol: string };
export type State = {
  version: 1;
  chapter: number;
  lastReunion?: number;
  family: Actor[];
  town: Actor[];
  active: number;
  buddy: number;
  minutes: number;
  cash: number;
  food: number;
  snacks: number;
  count: Record<string, number>;
  visited: number[];
  awards: string[];
  furnishings: Decor[];
  planted?: number[];
  patch?: Patch;
  kitchen?: Cookbook;
  hamper?: Hamper;
  hobby?: Hobby;
  sled?: Sled;
  snowCup?: Record<number, RaceBook>;
  entry?: Entry;
  room?: Room;
  guests?: Guest[];
  wardrobe?: number[];
  outing?: Outing;
  passport?: Passport;
  album?: Record<number, Postcard>;
  sandwork?: Sandwork;
  meet?: Meet;
  playSoon?: number;
  wish?: Wish;
  wishSoon?: number;
  lastCaller?: number;
  together?: number;
  contacts?: Record<number, TripNote>;
  task: Task | null;
  travel: number;
  rng: number;
  daily: number;
  delivery: number;
  streak: number;
  found: number[];
  floor: number;
};
export const dog = (a: Actor) => a.portrait < 8;
export const stage = (a: Actor) => (a.age < 3 ? 0 : a.age < 18 ? 1 : 2);
export const size = (a: Actor) => (!dog(a) ? 1 : stage(a) === 0 ? 0.81 : stage(a) === 2 ? 0.95 : 1);
export const time = (m: number) =>
  [Math.floor(m / 60) % 24, Math.floor(m % 60)].map((n) => String(n).padStart(2, '0')).join(':');
export const day = (s: State) => Math.floor(s.minutes / 1440) + 1;
export const region = (s: State) => district(s.family[s.active]!);
export { weather };
export const weatherNames = [say('Słońce', 'Sunny'), say('Chmury', 'Cloudy'), say('Deszcz', 'Rain')];
function actor(p: Point, name: string, portrait: number, tint: number, age = 0): Actor {
  return {
    ...p,
    name,
    portrait,
    accessory: 0,
    neckwear: portrait === 0 ? 1 : 0,
    trait: traitDefault(portrait),
    tint,
    routine: null,
    yaw: 0.55,
    path: [],
    move: 0,
    stride: 0,
    pose: 'idle',
    wait: 0,
    auto: 0,
    age,
    food: 75,
    energy: 92,
    joy: 65,
    clean: 94,
    bond: 15,
    skill: 0,
    speed: 0,
    nose: 0,
    jealous: 0,
    sick: false,
    friends: {},
    pack: {},
    memories: [],
    lastCare: 0,
  };
}
export const residents = [
  {
    name: 'Iga',
    portrait: 8,
    home: 3,
    job: say('Weterynarka', 'Vet'),
    line: say('Nawet zdrowy nos warto czasem zbadać!', 'Even a healthy nose deserves a checkup!'),
  },
  {
    name: 'Maks',
    portrait: 9,
    home: 2,
    job: say('Trener', 'Coach'),
    line: say(
      'Na torze skacz wtedy, gdy łapka trafi na zielone pole.',
      'On the course, jump when the paw reaches the green zone.',
    ),
  },
  {
    name: 'Ada',
    portrait: 10,
    home: 6,
    job: say('Wolontariuszka', 'Volunteer'),
    line: say(
      'W schronisku przyda mi się pomoc przy miseczkach.',
      'I could use a hand with the bowls at the shelter.',
    ),
  },
  {
    name: 'Jan',
    portrait: 11,
    home: 7,
    job: say('Barista', 'Barista'),
    line: say(
      'Pomożesz mi w kawiarni? Dziś podajemy ciasto z jabłkami.',
      'Will you help out at the café? We have apple cake today.',
    ),
  },
  {
    name: 'Toffi',
    portrait: 4,
    home: 1,
    job: say('Wielbiciel piłek', 'Ball collector'),
    line: say('Toffi przynosi piłkę i merda ogonem.', 'Toffi brings a ball and wags his tail.'),
  },
  {
    name: 'Pola',
    portrait: 6,
    home: 0,
    job: say('Leśna przewodniczka', 'Trail guide'),
    line: say(
      'Pola węszy pod sosną. Pora poszukać tropów.',
      'Pola sniffs under a pine tree. Time to look for tracks.',
    ),
  },
  {
    name: 'Gabi',
    portrait: 11,
    home: 5,
    job: say('Sprzedawca', 'Shopkeeper'),
    line: say('Mam świeże smaczki i kolorowe obroże.', 'I have fresh treats and colorful collars.'),
  },
  {
    name: 'Rudy',
    portrait: 5,
    home: 8,
    job: say('Pływak', 'Swimmer'),
    line: say(
      'Rudy otrzepuje się z wody. Chyba chce się ścigać!',
      'Rudy shakes off the water. Looks like he wants to race!',
    ),
  },
] as const;
export function biography(s: State, i: number) {
  const n = s.town[i]!;
  if (residents[i]) return residents[i]!;
  const caregiver = s.town[n.owner ?? 0]!;
  return {
    name: n.name,
    portrait: n.portrait,
    home: district(caregiver),
    job: say('Nowy dom · ' + caregiver.name, 'New home · ' + caregiver.name),
    line: say(
      `${n.name} poznaje cię po zapachu i merda ogonem. Wspólne chwile w schronisku zostają w pamięci!`,
      `${n.name} remembers your scent from the shelter. Look at that tail go!`,
    ),
  };
}
export const goals = [
  { key: 'pet', n: 1, title: say('Przytul psa', 'Cuddle your dog'), pay: 20 },
  { key: 'fetch', n: 1, title: say('Pobawcie się w aport', 'Play fetch'), pay: 25 },
  { key: 'visits', n: 3, title: say('Odwiedź 3 miejsca', 'Visit 3 places'), pay: 35 },
  { key: 'social', n: 2, title: say('Przywitaj się dwa razy', 'Say hello twice'), pay: 25 },
  { key: 'furniture', n: 1, title: say('Urządź dom', 'Decorate your home'), pay: 30 },
  { key: 'train', n: 3, title: say('Poćwicz sztuczki 3 razy', 'Practice tricks 3 times'), pay: 30 },
  { key: 'wish', n: 3, title: say('Spełnij 3 psie życzenia', 'Grant 3 dog wishes'), pay: 65 },
  { key: 'track', n: 1, title: say('Rozwiąż leśną zagadkę', 'Solve the trail puzzle'), pay: 40 },
  { key: 'show', n: 1, title: say('Wystąp w pokazie sztuczek', 'Enter a trick show'), pay: 50 },
  { key: 'race', n: 1, title: say('Ukończ bieg agility', 'Finish an agility run'), pay: 50 },
  { key: 'visits', n: 9, title: say('Odwiedź 9 miejsc', 'Visit 9 places'), pay: 75 },
  { key: 'family', n: 2, title: say('Miej w rodzinie dwa psy', 'Have two dogs in the family'), pay: 60 },
  { key: 'friend', n: 1, title: say('Zaprzyjaźnij się z sąsiadem', 'Befriend a neighbor'), pay: 50 },
  { key: 'bond', n: 100, title: say('Zdobądź pełne zaufanie', 'Earn full trust'), pay: 100 },
  { key: 'visits', n: 16, title: say('Odwiedź 16 miejsc', 'Visit 16 places'), pay: 120 },
  { key: 'stamp', n: 4, title: say('Zbierz cztery pieczątki', 'Collect four stamps'), pay: 85 },
  {
    key: 'neighbors',
    n: 3,
    title: say('Poznaj 3 historie sąsiadów', 'Discover 3 neighborhood stories'),
    pay: 130,
  },
  { key: 'trophy', n: 3, title: say('Zdobądź trzy puchary', 'Win three trophies'), pay: 150 },
  {
    key: 'visits',
    n: places.length,
    title: say('Poznaj wszystkie zakątki Przystani', 'Explore every corner of the Haven'),
    pay: 250,
  },
  { key: 'stamp', n: 16, title: say('Uzupełnij paszport wypraw', 'Fill your adventure passport'), pay: 320 },
] as const;
export type Goal = (typeof goals)[number];
export const badge = (g: Goal) => g.key + g.n;
export const dailyTasks = ['garden', 'work', 'volunteer', 'swim', 'dig', 'train', 'fetch'] as const;
export const dailyTask = (s: State) => dailyTasks[(day(s) - 1) % dailyTasks.length]!;
export function progress(s: State, g: Goal) {
  if (g.key === 'visits') return s.visited.length;
  if (g.key === 'family') return s.family.length - 1;
  if (g.key === 'bond') return Math.floor(Math.max(...s.family.slice(1).map((a) => a.bond)));
  return s.count[g.key] || 0;
}
export type PuppyOptions = { coat?: number; startAge?: number; neckwear?: 0 | 1 };
function customize(a: Actor, opts: PuppyOptions) {
  a.coat = opts.coat ?? 0;
  a.startAge = a.age = opts.startAge ?? 0;
  a.neckwear = opts.neckwear ?? a.neckwear;
  return a;
}
export function fresh(
  name: string,
  person: number,
  tint: number,
  pets: ({ name: string; breed: number; trait?: number } & PuppyOptions)[],
): State {
  const start = [pt(1.1, 1.3), pt(-2.39, 1.62), pt(2.42, -0.22), pt(-0.48, -0.8)];
  const family = [
    actor(pt(-0.74, 1), name, person + 8, tint),
    ...pets.map((p, i) => ({
      ...customize(actor(start[i]!, p.name, p.breed, 0), p),
      trait: p.trait ?? traitDefault(p.breed),
    })),
  ];
  family.forEach((a, i) => {
    a.auto = 3 + i;
    a.lastCare = 480;
  });
  return {
    version: 1,
    chapter: 0,
    family,
    town: residents.map((r, i) => {
      const a = places[r.home]!.p;
      return { ...actor(nearest(pt(a.x - 2, a.z + 1)), r.name, r.portrait, i % 6, 5), uniform: uniforms[i] };
    }),
    active: 0,
    buddy: 1,
    minutes: 480,
    cash: pets.length >= 2 ? 270 : 210,
    food: 10,
    snacks: 4,
    count: {},
    visited: [4],
    awards: pets.length >= 2 ? ['family2'] : [],
    furnishings: [],
    task: null,
    travel: -1,
    rng: 9251,
    daily: 0,
    delivery: -1,
    streak: 0,
    found: [],
    floor: 0,
  };
}
export function mood(a: Actor): [string, Phrase] {
  if (a.sick) return ['vet', say('Potrzebuje badania', 'Needs a vet')];
  if (a.pose === 'rest' || a.pose === 'sleep') return ['moon', say('Śpi', 'Asleep')];
  if (a.food < 24) return ['food', say('Głód', 'Hungry')];
  if (a.energy < 22) return ['moon', say('Senność', 'Sleepy')];
  if (a.jealous > 0) return ['heart', say('Zazdrość', 'Jealous')];
  if (a.clean < 25) return ['wash', say('Pora na kąpiel', 'Needs a bath')];
  if (a.joy < 35) return ['ball', say('Nuda', 'Bored')];
  if (a.joy > 82) return ['heart', say('Wniebowzięcie', 'Delighted')];
  return ['smile', say('Dobry humor', 'Happy')];
}
export const memoryNames = {
  ...actions,
  bouquet: say('Bukiet do salonu', 'Flowers for the house'),
  bake: say('Domowe ciasteczka', 'Baked dog biscuits'),
  share: say('Przysmaki dla schroniska', 'Treats for the shelter'),
  harvest: say('Wspólne zbiory', 'Harvest time'),
  visit: say('Wspólny spacer', 'A walk together'),
  outing: say('Wyprawa z opiekunem', 'Out with my human'),
  adopt: say('Nowy dom', 'New home'),
  friend: say('Nowa przyjaźń', 'New friendship'),
  sled: say('Psi zaprzęg', 'Sled team'),
  birthday: say('Urodziny', 'Birthday'),
  trophy: say('Puchar agility', 'Agility trophy'),
  ill: say('Przeziębienie', 'Caught a cold'),
};
const target: Partial<Record<Act, Point>> = {
  wash: washMat,
  meal: pt(3.13, -2.36),
  sleep: pt(4.5, 2.4),
  vet: pt(-25, -1),
  volunteer: pt(-26, 25),
  work: pt(0, 25),
  garden: pt(6, 5.6),
  show: pt(0, -26),
  swim: pool.deck,
  track: pt(-26, -26),
  race: pt(16.5, -30),
};
const durations: Partial<Record<Act, number>> = {
  rest: 5,
  meal: 2.4,
  train: 3.3,
  pet: 2.3,
  wash: 4.25,
  work: 6,
  volunteer: 5,
  race: 0,
  track: 0,
  sleep: 3.643,
  garden: 3,
  swim: 4,
  play: 4.2,
  fetch: 2.8,
};
const paired: Act[] = ['pet', 'fetch', 'train', 'treat'];
export function partnerDistance(a: Actor, act: Act) {
  const frame = frames[a.portrait];
  if (!frame || act === 'play') return 1.36;
  const scale = size(a) * frame.scale;
  const nose = (frame.span * 0.5 + frame.reach + (stage(a) === 0 ? 1.041 : 0.924) * frame.snout) * scale;
  if (act === 'treat') return nose + 0.759;
  if (act === 'pet') return nose + 0.397;
  if (act === 'train') return nose + (frame.stand < 0.53 ? 0.324 : 0.464);
  return nose + 0.753;
}
export type Round = {
  kind: 'race' | 'track' | 'show' | 'swim' | 'outing' | 'home' | 'sled';
  hits: number;
  index: number;
  elapsed: number;
  marks: number[];
  pressed: boolean;
  pattern: number[];
  jump: number;
};
const swimRound = (d: Dip): Round => ({
  kind: 'swim',
  hits: d.following.length,
  index: 0,
  elapsed: d.elapsed,
  marks: [],
  pressed: false,
  pattern: [],
  jump: 0,
});
export class Life {
  s: State;
  news: News[] = [];
  round: Round | null = null;
  pathBall: Point | null = null;

  private second = 0;
  nav: Navigation;
  constructor(s: State) {
    this.s = s;
    this.nav = new Navigation(s.furnishings);
  }
  get active() {
    return this.s.family[this.s.active]!;
  }
  get pup() {
    return this.s.family[this.s.buddy]!;
  }
  get human() {
    return this.s.family[0]!;
  }
  get here() {
    return district(this.active);
  }
  get story() {
    return trail[this.s.chapter];
  }
  get scent() {
    return this.story?.spot && this.story.place === this.here ? this.story.spot : null;
  }
  get range() {
    return (
      2.4 + this.pup.nose * 0.14 + (this.pup.portrait === 1 ? 0.7 : 0) + (this.pup.trait === 2 ? 0.8 : 0)
    );
  }
  get currentGoal() {
    return goals.find((g) => !this.s.awards.includes(badge(g)));
  }
  random() {
    this.s.rng = (Math.imul(this.s.rng, 1664525) + 1013904223) >>> 0;
    return this.s.rng / 4294967296;
  }
  emit(msg: Phrase, sound: SoundName = 'bell', who = -1, symbol = 'star') {
    this.news.push({ msg, sound, who, symbol });
  }
  mark(k: string) {
    this.s.count[k] = (this.s.count[k] || 0) + 1;
    if (this.s.together !== undefined) checkStop(this, k);
  }
  remember(a: Actor, what: Memory['what'], who = '') {
    a.memories.unshift({ day: day(this.s), what, who });
    a.memories.length = Math.min(12, a.memories.length);
  }
  reward() {
    for (const g of goals)
      if (!this.s.awards.includes(badge(g)) && progress(this.s, g) >= g.n) {
        this.s.awards.push(badge(g));
        this.s.cash += g.pay;
        this.emit(
          say(`${g.title[0]} · +${g.pay}`, `${g.title[1]} · +${g.pay}`),
          'coin',
          this.s.active,
          'cup',
        );
      }
  }
  pay(price: number) {
    if (this.s.cash < price) {
      this.emit(say('Brak monet. Pomóż w kawiarni.', 'Low on coins. Help out at the café.'));
      return false;
    }
    this.s.cash -= price;
    return true;
  }
  adopt(name: string, breed: number, trait = traitDefault(breed), options: PuppyOptions = {}) {
    const s = this.s;
    if (this.here !== 6 || s.family.length >= 5 || !breeds[breed] || !this.pay(95)) return false;
    const a = actor(this.nav.nearest(pt(this.active.x + 1.6, this.active.z)), name, breed, 0);
    customize(a, options);
    a.trait = trait;
    a.lastCare = s.minutes;
    s.family.push(a);
    syncPack(this);
    this.remember(a, 'adopt', this.human.name);
    this.select(s.family.length - 1);
    this.reward();
    this.emit(say(`${name} ma dom!`, `Welcome home, ${name}!`), 'woof', s.active, 'heart');
    return true;
  }
  canPlace(piece: Decor, ignore = -1) {
    const p = piece;
    if (!decor[p.kind] || Math.abs(p.x) > 6.35 || p.z < -4.5 || p.z > 8.6) return false;
    const item = footprint(p),
      other = this.s.furnishings.filter((_, i) => i !== ignore);
    if (ignore === -1 && other.length >= 32) return false;
    if (obstacles.some((f) => inside(p, f, f.w + Math.max(1.1, item.w), f.d + Math.max(1.1, item.d))))
      return false;
    if (
      other.some(
        (f) => distance(f, p) < 1.32 || inside(p, f, item.w + footprint(f).w, item.d + footprint(f).d),
      )
    )
      return false;
    if (!item.w) return true;
    const nav = new Navigation([...other, p]);
    const entrance = pt(0, 6);
    const important = [
      pt(0, 0),
      approachBowl(8, 1),
      foodDish,
      waterDish,
      approachBowl(2, 1),
      approachBowl(3, 0.81),
      target.meal!,
      target.wash!,
      helperMat,
      target.garden!,
      target.sleep!,
      entrance,
      ...this.s.family.filter((a) => district(a) === 4),
    ];
    return important.every((dest) => nav.walkable(dest) && nav.route(entrance, dest).length > 0);
  }
  place(piece: Decor, index = -1) {
    const s = this.s;
    if (!this.canPlace(piece, index)) return false;
    if (index < 0) {
      if (s.furnishings.length >= 32 || !this.pay(decor[piece.kind]!.price)) return false;
      s.furnishings.push(piece);
      this.mark('furniture');
    } else {
      this.wakeAt(s.furnishings[index]!);
      s.furnishings[index] = piece;
    }
    this.nav = new Navigation(s.furnishings);
    if (s.task?.act === 'fetch' || s.task?.act === 'play' || s.meet) this.cancel();
    for (const a of [...s.family, ...s.town]) {
      const dest = a.path.at(-1);
      if (dest) a.path = this.nav.route(a, dest);
    }
    this.reward();
    this.emit(say('Na swoim miejscu!', 'Just right!'), 'happy');
    return true;
  }
  sell(index: number) {
    const f = this.s.furnishings[index];
    if (!f) return;
    this.wakeAt(f);
    this.s.cash += Math.floor(decor[f.kind]!.price * 0.7);
    this.s.furnishings.splice(index, 1);
    this.nav = new Navigation(this.s.furnishings);
  }
  select(i: number) {
    if (!this.s.family[i] || this.round) return;
    if (this.s.meet) dismissPair(this);
    if (this.s.wish) clearWish(this);
    if ((this.s.task && i !== this.s.active) || this.s.travel >= 0) this.cancel();
    this.s.active = i;
    if (i) this.s.buddy = i;
    this.s.travel = -1;
    if (!this.s.task) this.stop(this.active);
  }
  stop(a: Actor) {
    delete a.trick;
    delete a.invite;
    delete a.carrying;
    delete a.watching;
    delete a.rest;
    a.routine = null;
    a.path = [];
    a.move = 0;
    a.pose = 'idle';
    a.wait = 0;
    a.auto = 1;
  }
  cancel() {
    const s = this.s;
    delete s.entry;
    delete s.hobby;
    delete s.sled;
    if (s.meet) dismissPair(this);
    if (s.wish) clearWish(this);
    if (s.task?.romp) clearViewers(this);
    if (s.task?.act === 'play' && s.task.partner < 0) this.stop(playmate(this, s.task.partner)!);
    if (s.outing) {
      this.stop(this.pup);
      delete s.outing;
    }
    if (this.round?.kind === 'race') leaveTrack(this);
    this.round = null;
    this.pathBall = null;
    for (const member of s.family)
      if (member.watching || s.travel >= 0 || s.task?.act === 'sleep') this.stop(member);
    if (s.task) for (const i of [s.task.who, s.task.partner]) if (i >= 0) this.stop(s.family[i]!);
    s.task = null;
    s.travel = -1;
  }
  go(a: Actor, p: Point) {
    this.stop(a);
    a.path = this.nav.route(a, p);
    if (a.path.length) a.pose = 'walk';
  }
  walk(p: Point) {
    if (this.round) return;
    if (this.s.room) {
      walkInside(this, p);
      return;
    }
    this.cancel();
    this.go(this.active, p);
  }
  travel(i: number, instant = false) {
    const dest = places[i]?.p;
    if (!dest || this.round) return;
    exitRoom(this);
    this.cancel();
    this.s.travel = i;
    const group = i >= 9 ? meetingPoints(i, this.s.family.length, this.s.active, this.nav) : undefined;
    this.s.family.forEach((a, j) => {
      const to = this.nav.nearest(
        group?.[j] ??
          pt(
            dest.x + (this.active === a ? 0 : (j % 2 ? 1 : -1) * (1.15 + 0.71 * j)),
            dest.z + (this.active === a ? 0 : 1 + (j % 3) * 0.51),
          ),
      );
      if (instant) {
        this.stop(a);
        Object.assign(a, to);
      } else this.go(a, to);
    });
    if (instant) {
      bringAlong(this);
      this.arrive(i);
    }
  }
  navigate(target: Point, instant = false) {
    if (this.round) return;
    exitRoom(this);
    const s = this.s;
    const group = groupAt(target, this.nav, s.active, s.family.length);
    const i = district(group[s.active]!);
    this.cancel();
    s.travel = i;
    for (const [j, a] of s.family.entries()) {
      if (instant) {
        this.stop(a);
        Object.assign(a, group[j]);
      } else this.go(a, group[j]!);
    }
    if (instant) {
      bringAlong(this);
      this.arrive(i);
    }
  }
  private arrive(place: number) {
    const s = this.s;
    s.travel = -1;
    if (!s.visited.includes(place)) {
      s.visited.push(place);
      this.reward();
    }
    if (s.entry?.place === place) {
      enterNow(this);
      return;
    }
    this.emit(places[place]!.name, 'bell', -1, places[place]!.icon);
  }
  steer(dx: number, dz: number, dt: number) {
    if (this.round) return;
    const a = this.active;
    if (this.s.task || a.path.length || this.s.wish) this.cancel();
    a.path = [];
    this.s.travel = -1;
    const v = this.speedOf(a);
    const x = a.x + v * dx * dt,
      z = a.z + v * dz * dt;
    if (this.nav.walkable(pt(x, a.z))) a.x = x;
    if (this.nav.walkable(pt(a.x, z))) a.z = z;
    a.yaw = Math.atan2(dx, dz);
    a.stride += v * dt * (dog(a) ? 4 : 3);
    a.move = v;
    a.pose = 'walk';
    a.auto = 0.22;
    const i = this.here;
    if (hasDoor(i) && dz < -0.59 && nearDoor(a, i) && a.z < places[i].p.z - 1.602) {
      this.s.entry = { place: i };
    }
  }
  speedOf(a: Actor) {
    return (
      (dog(a) ? breeds[a.portrait]!.speed : 4.2) *
      (a.energy < 15 || a.sick ? 0.68 : 1) *
      (stage(a) === 2 ? 0.82 : 1)
    );
  }
  private diningDog(a: Actor) {
    return this.s.family.find((b) => b !== a && dog(b) && b.pose === 'meal');
  }
  private prepareRest(overnight: boolean, a: Actor, where?: Point) {
    const s = this.s;
    if (overnight) for (const member of s.family) this.stop(member);
    for (const member of overnight ? s.family : [a]) {
      const rest = restSpot(s, this.nav, member, where, overnight);
      const spot = rest?.step ?? (overnight ? pt(0, 0) : (where ?? pt(member.x, member.z)));
      this.go(member, spot);
      if (rest) member.rest = rest;
    }
  }
  private wakeAt(p: Point) {
    for (const a of this.s.family) {
      if (a.rest && distance(a.rest.item, p) < 0.131) {
        if (this.s.task?.act === 'sleep' || this.s.family[this.s.task?.who ?? -1] === a) this.cancel();
        else this.stop(a);
      }
    }
  }
  respond() {
    const w = this.s.wish;
    if (!w?.ready || this.round || this.s.room || this.s.task) return false;
    this.s.buddy = w.who;
    return this.begin(w.kind, -1, undefined, true);
  }
  begin(act: Act, other = -1, where?: Point, responding = false) {
    const s = this.s;
    if (this.round || s.room) return false;
    const pair = paired.includes(act);
    if (
      act === 'hunt' &&
      (!this.scent || !dog(this.active) || distance(this.active, this.scent) > this.range)
    ) {
      this.emit(say('Podejdź z psem bliżej tropu.', 'Move your dog closer to the scent.'));
      return false;
    }
    const byHuman = ['garden', 'work', 'volunteer', 'delivery'].includes(act);
    const byPup =
      responding || pair || ['play', 'show', 'swim', 'race', 'dig', 'track', 'bark', 'vet'].includes(act);
    const who = byHuman ? 0 : byPup ? s.buddy : s.active;
    const a = s.family[who]!;
    if (act === 'treat' && !s.snacks) {
      this.emit(say('Smaczki kupisz w sklepie.', 'Buy more treats at the shop.'));
      return false;
    }
    if (act === 'meal' && dog(a) && !s.food && s.cash < 4) {
      this.emit(say('Darmowa karma czeka w schronisku.', 'Volunteer for free food at the shelter.'));
      return false;
    }
    if (act === 'rest' && where && !restSpot(s, this.nav, a, where)) {
      const sleeper = s.family.find((p) => p !== a && p.rest && distance(p.rest.item, where) < 1.261);
      this.emit(
        sleeper
          ? say(`Tu już odpoczywa ${sleeper.name}.`, `${sleeper.name} is already resting here.`)
          : say('Nie ma miejsca, żeby się tu położyć.', 'There is no room to lie down here.'),
      );
      return false;
    }
    if (act === 'show' && a.skill < 1) {
      this.emit(say('Najpierw naucz psa siadu.', 'Teach your dog to sit first.'));
      return false;
    }
    if (
      ['swim', 'show', 'race', 'train', 'dig', 'track', 'fetch'].includes(act) &&
      (a.energy < 12 || a.sick)
    ) {
      this.emit(
        a.sick
          ? say('Najpierw odwiedź weterynarza.', 'Visit the vet first.')
          : say('Najpierw czas na drzemkę.', 'Time for a nap first.'),
        'bell',
        who,
        'moon',
      );
      return false;
    }
    if (act === 'play') {
      const pal = playmate(this, other);
      if (
        !pal ||
        pal === a ||
        !dog(pal) ||
        (other < 0 && (pal !== companion(this) || distance(pal, this.active) > 12))
      )
        return false;
    }
    if (act === 'social' && (!s.town[other] || distance(this.active, s.town[other]!) > 14)) return false;
    const requested = s.wish?.ready && s.wish.who === who && s.wish.kind === act;
    this.cancel();
    let to = where || target[act] || pt(a.x, a.z);
    let waitingForBowl = false;
    if (act === 'meal') {
      if (dog(a)) {
        for (const pal of s.family) if (pal !== a && dog(pal) && pal.routine === 'meal') this.stop(pal);
        waitingForBowl = !!this.diningDog(a);
      }
      to = waitingForBowl ? pt(1.34, -1.682) : approachBowl(a.portrait, size(a));
    }
    const helpBath = act === 'wash' && dog(a);
    if (helpBath) this.go(this.human, helperMat);
    else if (act === 'wash') to = helperMat;
    if (act === 'hunt') to = this.scent!;

    if (act === 'social') {
      const friend = s.town[other]!;
      this.stop(friend);
      friend.auto = 7;
      to = pt(friend.x + 0.95, friend.z + 0.45);
    }
    if (act === 'delivery') {
      if (s.delivery < 0) {
        s.delivery = [0, 1, 2, 3, 5, 6, 8][Math.floor(this.random() * 7)]!;
        const dest = places[s.delivery]!.name;
        this.emit(say(`Zanieś paczkę · ${dest[0]}`, `Deliver the parcel · ${dest[1]}`), 'bell', 0, 'gift');
        return true;
      }
      if (district(this.human) !== s.delivery) {
        this.emit(say('Zabierz opiekuna do celu.', 'Bring your human to the destination.'));
        return false;
      }
    }
    const romp = act === 'play' ? planRomp(this, who, other, this.active) : undefined;
    if (romp) {
      makeRoom(this, romp);
      to = romp.tracks[0][0]!;
      this.go(playmate(this, other)!, romp.tracks[1][0]!);
      if (this.active !== a && this.active !== playmate(this, other)) {
        this.stop(this.active);
        this.active.watching = romp.center;
      }
    } else if (pair || act === 'play') {
      const partner = pair ? this.human : playmate(this, other)!;
      to = pt(this.active.x, this.active.z);
      const reach = partnerDistance(a, act);
      for (let i = 0; i < 16; i++) {
        const spot = pt(
          to.x - reach * Math.cos((i * Math.PI) / 8),
          to.z + reach * Math.sin((i * Math.PI) / 8),
        );
        if (this.nav.walkable(spot) && this.nav.line(to, spot)) {
          this.go(partner, spot);
          break;
        }
      }
    }
    to = this.nav.nearest(to);
    if (act === 'sleep' || act === 'rest') {
      this.prepareRest(act === 'sleep', a, where);
      to = a.path.at(-1) ?? pt(a.x, a.z);
    } else this.go(a, to);
    s.task = {
      act,
      time: 0,
      duration: romp?.length ?? durations[act] ?? 1.8,
      romp,
      requested,
      who,
      partner: pair || helpBath ? 0 : act === 'play' ? other : act === 'social' ? -2 - other : -1,
      started: false,
      waitingForBowl,
      to,
    };
    if (!romp && this.active !== a && distance(this.active, to) > 4)
      this.go(this.active, this.nav.nearest(pt(to.x + 1.6, to.z + 1)));
    return true;
  }
  private startTask(j: Task) {
    const s = this.s,
      a = s.family[j.who]!,
      h = this.human;
    j.started = true;
    // The final stride can finish in the very frame that starts the action.
    a.move = 0;
    if (j.partner >= 0) s.family[j.partner]!.move = 0;
    a.pose = j.act;
    if (j.act === 'hunt' && this.story?.find) {
      const f = this.story.find;
      a.yaw = Math.atan2(f.x - a.x, f.z - a.z);
    }
    if (j.act === 'meal') a.yaw = Math.PI;
    if (j.act === 'garden') a.yaw = 0;
    if (j.act === 'sleep' || j.act === 'rest') {
      for (const pal of j.act === 'sleep' ? s.family : [a]) {
        pal.move = 0;
        pal.pose = j.act;
        if (pal.rest) pal.yaw = pal.rest.yaw;
      }
    }
    if (j.act === 'wash') {
      a.yaw = Math.PI / 2;
      const seats = [pt(3.841, 0.664), pt(2.121, -0.226), pt(0.739, -1.189), pt(2.497, 1.553)];
      for (const pal of s.family) {
        if (
          pal === a ||
          pal === h ||
          pal.pose === 'rest' ||
          pal.pose === 'meal' ||
          pal.routine ||
          distance(pal, a) > 11
        )
          continue;
        const here = seats.shift();
        if (!here) break;
        this.go(pal, here);
        pal.watching = bathtub;
      }
    }
    if (j.act === 'play') {
      const pal = playmate(this, j.partner)!;
      pal.move = 0;
      pal.pose = a.pose = 'idle';
      pal.yaw = Math.atan2(a.x - pal.x, a.z - pal.z);
      a.yaw = pal.yaw + Math.PI;
      if (j.romp) runRomp(this, j.romp, 0, 1 / 60);
      else a.invite = pal.invite = 'bow';
    }
    if (j.partner === 0 && j.act === 'wash') {
      h.pose = 'wash';
      h.yaw = Math.PI * 0.5 + 0.113;
    } else if (j.partner === 0) {
      h.pose = j.act;
      h.yaw = Math.atan2(a.x - h.x, a.z - h.z);
      a.yaw = h.yaw + Math.PI;
    }
    if (j.act === 'fetch')
      this.emit(say('Wskaż, gdzie rzucić piłkę!', 'Tap where to throw the ball!'), 'bell', j.who, 'ball');
    if (j.act === 'swim') {
      j.dip = enter(s.count.swim ?? 0);
      this.round = swimRound(j.dip);
      const bank = [pt(24.16, 25.39), pt(29.72, 25.31), pt(22.313, 25.728), pt(31.493, 25.67)];
      for (const pal of s.family) {
        if (pal === a || distance(pal, a) >= 9) continue;
        bank.sort((u, v) => distance(u, pal) - distance(v, pal));
        this.go(pal, bank.shift()!);
      }
      a.yaw = Math.PI;
    }
    if (j.act === 'race' || j.act === 'track' || j.act === 'show') {
      const race = j.act === 'race';
      this.round = {
        kind: j.act,
        hits: 0,
        index: 0,
        elapsed: 0,
        marks: [],
        pressed: false,
        pattern: Array.from({ length: race ? 3 : j.act === 'show' ? 6 : 4 }, () =>
          Math.floor(this.random() * 4),
        ),
        jump: 0,
      };
      if (j.act === 'show') {
        a.yaw = 0.35;
        let i = 0;
        for (const pal of s.family)
          if (pal !== a) {
            this.stop(pal);
            Object.assign(
              pal,
              this.nav.nearest(pt((i % 2 === 0 ? -1 : 1) * (2.6 + Math.floor(i / 2) * 1.5), -25.3)),
            );
            pal.yaw = Math.atan2(-pal.x, -26 - pal.z);
            i++;
          }
      }
      if (race) {
        seats(this);
        a.yaw = Math.PI / 2;
        let seat = 0;
        for (const member of s.family)
          if (member !== a) {
            this.stop(member);
            Object.assign(member, this.nav.nearest(pt(20 + seat++ * 2.35, -27.65)));
            member.yaw = Math.PI;
          }
      }
    }
    if (j.act === 'social') {
      const f = s.town[-j.partner - 2]!;
      a.yaw = Math.atan2(f.x - a.x, f.z - a.z);
      f.yaw = a.yaw + Math.PI;
      f.auto = 2;
    }
    if (j.act === 'wash' || j.act === 'swim') this.emit(actions[j.act], 'water', j.who, 'water');
  }
  get dip() {
    return this.s.task?.dip;
  }
  get aiming() {
    const j = this.s.task;
    return j?.act === 'fetch' && j.started && !this.pathBall;
  }
  aim(target?: Point) {
    const a = this.s.family[this.s.task?.who ?? this.s.buddy]!;
    return landing(this.nav, a, this.human, a.yaw, target);
  }
  throwBall(target?: Point) {
    if (!this.aiming) return;
    const j = this.s.task!,
      a = this.s.family[j.who]!,
      h = this.human;
    const dest = this.aim(target);
    h.yaw = Math.atan2(dest.x - h.x, dest.z - h.z);
    const flight = planThrow(a, h, a.portrait, size(a), dest);
    this.pathBall = j.ball = dest;
    j.time = 0;
    j.flight = flight;
    j.duration = Math.max(2.07, (2 * distance(flight.runner, a)) / this.speedOf(a) + 1.08);
    a.path = [flight.runner, flight.landing];
    this.emit(say('Aport!', 'Fetch!'), 'jump', j.who, 'ball');
  }
  private retrieve(a: Actor, j: Task, dt: number) {
    const flight = j.flight;
    if (!flight) {
      this.advance(a, dt);
      return;
    }
    const now = j.time;
    const dest = flight.target;
    if (now < release) {
      a.move = 0;
      return;
    }
    if (flight.settled === undefined) {
      this.advance(a, dt);
      if (a.path.length === 1) {
        a.yaw = Math.atan2(dest.x - a.x, dest.z - a.z);
        a.move = 0;
        flight.settled = now;
        a.pose = 'sniff';
      }
      return;
    }
    const collect = pickupAt(flight);
    if (now < collect) return;
    if (!a.carrying) {
      a.carrying = true;
      a.pose = 'fetch';
      j.duration = collect + 0.163 + distance(a, flight.landing) / this.speedOf(a) + 0.572;
    }
    if (now < collect + 0.163) return;
    this.advance(a, dt);
    if (!a.path.length) {
      a.yaw = Math.atan2(this.human.x - a.x, this.human.z - a.z);
      a.move = 0;
    }
  }
  get raceWindow() {
    return (
      0.117 +
      (this.pup.trait === 1 ? 0.019 : 0) +
      this.pup.speed * 0.004 +
      (breeds[this.pup.portrait]!.likes === 'race' ? 0.026 : 0)
    );
  }
  get showLimit() {
    return 3.28 - (this.round?.index || 0) * 0.235;
  }
  get beat() {
    return ((this.round?.elapsed ?? 0) % 2) / 2;
  }
  get reveal() {
    return this.round?.kind === 'track' && this.round.elapsed < 4.2;
  }
  input(choice = 0) {
    const r = this.round;
    if (!r || r.kind === 'swim') return;
    if (r.kind === 'race') {
      if (r.pressed || r.index >= 3) return;
      r.pressed = true;
      r.jump = 0.65;
      const hit = Math.abs(this.beat - 0.51) <= this.raceWindow;
      if (hit) {
        r.hits++;
        r.jump = 0;
      }
      r.marks.push(hit ? 1 : 0);
      this.emit(
        hit ? say('Piękny skok!', 'Great jump!') : say('Jeszcze raz!', 'Keep trying!'),
        hit ? 'jump' : 'click',
        this.s.buddy,
        hit ? 'star' : 'dot',
      );
    } else if (r.kind === 'show') {
      if (r.pressed) return;
      const correct = choice === r.pattern[r.index];
      r.pressed = true;
      r.elapsed = 0;
      this.pup.trick = choice;
      this.pup.pose = 'train';
      if (correct) r.hits++;
      r.marks.push(correct ? 1 : 0);
      this.emit(
        correct ? say('Brawo!', 'Bravo!') : say('Ups!', 'Oops!'),
        correct ? 'happy' : 'click',
        this.s.buddy,
        'star',
      );
    } else if (!this.reveal) {
      const ok = r.pattern[r.index] === choice;
      if (ok) r.hits++;
      r.marks.push(ok ? 1 : 0);
      r.index++;
      this.emit(
        ok ? say('Tak!', 'Yes!') : say('Inny zapach', 'Different scent'),
        ok ? 'happy' : 'click',
        this.s.buddy,
        ok ? 'heart' : 'dot',
      );
      if (r.index === 4) this.complete();
    }
  }
  private fullDay() {
    const s = this.s;
    if (!s.daily) s.streak = 0;
    s.daily = 0;
    s.found = [];
    for (const a of s.family.slice(1)) {
      a.age++;
      if (a.age === 3 || a.age === 18) {
        this.remember(a, 'birthday');
        this.emit(say(`Urodziny · ${a.name}`, `Birthday · ${a.name}`), 'happy', s.family.indexOf(a), 'gift');
      }
      if (!a.sick && (a.clean < 19 || a.food < 12 || (a.age > 2 && this.random() < 0.14))) {
        a.sick = true;
        this.remember(a, 'ill');
        this.emit(
          say(`${a.name} potrzebuje weterynarza`, `${a.name} needs a vet`),
          'bell',
          s.family.indexOf(a),
          'vet',
        );
      }
    }
  }
  addTime(amount: number) {
    const previous = day(this.s);
    this.s.minutes += amount;
    if (previous !== day(this.s)) this.fullDay();
  }
  dailyBonus(act: Act) {
    const s = this.s;
    if (act !== dailyTask(s) || s.daily) return 0;
    s.daily = 1;
    s.streak++;
    return 40;
  }
  private advanceStory(a: Actor, act: Act) {
    const chapter = this.story;
    if (
      !chapter ||
      act !== chapter.act ||
      chapter.place !== district(a) ||
      (this.round && this.round.kind !== 'swim' && this.round.hits < 2)
    )
      return;
    this.s.chapter++;
    const coins = chapter.prize ? 100 : 30;
    this.s.cash += coins;
    if (chapter.prize) this.pup.accessory = chapter.prize;
    const prize = chapter.prize
      ? gifts[chapter.prize]!
      : say('Nowy rozdział w dzienniku', 'New chapter in the journal');
    this.emit(say(prize[0] + ' · +' + coins, prize[1] + ' · +' + coins), 'coin', this.s.buddy, 'medal');
  }
  // Mini-games have already animated the action. Settle the same rewards,
  // needs, story chapters and daily goals as the shorter outdoor actions.
  finishService(act: 'work' | 'vet' | 'volunteer' | 'social' | 'pet' | 'treat', who = 0, partner = -1) {
    const s = this.s;
    if (!s.room || s.task || this.round || !s.family[who]) return;
    s.task = { act, who, partner, time: 1, duration: 1, to: s.family[who]!, started: true };
    this.complete();
    syncPack(this);
  }
  private complete() {
    const s = this.s,
      j = s.task;
    if (!j) return;
    const a = s.family[j.who]!,
      act = j.act;
    const likes = dog(a) && breeds[a.portrait]!.likes === act;
    let coins = 0,
      msg = actions[act],
      sound: SoundName = 'happy',
      symbol = 'heart',
      friend = '';
    switch (act) {
      case 'meal':
        if (dog(a)) {
          if (s.food > 0) s.food--;
          else if (!this.pay(4)) {
            this.cancel();
            return;
          }
        }
        a.food = 100;
        a.joy += 5;
        msg = say('Pełny brzuszek!', 'Full tummy!');
        break;
      case 'wash':
        if (dog(a)) {
          a.yaw = -Math.PI * 0.5;
          a.wet = 25;
          a.shake = 1.42;
        }
        a.clean = 100;
        a.joy += 8;
        msg = say('Czyściutko!', 'Squeaky clean!');
        break;
      case 'rest':
        a.energy = 100;
        a.joy += dog(a) && a.trait === 4 ? 24 : 6;
        this.addTime(30);
        sound = 'sleep';
        break;
      case 'sleep': {
        const hour = s.minutes % 1440;
        this.addTime(hour < 450 ? 450 - hour : 1890 - hour);
        for (const f of s.family) {
          this.stop(f);
          f.energy = 100;
          f.food = Math.max(40, f.food - 20);
          f.jealous = 0;
          f.wet = f.shake = 0;
          delete f.drenched;
        }
        this.travel(4, true);
        msg = say('Dzień dobry!', 'Good morning!');
        break;
      }
      case 'pet':
      case 'treat':
        if (act === 'treat') {
          s.snacks--;
          a.food += 28;
        }
        a.joy += 26;
        a.bond += act === 'pet' ? (a.trait === 0 ? 13 : 9) : 5;
        this.human.joy += 14;
        sound = 'woof';
        msg = say(
          `${a.name} · więź +${act === 'pet' ? (a.trait === 0 ? 13 : 9) : 5}`,
          `${a.name} · bond +${act === 'pet' ? (a.trait === 0 ? 13 : 9) : 5}`,
        );
        break;
      case 'train': {
        const old = a.skill;
        a.skill = Math.min(10, old + (likes ? 2 : 1));
        a.energy -= 7;
        a.joy += 13;
        a.bond += 6;
        const bonus = [1, 3, 6, 10].find((v) => old < v && a.skill >= v);
        if (bonus) {
          coins = bonus * 8;
          msg = tricks[[1, 3, 6, 10].indexOf(bonus)]!;
          symbol = 'star';
        } else msg = say(`Trening · poziom ${a.skill}`, `Training · level ${a.skill}`);
        break;
      }
      case 'fetch':
        a.speed = Math.min(10, a.speed + 1);
        a.energy -= 10;
        a.joy += 30;
        a.bond += 7;
        a.clean -= 4;
        this.human.joy += 13;
        msg = say('Piłka wróciła!', 'Ball retrieved!');
        sound = 'woof';
        break;
      case 'play': {
        const pal = playmate(this, j.partner)!;
        const old = (j.partner >= 0 ? a.pack[j.partner] : a.friends[pal.name]) ?? 0;
        const value = clamp(old + (pal.trait === 3 || a.trait === 3 ? 25 : 20));
        if (j.partner >= 0) {
          a.pack[j.partner] = value;
          pal.pack[j.who] = value;
        } else {
          a.friends[pal.name] = value;
          if (old < 60 && value >= 60) {
            this.mark('friend');
            this.remember(a, 'friend', pal.name);
            coins = 35;
          }
        }
        for (const pup of [a, pal]) {
          pup.joy += 28;
          pup.jealous = 0;
          pup.energy -= 5;
          pup.lastCare = s.minutes;
        }
        if (j.partner < 0) {
          pal.energy = 93;
          pal.joy = clamp(pal.joy);
        }
        this.remember(pal, 'play', a.name);
        friend = pal.name;
        msg = say(
          `${a.name} i ${pal.name} · przyjaźń ${value}%`,
          `${a.name} and ${pal.name} · friendship ${value}%`,
        );
        sound = 'woof';
        break;
      }
      case 'hunt':
        a.nose = Math.min(10, a.nose + 1);
        a.joy += 20;
        a.bond += 6;
        msg = say('Znalezione!', 'Found it!');
        break;
      case 'dig': {
        const i = district(a);
        a.nose = Math.min(10, a.nose + 1);
        a.clean -= 16;
        a.energy -= 6;
        a.joy += 18;
        if (!s.found.includes(i)) {
          s.found.push(i);
          coins = (likes ? 24 : 12) + Math.floor(this.random() * 12);
          s.snacks++;
          msg = say('Skarb i smaczek!', 'Treasure and a treat!');
          symbol = 'gift';
        } else msg = say('Jutro poszukamy tu znowu.', 'Try this spot again tomorrow.');
        break;
      }
      case 'show': {
        const r = this.round!;
        a.bestShow = Math.max(a.bestShow ?? 0, r.hits);
        if (r.hits >= 4) {
          a.skill = Math.min(10, a.skill + 1);
          a.bond += 6;
        }
        a.joy += 18;
        a.energy -= 9;
        const win = r.hits === 6;
        if (win) this.mark('ribbon');
        coins = r.hits * (9 + a.skill) + (win ? 35 : 0);
        msg = say(
          `${win ? 'Złota rozeta!' : 'Pokaz'} ${r.hits}/6`,
          `${win ? 'Gold rosette!' : 'Show'} ${r.hits}/6`,
        );
        symbol = win ? 'medal' : 'star';
        break;
      }
      case 'race':
      case 'track': {
        const r = this.round!;
        const win = r.hits === r.pattern.length;
        coins = 5 + r.hits * (act === 'race' ? 18 : 12) + (win ? 35 : 0) + (likes ? 10 : 0);
        if (act === 'race') {
          a.speed = Math.min(10, a.speed + 1);
          if (win) {
            this.mark('trophy');
            this.remember(a, 'trophy');
          }
        } else {
          a.nose = Math.min(10, a.nose + 2);
          s.snacks += r.hits;
        }
        msg = say(
          `${win ? (act === 'race' ? 'Puchar!' : 'Pełny trop!') : 'Wynik'} ${r.hits}/${r.pattern.length}`,
          `${win ? (act === 'race' ? 'Trophy!' : 'Perfect trail!') : 'Score'} ${r.hits}/${r.pattern.length}`,
        );
        a.joy += 24;
        a.bond += 6;
        a.energy -= 14;
        symbol = win ? 'cup' : 'star';
        break;
      }
      case 'swim':
        a.wet = 31;
        a.shake = 1.42;
        a.clean += 32;
        a.energy -= 10;
        a.joy += 34;
        a.bond += 6;
        if (j.dip?.delivered) {
          coins = j.dip.usedHelp ? 18 : 32;
          if (likes) coins += 8;
          this.mark('ducklings');
          s.lastReunion = (s.count.swim ?? 0) + 1;
          a.bond += 5;
          a.speed = Math.min(10, a.speed + 1);
          symbol = 'water';
          msg = say('Kaczątka są już z mamą!', 'The ducklings are back with Mum!');
        } else msg = say('Ale plusk!', 'Big splash!');
        break;
      case 'vet':
        a.sick = false;
        a.clean = 100;
        a.energy += 18;
        a.joy += 10;
        msg = say('Badanie zakończone. Wszystko dobrze!', 'Checkup complete. All clear!');
        break;
      case 'volunteer':
        coins = 32;
        s.food += 4;
        a.joy += 15;
        a.energy -= 11;
        msg = say('Pomoc w schronisku · +4 karmy', 'Shelter shift · +4 meals');
        break;
      case 'work':
        coins = 52 + Math.min(s.count.work || 0, 8) * 4;
        a.energy -= 16;
        a.food -= 9;
        a.joy -= 5;
        this.addTime(40);
        break;
      case 'garden':
        waterLocal(s);
        (s.planted ??= []).push(s.minutes);
        if (s.planted.length > 6) s.planted.splice(0, s.planted.length - 6);
        coins = 16;
        a.joy += 7;
        a.energy -= 5;
        break;
      case 'delivery':
        s.delivery = -1;
        coins = 58;
        s.snacks += 2;
        msg = say('Paczka dostarczona!', 'Parcel delivered!');
        break;
      case 'social': {
        const other = s.town[-j.partner - 2]!;
        friend = other.name;
        const old = a.friends[friend] || 0;
        a.friends[friend] = clamp(old + (dog(a) && a.trait === 3 ? 30 : 20));
        a.joy += 18;
        a.bond += 4;
        if (old < 60 && a.friends[friend]! >= 60) {
          this.mark('friend');
          this.remember(a, 'friend', friend);
          coins = 35;
          msg = say(`Nowa przyjaźń · ${friend}`, `New friend · ${friend}`);
        } else
          msg = say(
            `${friend} · znajomość ${a.friends[friend]}%`,
            `${friend} · friendship ${a.friends[friend]}%`,
          );
        break;
      }
      case 'bark':
        sound = a.portrait === 0 ? 'howl' : 'woof';
        a.joy += 4;
        msg = a.portrait === 0 ? say('Auuu!', 'Awooo!') : say('Hau!', 'Woof!');
        break;
    }
    if (likes) {
      a.joy += 15;
      a.bond += 3;
    }
    if (dog(a)) {
      a.jealous = 0;
      a.lastCare = s.minutes;
      if (paired.includes(act))
        for (const other of s.family.slice(1)) {
          if (other !== a && distance(other, a) < 7 && (s.minutes - other.lastCare > 45 || other.joy < 48)) {
            other.jealous = 34;
            other.joy = clamp(other.joy - 6);
          }
        }
    }
    if (j.requested) {
      a.wishes = (a.wishes ?? 0) + 1;
      a.bond += 4;
      a.joy += 9;
      this.mark('wish');
      msg = say(`${a.name} · Spełnione życzenie! ♥`, `${a.name} · Wish granted! ♥`);
    }
    const bonus = this.dailyBonus(act);
    if (bonus) {
      coins += bonus;
      symbol = 'cup';
    }
    for (const f of s.family) {
      for (const k of needs) f[k] = clamp(f[k]);
      f.bond = clamp(f.bond);
    }
    this.mark(act);
    this.remember(a, act, friend);
    if (coins > 0) {
      s.cash += coins;
      msg = say(msg[0] + '  +' + coins, msg[1] + '  +' + coins);
      sound = 'coin';
    }
    this.emit(msg, sound, j.who, symbol);
    this.reward();
    this.advanceStory(a, act);
    this.cancel();
  }
  advance(a: Actor, dt: number) {
    const dest = a.path[0];
    if (!dest) {
      a.move = 0;
      if (a.pose === 'walk') a.pose = 'idle';
      return;
    }
    const d = distance(a, dest);
    const v =
      a === companion(this)
        ? Math.min(7.84, Math.max(this.speedOf(a), this.active.move * 1.12))
        : this.speedOf(a) * (this.s.town.includes(a) ? 0.53 : 1);
    const step = Math.min(d, v * dt);
    if (d > 0.001) {
      const u = (dest.x - a.x) / d,
        w = (dest.z - a.z) / d;
      a.x += u * step;
      a.z += w * step;
      const diff = Math.atan2(u, w) - a.yaw;
      a.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 15);
      a.stride += step * (dog(a) ? 4 : 3);
      a.move = v;
    }
    if (d <= step + 0.001) a.path.shift();
  }
  private free(a: Actor, i: number, dt: number, town = false) {
    a.auto -= dt;
    if (a.path.length) {
      this.advance(a, dt);
      return;
    }
    a.move = 0;
    if (a.watching && (this.s.task || this.s.meet)) {
      a.yaw = Math.atan2(a.watching.x - a.x, a.watching.z - a.z);
      a.pose = 'idle';
      return;
    }
    if (a.wait > 0) {
      a.wait -= dt;
      if (a.wait <= 0) {
        if (a.pose === 'meal') a.food = 95;
        if (a.pose === 'rest') {
          a.energy = 93;
          delete a.rest;
        }
        if (a.pose === 'play') a.joy = clamp(a.joy + 12);
        a.pose = 'idle';
      }
      return;
    }
    if (a.pose === 'walk') a.pose = 'idle';
    if (a.auto > 0 && !a.routine) return;
    a.auto = 1.5 + this.random() * 2.2;
    if (town) {
      if (this.s.task?.partner === -2 - i) return;
      if (walkWithOwner(this, a, i)) return;
      const home = residents[i]?.home ?? 1;
      const hour = (this.s.minutes / 60) % 24;
      const zone =
        hour >= 16 && hour < 19 && i % 2 === 0 ? 1 : hour >= 12 && hour < 13 && i % 2 === 1 ? 7 : home;
      const p = places[zone]!.p;
      const q = this.nav.nearest(pt(p.x + this.random() * 9 - 4.5, p.z + this.random() * 4 + 1));
      if (distance(a, q) > 1.4) this.go(a, q);
      return;
    }
    const friend = this.s.family.find((b, k) => k !== i && (a.pack[k] || 0) >= 60 && distance(b, a) < 8);
    const lead = friend && distance(a, this.active) < 6 ? friend : this.active;
    if (i === this.s.active) {
      if (dog(a) && this.random() < 0.6) {
        a.pose = 'sniff';
        a.wait = 1.5;
      }
      return;
    }
    if (a.routine) {
      const type = a.routine;
      a.routine = null;
      if (type === 'rest') {
        a.wait = 6;
        a.pose = 'rest';
        if (a.rest) a.yaw = a.rest.yaw;
        return;
      }
      if (!dog(a) || (this.s.food && !this.diningDog(a))) {
        if (dog(a)) this.s.food--;
        a.wait = 2.2;
        a.pose = 'meal';
        a.yaw = Math.PI;
        return;
      }
    }
    if (a.energy < (dog(a) && a.trait === 4 ? 38 : 22)) {
      const rest = restSpot(this.s, this.nav, a);
      if (rest) {
        this.go(a, rest.step);
        a.rest = rest;
        a.routine = 'rest';
        return;
      }
      a.wait = 6;
      a.pose = 'rest';
      return;
    }
    if (a.food < 25 && district(a) === 4 && (!dog(a) || this.s.food)) {
      if (
        dog(a) &&
        (this.diningDog(a) ||
          this.s.family.some((b) => dog(b) && b.routine === 'meal') ||
          (this.s.task?.act === 'meal' && this.s.task.who > 0))
      ) {
        // Wait for this serving to be finished. Do not spend or reserve
        // another meal if the other dog is headed for the last one.
        a.auto = 0.381;
        a.yaw = Math.atan2(foodDish.x - a.x, foodDish.z - a.z);
        return;
      }
      this.go(a, approachBowl(a.portrait, size(a)));
      a.routine = 'meal';
      return;
    }
    const follower = a.portrait === 1 || a.jealous > 0 || (dog(a) && a.trait === 0);
    if (distance(a, lead) > (follower ? 2.45 : 5)) {
      const q = this.nav.nearest(pt(lead.x + 1.6 * Math.sin(i * 2 + 1), lead.z + 1.6 * Math.cos(i * 2 + 1)));
      this.go(a, q);
      return;
    }
    const roll = this.random();
    if (dog(a) && a.trait === 3 && roll < 0.4) {
      const n = this.s.town.find((b) => distance(b, a) < 5.4 && distance(b, a) > 1.73);
      if (n) {
        this.go(a, pt(n.x + 1.24, n.z + 0.36));
        return;
      }
    }
    if (dog(a) && roll < 0.47) {
      a.pose =
        a.joy < 50
          ? 'play'
          : a.portrait === 2 && a.energy < 63
            ? 'rest'
            : a.trait === 2
              ? 'sniff'
              : a.portrait === 3 || a.portrait === 7
                ? 'dig'
                : a.portrait === 0 && roll < 0.12
                  ? 'bark'
                  : 'sniff';
      if (a.pose === 'bark' && distance(a, lead) < 5)
        this.emit(say(`${a.name} wyje z radości`, `${a.name} howls with joy`), 'howl', i, 'heart');
      a.wait = 2.6;
    } else if (roll < 0.84) {
      const q = pt(lead.x + this.random() * 6 - 3, lead.z + this.random() * 5 - 2.5);
      if (
        !this.s.family.some((b) => b !== a && distance(q, b.path.at(-1) || b) < 1.32) &&
        this.nav.walkable(q) &&
        this.nav.line(a, q)
      )
        this.go(a, q);
    }
  }
  // Give idle companions room without pushing the controlled character off its route.
  private spacing(dt: number) {
    const { family, task, town, active } = this.s;
    const bodies = [...family, ...town];
    const fixed = (i: number) =>
      i === active ||
      this.s.wish?.who === i ||
      this.s.meet?.route.first === i ||
      this.s.meet?.route.second === i ||
      task?.who === i ||
      task?.partner === i ||
      (task?.partner === -2 - (i - family.length) && i >= family.length) ||
      !!bodies[i]!.rest ||
      !!bodies[i]!.watching ||
      bodies[i]!.pose === 'meal' ||
      bodies[i]!.pose === 'rest' ||
      bodies[i]!.pose === 'sleep' ||
      bodies[i]!.path.length > 0;
    for (let i = 0; i < family.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]!,
          b = bodies[j]!;
        if (Math.abs(a.x - b.x) > 1.5 || Math.abs(a.z - b.z) > 1.5) continue;
        const min = (dog(a) ? 0.67 * size(a) : 0.56) + (dog(b) ? 0.67 * size(b) : 0.56);
        const d = distance(a, b);
        if (d >= min) continue;
        const lockA = fixed(i),
          lockB = fixed(j);
        const move = (who: Actor, dir: number) => {
          const step = Math.min(2.38 * dt, (min - d) * (lockA || lockB ? 1 : 0.5)) * dir;
          const x = who.x + step * (d ? (a.x - b.x) / d : Math.sin(j)),
            z = who.z + step * (d ? (a.z - b.z) / d : Math.cos(j));
          if (this.nav.walkable(pt(x, who.z))) who.x = x;
          if (this.nav.walkable(pt(who.x, z))) who.z = z;
        };
        if (!lockA) move(a, 1);
        if (!lockB) move(b, -1);
      }
  }
  step(dt: number, steering?: Point) {
    const s = this.s,
      r = this.round,
      j = s.task;
    if (s.room) {
      this.addTime(dt * 1.72);
      this.second += dt;
      for (const [k, a] of s.family.entries()) {
        if (dog(a)) rainCoat(a, false, dt);
        if (this.second >= 1) {
          a.food = clamp(a.food - 0.116);
          a.energy = clamp(a.energy - (s.room.pack[k]?.move ? 0.133 : 0.049));
          a.jealous = Math.max(0, a.jealous - 1);
        }
      }
      if (this.second >= 1) {
        this.second -= 1;
        syncPack(this);
      }
      stepRoom(this, dt, steering);
      return;
    }
    if (r?.kind === 'sled' && s.sled) {
      sledStep(this, dt, steering);
      return;
    }
    if (r?.kind === 'home' && s.hobby) {
      homeStep(this, dt);
      return;
    }
    if (r?.kind === 'outing' && s.outing) {
      outingStep(this, dt, steering);
      if (!s.outing) this.addTime(11);
      return;
    }
    if (r) {
      if (r.kind === 'swim' && j?.dip) {
        const d = j.dip;
        const pace = 3.27 + this.pup.speed * 0.051 + (this.pup.portrait === 4 ? 0.671 : 0);
        const done = advanceSwim(d, dt, pace, steering);
        this.pup.yaw = d.yaw;
        for (const pal of s.family) {
          if (pal === this.pup || distance(pal, pool.deck) > 9) continue;
          this.advance(pal, dt);
          if (!pal.path.length) pal.yaw = Math.atan2(d.x - pal.x, d.z - pal.z);
        }
        r.elapsed = j.time = d.elapsed;
        if (r.hits !== d.following.length) {
          r.hits = d.following.length;
          this.emit(say('Kaczątko dołącza!', 'A duckling joins you!'), 'happy', j.who, 'water');
        }
        if (done) {
          this.addTime(11);
          this.complete();
        }
        return;
      }
      r.elapsed += dt;
      r.jump = Math.max(0, r.jump - dt);
      if (r.kind === 'show') {
        if (!r.pressed && r.elapsed >= this.showLimit) {
          r.pressed = true;
          r.marks.push(0);
          r.elapsed = 0;
        } else if (r.pressed && r.elapsed >= 1.12) {
          delete this.pup.trick;
          this.pup.pose = 'show';
          r.index++;
          r.elapsed = 0;
          r.pressed = false;
          if (r.index === 6) this.complete();
        }
      }
      if (r.kind === 'race' && j) {
        const a = s.family[j.who]!;
        // Buffer a successful early press so the dog clears the actual hurdle.
        if (r.marks[r.index] === 1) {
          const phase = r.elapsed - r.index * 2;
          r.jump = phase < 1.175 ? 0 : Math.max(0, 1.825 - phase);
        }
        a.x = 16.5 + Math.min(6, r.elapsed) * 3;
        a.move = 3;
        a.stride += dt * 12;
        cheer(this, a, r.jump);
        if (r.elapsed >= (r.index + 1) * 2) {
          if (!r.pressed) r.marks.push(0);
          r.index++;
          r.pressed = false;
          if (r.index === 3) this.complete();
        }
      }
      return;
    }
    if (j?.act !== 'sleep' || !j.started) this.addTime(dt * 2.15);
    this.second += dt;
    const raining = weather(day(s)) === 2;
    ask(this, dt, !!steering);
    spontaneousPlay(this, dt);
    for (const [i, a] of s.family.entries()) {
      const damp = dog(a) && rainCoat(a, raining, dt);
      if (this.second >= 1) {
        a.food = clamp(a.food - 0.16 - (a.move > 0 ? 0.05 : 0));
        a.energy = clamp(a.energy - (a.move > 0 ? (dog(a) && a.trait === 1 ? 0.147 : 0.21) : 0.082));
        a.joy = clamp(a.joy - 0.08);
        a.clean = clamp(a.clean - (a.move > 0 ? 0.18 : 0.035) * (damp ? 1.8 : 1));
        a.jealous = Math.max(0, a.jealous - 1);
      }
      if (s.wish?.who === i) continue;
      if (s.meet && (s.meet.route.first === i || s.meet.route.second === i)) continue;
      if (j && (j.who === i || j.partner === i || j.act === 'sleep')) {
        if (!j.started) this.advance(a, dt);
        else if (j.act === 'fetch' && i === j.who) this.retrieve(a, j, dt);
        continue;
      }
      if (i === s.active && steering) {
        this.steer(steering.x, steering.z, dt);
        continue;
      }
      this.free(a, i, dt);
    }
    if (this.second >= 1) this.second -= 1;
    for (const [i, a] of s.town.entries()) {
      if (dog(a)) rainCoat(a, raining, dt);
      if (j?.act === 'play' && j.partner === -2 - i) {
        if (!j.started) this.advance(a, dt);
      } else if (!walkNextTo(this, a, i, dt)) this.free(a, i, dt, true);
    }
    if (s.entry && s.travel < 0) {
      enterNow(this);
      return;
    }
    if (s.travel < 0) this.spacing(dt);
    if (j && s.task === j) {
      const a = s.family[j.who]!;
      if (!j.started) {
        if (j.act === 'sleep') {
          if (s.family.every((p) => !p.path.length)) this.startTask(j);
        } else if (j.waitingForBowl) {
          if (!this.diningDog(a)) {
            j.waitingForBowl = false;
            j.to = approachBowl(a.portrait, size(a));
            this.go(a, j.to);
          } else if (!a.path.length) {
            a.move = 0;
            a.pose = 'idle';
            a.yaw = Math.atan2(foodDish.x - a.x, foodDish.z - a.z);
          }
        } else if (
          !a.path.length &&
          ((j.partner < 0 && j.act !== 'play') || !playmate(this, j.partner)!.path.length) &&
          (!j.romp || onSidelines(this))
        )
          this.startTask(j);
      } else {
        j.time += dt;
        if (j.romp) runRomp(this, j.romp, j.time, dt);
        if (this.aiming && j.time >= 2.8) this.throwBall();
        if (j.time >= j.duration && (!a.path.length || j.act !== 'fetch')) this.complete();
      }
    }
    if (s.travel >= 0 && !this.active.path.length) this.arrive(this.here);
    if (!s.visited.includes(this.here)) {
      s.visited.push(this.here);
      this.reward();
    }
  }
}
export const tricks = [
  say('Siad!', 'Sit!'),
  say('Podaj łapę!', 'Shake!'),
  say('Obrót!', 'Spin!'),
  say('Ukłon!', 'Bow!'),
];
export function restore(raw: string | null): Life | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as State;
    if (
      s.version !== 1 ||
      !Array.isArray(s.family) ||
      !s.family[s.active] ||
      !s.family[s.buddy] ||
      s.family.length < 2 ||
      !Array.isArray(s.town) ||
      !Number.isFinite(s.minutes)
    )
      return null;
    s.chapter ??= 0;
    if (s.together !== undefined && (!s.town[s.together] || !s.contacts?.[s.together])) delete s.together;
    for (const a of [...s.family, ...s.town]) {
      a.accessory ??= 0;
      a.coat ??= 0;
      a.startAge ??= 0;
      a.neckwear ??= a.portrait === 0 && !a.tint ? 1 : 0;
      a.trait ??= traitDefault(a.portrait);
      a.routine ??= null;
      a.pack ??= {};
    }
    s.town.forEach((a, i) => (a.uniform = uniforms[i]));
    const game = new Life(s);
    // Migrate actions saved between the last stride and the first pose.
    if (s.task?.started && !s.task.flight) {
      for (const i of [s.task.who, s.task.partner])
        if (i >= 0 && s.family[i] && !s.family[i]!.path.length) s.family[i]!.move = 0;
    }
    // An interrupted competition starts again at the line.
    if (s.task?.started && ['track', 'race', 'show'].includes(s.task.act)) {
      game.cancel();
    }
    if (s.task?.started && s.task.act === 'swim') {
      const d = (s.task.dip ??= enter(s.count.swim ?? 0));
      game.round = swimRound(d);
    }
    if (s.outing && !s.task) {
      if (
        s.outing.kind === 'hike' ||
        s.outing.kind === 'balloon' ||
        (s.outing.kind === 'event' &&
          s.outing.place === game.here &&
          s.outing.game?.kind &&
          s.outing.player &&
          s.outing.helper)
      )
        game.round = openRound();
      else delete s.outing;
    } else delete s.outing;
    if (s.entry && (!hasDoor(s.entry.place) || s.task || s.travel !== s.entry.place)) delete s.entry;
    if (s.room) {
      const r = s.room;
      if (
        s.task ||
        s.travel >= 0 ||
        s.outing ||
        r.place !== game.here ||
        !hasDoor(r.place) ||
        !Array.isArray(r.pack) ||
        r.pack.length !== s.family.length ||
        !r.residents?.length ||
        r.pack.some((a) => !Number.isFinite(a.x) || !Number.isFinite(a.z) || !Array.isArray(a.path))
      )
        delete s.room;
      else syncPack(game);
    }
    repairPatch(s);
    checkKitchen(s);
    if (
      (s.hobby === 'garden' || (s.hobby === 'bake' && s.kitchen)) &&
      s.patch &&
      !game.round &&
      !s.room &&
      !s.task &&
      s.travel < 0 &&
      game.here === 4
    )
      game.round = hobbyRound();
    else delete s.hobby;
    if (
      s.sled &&
      !s.task &&
      !s.room &&
      !game.round &&
      s.travel === -1 &&
      game.here === 9 &&
      validRun(s.sled, s.snowCup?.[s.sled.route])
    )
      game.round = sledRound();
    else delete s.sled;
    if (s.task?.ball) game.pathBall = s.task.ball;
    return game;
  } catch {
    return null;
  }
}
