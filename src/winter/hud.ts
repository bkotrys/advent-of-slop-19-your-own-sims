import type { Life } from '../life.ts';
import { $, l, esc, tr, button, enterButton, icon, cash, circle, txt, lang } from '../common.ts';
import { routes, nextGate, type Sled } from './run.ts';
import './winter.css';

function assistance(s: Sled) {
  const tip = l('Pomoc w sterowaniu · H', 'Steering assist · H');
  return button(
    'mush:assist',
    icon('dog') + (s.autopilot ? l('Psy prowadzą', 'Dogs lead') : l('Pomoc', 'Assist')),
    'secondary snowHelp',
    tip,
    `aria-pressed="${s.autopilot}"`,
  );
}
function picker(g: Life, s: Sled) {
  const choices = routes
    .map(({ title, length, icon: sym }, k) => {
      const best = g.s.snowCup?.[k];
      return button(
        'mush:course/' + k,
        icon(sym) +
          `<span>${tr(title)}<small>${length} m${best ? ' · ' + best.best + ' ' + l('pkt', 'pts') : ''}</small></span>`,
        'coursePick',
        tr(title) + ' · ' + (k + 1),
        `aria-pressed="${k === s.route}"`,
      );
    })
    .join('');
  const hint = s.autopilot
    ? l('Psy same celują w bramki. Ty dodajesz gazu!', 'Your dogs steer through the gates. You set the pace!')
    : l(
        'Celuj między flagi strzałkami ← → lub przeciągaj palcem.',
        'Steer between the flags with ← → or drag your finger.',
      );
  return `<section class="mushBottom">
 <div class="snowHint">${hint}</div>
 <div class="courseRow box">${choices}</div>
 <div class="sledActions">${assistance(s)}${enterButton('mush:go', icon('sleigh') + l('Ruszaj!', 'Mush!'), 'primary')}</div>
 </section>`;
}
function podium(g: Life, s: Sled) {
  const best = g.s.snowCup![s.route]!;
  return `<section class="mushBottom">
 <div class="raceWin box">
 <div class="mushStars">${[1, 2, 3].map((k) => `<i class="${s.stars >= k ? 'won' : ''}">${icon('star')}</i>`).join('')}</div>
 <b>${esc(g.pup.name)} · ${s.best ? l('Nowy rekord!', 'New record!') : l('Na mecie!', 'Finished!')}</b>
 <span>${icon('cup')} ${s.score} ${l('pkt', 'pts')} · ${s.time.toFixed(1)} s · ${cash(s.coins)}</span>
 <small>${icon('flag')} ${s.hit}/${routes[s.route]!.count} · ${l('w środek', 'bullseyes')} ${s.all} · ${l('seria', 'streak')} ×${s.bestCombo}</small>
 <small>${s.victory ? icon('gift') + l('Czapka z pomponem w szafie!', 'Pompom hat added to your wardrobe!') : l('Rekord', 'Best') + ' · ' + esc(best.name) + ' · ' + best.best + ' ' + l('pkt', 'pts')}</small>
 </div>
 <div class="sledActions">${button('mush:course/' + s.route, icon('retry') + l('Powtórz', 'Replay'), 'secondary')}${enterButton('mush:go', icon('next') + l('Dalej', 'Next'), 'primary')}</div>
 </section>`;
}
function controls(s: Sled) {
  return `<section class="mushBottom">
 <div id="snowAlert" class="snowHint" role="status"></div>
 <div class="mushInstruments box">
 <b>${icon('speed')} <span id="snowKph"></span></b>
 <div class="mushStats">
 <div class="gateLine"><i id="snowGap"></i><b id="snowPup"></b></div>
 <div class="teamEnergy"><i id="snowPower"></i></div></div>
 <b>${icon('energy')} <span id="snowCharge"></span></b>
 </div>
 <div class="sledActions">
 ${circle('mush:left', 'left', l('W lewo', 'Turn left'))}
 ${assistance(s)}
 ${enterButton('mush:go', icon(s.paused ? 'play' : 'fast') + (s.paused ? l('Wznów', 'Resume') : l('Szybciej', 'Boost')), 'primary')}
 ${circle('mush:right', 'right', l('W prawo', 'Turn right'))}</div>
 </section>`;
}
function message(s: Sled) {
  if (s.paused) return l('Pauza', 'Paused');
  if (s.alert)
    return {
      tired: l('Zaczekaj na siły', 'Let the team recover'),
      boost: l('Pełna prędkość!', 'Full speed!'),
      snow: l('Głęboki śnieg! Wracaj na szlak.', 'Deep snow! Return to the trail.'),
      wide: l('Obok! Celuj w kolejną bramkę.', 'Missed! Aim for the next gate.'),
      brake: l('Hamowanie', 'Slowing down'),
      gift: l('Złota bramka! +26 energii', 'Gold gate! +26 energy'),
      center: l('W sam środek!', 'Bullseye!') + ' ×' + s.chain,
      gate: l('Bramka!', 'Gate!') + ' ×' + s.chain,
    }[s.alert];
  const b = nextGate(s);
  if (!b) return l('Meta!', 'Finish!');
  const diff = b.lane - s.offset;
  return (
    (Math.abs(diff) < routes[s.route]!.width * 0.42 ? '✓ ' : diff < 0 ? '← ' : '→ ') +
    (b.bonus ? l('Złota bramka', 'Gold gate') : l('Bramka', 'Gate')) +
    ' · ' +
    Math.ceil(b.at - s.meters) +
    ' m'
  );
}
export function winterHud(g: Life, el: HTMLElement) {
  const s = g.s.sled!,
    course = routes[s.route]!;
  const racing = s.phase === 'ride';
  const key = ['sled', lang, s.phase, s.route, s.autopilot, s.paused].join(':');
  if (el.dataset.key !== key) {
    el.dataset.key = key;
    const label = s.phase === 'ready' ? l('Psi zaprzęg', 'Dog sledding') : tr(course.title);
    const title = racing
      ? `<span>${icon('flag')}<span id="snowFlags"></span></span><b id="snowDistance"></b><span>${icon('clock')} <span id="snowTime"></span></span>`
      : `<span>${icon(course.icon)} ${label}</span>`;
    el.innerHTML = `<div class="mushGame"><div class="mushTop box">${circle('cancel', 'close', l('Wróć na szczyt', 'Return to the peak'))}${title}${racing ? circle('mush:pause', s.paused ? 'play' : 'pause', l('Pauza · P', 'Pause · P')) : ''}${circle('mush:camera', 'camera', l('Zmień kamerę · C', 'Change camera · C'))}</div>
  ${racing ? controls(s) : s.phase === 'ready' ? picker(g, s) : podium(g, s)}</div>`;
  }
  if (!racing) return;
  txt('snowAlert', message(s));
  txt('snowKph', Math.round(s.speed * 3.6) + ' km/h');
  txt('snowTime', s.time.toFixed(1) + ' s');
  txt('snowFlags', s.hit + '/' + course.count);
  txt('snowDistance', Math.ceil(course.length - s.meters) + ' m');
  txt('snowCharge', Math.floor(s.stamina) + '%');
  $('snowPower').style.width = s.stamina + '%';
  $('snowPower').classList.toggle('low', s.stamina < 24);
  const b = nextGate(s);
  const gate = $('snowGap');
  gate.style.left = 50 + ((b?.lane ?? 0) * 100) / 12 + '%';
  gate.style.width = (b ? (course.width * 100) / 6 : 100) + '%';
  gate.classList.toggle('gold', !!b?.bonus);
  $('snowPup').style.left = 50 + (s.offset * 100) / 12 + '%';
}
