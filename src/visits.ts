import type { Life, Actor, Act } from './life.ts';
import { say, clamp, distance, pt, district, type Phrase, type Point } from './town.ts';

type Leg = { place: number; act: Act | 'event'; idea: Phrase };
export type Walk = { title: Phrase; hello: Phrase; midway: Phrase; close: Phrase; legs: readonly [Leg, Leg] };
export type TripNote = {
  step: number;
  completed: number;
  day?: number;
  dog?: number;
  look?: Pick<Actor, 'age' | 'accessory' | 'coat' | 'tint' | 'neckwear'>;
  shirt?: number;
};
const stop = (place: number, act: Leg['act'], pl: string, en: string): Leg => ({
  place,
  act,
  idea: say(pl, en),
});
const trips: Walk[] = [
  {
    title: say('Po dyżurze', 'After hours'),
    hello: say(
      'Dziś pierwszy raz od tygodnia mam wolne popołudnie. Pokażesz mi, jak twój pies zbiera świetliki?',
      'My first afternoon off in a week! Can your dog show me how to collect fireflies?',
    ),
    midway: say(
      'Świetliki już tańczą. Chodź nad zatokę, zaraz wyklują się żółwiki!',
      'The fireflies are dancing! Let’s get to the cove before the turtles hatch.',
    ),
    close: say(
      'Wszystkie maluchy bezpieczne. Jeden pomachał nam płetwą. Widzisz?',
      'All the little ones are safe. Did you see one wave a flipper?',
    ),
    legs: [
      stop(10, 'event', 'Skacz po kamieniach', 'Hop upstream'),
      stop(24, 'event', 'Pomóż żółwikom', 'Help the turtles'),
    ],
  },
  {
    title: say('Pierwszy start', 'Off the mark'),
    hello: say(
      'Wiesz, jak zaczynałem? Na treningu stale myliłem prawą z lewą. Pokażesz mi waszą ulubioną sztuczkę?',
      'When I was a rookie I kept mixing up left and right. Show me your favourite trick?',
    ),
    midway: say(
      'Świetnie! Ja ustawiam poprzeczki, ty dajesz znak do skoku.',
      'Nice! I’ll set up the hurdles. You give the signal to jump.',
    ),
    close: say(
      'Wiesz, co lubię bardziej od pucharów? Ten radosny ogon na mecie.',
      'My favourite part is that wagging tail at the finish line.',
    ),
    legs: [
      stop(2, 'train', 'Pokaż sztuczkę', 'Practice a trick'),
      stop(2, 'race', 'Wystartuj w zawodach', 'Run the course'),
    ],
  },
  {
    title: say('Nieśmiałe łapki', 'A little courage'),
    hello: say(
      'W schronisku jest psiak, który boi się nowych miejsc. Wypróbujmy najpierw zabawki na placu.',
      'One of the rescues is shy about new places. Let’s try the equipment at the playground first.',
    ),
    midway: say(
      'Ten tunel to dobry pomysł! Pomożesz mi też zająć się psem w schronisku?',
      'That tunnel is just the thing! Can you help me care for a dog at the shelter?',
    ),
    close: say(
      'Patrz, teraz sam podsuwa zabawkę. Wrócimy tu jeszcze?',
      'Look at that little nose nudging the toy our way. Come back soon?',
    ),
    legs: [
      stop(17, 'event', 'Wypróbuj plac zabaw', 'Try the playground'),
      stop(6, 'volunteer', 'Zaopiekuj się psem', 'Care for a rescue'),
    ],
  },
  {
    title: say('Sekret szarlotki', 'The secret to apple pie'),
    hello: say(
      'Babcia wkładała do każdej szarlotki jedno bardzo kwaśne jabłko. Znajdziemy takie w sadzie?',
      'Grandma always put one very tart apple in every pie. Can we find one in the orchard?',
    ),
    midway: say(
      'Czujesz ten zapach? Ciasto już się piecze. Obsłużysz dziś ze mną stoliki?',
      'Smell that? The pie is in the oven. Will you help serve the tables?',
    ),
    close: say(
      'Pusty talerz i okruszki w wąsach. Chyba smakowało! Dla psa mam osobne ciasteczka.',
      'An empty plate and crumbs in my moustache! I brought dog biscuits for your friend, too.',
    ),
    legs: [
      stop(14, 'event', 'Zbierz jabłka', 'Harvest apples'),
      stop(7, 'work', 'Obsłuż stoliki', 'Serve the tables'),
    ],
  },
  {
    title: say('Piłka czy dysk?', 'Ball or disc?'),
    hello: say(
      'Toffi kładzie przed tobą piłkę. Szturcha ją nosem i zerka w stronę parku.',
      'Toffi nudges a tennis ball towards you and glances over at the park.',
    ),
    midway: say(
      'Z pomarańczową piłką pod łapą Toffi przypatruje się latającym dyskom. Jego uszy podskakują przy każdym rzucie.',
      'Toffi holds the ball under one paw and watches the flying discs. His ears bounce at every throw.',
    ),
    close: say(
      'Toffi zgarnia pod siebie obie zabawki. Wygląda na to, że decyzja zapadła!',
      'Toffi curls up around both toys. Looks like he’s made his choice!',
    ),
    legs: [stop(1, 'fetch', 'Rzuć piłkę', 'Play fetch'), stop(15, 'event', 'Rzuć dysk', 'Throw a disc')],
  },
  {
    title: say('Ślad pod sosną', 'Under the pines'),
    hello: say(
      'Pola węszy pod sosną i skrobie ziemię łapą. Spod igieł wystaje skrawek papieru.',
      'Pola sniffs at a pine tree and paws the ground. A scrap of paper peeks through the needles.',
    ),
    midway: say(
      'To stara mapa ruin! Pola przykłada nos do rysunku skrzyni.',
      'An old map of the ruins! Pola presses her nose to a drawing of a chest.',
    ),
    close: say(
      'Pola znalazła swój prawdziwy skarb. Szyszkę. Przynosi ją tobie.',
      'Pola found her very own treasure. A pine cone. She brings it to you.',
    ),
    legs: [
      stop(0, 'dig', 'Kop pod sosnami', 'Dig under the pines'),
      stop(19, 'event', 'Otwórz skarbiec', 'Open the vault'),
    ],
  },
  {
    title: say('Wzór na apaszkę', 'A scarf in bloom'),
    hello: say(
      'Projektuję nową apaszkę. Wiesz, gdzie są najpiękniejsze wzory? Na skrzydłach motyli!',
      'I’m designing a scarf. Know where the prettiest patterns are? On butterfly wings!',
    ),
    midway: say(
      'To jest ten odcień! Wymyśl jeszcze wzór z fal i wież. Zbudujemy go na plaży?',
      'That’s the colour! Now I need a pattern of waves and towers. Can we build it on the beach?',
    ),
    close: say(
      'Piasek wypłukał się z kieszeni, a wzór został w szkicowniku. Dziękuję za inspirację!',
      'I shook the sand out of my pockets and saved our design in my sketchbook. Thank you!',
    ),
    legs: [
      stop(18, 'event', 'Sfotografuj motyle', 'Photograph butterflies'),
      stop(22, 'event', 'Zbuduj zamek', 'Build a castle'),
    ],
  },
  {
    title: say('Mały kapitan', 'Little captain'),
    hello: say(
      'Rudy stawia przednie łapy na kei. Wpatruje się w motorówkę. Może zabrać go na regaty?',
      'Rudy puts his front paws on the pier. He can’t take his eyes off the motorboat. A race, perhaps?',
    ),
    midway: say(
      'Rudy śledzi ostatnią łódkę. Robi się ciemno, a na skalistym brzegu widać latarnię.',
      'Rudy watches the last boat. It’s getting dark and there’s a lighthouse on the rocky shore.',
    ),
    close: say(
      'Ostatnia łódka wpływa do portu. Rudy w końcu może odpocząć na twoich kolanach.',
      'The last boat reaches port. Rudy finally curls up on your lap.',
    ),
    legs: [
      stop(20, 'event', 'Wystartuj w regatach', 'Race a boat'),
      stop(23, 'event', 'Zapal latarnię', 'Light the beacon'),
    ],
  },
];
export function routeFor(g: Life, id: number): Walk {
  const a = g.s.town[id]!;
  if (trips[id]) return trips[id]!;
  // A rehomed rescue remembers a visit, even after its shelter bed has
  // been taken by another animal. Pick the last stop by personality.
  const owner = g.s.town[a.owner ?? 0]!.name;
  const stops = [
    stop(11, 'event', 'Połącz gwiazdy', 'Connect the stars'),
    stop(15, 'event', 'Rzuć dysk', 'Throw a disc'),
    stop(19, 'event', 'Otwórz skarbiec', 'Open the vault'),
    stop(21, 'event', 'Zagraj koncert', 'Play a show'),
    stop(18, 'event', 'Sfotografuj motyle', 'Photograph butterflies'),
  ];
  return {
    title: say(`Nowy dom · ${a.name}`, `A new home · ${a.name}`),
    hello: say(
      `${owner} otwiera furtkę. ${a.name} poznaje twój zapach, trąca cię nosem i biegnie w stronę parku.`,
      `${owner} opens the gate. ${a.name} remembers your scent, nudges you and heads straight for the park.`,
    ),
    midway: say(
      `Po zabawie ${a.name} węszy przy drogowskazie. Dziś to ten mały nos wybiera trasę!`,
      `After the game, ${a.name} sniffs at a signpost. Let that little nose lead the way!`,
    ),
    close: say(
      `${owner} czeka już z miską wody. ${a.name} ma teraz dom i przyjaciół na całe życie.`,
      `${owner} is waiting with a bowl of water. ${a.name} has a home and friends for life.`,
    ),
    legs: [stop(1, 'fetch', 'Rzuć piłkę', 'Play fetch'), stops[a.trait] ?? stops[0]!],
  };
}
export function itinerary(g: Life, id: number) {
  const log = g.s.contacts?.[id];
  const stage = log?.step ?? 0;
  const walk = routeFor(g, id);
  return { walk, stage, log, next: walk.legs[stage], guest: g.s.town[id]!, active: g.s.together === id };
}
export function companion(g: Life) {
  return g.s.together === undefined ? undefined : g.s.town[g.s.together];
}
export function endWalk(g: Life) {
  const guest = companion(g);
  if (!guest) return;
  if (g.s.task?.act === 'play' && g.s.task.partner === -2 - g.s.together!) g.cancel();
  g.stop(guest);
  guest.auto = 0.21;
  delete g.s.together;
}
function findSlot(g: Life, target: Point, guest: Actor, radius: number, side: number) {
  const heading = g.active.yaw + side * 1.953;
  for (let k = 0; k < 21; k++) {
    const a = heading + side * 2.39996 * k;
    const r = radius + 0.43 * Math.floor(k / 7);
    const p = pt(target.x + r * Math.sin(a), target.z + r * Math.cos(a));
    if (
      g.s.family.some((b) => distance(b.path.at(-1) ?? b, p) < 1.531) ||
      g.s.town.some((b) => b !== guest && distance(b, p) < 1.381)
    )
      continue;
    if (g.nav.line(target, p)) return p;
  }
  return g.nav.nearest(pt(target.x + side * 1.86, target.z + 0.911));
}
export function bringAlong(g: Life, arriving = false) {
  const guest = companion(g);
  if (!guest) return;
  if (g.s.task?.partner === -2 - g.s.together!) return;
  const side = g.s.together! % 2 ? -1 : 1;
  const q = findSlot(g, g.active, guest, arriving ? 4.7 : 2.79, side);
  g.stop(guest);
  if (!arriving || distance(g.active, guest) > 11) Object.assign(guest, q);
  guest.auto = 0.1;
  guest.yaw = Math.atan2(g.active.x - guest.x, g.active.z - guest.z);
}
export function invite(g: Life, id: number) {
  const s = g.s;
  if (!s.town[id] || g.round || s.room) return false;
  const log = ((s.contacts ??= {})[id] ??= { step: 0, completed: 0 });
  if (s.task || s.travel >= 0 || s.meet || s.wish) g.cancel();
  endWalk(g);
  s.together = id;
  if (log.step === 2) log.step = 0;
  bringAlong(g, true);
  const a = s.town[id]!;
  g.emit(say(`Spacer · ${a.name}`, `Walking with ${a.name}`), 'happy', -1, 'friend');
  return true;
}
export function walkNextTo(g: Life, guest: Actor, i: number, dt: number) {
  if (g.s.together !== i || guest.watching) return false;
  if (g.s.task?.partner === -2 - i) return true;
  const lead = g.active;
  const d = distance(lead, guest);
  const ahead = lead.path.at(-1);
  guest.auto -= dt;
  const partner = guest.portrait < 8;
  if (guest.auto <= 0 && (d > 3.74 || !!ahead || (lead.move && d > 2.66))) {
    const focus = ahead && distance(ahead, lead) < 5.2 ? ahead : lead;
    const desired = findSlot(g, focus, guest, lead.move ? 1.87 : 2.53, i % 2 ? -1 : 1);
    const prev = guest.path.at(-1);
    if ((!prev || distance(prev, desired) > 1.187) && distance(desired, guest) > 1.05) g.go(guest, desired);
    guest.auto = 0.6;
  }
  if (guest.path.length) {
    g.advance(guest, dt);
    return true;
  }
  guest.move = 0;
  if (guest.pose === 'walk') guest.pose = 'idle';
  guest.yaw = Math.atan2(lead.x - guest.x, lead.z - guest.z);
  if (guest.auto <= 0) {
    const roll = g.random();
    guest.pose = partner
      ? roll < 0.25
        ? 'sniff'
        : roll < 0.41
          ? 'bark'
          : 'idle'
      : roll < 0.28
        ? 'social'
        : 'idle';
    guest.auto = 1.48 + g.random() * 1.27;
    guest.invite = partner && roll > 0.69 ? 'sit' : undefined;
  }
  return true;
}
export const today = (g: Life) => Math.floor(g.s.minutes / 1440) + 1;
export function bonus(g: Life, id: number) {
  const log = g.s.contacts?.[id];
  return log?.completed ? (log.day === today(g) ? 0 : 35) : 75;
}
// Count the actual completion events. Old records, retries in progress and
// actions carried out before an invitation never finish the next leg.
export function checkStop(g: Life, key: string) {
  const s = g.s,
    id = s.together;
  if (id === undefined) return;
  const { next, log, guest } = itinerary(g, id);
  if (!next || !log) return;
  if (next.act === 'event') {
    if (key !== 'expedition' || s.outing?.kind !== 'event' || s.outing.place !== next.place) return;
  } else if (key !== next.act || district(s.family[s.task?.who ?? s.active]!) !== next.place) return;
  const last = log.step === 1;
  log.step++;
  const group = [g.human, g.pup];
  for (const a of group) {
    const prev = a.friends[guest.name] ?? 0;
    const score = clamp(prev + (last ? 35 : 25));
    a.friends[guest.name] = score;
    a.joy = clamp(a.joy + 8);
    if (prev < 60 && score >= 60) {
      s.count.friend = (s.count.friend ?? 0) + 1;
      g.remember(a, 'friend', guest.name);
    }
  }
  if (!last) return;
  const coins = bonus(g, id);
  if (!log.completed) s.count.neighbors = (s.count.neighbors ?? 0) + 1;
  log.completed++;
  log.day = today(g);
  log.dog = s.buddy;
  const { age, accessory, coat, tint, neckwear } = g.pup;
  log.look = { age, accessory, coat, tint, neckwear };
  log.shirt = g.human.tint;
  s.cash += coins;
  if (coins > 0) s.snacks += 2;
  for (const a of group) g.remember(a, 'visit', guest.name);
  g.emit(
    say(
      `${guest.name} · Wspólny spacer${coins ? '  +' + coins : ''}`,
      `Walk with ${guest.name}${coins ? '  +' + coins : ''}`,
    ),
    'coin',
    s.buddy,
    'camera',
  );
}
export function seats(g: Life) {
  // Spectators stand just outside the dog’s lane. Save the actual positions
  // so a race resumed from disk is identical to one already running.
  const guest = companion(g);
  let k = 0;
  for (const a of g.s.town) {
    if (a !== guest && !(a.x >= 14 && a.x <= 37 && a.z > -31.51 && a.z < -28.3)) continue;
    g.stop(a);
    const onGrass = pt(21.907 + 3.711 * k, -32.247);
    Object.assign(a, g.nav.nearest(onGrass));
    a.yaw = -0.73;
    a.pose = a.portrait < 8 ? 'idle' : 'social';
    a.auto = 0.25;
    k++;
  }
}
export function cheer(g: Life, runner: Actor, leap: number) {
  for (const a of [...g.s.family, ...g.s.town]) {
    if (a === runner || a.x < 13 || a.x > 37 || a.z < -37 || a.z > -24) continue;
    a.yaw = Math.atan2(runner.x - a.x, runner.z - a.z);
    const close = distance(a, runner) < 7.46;
    if (a.portrait < 8) {
      if (a.pose !== 'rest') a.pose = close && leap > 0.18 ? 'bark' : 'idle';
    } else a.pose = close ? 'social' : 'idle';
  }
}
export function leaveTrack(g: Life) {
  for (const a of [...g.s.family, ...g.s.town]) {
    if (a.x < 13 || a.x > 37 || a.z < -37 || a.z > -24) continue;
    if (a.pose === 'social' || a.pose === 'bark') a.pose = 'idle';
  }
}
