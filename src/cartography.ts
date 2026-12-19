import { mapOrder, places, distance, pt } from './atlas.ts';
import { type Life } from './life.ts';
import { l, lang, tr, icon, esc, button, circle } from './common.ts';
import './cartography.css';

const cells: readonly number[] = mapOrder.flat();
const clean = (s: string) =>
  s
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
export const compact = [
  ['Las', 'Forest'],
  ['Park', 'Park'],
  ['Agility', 'Agility'],
  ['Klinika', 'Vet'],
  ['Dom', 'Home'],
  ['Sklep', 'Shop'],
  ['Adopcje', 'Shelter'],
  ['Kawiarnia', 'Café'],
  ['Jezioro', 'Lake'],
  ['Szczyt', 'Peak'],
  ['Wodospad', 'Falls'],
  ['Gwiazdy', 'Stars'],
  ['Owce', 'Sheep'],
  ['Balony', 'Balloons'],
  ['Sad', 'Orchard'],
  ['Frisbee', 'Discs'],
  ['Labirynt', 'Maze'],
  ['Zabawa', 'Play'],
  ['Łąka', 'Meadow'],
  ['Zamek', 'Castle'],
  ['Marina', 'Marina'],
  ['Scena', 'Stage'],
  ['Plaża', 'Beach'],
  ['Latarnia', 'Beacon'],
  ['Zatoka', 'Cove'],
] as const;
function marker(g: Life, i: number) {
  const flags = [
    [i === g.here, 'pin', l('Tu jesteś', 'You are here')],
    [i === g.s.delivery, 'pack', l('Dostawa', 'Delivery')],
    [i === g.story?.place, 'book', l('Opowieść', 'Story')],
    [g.s.visited.includes(i), 'check', l('Odwiedzone', 'Visited')],
  ] as const;
  const found = flags.find(([show]) => show);
  return found
    ? { label: found[2], badge: `<em class="stop-${found[1]}" title="${found[2]}">${icon(found[1])}</em>` }
    : { label: '', badge: '' };
}
function destination(g: Life, i: number, sel: number, list: boolean) {
  const q = places[i]!,
    name = tr(q.name),
    { label, badge } = marker(g, i);
  const title = name + (label ? ' · ' + label : '');
  const body = list
    ? `${icon(q.icon)}<span><b>${name}</b><small>${tr(q.desc)}</small></span>${badge || icon('right')}`
    : `<b><span>${name}</span><span class="shortName">${tr(compact[i]!)}</span></b>${badge}`;
  return button(
    'dest:' + i,
    body,
    list ? 'destination' : 'district',
    title,
    `style="--mark:${q.color}" aria-pressed="${sel === i}" data-place="${i}"`,
  );
}
function details(g: Life, sel: number) {
  const q = places[sel]!;
  const route = g.nav.route(g.active, q.p);
  let length = 0,
    from = pt(g.active.x, g.active.z);
  for (const p of route) {
    length += distance(from, p);
    from = p;
  }
  const main = g.here === sel;
  const here = main ? l('Tu jesteś', 'You are here') : Math.round(length) + ' m';
  const actions =
    button('walkto:' + sel, icon('walk') + l('Pieszo', 'Walk'), 'secondary') +
    button('goto:' + sel, icon('fast') + l('Szybka podróż', 'Fast travel'), 'primary');
  return `<div class="journeyTitle" style="--mark:${q.color}" aria-live="polite">
    ${icon(q.icon)}<div><h3>${tr(q.name)} <span>${here}</span></h3><p>${tr(q.desc)}</p></div>
    </div><div class="journeyKeys">${main ? button('place', l('Zajęcia', 'Activities') + icon('right'), 'secondary') : ''}${actions}</div>`;
}
export function mapPanel(g: Life, sel: number, list: boolean) {
  const title = l('Mapa Przystani', 'Haven map');
  const count = `<span class="seenCount" title="${l('Odwiedzone miejsca', 'Places visited')}">${icon('check')}${g.s.visited.length}/${places.length}</span>`;
  const mode = list ? l('Mapa', 'Map') : l('Lista', 'List');
  const prompt = l('Wpisz miejsce lub zajęcie', 'Search places or activities');
  const sequence = list
    ? [...cells].sort((a, b) => tr(places[a]!.name).localeCompare(tr(places[b]!.name), lang))
    : cells;
  const buttons = sequence.map((i) => destination(g, i, sel, list)).join('');
  const grid = list
    ? `<section class="searchMap"><label>${icon('search')}<input id="mapSearch" type="search" spellcheck="false" autocomplete="off" placeholder="${esc(prompt)}" aria-label="${esc(prompt)}"></label>
     <div class="destinationList">${buttons}<p id="noPlace" hidden>${l('Brak wyników. Spróbuj innego słowa.', 'No results. Try a different word.')}</p></div></section>`
    : `<section class="townMap" aria-label="${title}">${buttons}</section>`;
  return `<header>${icon('map')}<h2 id="heading">${title}</h2>${count} ${circle('survey', 'compass', l('Mapa na żywo', 'Live map'), 'surveySwitch')}
    ${button('listmap', icon(list ? 'map' : 'menu') + mode, 'mapToggle')}${circle('close', 'close', l('Zamknij', 'Close'))}</header>
    ${grid}<footer class="journey">${details(g, sel)}</footer>`;
}
export function focusPlace(dialog: HTMLElement, sel: number) {
  const el = dialog.querySelector<HTMLButtonElement>(`[data-place="${sel}"]`);
  if (!el) return;
  el.focus({ preventScroll: true });
  if (el.classList.contains('destination')) el.scrollIntoView({ block: 'nearest' });
}
export function updateDestination(g: Life, dialog: HTMLElement, sel: number) {
  for (const el of dialog.querySelectorAll<HTMLButtonElement>('[data-place]'))
    el.setAttribute('aria-pressed', String(Number(el.dataset.place) === sel));
  dialog.querySelector('.journey')!.innerHTML = details(g, sel);
  focusPlace(dialog, sel);
}
export function mapSearch(dialog: HTMLElement) {
  const search = dialog.querySelector<HTMLInputElement>('#mapSearch');
  if (!search) return;
  search.oninput = () => {
    const terms = clean(search.value.trim()).split(/\s+/);
    let count = 0;
    for (const el of dialog.querySelectorAll<HTMLButtonElement>('[data-place]')) {
      const q = places[Number(el.dataset.place)]!;
      const body = clean(q.name.join(' ') + ' ' + q.desc.join(' ') + ' ' + el.title);
      el.hidden = !terms.every((word) => body.includes(word));
      if (!el.hidden) count++;
    }
    dialog.querySelector<HTMLElement>('#noPlace')!.hidden = !!count;
  };
  search.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown') {
      e.preventDefault();
      dialog.querySelector<HTMLButtonElement>('[data-place]:not([hidden])')?.click();
    }
  };
}
export function nextPlace(sel: number, key: string) {
  const i = cells.indexOf(sel),
    row = Math.floor(i / 5),
    col = i % 5;
  switch (key) {
    case 'ArrowUp':
      return mapOrder[(row + 4) % 5]![col];
    case 'ArrowDown':
      return mapOrder[(row + 1) % 5]![col];
    case 'ArrowRight':
      return mapOrder[row]![(col + 1) % 5];
    case 'ArrowLeft':
      return mapOrder[row]![(col + 4) % 5];
  }
}
