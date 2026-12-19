import { places, pt, clamp, district, distance, type Point } from './atlas.ts';
import { type Life } from './life.ts';
import { l, tr, button, icon, circle, esc, $ } from './common.ts';
import {
  chartExtent,
  fromMap,
  onMap,
  paneAt,
  wholeTown,
  localMap,
  zoomMap,
  walkPoint,
  type WindowOnMap,
} from './locator.ts';
import { compact } from './cartography.ts';
import thumb from './compass.webp?url';
import texture from './overhead.webp?url';
import './radar.css';

const tau = Math.PI * 2;
const mini = new Image(),
  world = new Image();
const loaded = (im: HTMLImageElement) => im.complete && im.naturalWidth > 0;
type Paint = CanvasRenderingContext2D;
type LabelBox = { x: number; y: number; tw: number; h: number; to: Point };
const labelHits = new WeakMap<HTMLCanvasElement, LabelBox[]>();
const disc = (c: Paint, x: number, y: number, r: number, fill: string, stroke = '#fffcee', width = 2) => {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = fill;
  c.fill();
  if (width) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
};
const pin = (c: Paint, x: number, y: number, r: number, color: string) => {
  c.save();
  c.translate(x, y);
  c.shadowColor = '#1725207d';
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-r * 0.866, -r * 1.468);
  c.arc(0, -r * 1.968, r, Math.PI * 0.8333, Math.PI * 2.1667);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = '#fff9e2';
  c.lineWidth = 2;
  c.stroke();
  c.shadowColor = 'transparent';
  disc(c, 0, -r * 1.968, r * 0.413, '#fff8df', '', 0);
  c.restore();
};
const marker = (g: Life) => {
  const f = g.s.outing;
  if (f?.kind === 'balloon')
    return {
      x: f.x,
      z: f.z,
      yaw: Math.atan2(f.speed.x, f.speed.z),
      path: f.arrival >= 0 ? [f.course] : f.aim ? [f.aim] : [],
    };
  return g.active;
};
const legible = (p: Point) => Math.min(p.x, p.z) > 0.03 && Math.max(p.x, p.z) < 0.97;
function relief(
  c: Paint,
  g: Life,
  pane: WindowOnMap,
  w: number,
  large: boolean,
  now: number,
  labels = false,
) {
  c.save();
  const leader = marker(g);
  const image = large && loaded(world) ? world : mini;
  const ui = large ? clamp(w / 643, 0.814, 1.121) : clamp(w / 152, 0.618, 1);
  if (loaded(image)) {
    const sc = image.naturalWidth / (2 * chartExtent);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'medium';
    c.drawImage(
      image,
      (pane.x + chartExtent - pane.radius) * sc,
      (pane.z + chartExtent - pane.radius) * sc,
      2 * pane.radius * sc,
      2 * pane.radius * sc,
      0,
      0,
      w,
      w,
    );
  } else {
    c.fillStyle = '#92b45e';
    c.fillRect(0, 0, w, w);
  }
  const px = (p: Point) => {
    const a = onMap(p, pane);
    return [a.x * w, a.z * w] as const;
  };
  const path = leader.path;
  if (path.length) {
    c.beginPath();
    c.moveTo(...px(leader));
    for (const p of path) c.lineTo(...px(p));
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 6 * ui;
    c.strokeStyle = '#174f43be';
    c.stroke();
    c.lineWidth = 3 * ui;
    c.setLineDash([3.81 * ui, 5.193 * ui]);
    c.lineDashOffset = -now * 0.022;
    c.strokeStyle = '#ffffce';
    c.stroke();
    c.setLineDash([]);
  }
  if (large && labels) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 ' + Math.round(13.7 * ui) + 'px "Nunito Variable", sans-serif';
    const step = (13 * w) / pane.radius;
    const small = step < 82;
    const h = (small ? 9.8 : 11) * ui;
    const regions: LabelBox[] = [];
    for (const [i, place] of places.entries()) {
      const q = onMap(place.p, pane);
      if (!legible(q)) continue;
      const name = tr(small ? compact[i]! : place.name);
      const full = small && pane.radius >= 80;
      // Use the entire width on the smallest phones. Leave every
      // name inside its own column in the 5 × 5 town grid.
      const centre = full ? (q.x - 0.5) * 1.162 + 0.5 : q.x;
      const limit = full ? step * 1.14 - 2 : step - 2.6;
      const tw = Math.max(
        9,
        Math.min((c.measureText(name).width + (small ? 7 : 13) * ui) * 0.5, limit * 0.5),
      );
      const x = clamp(centre * w, tw + 2, w - tw - 2);
      const y = clamp(q.z * w + h + 9.2 * ui, h + 3, w - h - 3);
      regions.push({ x, y, tw, h, to: place.p });
      c.beginPath();
      c.roundRect(x - tw, y - h, tw * 2, h * 2, h);
      c.fillStyle = i === district(leader) ? '#166651' : '#fff9e7ed';
      c.fill();
      c.strokeStyle = i === district(leader) ? '#fff6bb' : '#553b184b';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = i === district(leader) ? '#fff9df' : '#143f33';
      c.fillText(name, x, y, Math.max(14, 2 * tw - (small ? 7 : 12) * ui));
    }
    labelHits.set(c.canvas, regions);
  }
  if (large && !labels)
    for (const friend of g.s.town) disc(c, ...px(friend), 3.761 * ui, '#843da5', '#fff9ec', 1.25 * ui);
  if (leader === g.active && !labels)
    for (const a of g.s.family)
      if (a !== leader) {
        const [x, y] = px(a);
        disc(c, x, y, 4.963 * ui, '#1064ce', '#fff9e7', 1.656 * ui);
      }
  if (g.s.delivery >= 0) pin(c, ...px(places[g.s.delivery]!.p), 8.92 * ui, '#0074b5');
  if (path.length) {
    const q = onMap(path.at(-1)!, pane);
    // A faraway destination stays on the rim while the mini-map follows.
    const k = Math.max(1, Math.hypot(q.x - 0.5, q.z - 0.5) / 0.421);
    const x = large ? q.x : 0.5 + (q.x - 0.5) / k;
    const y = large ? q.z : 0.5 + (q.z - 0.5) / k;
    pin(c, x * w, y * w, 8.061 * ui, '#eb4a2e');
  }
  const [x, y] = px(leader);
  c.translate(x, y);
  c.scale(ui, ui);
  c.rotate(Math.PI - leader.yaw);
  const fan = c.createRadialGradient(0, 0, 7, 0, 0, 34);
  fan.addColorStop(0, '#006958bd');
  fan.addColorStop(1, '#0e876500');
  c.fillStyle = fan;
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, 34, -Math.PI * 0.673, -Math.PI * 0.327);
  c.closePath();
  c.fill();
  c.shadowColor = '#14331cad';
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  disc(c, 0, 0, 10.64, '#17493f', '#fffce9', 2.528);
  c.shadowColor = 'transparent';
  c.beginPath();
  c.moveTo(0, -10.492);
  c.lineTo(7.352, 6.972);
  c.lineTo(0, 3.519);
  c.lineTo(-7.352, 6.972);
  c.closePath();
  c.fillStyle = '#ffd44c';
  c.fill();
  c.restore();
}
export const minimap = () =>
  button(
    'survey',
    '<canvas id="radar" width="264" height="264" aria-hidden="true"></canvas><i>N</i><b>' +
      icon('full') +
      '</b>',
    'radar',
    l('Otwórz mapę i wskaż cel', 'Open map and choose where to go'),
  );
function paint(
  canvas: HTMLCanvasElement,
  g: Life,
  pane: WindowOnMap,
  large: boolean,
  now: number,
  labels = false,
) {
  const w = canvas.clientWidth;
  if (!w) return;
  const scale = Math.min(2, Math.max(devicePixelRatio, large ? 1 : 1.55));
  if (canvas.width !== Math.round(w * scale)) canvas.height = canvas.width = Math.round(w * scale);
  const ctx = canvas.getContext('2d', { alpha: false })!;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);
  relief(ctx, g, pane, w, large, now, labels);
}
export function radar(g: Life) {
  if (!mini.src) mini.src = thumb;
  const c = $<HTMLCanvasElement>('radar');
  if (c && c.isConnected) paint(c, g, localMap(g.active), false, performance.now());
}
export function airRadar(g: Life) {
  if (!mini.src) mini.src = thumb;
  const c = $<HTMLCanvasElement>('airCompass');
  if (c) paint(c, g, wholeTown(), false, performance.now());
}
export function livePanel(g: Life) {
  const b = g.s.outing?.kind === 'balloon';
  if (!world.src) world.src = texture;
  return `<header>${icon('compass')}<h2 id="heading">${b ? l('Wybierz lądowisko', 'Choose a landing spot') : l('Mapa na żywo', 'Live map')}</h2>
   ${b ? '' : button('map', icon('map') + l('Miejsca', 'Places'), 'mapToggle')}
   ${circle('close', 'close', l('Zamknij', 'Close'))}</header>
   <div class="surveyBody${b ? ' airChart' : ''}">
   <div class="overhead">
    <canvas id="world" aria-label="${l('Mapa. Wskaż cel palcem lub myszką.', 'Map. Tap or click where you want to go.')}"></canvas>
    <div class="surveyTools">${circle('closer', 'plus', l('Przybliż', 'Zoom in'))}${circle('farther', 'less', l('Oddal', 'Zoom out'))}${circle('locate', 'center', l('Wyśrodkuj na postaci', 'Find character'))}${circle('entire', 'small', l('Pokaż całą mapę', 'Fit map'))}</div>
    <div id="mapHint" hidden></div></div>
    <div class="surveyControls">
      <div class="routeNow">${icon('pin')}<div><small>${esc(g.active.name)}</small><h3 id="nowAt">${tr(places[g.here]!.name)}</h3></div></div>
      <p class="mapLead">${b ? l('Kliknij cel, by polecieć tam balonem.', 'Tap a spot to fly there.') : l('Wskaż cel na mapie.', 'Choose a spot on the map.')}</p>
      <div class="switchTravel" ${b ? 'hidden' : ''}>
        ${button('onfoot', icon('walk') + l('Pieszo', 'Walk'), '', '', 'aria-pressed="true"')}
        ${button('express', icon('fast') + l('Szybko', 'Fast travel'), '', '', 'aria-pressed="false"')}
      </div>
      <p class="mapHelp">${l('Przeciągnij, by przesunąć mapę. Przybliż ją dwoma palcami lub kółkiem myszy.', 'Drag to pan. Pinch or use the wheel to zoom.')}</p>
      ${button('labels', icon('pin') + l('Nazwy miejsc', 'Place names'), 'toggleNames', '', 'aria-pressed="false"')}
      <div class="legend"><span>${l('Rodzina', 'Family')}</span><span>${l('Sąsiedzi', 'Neighbors')}</span></div>
      <div id="routeProgress" role="status"></div>
      ${button('returnPlay', icon('play') + (b ? l('Wróć do lotu', 'Resume flight') : l('Wróć do gry', 'Return to game')), 'primary')}
    </div></div>`;
}
const pressed = (cmd: string, on: boolean) =>
  document.querySelector(`[data-do="${cmd}"]`)?.setAttribute('aria-pressed', String(on));
export function survey(g: Life, go: (p: Point, instant: boolean) => void) {
  let area = wholeTown(),
    labels = false,
    instant = false,
    dragged = false,
    lastRoute = '',
    preview = 0;
  let sent: Point | undefined;
  const pointers = new Map<number, Point>();
  const canvas = $<HTMLCanvasElement>('world');
  const hint = $('mapHint');
  const cursor = (e: PointerEvent | WheelEvent) => {
    const r = canvas.getBoundingClientRect();
    return pt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  const position = (q: Point) => {
    if (labels) {
      const x = q.x * canvas.clientWidth,
        y = q.z * canvas.clientHeight;
      const box = labelHits.get(canvas)?.find((b) => Math.abs(x - b.x) <= b.tw && Math.abs(y - b.y) <= b.h);
      if (box) return box.to;
    }
    return fromMap(q.x, q.z, area);
  };
  const hover = (u: number, v: number, p: Point) => {
    hint.hidden = false;
    hint.textContent = tr(places[district(p)]!.name) + ' · ' + Math.round(distance(marker(g), p)) + ' m';
    hint.style.left = clamp(u * 100, 21, 79) + '%';
    hint.style.top = (v < 0.13 ? v + 0.116 : v - 0.092) * 100 + '%';
  };
  const update = (force = false) => {
    const now = performance.now();
    if (!canvas.isConnected || (!force && now < preview)) return;
    preview = now + 1000 / 22;
    const legend = canvas.closest('.surveyBody')!.querySelector<HTMLElement>('.legend')!;
    legend.style.visibility = labels ? 'hidden' : 'visible';
    paint(canvas, g, area, true, now, labels);
    const lead = marker(g);
    const name = tr(places[district(lead)]!.name);
    if ($('nowAt').textContent !== name) $('nowAt').textContent = name;
    const path = lead.path;
    const dest = path.at(-1);
    const left = path.reduce((sum, q, i) => sum + distance(i ? path[i - 1]! : lead, q), 0);
    const text = dest
      ? `${icon('go')}<span>${tr(places[district(dest)]!.name)} · ${Math.ceil(left)} m</span>${lead === g.active ? circle('stoptrip', 'close', l('Zatrzymaj', 'Stop')) : ''}`
      : sent
        ? icon('check') + l('Jesteście na miejscu', 'You’ve arrived')
        : `<span class="compactHelp">${l('Przesuń mapę lub zbliż dwoma palcami', 'Drag the map or pinch to zoom')}</span>`;
    if (text !== lastRoute) {
      $('routeProgress').innerHTML = text;
      lastRoute = text;
    }
  };
  const zoom = (factor: number, u = 0.5, v = 0.5) => {
    area = zoomMap(area, factor, u, v);
    hint.hidden = true;
    update(true);
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    const q = cursor(e);
    zoom(Math.exp(-clamp(e.deltaY, -150, 150) * 0.00266), q.x, q.z);
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    const q = cursor(e);
    canvas.setPointerCapture(e.pointerId);
    dragged = pointers.size > 0;
    pointers.set(e.pointerId, q);
    hint.hidden = true;
  };
  canvas.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId);
    const q = cursor(e);
    if (!prev) {
      if (e.pointerType === 'mouse') hover(q.x, q.z, position(q));
      return;
    }
    if (!dragged && distance(prev, q) * canvas.clientWidth < 5) return;
    const mate = [...pointers.values()].find((p) => p !== prev);
    if (mate) {
      const d = distance(prev, mate);
      if (d > 0.018) zoom(distance(q, mate) / d, (q.x + mate.x) * 0.5, (q.z + mate.z) * 0.5);
    } else {
      area = paneAt(
        pt(area.x + (prev.x - q.x) * area.radius * 2, area.z + (prev.z - q.z) * area.radius * 2),
        area.radius,
      );
    }
    dragged = true;
    pointers.set(e.pointerId, q);
    update(true);
  };
  canvas.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId) || dragged) return;
    const q = cursor(e);
    if (q.x < 0 || q.x > 1 || q.z < 0 || q.z > 1) return;
    sent = walkPoint(g.nav, position(q));
    hint.hidden = true;
    go(sent, instant);
    if (!canvas.closest('dialog')?.open) return;
    update(true);
  };
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
  canvas.onpointerleave = () => (hint.hidden = true);
  function action(name: string) {
    switch (name) {
      case 'closer':
        zoom(1.476);
        return;
      case 'farther':
        zoom(1 / 1.476);
        return;
      case 'entire':
        area = wholeTown();
        break;
      case 'locate':
        area = paneAt(marker(g), Math.min(area.radius, 28));
        break;
      case 'onfoot':
      case 'express':
        instant = name === 'express';
        pressed('onfoot', !instant);
        pressed('express', instant);
        break;
      case 'labels':
        labels = !labels;
        pressed('labels', labels);
        break;
      case 'stoptrip':
        g.cancel();
        g.stop(g.active);
        sent = undefined;
        break;
    }
    hint.hidden = true;
    update(true);
  }
  return { action, update };
}
let redrawRoom = 0;
export function indoorRadar(g: Life) {
  if (!mini.src) mini.src = thumb;
  const c = $<HTMLCanvasElement>('indoormap');
  const t = performance.now();
  if (!c || (c.width !== 300 && t < redrawRoom)) return;
  paint(c, g, localMap(g.active), false, t);
  redrawRoom = t + 250;
}
