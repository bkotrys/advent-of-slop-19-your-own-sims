import { $, button, icon, esc, enterButton, tr, l, txt } from '../common.ts';
import { type Life } from '../life.ts';
import type { View } from '../view.ts';
import { say } from '../atlas.ts';
import { pulseDistance, pulsePosition, pulseWidth, trace, onBeat, scaleReading } from './exam.ts';
import { type Checkup } from './inside.ts';

const steps = {
  scale: [1, 'scale', say('Ważenie', 'Weigh-in')],
  lift: [1, 'paw', say('Na stół!', 'Up we go!')],
  heart: [2, 'pulse', say('Posłuchaj serca', 'Listen to the heart')],
  ears: [3, 'scan', say('Obejrzyj uszy', 'Check the ears')],
  paws: [4, 'paw', say('Umyj łapki', 'Clean the paws')],
  treat: [5, 'treat', say('Czas na smaczek', 'Treat time')],
  done: [5, 'heart', say('Brawo!', 'Well done!')],
} as const;
export function careRibbon(name: string, iconName: string, title: string, i: number, n: number) {
  return `<div class="serveFlow box careRibbon">
   <div class="cafeCount">${icon(iconName)}${i} / ${n}</div>
   <b>${esc(title)}</b><span>${esc(name)}</span>
 </div>`;
}
export function examGuide(g: Life, c: Checkup) {
  const t = c.stage;
  const [i, s, title] = steps[t];
  const top = careRibbon(g.s.family[c.dog]!.name, s, tr(title), i, 5);
  if (t === 'lift' || t === 'done') return top;
  let box = '',
    key = '',
    help = '';
  let marks = '';
  if (t === 'scale') {
    box = `<strong class="scaleRead" id="weight">0.0 kg</strong>`;
    help = l('Wynik trafi do książeczki po wizycie.', 'Finish the checkup to save the result.');
    key = icon('book') + l('Zapisz wagę', 'Record weight');
  }
  if (t === 'heart') {
    box = `<div class="beatStrip"><canvas width="660" height="120" id="pulseGraph"></canvas><i>${icon('heart')}</i><div>${[0, 1, 2].map((n) => (n < c.points ? icon('heart') : icon('ball'))).join('')}</div></div>`;
    help = l(
      'Kliknij 3 razy w rytm serca, gdy rozbłyśnie.',
      'Tap in time with the heart as it lights up, 3 times.',
    );
    key = icon('pulse') + l('Puk!', 'Thump!') + `<span>${c.points}/3</span>`;
    marks = button('tend', icon('heart'), 'bodySpot beating', l('Bicie serca', 'Heartbeat'), 'id="body0"');
  }
  if (t === 'ears' || t === 'paws') {
    const ears = t === 'ears';
    help = ears
      ? l('Dotknij obu uszu, żeby zajrzeć do środka.', 'Tap both ears for a closer look.')
      : l('Dotknij obu przednich łapek.', 'Tap both front paws.');
    key =
      icon(ears ? 'scan' : 'drop') +
      (ears ? l('Sprawdź ucho', 'Inspect ear') : l('Umyj łapkę', 'Clean paw')) +
      `<span>${c.marks.length}/2</span>`;
    for (let k = 0; k < 2; k++) {
      const done = c.marks.includes(k);
      marks += button(
        'tend:' + k,
        icon(done ? 'check' : ears ? 'scan' : 'drop'),
        'bodySpot ' + (done ? 'complete' : ''),
        tr(title) + ' ' + (k + 1),
        `id="body${k}" ${done ? 'disabled' : ''}`,
      );
    }
  }
  if (t === 'treat') {
    key = icon('bone') + l('Daj smaczek', 'Give a treat');
    marks = button('tend', icon('bone'), 'bodySpot', l('Daj smaczek', 'Give a treat'), 'id="body0"');
  }
  return `${top}${marks}<div class="careBottom box">
 ${box}${help ? `<small>${help}</small>` : ''}
 ${enterButton('tend', key, 'primary')}
 </div>`;
}
export function updateExam(c: Checkup) {
  if (c.stage === 'scale') txt('weight', scaleReading(c).toFixed(1).replace('.', l(',', '.')) + ' kg');
  if (c.stage !== 'heart') return;
  const mark = $('body0');
  const ctx = $<HTMLCanvasElement>('pulseGraph')?.getContext('2d');
  if (!ctx || !mark) return;
  const win = onBeat(c);
  const size = 1 + 0.286 * Math.max(0, 1 - pulseDistance(c) * 4);
  mark.style.scale = String(size);
  mark.classList.toggle('now', win);
  mark.classList.toggle('oops', c.meter > 0);
  const m = ctx.canvas.parentElement!;
  m.classList.toggle('onBeat', win);
  const t = pulsePosition(c);
  const width = ctx.canvas.width;
  ctx.clearRect(0, 0, width, 120);
  const range = pulseWidth(c) * 207;
  ctx.fillStyle = win ? '#34b08477' : '#50897666';
  ctx.fillRect(width / 2 - range, 0, range * 2, 120);
  ctx.strokeStyle = '#50888161';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < width; i += 34) {
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 120);
  }
  for (let i = 0; i < 120; i += 25) {
    ctx.moveTo(0, i);
    ctx.lineTo(width, i);
  }
  ctx.stroke();
  ctx.strokeStyle = win ? '#fdffc2' : '#82f5bf';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < width; i += 2) {
    const y = 69 - 57 * trace((t + 4.479 + (i - width / 2) / 207) % 1);
    ctx.lineTo(i, y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#fff7e2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, 120);
  ctx.stroke();
}
export function positionExam(g: Life, c: Checkup, v: View) {
  const patient = g.s.room!.pack[c.dog]!;
  for (const k of [0, 1]) {
    const el = $('body' + k);
    if (!el) continue;
    const ears = c.stage === 'ears',
      paws = c.stage === 'paws';
    const name = ears
      ? k
        ? 'rightEar'
        : 'leftEar'
      : paws
        ? k
          ? 'paw'
          : 'otherPaw'
        : c.stage === 'heart'
          ? 'rib'
          : 'mouth';
    const p = v.roomMark(patient, name);
    el.hidden = !p || (c.hit?.index === k && c.stage !== 'heart');
    if (!p || el.hidden) continue;
    const x = p.x + (ears || paws ? (k ? 1 : -1) * 21 : 0);
    const y = p.y + (ears ? -11 : paws ? 12 : c.stage === 'treat' ? 47 : 0);
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
  }
}
