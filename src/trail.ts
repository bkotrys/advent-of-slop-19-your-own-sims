import { pt, say, type Point, type Phrase } from './town.ts';
import type { Act } from './life.ts';

export type Keepsake = Point & { kind: 'letter' | 'hamper' | 'seeds' | 'number' };
type Chapter = {
  title: Phrase;
  line: Phrase;
  goal: Phrase;
  place: number;
  resident: number;
  act: Act;
  spot?: Point;
  find?: Keepsake;
  prize?: number;
};
export const gifts = [
  say('Bez ozdób', 'No accessories'),
  say('Czerwona kokardka', 'Red bow'),
  say('Leśny wianek', 'Wildflower wreath'),
  say('Złota korona', 'Golden crown'),
];
export const trail: Chapter[] = [
  {
    title: say('Zagubione zaproszenie', 'The lost invitation'),
    place: 1,
    resident: 2,
    act: 'hunt',
    spot: pt(5.1, -24.4),
    find: { x: 6.074, z: -24.183, kind: 'letter' },
    line: say(
      'Dziś święto Przystani! Wiatr porwał moje zaproszenie. Ostatni raz widziałam je koło tunelu w parku. Pachnie cynamonem.',
      'It’s festival day! The wind took my invitation. I last saw it by the tunnel in the park. It smells like cinnamon.',
    ),
    goal: say('Odszukaj zaproszenie przy tunelu', 'Find the invitation by the tunnel'),
  },
  {
    title: say('Odcisk łapy', 'A paw print'),
    place: 1,
    resident: 4,
    act: 'fetch',
    line: say(
      'Na kopercie widać ślad złotej łapy. Toffi od razu poznaje ten znak. Podsuwa ci piłkę. Może pokaże drogę po wspólnej zabawie?',
      'A golden paw glimmers on the envelope. Toffi knows this mark. He nudges a ball toward you. Maybe he’ll lead the way after a game.',
    ),
    goal: say('Pobaw się w aport w parku', 'Play fetch in the park'),
  },
  {
    title: say('Zapach jabłek', 'The smell of apples'),
    place: 7,
    resident: 3,
    act: 'work',
    line: say(
      'Toffi przyprowadził was prosto do pieca! Piekę jabłka na festyn. Pomóż mi przy stolikach, a poszukam drugiej części zaproszenia.',
      'Toffi led you right to my oven! I’m baking apples for the festival. Help at the tables while I look for the other half of your invitation.',
    ),
    goal: say('Pomóż Janowi w kawiarni', 'Work a shift at the café'),
  },
  {
    title: say('Czerwona wstążka', 'The red ribbon'),
    place: 6,
    resident: 2,
    act: 'volunteer',
    prize: 1,
    line: say(
      'Na drugiej kartce są imiona psiaków ze schroniska. Wszystkie dostały zaproszenia! Pomożesz mi przygotować je do wyjścia?',
      'The second page lists all the shelter dogs. Everyone’s invited! Can you help me get them ready to go?',
    ),
    goal: say('Zgłoś się na wolontariat', 'Volunteer at the shelter'),
  },
  {
    title: say('Zaginiony koszyk', 'The missing basket'),
    place: 0,
    resident: 2,
    act: 'track',
    line: say(
      'Zniknął koszyk z dekoracjami. Od furtki prowadzą cztery różne zapachy. Pola czeka na szlaku, pomoże wam je rozpoznać.',
      'The basket of decorations is gone. Four scents lead away from the gate. Pola is waiting on the trail to help you identify them.',
    ),
    goal: say('Rozpoznaj co najmniej 2 z 4 tropów', 'Identify at least 2 of 4 scents'),
  },
  {
    title: say('Noc pod namiotem', 'A night in the woods'),
    place: 0,
    resident: 5,
    act: 'hunt',
    spot: pt(-32, -28.3),
    find: { x: -31.93, z: -29.657, kind: 'hamper' },
    line: say(
      'Pola podnosi łapę. Z namiotu wystaje rączka koszyka, a naokoło leżą mokre liście. Podejdź do namiotu od strony polany.',
      'Pola lifts a paw. A basket handle pokes out of the tent, surrounded by wet leaves. Approach the tent from the clearing.',
    ),
    goal: say('Wywęsz koszyk przy namiocie', 'Sniff out the basket near the tent'),
  },
  {
    title: say('Mokre łapki', 'Wet paws'),
    place: 8,
    resident: 7,
    act: 'swim',
    line: say(
      'W koszyku brakuje kwiatów! Na dnie widać mokre ślady. Rudy szczeka i wskakuje do jeziora. Popłyń za nim!',
      'The flowers are missing! Wet paw prints cover the bottom of the basket. Rudy barks and dives in. Swim after him!',
    ),
    goal: say('Popływaj w jeziorze', 'Swim in the lake'),
  },
  {
    title: say('Biały płatek', 'The white petal'),
    place: 8,
    resident: 7,
    act: 'hunt',
    spot: pt(20.3, 29),
    find: { x: 20.93, z: 29.805, kind: 'seeds' },
    line: say(
      'Rudy wynurza się z białym płatkiem na nosie. Niesie go w stronę ławki na brzegu. Co tak ładnie tam pachnie?',
      'Rudy surfaces with a white petal on his nose. He trots toward the lakeside bench. What smells so sweet over there?',
    ),
    goal: say('Znajdź nasiona obok ławki', 'Find the seeds by the bench'),
  },
  {
    title: say('Ogród dla wszystkich', 'A garden for everyone'),
    place: 4,
    resident: 0,
    act: 'garden',
    prize: 2,
    line: say(
      'To nasiona stokrotek! W Przystani po odrobinie wody zakwitają jeszcze tego samego dnia. Zanieś je do swojego ogrodu.',
      'Daisy seeds! Here in the Haven, just a little water makes them bloom the very same day. Take them to your garden.',
    ),
    goal: say('Podlej ogródek przy domu', 'Water your garden at home'),
  },
  {
    title: say('Wielka próba', 'Dress rehearsal'),
    place: 1,
    resident: 1,
    act: 'train',
    line: say(
      'Mamy już dekoracje, a na scenie czeka miejsce dla was. Przećwiczcie sztuczkę w parku, zanim wyjdziecie przed publiczność.',
      'The decorations are ready and there’s room on stage for you. Practice a trick in the park before you face the crowd.',
    ),
    goal: say('Potrenuj sztuczki w parku', 'Practice tricks in the park'),
  },
  {
    title: say('Rozgrzewka', 'Warm-up'),
    place: 2,
    resident: 1,
    act: 'hunt',
    spot: pt(33.3, -23.15),
    find: { x: 32.383, z: -23.52, kind: 'number' },
    line: say(
      'Jeszcze numer startowy! Miałem go w kieszeni, kiedy ustawiałem przeszkody na końcu toru treningowego.',
      'You need a race number! It was in my pocket when I set up the hurdles at the end of the practice lane.',
    ),
    goal: say('Odszukaj numer przy końcu toru', 'Find your number near the end of the track'),
  },
  {
    title: say('Finał Złotej Łapy', 'The Golden Paw final'),
    place: 2,
    resident: 1,
    act: 'race',
    prize: 3,
    line: say(
      'Słyszysz te brawa? Cała Przystań wam kibicuje. Skacz, gdy łapka trafi na zielone pole. Dwa udane skoki wystarczą do zdobycia korony!',
      'Hear that cheering? The whole town is rooting for you. Jump when the paw reaches green. Two good jumps win the crown!',
    ),
    goal: say('Przeskocz przynajmniej 2 przeszkody', 'Clear at least 2 hurdles'),
  },
];
export const epilogue = say(
  'Na festynie zjawił się każdy pies ze schroniska. Jan rozdał ostatnie pieczone jabłka, a na scenie błyszczy wasza korona. Teraz czas na własne przygody!',
  'Every shelter dog made it to the festival. Jan handed out the last baked apples and your crown shone on stage. Now it’s time for your next adventure!',
);
