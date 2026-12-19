import { breeds, people, shirt } from './town.ts';
import { l, tr, button, icon, circle, languages, face, esc, clean, hex, header, tip, $ } from './common.ts';
import { type Life, fresh, day, time, traits, traitDefault } from './life.ts';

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
 ${saved ? `<div class="summary">${face(saved.human.portrait)}${face(saved.pup.portrait)}<b>${esc(saved.human.name)} · ${l('Dzień', 'Day')} ${day(saved.s)} · ${time(saved.s.minutes)}</b></div>` : ''}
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
  sync() {
    const dogName = $<HTMLInputElement>('dogName'),
      name = $<HTMLInputElement>('humanName');
    const trait = $<HTMLSelectElement>('trait');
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
      this.pets.map((breed) => ({ name: this.names[breed]!, breed, trait: this.traits[breed]! })),
    );
  }
  render(adopt = false) {
    const i = this.breed,
      b = breeds[i]!,
      has = this.pets.includes(i);
    return (
      header('paw', adopt ? l('Adopcja', 'Adoption') : l('Stwórz rodzinę', 'Create a family')) +
      `<div class="body maker ${adopt ? 'single' : ''}">
   ${
     adopt
       ? ''
       : `<section class="choose">
   <h3>${l('Opiekun', 'Your human')}</h3>
   <div class="faces small">${people.map((name, j) => button('person:' + j, face(j + 8), this.person === j ? 'picked' : '', name)).join('')}</div>
   <label>${l('Imię', 'Name')}<input id="humanName" maxlength="16" autocomplete="off" value="${esc(this.name)}"></label>
   <h4>${l('Kolor ubrania', 'Outfit color')}</h4>${swatches('tint', this.tint)}
   <h4>${l('Twoja ekipa', 'Your family')} <small>${this.pets.length} / 4</small></h4>
   <div class="family">${this.pets.map((k) => button('breed:' + k, face(k), '', this.names[k]!)).join('')}${this.pets.length < 4 ? button('morepet', icon('add'), 'circle', l('Wybierz kolejnego psa', 'Pick another dog')) : ''}</div>${this.pets.length < 4 ? button('morepet', icon('add') + l('Dodaj psa', 'Add a dog'), 'link addpet') : ''}
   </section>`
   }
   <section class="choose">
    <h3>${l('Wybierz psa', 'Choose a dog')}</h3>
    <div class="faces">${breeds.map((item, k) => button('breed:' + k, face(k) + (!adopt && this.pets.includes(k) ? `<i>${icon('check')}</i>` : ''), k === i ? 'picked' : '', tr(item.name))).join('')}</div>
    <h3 class="breedTitle">${tr(b.name)}</h3>
    ${tip(tr(b.desc))}
    <label>${l('Imię psa', 'Dog’s name')}<input id="dogName" maxlength="16" autocomplete="off" value="${esc(this.names[i]!)}"></label>
    <label>${l('Charakter', 'Personality')}<select id="trait">${traits.map((t, j) => `<option value="${j}" ${this.traits[i] === j ? 'selected' : ''}>${tr(t.name)}</option>`).join('')}</select></label>
    ${adopt || this.pets.length === 1 ? '' : button('include', icon(has ? 'minus' : 'add') + (has ? l('Usuń z rodziny', 'Remove from family') : l('Dodaj do rodziny', 'Add to family')), 'secondary compact', '', (has && this.pets.length === 1) || (!has && this.pets.length === 4) ? 'disabled' : '')}
   </section></div>
   <footer>${adopt ? button('adopt', icon('heart') + l('Adoptuj · 95 monet', 'Adopt · 95 coins'), 'primary') : button('create', l('Zamieszkaj w miasteczku', 'Move to town') + icon('next'), 'primary')}</footer>`
    );
  }
  choose(key: string, num: number, adopt = false) {
    this.sync();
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
        'Kliknij portret, by przejąć stery. Jeśli wybierzesz opiekuna, wspólne zabawy dotyczą ostatnio wybranego psa.',
        'Select a portrait to take control. When you play as the human, you team up with the last dog you selected.',
      ),
    ],
    [
      'pointer',
      l('Ruszaj na spacer', 'Go for a walk'),
      l(
        'Dotknij ziemi albo użyj klawiszy WASD lub strzałek. Przeciągaj mapę, zbliżaj dwoma palcami lub kółkiem myszy. Obracaj kamerę przyciskami lub Q i E.',
        'Tap the ground or use WASD or the arrow keys. Drag to explore, pinch or scroll to zoom. Rotate with the buttons or Q and E.',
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
      'map',
      l('Poznaj miasteczko', 'Explore town'),
      l(
        'Na mapie wybierz cel i sposób podróży. Kliknij nazwę miejsca, aby odkryć zajęcia. Zarabiaj w kawiarni, zmieniaj dom, znajdź przyjaciół i zdobywaj puchary.',
        'Choose a destination and how to get there on the map. Select the location name to find activities. Work at the café, decorate your home, make friends and win trophies.',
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
        'Postępy są przechowywane w tej przeglądarce. Spacja wstrzymuje czas. M otwiera mapę.',
        'Progress stays in this browser. Space pauses the game. Press M for the map.',
      ),
    ],
  ];
  return (
    header('help', l('Jak grać', 'How to play')) +
    `<div class="body rows">${rows.map(([img, title, desc]) => `<article>${icon(img!)}<div><h3>${title}</h3>${tip(desc!)}</div></article>`).join('')}</div><footer>${button('close', l('Rozumiem', 'Got it'), 'primary')}</footer>`
  );
}
