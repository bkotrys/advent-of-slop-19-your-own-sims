import { breeds, people, shirt } from './town.ts';
import { l, tr, button, icon, circle, languages, face, esc, clean, hex, header, tip, $ } from './common.ts';
import { coats } from './coats.ts';
import { Photo } from './photos.ts';
import { Life, fresh, day, time, traits, traitDefault, ages } from './life.ts';

export function menu(saved: Life | null, on: boolean) {
  const title = l('Psia Przystań', 'Paw Haven');
  document.title = title + ' · Your own Sims';
  $('prefs').innerHTML =
    languages() +
    circle('sound', on ? 'sound' : 'mute', on ? l('Wycisz', 'Mute') : l('Włącz dźwięk', 'Enable sound')) +
    circle('full', document.fullscreenElement ? 'small' : 'full', l('Pełny ekran', 'Full screen'));
  $('titles').innerHTML =
    `<h1 aria-label="${title}"><span>${l('Psia', 'Paw')}<i>${icon('paw')}</i></span><span>${l('Przystań', 'Haven')}</span></h1>
 <p class="tagline">${l('Wielkie przygody na czterech łapach', 'Big adventures on four paws')}</p>
 ${saved ? button('families', `${face(saved.human.portrait)}${face(saved.pup.portrait)}<b>${esc(saved.human.name)} · ${l('Dzień', 'Day')} ${day(saved.s)} · ${time(saved.s.minutes)}</b>${icon('right')}`, 'summary', l('Moje rodziny', 'My families')) : ''}
 ${button(saved ? 'continue' : 'new', icon('play') + (saved ? l('Kontynuuj', 'Continue') : l('Zagraj', 'Play')), 'primary big')}
 <div class="links">${saved ? button('new', icon('add') + l('Nowa gra', 'New game'), 'link') : ''}${button('help', icon('help') + l('Jak grać', 'How to play'), 'link')}</div>`;
}
export class Creation {
  person = 0;
  name = people[0]!;
  tint = 0;
  pets = [0];
  breed = 0;
  slot = 0;
  names: string[] = breeds.map((b) => b.dog);
  traits = breeds.map((_, i) => traitDefault(i));
  colors = breeds.map(() => 0);
  stages = breeds.map(() => 0);
  wraps = breeds.map((_, i): 0 | 1 => (i === 0 ? 1 : 0));
  mode = 0;
  choice(breed: number) {
    return {
      name: this.names[breed]!,
      breed,
      trait: this.traits[breed]!,
      coat: this.colors[breed]!,
      startAge: [0, 5, 18][this.stages[breed]!]!,
      neckwear: this.wraps[breed]!,
    };
  }
  sync() {
    const dogName = $<HTMLInputElement>('dogName'),
      name = $<HTMLInputElement>('humanName');
    const trait = $<HTMLSelectElement>('trait');
    const age = $<HTMLSelectElement>('lifeStage');
    if (age) this.stages[this.breed] = Number(age.value);
    if (trait) this.traits[this.breed] = Number(trait.value);
    if (name) this.name = clean(name.value) || people[this.person]!;
    if (dogName) this.names[this.breed] = clean(dogName.value) || breeds[this.breed]!.dog;
  }
  create() {
    this.sync();
    return fresh(
      this.name,
      this.person,
      this.tint,
      this.pets.map((breed) => this.choice(breed)),
    );
  }

  preview(adopt: boolean) {
    const pets = adopt ? [this.breed] : this.pets;
    const state = fresh(
      this.name,
      this.person,
      this.tint,
      pets.map((b) => this.choice(b)),
    );
    return new Photo(
      new Life(state),
      this.mode === 1 ? state.family.length : this.mode === 2 ? 0 : pets.indexOf(this.breed) + 1,
    );
  }
  render(adopt = false) {
    const i = this.breed,
      b = breeds[i]!;
    const title = tr(b.name);
    const coat = coats[i]![this.colors[i]!]!;
    const modes = [l('Pies', 'Dog'), l('Opiekun', 'Human'), l('Razem', 'Family')];
    const focus = this.mode === 1 ? this.name : this.mode === 2 ? l('Rodzina', 'Family') : this.names[i]!;
    const choose = (key: string, name: string, active: boolean, body: string) =>
      button(key, body, active ? 'picked' : '', name, `aria-pressed="${active}"`);
    const person = `<section class="choose peopleChoice">
      <h3>${l('Opiekun', 'Your human')}</h3>
      <div class="faces small">${people.map((name, j) => choose('person:' + j, name, this.person === j, face(j + 8))).join('')}</div>
      <label>${l('Imię', 'Name')}<input id="humanName" maxlength="16" autocomplete="off" value="${esc(this.name)}"></label>
      <h4>${l('Kolor ubrania', 'Outfit color')}</h4>${swatches('tint', this.tint)}
    </section>`;
    const family = `<section class="roster">
      <h4>${l('Twoja ekipa', 'Your family')} <small>${this.pets.length} / 4</small></h4>
      <div class="family">${this.pets.map((k) => choose('breed:' + k, this.names[k]!, k === i && this.mode === 0, face(k))).join('')}
      ${this.pets.length < 4 ? button('morepet', icon('add'), 'circle', l('Wybierz kolejnego psa', 'Pick another dog')) : ''}</div>
      <div class="packActions">
      ${this.pets.length < 4 ? button('morepet', icon('add') + l('Dodaj psa', 'Add a dog'), 'link addpet') : ''}
      ${this.pets.length > 1 ? button('include', icon('minus') + l('Usuń psa', 'Remove dog'), 'link removeDog', l('Usuń z rodziny', 'Remove from family') + ' · ' + this.names[i]!) : ''}
      </div>
    </section>`;
    const viewer = `<section class="studioCard">
    ${adopt ? '' : `<div class="viewTabs" role="group" aria-label="${l('Podgląd', 'Preview')}">${modes.map((value, k) => choose('viewModel:' + k, value, this.mode === k, value)).join('')}</div>`}
    <div class="modelStage">
      <div id="turntable" role="img" aria-label="${esc(focus)}">${face(this.mode === 1 ? this.person + 8 : i)}</div>
      <div class="spinBar">
        ${circle('spinModel:-1', 'retry', l('Obróć w lewo', 'Turn left'))}
        <b id="modelName">${esc(focus)}</b>
        ${circle('spinModel:1', 'turn', l('Obróć w prawo', 'Turn right'))}
      </div>
    </div>
    ${tip(this.mode === 1 ? l('Steruj opiekunem i pomagaj psom odkrywać okolicę.', 'Play as the human and help the dogs explore the neighborhood.') : this.mode === 2 ? l('Wybierz portret, żeby zmienić wygląd psa.', 'Choose a portrait to change how your dog looks.') : tr(b.desc))}
    </section>`;
    const puppy = `<section class="choose dogChoice">
      <h3>${l('Wybierz psa', 'Choose a dog')}</h3>
      <div class="faces">${breeds.map((item, k) => choose('breed:' + k, tr(item.name), k === i, face(k) + (!adopt && this.pets.includes(k) ? `<i>${icon('check')}</i>` : ''))).join('')}</div>
      <h3 class="breedTitle">${title}</h3>
      <div class="coatRow">
        <div class="swatches" role="group" aria-label="${l('Umaszczenie', 'Coat')}">
        ${coats[i]!.map(({ name, tone }, k) => button('fur:' + k, k === this.colors[i] ? icon('check') : '', '', tr(name), `aria-pressed="${k === this.colors[i]}" style="background:linear-gradient(145deg,${hex(tone.back)} 61%,${hex(tone.light)} 62%)"`)).join('')}
        </div><span>${tr(coat.name)}</span>
      </div>
      <label>${l('Imię psa', 'Dog’s name')}<input id="dogName" maxlength="16" autocomplete="off" value="${esc(this.names[i]!)}"></label>
      <div class="petFields">
      <label>${l('Charakter', 'Personality')}<select id="trait">${traits.map((t, j) => `<option value="${j}" ${this.traits[i] === j ? 'selected' : ''}>${tr(t.name)}</option>`).join('')}</select></label>
      <label>${l('Wiek', 'Age')}<select id="lifeStage">${ages.map((v, j) => `<option value="${j}" ${this.stages[i] === j ? 'selected' : ''}>${tr(v)}</option>`).join('')}</select></label>
      </div>
      <div class="wearTabs">${[l('Obroża', 'Collar'), l('Chusta', 'Bandana')].map((t, j) => choose('wrap:' + j, t, this.wraps[i] === j, t)).join('')}</div>
      <p class="tip traitCopy">${tr(traits[this.traits[i]!]!.desc)}</p>
    </section>`;
    return (
      header('paw', adopt ? l('Adopcja', 'Adoption') : l('Stwórz rodzinę', 'Create a family')) +
      `<div class="body maker ${adopt ? 'single' : ''}" data-mode="${this.mode}">
     ${viewer}${adopt ? '' : family + person}${puppy}</div>
     <footer>${adopt ? button('adopt', icon('heart') + l('Adoptuj · 95 monet', 'Adopt · 95 coins'), 'primary') : button('create', l('Zamieszkaj w miasteczku', 'Move to town') + icon('next'), 'primary')}</footer>`
    );
  }
  choose(key: string, num: number, adopt = false) {
    this.sync();
    if (key === 'viewModel') this.mode = num;
    else if (['tint', 'person'].includes(key)) this.mode = 1;
    else this.mode = 0;
    if (key === 'fur') this.colors[this.breed] = num;
    if (key === 'wrap') this.wraps[this.breed] = num === 1 ? 1 : 0;
    if (key === 'person') {
      if (this.name === people[this.person]) this.name = people[num]!;
      this.person = num;
      this.tint = num;
    }
    if (key === 'tint') this.tint = num;
    if (key === 'breed') {
      if (!adopt) {
        if (this.pets.includes(num)) this.slot = this.pets.indexOf(num);
        else this.pets[this.slot] = num;
      }
      this.breed = num;
    }
    if (key === 'morepet') {
      this.breed = breeds.findIndex((_, k) => !this.pets.includes(k));
      this.pets.push(this.breed);
      this.slot = this.pets.length - 1;
    }
    if (key === 'include') {
      if (this.pets.includes(this.breed)) {
        if (this.pets.length > 1) {
          this.pets = this.pets.filter((k) => k !== this.breed);
          this.breed = this.pets[0]!;
          this.slot = 0;
        }
      } else if (this.pets.length < 4) this.pets.push(this.breed);
    }
  }
}
export function swatches(key: string, picked: number) {
  return `<div class="swatches">${shirt.map((c, i) => button(key + ':' + i, i === picked ? icon('check') : '', '', l('Kolor ', 'Color ') + (i + 1), `style="background:${hex(c)}" aria-pressed="${i === picked}"`)).join('')}</div>`;
}
export function guide() {
  const rows = [
    [
      'paw',
      l('Kto prowadzi?', 'Who leads?'),
      l(
        'Wybierz portret, by przejąć stery. Na telefonie dotknij portretu w lewym dolnym rogu, by sprawdzić potrzeby i zmienić postać. Jako opiekun bawisz się z ostatnio wybranym psem.',
        'Select a portrait to take control. On phones, tap the bottom-left portrait to check needs and switch characters. The human teams up with the last dog you selected.',
      ),
    ],
    [
      'pointer',
      l('Ruszaj na spacer', 'Go for a walk'),
      l(
        'Dotknij ziemi albo użyj klawiszy WASD lub strzałek. Naciśnij Enter, żeby wykonać akcję z żółtego przycisku. Przeciągaj mapę, zbliżaj dwoma palcami lub kółkiem myszy. Na telefonie menu w prawym górnym rogu zawiera sterowanie kamerą, mapę i dziennik. Klawisze Q i E obracają kamerę.',
        'Tap the ground or use WASD or the arrow keys. Press Enter for the action on the yellow button. Drag to explore, pinch or scroll to zoom. On phones, open the top-right menu for camera controls, the map and the journal. Q and E rotate the view.',
      ),
    ],
    [
      'heart',
      l('Zadbaj o całą rodzinę', 'Care for the family'),
      l(
        'Obserwuj potrzeby, karm, przytulaj i trenuj. Kliknij kartę postaci, żeby zobaczyć relacje i wspomnienia. Psy dorastają i czasem chorują. Weterynarz pomaga za darmo.',
        'Watch their needs. Feed, cuddle and train your dogs. Open a character’s card for friendships and memories. Dogs grow up and may get sick. The vet treats them for free.',
      ),
    ],
    [
      'ball',
      l('Psie życzenia', 'Dog wishes'),
      l(
        'Pies czasem przyniesie piłkę lub poprosi o przytulenie. Kliknij dymek nad jego głową albo naciśnij R. Spełnione życzenia wzmacniają więź. Dwa psy potrafią też same zaprosić się do zabawy.',
        'A dog may bring you a ball or ask for a cuddle. Tap the speech bubble or press R. Granting a wish builds trust. Two dogs may also invite each other to play.',
      ),
    ],
    [
      'friend',
      l('Zaproś sąsiada', 'Invite a neighbor'),
      l(
        'W dzienniku wybierz Sąsiedzi. Zaproś kogoś na spacer i kliknij kartę pod zegarem, żeby sprawdzić, co dalej. Po dwóch wspólnych zajęciach dostaniesz zdjęcie. Z psem sąsiada możesz też pobawić się w berka.',
        'Open Neighbors in the journal and invite someone for a walk. Tap the card under the clock to find your next stop. Do both activities to earn a photo. Invite a neighbor’s dog to play tag, too.',
      ),
    ],
    [
      'chair',
      l('Rozejrzyj się po domu', 'Look around the house'),
      l(
        'Kliknij miskę, żeby nakarmić psa, wannę, żeby go wykąpać, albo kanapę, żeby odpocząć. Przy regale otworzysz dziennik. Kliknij grządkę lub naciśnij G w domu. Posiej nasiona i podlej je. Pies pomoże uzyskać podwójny plon. W kuchni (K) upiecz ciastka dla swoich psów albo dla schroniska.',
        'Tap the bowl to feed a dog, the tub for a bath or the sofa for a nap. The bookshelf opens the journal. Tap the garden or press G at home. Sow seeds and water the beds. Ask your dog to help for double the harvest. In the kitchen (K), bake biscuits for your dogs or the shelter.',
      ),
    ],
    [
      'map',
      l('Poznaj miasteczko', 'Explore town'),
      l(
        'Na mapie wybierz cel i sposób podróży. Kliknij nazwę miejsca, aby odkryć zajęcia. Zarabiaj w kawiarni, zmieniaj dom, znajdź przyjaciół i zdobywaj puchary.',
        'Choose a destination and how to get there on the map. Select the location name to find activities. Work at the café, decorate your home, make friends and win trophies.',
      ),
    ],
    [
      'door',
      l('Wejdź do środka', 'Step inside'),
      l(
        'W pobliżu wejścia naciśnij Enter. Obsługuj stoliki w kawiarni, zbadaj psa w lecznicy albo pomóż zwierzakom w schronisku. W sklepie przymierzysz dodatki i spakujesz zamówienia. Esc kończy zajęcie lub wyprowadza na zewnątrz.',
        'Press Enter near a door. Wait tables at the café, give your dog a checkup at the clinic or care for shelter dogs. Try on accessories and pack orders at the shop. Esc ends the activity or takes you outside.',
      ),
    ],
    [
      'sleigh',
      l('Psi zaprzęg', 'Dog sledding'),
      l(
        'Na Wilczym Szczycie wybierz Zaprzęg lub wciśnij Z. Ruszaj i przyspieszaj Enterem. Przeciągaj palcem lub używaj strzałek. Złote bramki dodają sił. H oddaje sterowanie psom, C zmienia kamerę, a P zatrzymuje przejazd.',
        'Choose Sled at Wolf Peak or press Z. Press Enter to start and boost. Drag or use the arrows to steer. Gold gates restore stamina. Press H to let the dogs lead, C for the camera or P to pause.',
      ),
    ],
    [
      'medal',
      l('Szlak Złotej Łapy', 'The Golden Paw Trail'),
      l(
        'Otwórz Dziennik i wybierz Przygodę. Pies dostrzeże złote ślady na ziemi. Idź za nimi, by znaleźć zguby.',
        'Open the journal and choose Story. Play as a dog to see golden tracks on the ground. Follow them to recover lost things.',
      ),
    ],
    [
      'save',
      l('Gra zapisuje się sama', 'Your game saves itself'),
      l(
        'W menu możesz wybrać jeden z trzech domów. Postępy są przechowywane w tej przeglądarce. Spacja wstrzymuje czas. M otwiera spis miejsc. N lub minimapa w prawym dolnym rogu otwiera mapę na żywo. Kliknij punkt, by tam pójść.',
        'Choose one of three homes on the main menu. Progress stays in this browser. Space pauses time. Press M for places. Press N or tap the mini-map in the lower right to open the live map. Click anywhere to go there.',
      ),
    ],
  ];
  return (
    header('help', l('Jak grać', 'How to play')) +
    `<div class="body rows">${rows.map(([img, title, desc]) => `<article>${icon(img!)}<div><h3>${title}</h3>${tip(desc!)}</div></article>`).join('')}</div><footer>${button('close', l('Rozumiem', 'Got it'), 'primary')}</footer>`
  );
}
