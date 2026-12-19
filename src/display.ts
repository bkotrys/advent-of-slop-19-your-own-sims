import { read, write, button, icon, l } from './common.ts';
import { presets, quality } from './resolution.ts';
import './display.css';
export const display = {
  mode: quality(read('image')),
  close: read('closeups')
    ? read('closeups') === 'on'
    : !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};
export function changeImage(value?: string) {
  if (value === 'close') {
    display.close = !display.close;
    write('closeups', display.close ? 'on' : 'off');
  } else {
    display.mode = quality(value ?? null);
    write('image', display.mode);
  }
}
export function displayPanel() {
  const names = {
    light: l('Płynność', 'Smooth'),
    normal: l('Balans', 'Balanced'),
    fine: l('Detale', 'Sharp'),
  };
  const title = l('Rozdzielczość gry', 'Game resolution');
  return `<section class="displayPrefs">
 <div class="line"><strong>${title}</strong></div>
 <div role="group" aria-label="${title}">${presets.map((m) => button('image:' + m, names[m], '', names[m], `aria-pressed="${display.mode === m}"`)).join('')}</div>
 ${button('image:close', icon('camera') + l('Zbliżenia przy opiece', 'Pet care close-ups') + '<b>' + (display.close ? l('Wł.', 'On') : l('Wył.', 'Off')) + '</b>', 'closeupChoice', '', `aria-pressed="${display.close}"`)}
 </section>`;
}
