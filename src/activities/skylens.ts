import { type Point, clamp } from '../atlas.ts';
import { type Stargaze, constellation } from './stargaze.ts';

const { PI, sin, cos } = Math;
type Pen = CanvasRenderingContext2D;
let nightSky: HTMLCanvasElement | undefined;
function circle(ctx: Pen, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * PI);
  ctx.fill();
}
function glow(ctx: Pen, x: number, y: number, r: number, c: string, power: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, c + '00');
  ctx.globalAlpha = power;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}
function buildSky() {
  const el = document.createElement('canvas'),
    n = 896;
  el.width = el.height = n;
  const pen = el.getContext('2d')!;
  let seed = 594318;
  const rand = () => {
    seed = Math.imul(seed, 1664525) + 1013904223;
    return (seed >>> 0) / 4294967296;
  };
  const field = Float32Array.from({ length: 65536 }, rand);
  function noise(x: number, y: number) {
    const l = Math.floor(x),
      k = Math.floor(y),
      p = x - l,
      q = y - k;
    const u = p * p * (3 - 2 * p),
      v = q * q * (3 - 2 * q);
    const i = k * 256 + l;
    const s = field[i & 65535]! * (1 - u) + field[(i + 1) & 65535]! * u;
    const t = field[(i + 256) & 65535]! * (1 - u) + field[(i + 257) & 65535]! * u;
    return s * (1 - v) + t * v;
  }
  // Distort a band of interstellar dust at several frequencies. Render the
  // background only once. The guide star and meteor streaks are live.
  const frame = pen.createImageData(n, n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n,
        p = u * 3.4,
        q = v * 3.4;
      const bend = noise(p, q) * 0.188 + noise(4 * p, 4 * q) * 0.063;
      const dist = v - 0.285 - 0.8 * u + bend;
      const density = Math.exp(-14 * dist * dist);
      const haze = 0.613 * noise(p * 2, q * 2) + 0.241 * noise(p * 5, q * 5) + 0.146 * noise(13 * p, 13 * q);
      const shimmer =
        0.72 * haze + 0.137 * noise(38 * p, 38 * q) + 0.103 * noise(98 * p, 98 * q) + 0.04 * rand();
      const band = density * (shimmer * shimmer * 3.68);
      const ribs = 1 - Math.exp(-94 * dist * dist) * 0.548;
      const pink = clamp(1.055 - u * 1.18 + v * 0.34, 0, 1);
      const depth = clamp((0.261 + u * 0.396) * (1.623 - v), 0, 1);
      const d = (y * n + x) * 4;
      frame.data[d] = 7 + depth * 12 + band * ribs * (14 + 58 * pink);
      frame.data[d + 1] = 12 + depth * 20 + band * ribs * (49 - 16 * pink);
      frame.data[d + 2] = 36 + depth * 43 + band * ribs * (80 + 17 * pink);
      frame.data[d + 3] = 255;
    }
  }
  pen.putImageData(frame, 0, 0);
  const shades = ['#d8fbff', '#fff9da', '#a7d1ff', '#bbadff', '#e1eaff'];
  for (let i = 0; i < 4040; i++) {
    const x = n * rand(),
      y = n * rand(),
      r = 0.259 + rand() ** 5 * 1.7;
    const c = shades[Math.floor(rand() * 5)]!;
    if (r > 1.591) glow(pen, x, y, 4.87 * r, c, 0.271);
    pen.globalAlpha = 0.433 + 0.557 * rand();
    pen.fillStyle = c;
    circle(pen, x, y, r);
  }
  pen.globalAlpha = 1;
  const vignette = pen.createRadialGradient(448, 448, 226, 448, 448, 448);
  vignette.addColorStop(0, '#00001400');
  vignette.addColorStop(0.705, '#01051a22');
  vignette.addColorStop(1, '#010722c4');
  pen.fillStyle = vignette;
  pen.fillRect(0, 0, n, n);
  for (let k = 0; k < 120; k++) {
    pen.save();
    pen.translate(448, 448);
    pen.rotate((k * PI) / 60);
    pen.fillStyle = k % 10 ? '#cddefa63' : '#ffce87e9';
    pen.fillRect(-1.32, -437, k % 10 ? 1.8 : 3.47, k % 10 ? 8 : 19);
    pen.restore();
  }
  return el;
}
function sparkle(ctx: Pen, point: Point, r: number, c: string, spin = 0) {
  ctx.save();
  ctx.translate(point.x, point.z);
  ctx.rotate(spin);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8,
      d = (i % 2 ? 0.164 : i % 4 ? 0.462 : 1) * r;
    ctx.lineTo(d * cos(a), d * sin(a));
  }
  ctx.closePath();
  ctx.fillStyle = c;
  ctx.fill();
  ctx.restore();
}
function fallingStar(ctx: Pen, t: number, level: number) {
  const progress = ((t * 0.328 + 0.882 + level * 0.217) % 1) * 2.34;
  if (progress > 1) return;
  const x = -1.24 + 2.42 * progress,
    y = -0.231 - 0.649 * progress;
  const tail = ctx.createLinearGradient(x - 0.453, y + 0.113, x, y);
  tail.addColorStop(0, '#5abeff00');
  tail.addColorStop(1, '#f1ffff');
  ctx.strokeStyle = tail;
  ctx.lineWidth = 0.006;
  ctx.beginPath();
  ctx.moveTo(x - 0.453, y + 0.124);
  ctx.lineTo(x, y);
  ctx.stroke();
  sparkle(ctx, { x, z: y }, 0.044, '#ffffff', t);
  glow(ctx, x, y, 0.164, '#7ecfff', 0.526);
}
function line(ctx: Pen, stars: Point[], end: number) {
  ctx.beginPath();
  for (let i = 0; i <= end; i++) {
    const v = stars[i % stars.length]!;
    if (!i) ctx.moveTo(v.x, v.z);
    else ctx.lineTo(v.x, v.z);
  }
}
export function starlight(el: HTMLCanvasElement, m: Stargaze, t: number) {
  const pen = el.getContext('2d')!;
  const width = el.offsetWidth;
  const n = 2 * Math.ceil(Math.min(523, (width * Math.min(devicePixelRatio, 2)) / 2));
  if (n <= 0) return;
  if (el.width !== n || el.height !== n) {
    el.width = n;
    el.height = n;
  }
  const r = n / 2,
    shining = m.step === 'shine';
  pen.setTransform(r, 0, 0, r, r, r);
  pen.drawImage((nightSky ??= buildSky()), -1, -1, 2, 2);
  const path = constellation(m).stars;
  fallingStar(pen, t, m.level);
  for (let i = 0; i < 64; i++) {
    const p = { x: 0.928 * sin(83 * i + 1.273), z: 0.953 * cos(49 * i + 3.455) };
    sparkle(pen, p, 0.013 + 0.008 * sin(3 * t + i), '#e8ffffba', i);
  }
  if (m.preview || shining) {
    pen.lineWidth = 0.005;
    pen.strokeStyle = '#c9ddff96';
    pen.setLineDash([0.018, 0.027]);
    line(pen, path, path.length);
    pen.stroke();
    pen.setLineDash([]);
    if (shining) {
      pen.fillStyle = 'rgba(255,195,81,' + 0.311 * sin((PI * m.time) / 2.136) + ')';
      pen.fill();
    }
  }
  if (m.count > 0) {
    const end = shining ? path.length : m.count - 1;
    line(pen, path, end);
    pen.lineJoin = 'round';
    pen.lineCap = 'round';
    pen.strokeStyle = '#ffa42c44';
    pen.lineWidth = 0.034;
    pen.stroke();
    pen.strokeStyle = '#ffca64';
    pen.lineWidth = 0.009;
    pen.stroke();
    pen.strokeStyle = '#fff9c9';
    pen.lineWidth = 0.003;
    pen.stroke();
  }
  const beam = 0.5 + 0.5 * sin(t * 4.626);
  for (const [i, p] of path.entries()) {
    const last = i < m.count,
      current = i === m.count;
    const future = i > m.count;
    const glowC = current ? '#fcee62' : last ? '#ffc665' : '#73caff';
    if (last || current)
      glow(pen, p.x, p.z, current ? 0.212 : 0.139, glowC, current ? 0.521 + 0.238 * beam : 0.42);
    else glow(pen, p.x, p.z, 0.107, glowC, 0.359);
    pen.fillStyle = future ? '#e6f4ff' : '#fffec7';
    circle(pen, p.x, p.z, current ? 0.038 : last ? 0.021 : 0.015);
    sparkle(
      pen,
      p,
      current ? 0.135 + 0.021 * beam : last ? 0.071 : 0.048,
      current ? '#fffac9' : last ? '#ffe89a' : '#d7f0ff',
      current ? 0.304 * sin(3 * t) : 0.14,
    );
    if (current || i === m.error) {
      const hit = current;
      pen.beginPath();
      pen.arc(p.x, p.z, 0.114 + 0.033 * beam, 0, 2 * PI);
      pen.lineWidth = 0.009;
      pen.strokeStyle = hit ? '#ffde5c' : '#ff9b83';
      pen.stroke();
      pen.beginPath();
      pen.arc(p.x, p.z, 0.093, 0, 2 * PI);
      pen.lineWidth = 0.003;
      pen.strokeStyle = '#fffed5';
      pen.stroke();
    }
  }
  if (shining)
    for (let i = 0; i < 62; i++) {
      const k = i * 2.399,
        u = (m.time * 0.587 + i * 0.318) % 1;
      sparkle(
        pen,
        { x: cos(k) * u, z: sin(k) * u },
        0.033 * sin(u * PI),
        i % 2 ? '#ffdd74' : '#a0fffb',
        i + t,
      );
    }
}
