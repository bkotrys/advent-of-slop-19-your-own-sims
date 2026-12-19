import type { Life } from '../life.ts';
import { $, l, tr, icon, esc, button, circle, cash, enterButton } from '../common.ts';
import type { View } from '../view.ts';
import { plants, ripe, actionFor, flowers, seedOrder, soil, plotProgress } from './garden.ts';
import { seedIcon } from './icons.ts';
import './cottage.css';
import { cookingProject, cookingUi } from './bake-hud.ts';
import { readyToBake } from './bakery.ts';
const toolIcon = { seed: 'add', water: 'drop', sniff: 'paw', wait: 'clock', pick: 'basket' };
export function homeKey(g: Life) {
  const ready = plotProgress(g);
  if (g.s.kitchen && g.s.kitchen.step !== 'choose') {
    return enterButton('hobby:bake', icon('treat') + l('Dokończ pieczenie', 'Resume baking'));
  }
  return (
    enterButton(
      'hobby:garden',
      icon('flower') + (ready ? l('Zbiory', 'Harvest') + ' · ' + ready : l('Ogródek', 'Garden')),
    ) +
    (readyToBake(g.s)
      ? circle('hobby:bake', 'treat', l('Psia cukiernia', 'Biscuit kitchen'), 'houseCookie')
      : '')
  );
}
function gardenUi(g: Life, el: HTMLElement) {
  const s = g.s,
    p = s.patch!,
    i = p.slot;
  const work = p.work;
  const bed = p.beds[i];
  const tool = actionFor(bed, s.minutes);
  const labels = {
    seed: l('Posiej', 'Sow'),
    sniff: l('Poproś o pomoc', 'Ask for help'),
    water: l('Podlej', 'Water'),
    pick: l('Zbierz', 'Pick'),
    wait: l('Rośnie', 'Growing'),
  };
  const title = l('Nasz ogródek', 'Our garden');
  const flowerCount = flowers(p).length;
  const states = p.beds.map((b) => actionFor(b, s.minutes));
  const key = [
    'plant',
    p.choice,
    i,
    ...p.basket,
    ...states,
    p.note?.until,
    work?.tool,
    s.cash,
    document.documentElement.lang,
  ].join(':');
  if (key !== el.dataset.key) {
    el.dataset.key = key;
    const advice =
      tool === 'pick'
        ? l('Zbieraj plony do koszyka.', 'Gather the ripe plants.')
        : tool === 'water'
          ? l('Podlej kiełki. Deszcz też pomaga.', 'Water the sprouts. Rain helps too.')
          : tool === 'sniff'
            ? l(
                `Poproś psa o pomoc. ${g.pup.name} podwoi plon!`,
                `Ask ${g.pup.name} to help for a double harvest!`,
              )
            : tool === 'seed'
              ? l('Wybierz nasiona i dotknij ziemi.', 'Choose seeds, then tap the soil.')
              : l('Zajmij się kolejną grządką.', 'Try another bed while you wait.');
    const buttons = states
      .map((act, k) => {
        const label = tr(plants[p.beds[k]?.crop ?? p.choice]!.name);
        return button(
          'craft:bed/' + k,
          icon(toolIcon[act]) + `<i>${k + 1}</i>`,
          'bedKey ' + act,
          k + 1 + ' · ' + label + ' · ' + labels[act],
          `id="bedKey${k}" aria-pressed="${i === k}"`,
        );
      })
      .join('');
    const seeds = seedOrder
      .map((index) => {
        const c = plants[index]!,
          amt = p.basket[index]!,
          name = tr(c.name);
        return button(
          'craft:choice/' + index,
          seedIcon(index) + `<small>${name}</small><b class="${amt ? 'packed' : ''}">${amt}</b>`,
          'seedBag',
          name + ' · ' + amt,
          `aria-pressed="${p.choice === index}"`,
        );
      })
      .join('');
    const target = bed?.crop ?? p.choice;
    const active = states.some((a) => a !== 'wait') ? l('Następna', 'Next bed') : l('Rośnie', 'Growing');
    const name = tr(plants[target]!.name);
    const main = enterButton(
      'craft:use',
      icon(tool === 'wait' && states.some((a) => a !== 'wait') ? 'right' : toolIcon[tool]) +
        (tool === 'wait' ? active : labels[tool]),
      'primary tendAction',
    );
    el.innerHTML = `<section class="craftScreen">
   <div class="craftHead box">${circle('cancel', 'close', l('Wróć do domu', 'Return home'))}<b>${icon('flower')}${title}</b>${cash(s.cash)}${circle('hobby:bake', 'treat', l('Psia cukiernia', 'Biscuit kitchen'), 'swapHobby')}</div>
   <div class="gardenMarkers">${buttons}</div>
   <div class="patchTray"><div class="bedNote" role="status">${esc(p.note ? tr(p.note.msg) : advice)}</div>
   <div class="toolStrip">
    ${button('craft:bouquet', icon('flower') + `<span>${l('Bukiet', 'Bouquet')}</span> ${flowerCount}/3`, 'secondary makeBouquet', l('Ułóż bukiet', 'Make a bouquet'))}
    <div class="identify box">${seedIcon(target)}<span>${name}<span id="seedGrowth"></span></span></div>
    ${main}
   </div>
   <div class="seedTray box">${seeds}</div></div></section>`;
  }
  const status = $('seedGrowth');
  const percent = bed ? Math.floor(ripe(bed, s.minutes) * 100) : 0;
  const name =
    tool === 'water'
      ? l('Sucha ziemia', 'Dry soil')
      : tool === 'seed'
        ? l('Nasiona', 'Seeds')
        : percent + '%' + (bed?.helped ? ' ×2' : '');
  if (status.textContent !== name) status.textContent = name;
}
export function homeUi(g: Life, el: HTMLElement) {
  if (g.s.hobby === 'garden') gardenUi(g, el);
  else if (g.s.hobby === 'bake') cookingUi(g, el);
}
export function homeProject(g: Life, view: View) {
  if (g.s.hobby === 'bake') cookingProject(g, view);
  if (g.s.hobby === 'garden') {
    for (let i = 0; i < 6; i++) {
      const target = soil(i);
      target.z += 0.32;
      const node = $('bedKey' + i);
      if (!node) continue;
      const p = view.screen(target, 0.515);
      node.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-50%)`;
    }
  }
}
