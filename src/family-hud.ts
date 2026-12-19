import type { FamilySlot } from './families.ts';
import { type Life, day, time } from './life.ts';
import { places } from './town.ts';
import { button, esc, face, icon, l, tr, header, tip, cash } from './common.ts';
import './family.css';

const home = (i: number) => l('Dom ', 'Home ') + (i + 1);
const caption = (g: Life) => esc(g.human.name);
const when = (g: Life) => l('Dzień ', 'Day ') + day(g.s) + ' · ' + time(g.s.minutes);
const dogs = (g: Life) =>
  g.s.family
    .slice(1)
    .map((a) => esc(a.name))
    .join(', ');
function portrait(g: Life, id: number, previous = false) {
  return `<div class="familyPortrait" data-family="${id}" data-old="${Number(previous)}">${g.s.family.map((a) => face(a.portrait)).join('')}</div>`;
}
function cottage(k: number) {
  const roof = ['#c05037', '#21857a', '#7961a6'][k]!;
  return `<svg class="emptyHome" viewBox="0 0 240 153" aria-hidden="true">
 <rect width="240" height="153" fill="#abe2e2"/>
 <circle cx="185" cy="36" r="20" fill="#fff1a6"/>
 <path fill="#fff9df" d="M25 51q2-12 12-10c6-18 25-18 30 1q14-3 15 9zM169 55q4-11 13-7c5-14 21-14 24 1q10-2 12 6z"/>
 <path fill="#98ca74" d="M0 94Q58 60 167 98T240 94V153H0Z"/>
 <path fill="#6ba66a" d="M0 114Q154 60 240 90V153H0Z"/>
 <path fill="#c2dc84" d="M0 106Q136 97 240 113V153H0Z"/>
 <path fill="#fee3a2" d="M138 153Q154 138 127 111l-17 1q25 29-8 41Z"/>
 <g stroke="#c58f53" stroke-width="2.6" fill="#fff2c7" stroke-linejoin="round"><path d="M73 80L116 45l48 35v39H73Z"/>
 <path fill="#ae7341" d="M105 118V99a13 13 0 0 1 26 0v19Z"/><circle cx="124" cy="105" r="2" fill="#ffe379"/>
 <path fill="#8bcdda" d="M83 88h13v15H83ZM141 88h13v15h-13Z"/>
 <path fill="${roof}" stroke="#634c40" d="M60 76L115 32q3-3 7 0l56 45-7 9-53-42-51 41Z"/>
 </g>
 <path fill="#f3ae5e" d="M113 70q5-10 10 0c7 10-17 10-10 0Z"/><g fill="#f3ae5e"><circle cx="111" cy="65" r="2.5"/><circle cx="118" cy="62" r="2.5"/><circle cx="125" cy="65" r="2.5"/></g>
 <g fill="#4a9665"><circle cx="61" cy="112" r="15"/><circle cx="79" cy="117" r="11"/><circle cx="177" cy="114" r="15"/><circle cx="194" cy="119" r="10"/></g>
 <g fill="#fff0a8"><circle cx="60" cy="110" r="3"/><circle cx="78" cy="116" r="3"/><circle cx="175" cy="106" r="3"/><circle cx="186" cy="120" r="3"/></g>
 </svg>`;
}
function card(slot: FamilySlot, selected: number) {
  const { id, game: g } = slot;
  const title = `<span class="homeNo">${icon('home')}${home(id)}</span>`;
  if (!g)
    return `<article class="homeChoice vacant">${title}${cottage(id)}
     <div><h3>${l('Wolny dom', 'Empty home')}</h3></div>
     ${button('vacant:' + id, icon('add') + l('Nowa rodzina', 'New family'), 'secondary')}</article>`;
  const warning = slot.temporary
    ? l('Tylko w tej karcie', 'This tab only')
    : slot.recovered
      ? l('Odzyskano z kopii', 'Recovered from backup')
      : '';
  return `<article class="homeChoice ${id === selected ? 'currentHome' : ''}">${title}${portrait(g, id)}
    <div><h3>${caption(g)}</h3><span class="kennel">${dogs(g)}</span><small>${warning || when(g)}</small>
    <small>${icon('pin')}${tr(places[g.here]!.name)}</small></div>
    <section>${button('family:' + id, icon('play') + l('Graj', 'Play'), 'primary')}${button('manage:' + id, icon('gear'), 'circle', l('Zarządzaj zapisem', 'Manage save') + ' · ' + home(id))}</section>
  </article>`;
}
export function familyPanel(slots: FamilySlot[], selected: number) {
  return (
    header('home', l('Moje rodziny', 'My families')) +
    `<div class="body directory"><section>${slots.map((r) => card(r, selected)).join('')}</section>
 ${tip(l('Każdy dom ma osobny zapis na tym urządzeniu.', 'Each home has its own save on this device.'))}</div>`
  );
}
function entry(g: Life, id: number, backup: boolean) {
  return `<article class="oldCard">${portrait(g, id, backup)}
 <div><small>${backup ? l('Poprzednia sesja', 'Previous session') : l('Obecny zapis', 'Current save')}</small>
 <h3>${caption(g)}</h3><span class="kennel">${dogs(g)}</span><small>${when(g)}</small>
 ${cash(g.s.cash)}</div></article>`;
}
export function managePanel(slot: FamilySlot) {
  const { id, game: g, backup } = slot;
  if (!g) return header('home', home(id), true);
  return (
    header('save', home(id), true) +
    `<div class="body houseDetails">
 ${entry(g, id, false)}
 ${backup ? entry(backup, id, true) + button('recover:' + id, icon('retry') + l('Wróć do poprzedniego zapisu', 'Restore previous session'), 'secondary') : tip(l('Kopia pojawi się po kolejnym uruchomieniu tej rodziny.', 'A backup appears the next time you play this family.'))}
 ${button('replace:' + id, icon('add') + l('Wprowadź nową rodzinę', 'Replace family'), 'secondary replaceFamily')}
 </div>`
  );
}
export function confirmPanel(slot: FamilySlot, recover: boolean) {
  const { id, game: g, backup } = slot;
  return (
    header(
      'save',
      recover ? l('Przywrócić zapis?', 'Restore this save?') : l('Zastąpić rodzinę?', 'Replace this family?'),
      true,
    ) +
    `<div class="body houseDetails">
   ${entry(recover ? backup! : g!, id, recover)}
   ${tip(recover ? l('Obecna gra zostanie zachowana jako poprzedni zapis tego domu.', 'Your current game will become the previous save for this home.') : l('Ta rodzina zostanie zastąpiona dopiero po utworzeniu nowej. Pozostałe domy się nie zmienią.', 'Creating a family will replace this save once you move in. Your other homes stay the same.'))}
   </div><footer>${button('back', l('Anuluj', 'Cancel'), 'secondary')}
   ${button((recover ? 'rollBack:' : 'make:') + id, recover ? l('Przywróć', 'Restore') : l('Dalej', 'Continue'), 'primary')}</footer>`
  );
}
