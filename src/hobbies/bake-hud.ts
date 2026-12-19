import type { Life } from '../life.ts';
import { $, l, esc, tr, button, enterButton, icon, cash, circle } from '../common.ts';
import type { View } from '../view.ts';
import { extras, cutters, recipes, missing, stamped, golden, type Cookbook } from './bakery.ts';
import { seedIcon } from './icons.ts';
import { plants } from './garden.ts';
import './pastry.css';
const stars = (n: number) =>
  '<span class="recipeStars" aria-label="' +
  n +
  ' / 3">' +
  [0, 1, 2].map((i) => '<i class="' + (n > i ? 'lit' : '') + '">' + icon('star') + '</i>').join('') +
  '</span>';
function label(k: Cookbook, n: number) {
  if (n === 0) return l('Płatki', 'Oats');
  if (k.recipe === 4) return l('Woda', 'Water');
  if (k.recipe === 3) return l('Mus', 'Purée');
  return tr(plants[recipes[k.recipe]!.needs[0]!]!.name);
}
function badge(recipe: number) {
  const r = recipes[recipe]!;
  if (recipe === 4) return icon('farm');
  if (recipe === 3) return '<span class="rainbow">' + r.needs.map(seedIcon).join('') + '</span>';
  return seedIcon(r.needs[0]!);
}
function recipeCards(g: Life) {
  const k = g.s.kitchen!;
  return (
    '<nav class="box bookCards" aria-label="' +
    l('Przepisy', 'Recipes') +
    '">' +
    recipes
      .map((r, i) => {
        const count = Math.min(...r.needs.map((index) => g.s.patch!.basket[index] ?? 0));
        const label = tr(r.name);
        const qty = Number.isFinite(count) ? count : '∞';
        return button(
          'craft:recipe/' + i,
          badge(i) +
            `<small>${label}</small>${stars(k.best[i] ?? 0)}<b class="${count ? 'packed' : ''}">${qty}</b>`,
          'seedBag recipeCard',
          label + ' · ' + qty,
          `aria-pressed="${i === k.recipe}"`,
        );
      })
      .join('') +
    '</nav>'
  );
}
function shapes(k: Cookbook) {
  return (
    '<div class="box cutters">' +
    cutters
      .map((c, i) =>
        button(
          'craft:shape/' + i,
          icon(['bone', 'heart', 'paw'][i]!) + `<span>${tr(c)}</span>`,
          'stampKey',
          tr(c),
          `aria-pressed="${i === k.shape}"`,
        ),
      )
      .join('') +
    '</div>'
  );
}
const action = (iconName: string, text: string) =>
  enterButton('craft:use', icon(iconName) + text, 'primary cookMain');
function controls(g: Life) {
  const s = g.s,
    k = s.kitchen!,
    r = recipes[k.recipe]!,
    needs = missing(s, k.recipe);
  let help = '',
    main = '',
    extra = '',
    markers = '';
  const meter = (className: string) =>
    `<div class="cookMeter ${className}"><span id="mixLevel"></span></div>`;
  switch (k.step) {
    case 'choose': {
      const req = r.needs
        .map(
          (i) =>
            `<span class="${needs.includes(i) ? 'needCrop' : ''}">${seedIcon(i)} ${tr(plants[i]!.name)}</span>`,
        )
        .join('');
      help = needs.length
        ? l('Brakuje', 'Missing') + ' · ' + needs.map((i) => tr(plants[i]!.name)).join(', ')
        : req
          ? `${icon('farm')} ${l('Płatki', 'Oats')} + ${req}`
          : `${icon('farm')} ${l('Płatki', 'Oats')} + ${icon('drop')} ${l('Woda', 'Water')}`;
      main = needs.length
        ? enterButton('hobby:garden', icon('flower') + l('Do ogródka', 'To the garden'), 'primary cookMain')
        : action('treat', l('Zaczynamy', 'Start mixing'));
      main = button('homeMeal', icon('meal') + l('Zjedz posiłek', 'Have a meal'), 'secondary') + main;
      extra = recipeCards(g);
      break;
    }
    case 'add': {
      const next = k.added.includes(0) ? 1 : 0;
      help = l('Dodaj oba składniki do miski.', 'Pour both ingredients into the bowl.');
      main = action(
        'add',
        k.added.length === 2 ? l('Gotowe!', 'Done!') : l('Dodaj', 'Add') + ' · ' + label(k, next),
      );
      markers = extras
        .map((_, i) =>
          k.added.includes(i)
            ? ''
            : button('craft:add/' + i, icon('add') + label(k, i), 'addScoop', '', `id="scoop${i}"`),
        )
        .join('');
      break;
    }
    case 'stir':
      help = l(
        'Zataczaj koła po misce lub używaj przycisku.',
        'Stir in circles in the bowl or use the button.',
      );
      extra = meter('stir');
      main = action('turn', l('Zamieszaj', 'Stir'));
      break;
    case 'roll':
      help = l('Przesuwaj wałek w górę i w dół.', 'Run the rolling pin up and down.');
      extra = meter('flatten');
      main = action('hand', l('Wałkuj', 'Roll'));
      break;
    case 'cut': {
      const n = stamped(k);
      help =
        n === 6
          ? l('Możesz jeszcze zmienić kształty.', 'You can still change any shape.')
          : l('Wybierz foremkę i dotknij ciasta.', 'Pick a cutter, then tap the dough.');
      main =
        shapes(k) +
        (n === 6
          ? action('sun', l('Do pieca', 'Bake'))
          : action('treat', l('Wytnij', 'Cut') + ' · ' + n + '/6'));
      break;
    }
    case 'bake':
      help = golden(k)
        ? l('Teraz! Złociste ciastka!', 'Now! Golden biscuits!')
        : k.heat > 0.896
          ? l('Zaraz zadziała wyłącznik.', 'The timer will stop the oven.')
          : l(
              'Wyjmij blachę, gdy wskazówka będzie na zielonym polu.',
              'Take the tray out when the pointer reaches the green zone.',
            );
      extra = meter('oven');
      main = action('hand', l('Wyjmij', 'Take out'));
      break;
    case 'serve': {
      help = `${stars(k.stars)}<span>${tr(r.name)}</span><span>+${k.servings} ${icon('treat')}</span><span>+${cash(k.earned)}</span>`;
      extra = k.hat
        ? `<div class="chefPrize">${icon('shirt')} ${l('Nowa pamiątka! Czapka kucharska', 'New keepsake! Chef’s hat')}</div>`
        : '';
      main =
        action('paw', l('Poczęstuj', 'Share with') + ' · ' + esc(g.pup.name)) +
        button('craft:jar', icon('basket') + l('Do słoika', 'Store'), 'secondary') +
        button(
          'craft:give',
          icon('gift') + l('Schronisko', 'Shelter'),
          'secondary',
          '',
          s.hamper ? 'disabled' : '',
        );
      break;
    }
  }
  if (k.note) help = esc(tr(k.note.msg));
  return `${markers}<div class="patchTray cookTray ${k.step}">
 ${extra}<div class="bedNote recipeNote" role="status">${help}</div><div class="toolStrip">${main}</div></div>`;
}
export function cookingUi(g: Life, el: HTMLElement) {
  const s = g.s,
    k = s.kitchen!;
  const key = [
    'bake',
    k.recipe,
    k.step,
    k.shape,
    k.pieces,
    k.added,
    k.note?.until,
    k.stars,
    golden(k),
    k.heat > 0.896,
    s.cash,
    ...s.patch!.basket,
    document.documentElement.lang,
  ].join(':');
  if (key !== el.dataset.key) {
    el.dataset.key = key;
    el.innerHTML = `<section class="craftScreen bakery">
    <div class="craftHead box">${circle('cancel', 'close', l('Wróć do domu', 'Return home'))}
    <b>${icon('treat')}${l('Psia cukiernia', 'Biscuit kitchen')}</b>${cash(s.cash)}
    ${circle('hobby:garden', 'flower', l('Ogródek', 'Garden'), 'swapHobby')}</div>${controls(g)}</section>`;
  }
  const bar = $('mixLevel');
  if (bar) {
    const amt = k.step === 'stir' ? k.mix : k.step === 'roll' ? k.roll : k.heat;
    if (k.step === 'bake') bar.style.left = amt * 100 + '%';
    else bar.style.width = amt * 100 + '%';
  }
}
export function cookingProject(g: Life, view: View) {
  if (g.s.kitchen?.step !== 'add') return;
  extras.forEach((v, i) => {
    const node = $('scoop' + i);
    if (!node) return;
    const pos = view.screen({ x: v.x * 0.953, z: v.z + 0.507 }, 0.083);
    node.style.transform = `translate(${Math.round(pos.x)}px,${Math.round(pos.y)}px) translateX(-50%)`;
  });
}
