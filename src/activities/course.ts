import { type Life, type Actor, type SoundName } from '../life.ts';
import { type Point, type Phrase, pt, clamp, say } from '../atlas.ts';
import { localActor } from '../rooms/inside.ts';
import type { Disc } from './disc.ts';
import type { Brook } from './brook.ts';
import type { Playground } from './playground.ts';
import type { Orchard } from './orchard.ts';
import type { Echo } from './echo.ts';
import type { Concert } from './concert.ts';
import type { Beacon } from './beacon.ts';
import type { Stargaze } from './stargaze.ts';
import type { Flutter } from './flutter.ts';
import type { Relic } from './relic.ts';
import type { Regatta } from './regatta.ts';
import type { Sand } from './sand.ts';
import type { Hatch } from './hatch.ts';
import type { Herd } from './herding.ts';

export type FieldGame =
  | Flutter
  | Stargaze
  | Beacon
  | Concert
  | Echo
  | Orchard
  | Playground
  | Brook
  | Disc
  | Relic
  | Regatta
  | Sand
  | Hatch
  | Herd;
export type FieldRecord = {
  visits: number;
  day: number;
  stars: number;
  best: number;
  dog: string;
};
export type Victory = {
  title: Phrase;
  detail: Phrase;
  stars: number;
  score: number;
  paid?: number;
  personal?: boolean;
};
export type FieldNote = { msg: Phrase; until: number; ok: boolean };
export type Event = {
  kind: 'event';
  place: number;
  game: FieldGame;
  timer: number;
  player: Actor;
  helper: Actor;
  assisted: boolean;
  note?: FieldNote;
  snapshot?: { slot: number; stars: number };
  result?: Victory;
};
export type Mission = { name: Phrase; button: Phrase; hint: Phrase; icon: string };
export type Viewpoint = Point & { h: number; eye: number; elevation: number; yaw: number; steady?: boolean };
export const missions: Partial<Record<number, Mission>> = {
  15: {
    name: say('Latający dysk', 'Flying disc'),
    button: say('Rzuć dysk', 'Throw a disc'),
    hint: say(
      'Wyceluj w tarczę i skocz po dysk na zielonym polu. Są trzy rzuty.',
      'Aim for the target, then jump on green. You have three throws.',
    ),
    icon: 'disc',
  },
  10: {
    name: say('Świetliki nad potokiem', 'Firefly falls'),
    button: say('Skacz po kamieniach', 'Hop upstream'),
    hint: say(
      'Skacz po kamieniach, zbieraj świetliki i zostaw miejsce żabce.',
      'Hop upstream collecting fireflies. Leave room for the frog.',
    ),
    icon: 'drop',
  },
  17: {
    name: say('Zabawy na placu', 'Playtime'),
    button: say('Pobaw się', 'Play'),
    hint: say(
      'Wypróbuj zjeżdżalnię, trampolinę i tunel. Trafiaj w zielone pole.',
      'Try out the slide, trampoline and tunnel. Time your moves to land on green.',
    ),
    icon: 'run',
  },
  14: {
    name: say('Święto jabłek', 'Apple harvest'),
    button: say('Zbiory', 'Harvest'),
    hint: say(
      'Przesuń koszyk pod dojrzałe jabłko. Zawołaj psa, jeśli owoc spadnie.',
      'Slide the basket under each ripe apple. Call the dog to rescue fallen fruit.',
    ),
    icon: 'food',
  },
  9: {
    name: say('Górskie echo', 'Mountain echo'),
    button: say('Zaśpiewaj', 'Sing back'),
    hint: say(
      'Posłuchaj trzech lisków. Powtórz ich melodię z psem.',
      'Watch the three foxes sing. Repeat their song with your dog.',
    ),
    icon: 'peak',
  },
  21: {
    name: say('Koncert w muszli', 'Bandstand concert'),
    button: say('Zagraj koncert', 'Play a show'),
    hint: say(
      'Wybierz utwór i śpiewaj w rytm przesuwających się nut.',
      'Pick a tune and sing in time with the scrolling notes.',
    ),
    icon: 'music',
  },
  23: {
    name: say('Nocna wachta', 'Night watch'),
    button: say('Zapal latarnię', 'Light the beacon'),
    hint: say(
      'Prowadź światło za łódką i mrugnij trzy razy, by wskazać drogę do portu.',
      'Follow the boat with your beam and flash three times to guide it home.',
    ),
    icon: 'light',
  },
  11: {
    name: say('Psi atlas nieba', 'Canine sky atlas'),
    button: say('Obserwuj niebo', 'Stargaze'),
    hint: say(
      'Odszukaj trzy psie gwiazdozbiory i połącz gwiazdy w lunecie.',
      'Trace three canine constellations through the telescope.',
    ),
    icon: 'scope',
  },
  18: {
    name: say('Motyle w kadrze', 'Butterfly portraits'),
    button: say('Zrób zdjęcia', 'Take photos'),
    hint: say(
      'Podejdź z psem do kwiatów i zrób zdjęcia, gdy motyle rozłożą skrzydła.',
      'Take pictures of three butterflies with their wings open.',
    ),
    icon: 'camera',
  },
  19: {
    name: say('Skarb z ruin', 'Treasure of the ruins'),
    button: say('Otwórz skarbiec', 'Open the vault'),
    hint: say(
      'Przesuń trzy kryształy na pola z łapką, żeby otworzyć skrzynię.',
      'Push three crystals onto their paw tiles to open the treasure chest.',
    ),
    icon: 'castle',
  },
  20: {
    name: say('Regaty w marinie', 'Marina regatta'),
    button: say('Płyń motorówką', 'Race a boat'),
    hint: say(
      'Przepłyń przez bramki. Celuj w złote łapki, żeby szybciej odzyskać moc.',
      'Steer through the gates. Center your boat on golden paws to recharge your boost faster.',
    ),
    icon: 'boat',
  },
  22: {
    name: say('Zamek z piasku', 'Sandcastle studio'),
    button: say('Zbuduj zamek', 'Build a castle'),
    hint: say(
      'Układaj wieże, bramy i muszle. Twój zamek zostanie na plaży.',
      'Add towers, gates and shells. Your finished castle stays on the beach.',
    ),
    icon: 'shell',
  },
  24: {
    name: say('Strażnicy zatoki', 'Cove guardians'),
    button: say('Pomóż żółwikom', 'Help the turtles'),
    hint: say(
      'Posprzątaj z psem plażę i odpędzaj mewy, aż żółwiki dopłyną do morza.',
      'Clean the beach with your dog and chase gulls away as the hatchlings head for the sea.',
    ),
    icon: 'turtle',
  },
  12: {
    name: say('Owce pod opieką', 'Shepherd for a day'),
    button: say('Zagoń owce', 'Herd sheep'),
    hint: say(
      'Podejdź do owiec od tyłu. Zagoń całą czwórkę do zagrody z zieloną flagą.',
      'Run behind the sheep. Guide all four into the pen with the green flag.',
    ),
    icon: 'farm',
  },
};
export const missionAt = (g: Life) => missions[g.here];
export function event(g: Life) {
  return g.s.outing?.kind === 'event' ? g.s.outing : undefined;
}
export function activity(g: Life, game: FieldGame, start: Point, yaw = 0): Event {
  return {
    kind: 'event',
    place: g.here,
    game,
    player: localActor(g.pup, start, yaw),
    helper: localActor(g.human, pt(start.x + 1.23, start.z - 1)),
    timer: 0,
    assisted: false,
  };
}
export function sign(g: Life, e: Event, msg: Phrase, sound: SoundName = 'happy', ok = true, duration = 1.69) {
  e.note = { msg, ok, until: e.timer + duration };
  g.emit(msg, sound, g.s.buddy, missions[e.place]!.icon);
}
export function victory(e: Event, title: Phrase, detail: Phrase, stars: number, score: number) {
  if (e.result) return;
  e.result = { title, detail, stars: clamp(stars, 1, 3), score: Math.max(1, Math.round(score)) };
  e.player.pose = 'bark';
  e.player.move = 0;
  delete e.note;
}
export function turn(yaw: number, target: number, dt: number, rate = 10) {
  const delta = target - yaw;
  return yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-rate * dt));
}
export function move(a: Actor, dir: Point, speed: number, dt: number, rate = 13) {
  const len = Math.hypot(dir.x, dir.z);
  const v = Math.min(speed * dt, len);
  a.pose = 'idle';
  a.move = 0;
  if (v < 0.00037) return;
  a.move = v / dt;
  a.stride += v * (a.portrait < 8 ? 4.13 : 3.05);
  a.pose = 'walk';
  a.yaw = turn(a.yaw, Math.atan2(dir.x, dir.z), dt, rate);
  a.x += (dir.x * v) / len;
  a.z += (dir.z * v) / len;
}
export const delta = (to: Point, from: Point) => pt(to.x - from.x, to.z - from.z);
export function toward(to: Point, from: Point, r = 1) {
  const q = delta(to, from);
  const ratio = r / (Math.hypot(q.x, q.z) || 1);
  return pt(q.x * ratio, q.z * ratio);
}
export function aim(from: Point, dir: Point, d = 1) {
  return pt(from.x + dir.x * d, from.z + dir.z * d);
}
