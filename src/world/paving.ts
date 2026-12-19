import { places, fixtures, seeded, paper, mapOrder } from '../town.ts';

type Paint = CanvasRenderingContext2D;
type Ink = string | CanvasGradient;
const tau = Math.PI * 2;
type Rand = () => number;
const cream = '#f9e8bb';

function ellipse(c: Paint, ink: Ink, x: number, z: number, rx: number, rz = rx, angle = 0) {
  c.beginPath();
  c.ellipse(x, z, rx, rz, angle, 0, tau);
  c.fillStyle = ink;
  c.fill();
}
function tile(c: Paint, ink: Ink, x: number, z: number, w: number, d: number, r = 0.1) {
  c.beginPath();
  c.roundRect(x, z, w, d, r);
  c.fillStyle = ink;
  c.fill();
}
function stain(c: Paint, x: number, z: number, w: number, d: number, ink: string) {
  c.save();
  c.translate(x, z);
  c.scale(w, d);
  const g = c.createRadialGradient(0, 0, 0.033, 0, 0, 1);
  g.addColorStop(0, ink);
  g.addColorStop(1, ink.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
function trace(c: Paint, ink: Ink, width: number) {
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.stroke();
}
function wrap(c: Paint, x: number, y: number, a: number, fn: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  fn();
  c.restore();
}
function stamp(c: Paint, x: number, z: number, r: number, a: number, color: string) {
  wrap(c, x, z, a, () => {
    ellipse(c, color, 0, 0, r * 0.58, r * 0.43);
    for (let i = 0; i < 4; i++) {
      const dx = i - 1.5;
      ellipse(
        c,
        color,
        r * 0.421 * dx,
        -r * (Math.abs(dx) < 1 ? 0.74 : 0.477),
        r * 0.161,
        r * 0.231,
        dx * 0.237,
      );
    }
  });
}
function way(c: Paint, x: number, z: number, n: number, spacing: number, color: string) {
  for (let i = 0; i < n; i++)
    stamp(
      c,
      x + Math.sin(i * 0.68) * 0.17 + (i % 2 ? 0.162 : -0.162),
      z - spacing * i,
      0.196,
      i % 2 ? 0.223 : -0.129,
      color,
    );
}

// The paving is drawn in world units, so paths and thresholds stay aligned
// with the interactive lots even when the map is viewed from the other side.
function street(c: Paint, random: Rand) {
  tile(c, '#e1ba86', -41.26, -41.26, 82.52, 82.52, 2.44);
  tile(c, '#eccc99', -41.01, -41.01, 82.02, 82.02, 2.21);
  const corners = [-39, -13, 13, 39];
  for (let i = 0; i < 4; i++) {
    const a = corners[i]!;
    for (const dir of [0, 1])
      wrap(c, dir ? 0 : a, dir ? a : 0, (dir * Math.PI) / 2, () => {
        for (let j = 0; j < 800; j++) {
          const x = (random() - 0.5) * 3.881,
            z = (random() - 0.5) * 80;
          ellipse(
            c,
            j % 4 ? '#b6835933' : '#fff0c966',
            x,
            z,
            0.026 + random() * 0.071,
            0.02 + random() * 0.124,
            random() * 2,
          );
        }
        for (const s of [-1, 1]) {
          for (let j = -38; j <= 38; j++) {
            const rz = 0.238 + random() * 0.388,
              rx = 0.217 + random() * 0.384;
            ellipse(c, '#dda8733a', s * (1.847 - random() * 0.9), j, rx, rz, random());
          }
        }
        for (let j = -31; j < 36; j += 4) {
          if (random() > 0.563) way(c, (random() - 0.5) * 2.1, j, 3, 0.573, '#a46b412f');
        }
      });
    for (const b of corners)
      wrap(c, a, b, 0, () => {
        ellipse(c, '#c69c74', 0, 0, 1.673);
        ellipse(c, '#f8deb4', 0, 0, 1.605);
        ellipse(c, '#d7ae86', 0, 0, 1.298);
        ellipse(c, '#edc698', 0, 0, 1.218);
        stamp(c, 0, 0.304, 0.84, 0, '#ba825d9d');
        for (let k = 0; k < 23; k++) {
          const t = (k * tau) / 23;
          ellipse(c, '#caaaa0', 1.45 * Math.sin(t), 1.45 * Math.cos(t), 0.042, 0.177, -t);
        }
      });
  }
}
function kerb(c: Paint, random: Rand) {
  tile(c, '#af8756', -11.51, -11.51, 23.02, 23.02, 2.31);
  tile(c, '#ffe7b6', -11.43, -11.445, 22.86, 22.813, 2.25);
  for (let i = 0; i < 4; i++)
    wrap(c, 0, 0, (i * tau) / 4, () => {
      for (let k = 0; k < 22; k++) {
        const u = -9.2 + k * 0.834;
        tile(c, random() < 0.58 ? '#f7d8a4' : '#f9dfb1', u, -11.364, 0.805, 0.391, 0.052);
        c.beginPath();
        c.moveTo(u, -11.44);
        c.lineTo(u, -11);
        trace(c, '#a87b4e8c', 0.041);
      }
      for (let j = 0; j < 5; j++) {
        const t = ((0.51 + j) * Math.PI) / 10;
        c.beginPath();
        c.moveTo(9.136 + 1.846 * Math.sin(t), -9.136 - 1.846 * Math.cos(t));
        c.lineTo(9.136 + 2.32 * Math.sin(t), -9.136 - 2.32 * Math.cos(t));
        trace(c, '#ac825e99', 0.046);
      }
    });
}
function lawn(c: Paint, i: number, random: Rand) {
  const edge = [
    '#598859',
    '#70af59',
    '#71b256',
    '#72ab5c',
    '#78b55a',
    '#7db35e',
    '#76b056',
    '#83b664',
    '#66ae75',
  ][i]!;
  const sun = [
    '#9fbd63',
    '#acd66a',
    '#91cc58',
    '#b3cc77',
    '#b6d473',
    '#b5d46e',
    '#abc866',
    '#bdd56c',
    '#98cc77',
  ][i]!;
  const g = c.createRadialGradient(1, 1, 1, -1, -2, 16);
  g.addColorStop(0, sun);
  g.addColorStop(0.52, sun);
  g.addColorStop(1, edge);
  tile(c, g, -11.064, -11.064, 22.128, 22.128, 1.888);
  c.save();
  c.clip();
  for (let j = 0; j < 68; j++) {
    const x = random() * 23 - 11.5,
      z = random() * 23 - 11.5;
    stain(c, x, z, 1.5 + random() * 3.67, 1 + random() * 2.52, j % 3 ? '#3b935742' : '#fbe65f6a');
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 54; k++) {
      const d = (random() - 0.5) * 21;
      const r = random() * 0.203 + 0.149;
      ellipse(c, '#5992562a', s * (11 - r), d, r * 0.88, r * 2.7, random() * 0.676 - 0.346);
      ellipse(c, '#5992562a', d, s * (11 - r), r * 2.7, r, random() * 0.676 - 0.346);
    }
  }
  // Small marks follow a common brush direction in clusters.
  for (let j = 0; j < 704; j++) {
    const x = random() * 22 - 11,
      z = random() * 22 - 11;
    const a = 1.04 + random() * 0.79;
    for (let k = 0; k < 2 + (j % 3); k++) {
      const px = x + (random() - 0.5) * 0.51,
        pz = z + (random() - 0.5) * 0.423;
      ellipse(
        c,
        j % 3 ? '#467f4323' : '#ecf28c4e',
        px,
        pz,
        0.023 + random() * 0.034,
        0.045 + random() * 0.131,
        a,
      );
    }
  }
  c.restore();
}
function paving(
  c: Paint,
  random: Rand,
  ink: string[],
  x: number,
  z: number,
  w: number,
  d: number,
  r: number,
  step = 0.68,
) {
  tile(c, '#9967493f', x - 0.09, z + 0.047, w + 0.18, d + 0.18, r + 0.1);
  tile(c, cream, x - 0.065, z - 0.075, w + 0.13, d + 0.15, r + 0.089);
  tile(c, '#af8763', x, z, w, d, r);
  c.save();
  c.clip();
  const width = step * 1.52;
  for (let j = 0; j < Math.ceil(d / step); j++) {
    for (let k = -1; k <= Math.ceil(w / width); k++) {
      const px = x + width * (k + 0.5 * (j % 2)),
        py = z + j * step;
      tile(
        c,
        ink[Math.floor(random() * ink.length)]!,
        px + 0.02,
        py + 0.017,
        width - 0.041,
        step - 0.044,
        0.079,
      );
      c.beginPath();
      c.moveTo(px + 0.142, py + 0.05);
      c.lineTo(px + width - 0.116, py + 0.05);
      trace(c, '#fffada68', 0.046);
    }
  }
  c.restore();
}
const flagstone = ['#edd6b0', '#ead1a5', '#f6dfb4', '#f3d9ac'];
function threshold(c: Paint, i: number, random: Rand) {
  const cafe = i === 7,
    vet = i === 3;
  const stone = cafe
    ? ['#db956d', '#e3a37a', '#e8a375', '#da9065']
    : vet
      ? ['#cec8b6', '#e0d9c3', '#f1e8d2', '#ddd5c1']
      : flagstone;
  const width = cafe ? 14.1 : i === 5 ? 16.44 : 13.12;
  const depth = cafe ? 15.04 : 10.33;
  paving(c, random, stone, -width / 2, -6.6, width, depth, 1.61, cafe ? 0.482 : 0.746);
  if (cafe) {
    paving(c, random, flagstone, -1.62, 8.34, 3.24, 2.77, 0.111, 0.615);
    for (const s of [-1, 1]) for (const z of [2.1, 6.2]) ellipse(c, '#783d292e', s * 5, z, 1.872, 1.778);
  } else {
    paving(c, random, stone, -1.51, 3.69, 3.02, 7.44, 0.267, 0.673);
    for (const s of [-1, 1])
      for (let n = 0; n < 6; n++) ellipse(c, '#b1be61', s * (2.63 + n * 0.706), 4.314, 0.761, 0.513);
  }
  ellipse(c, '#ae7754', 0, -0.116, 2.075);
  ellipse(c, cream, 0, -0.116, 2.02);
  ellipse(c, vet ? '#83b9aa' : cafe ? '#d28559' : '#ebb968', 0, -0.116, 1.832);
  ellipse(c, cream, 0, -0.116, 1.69);
  ellipse(c, vet ? '#91bda6' : cafe ? '#d99067' : '#eec582', 0, -0.116, 1.62);
  stamp(c, 0, 0.273, 1.025, 0, cream);
}
function packed(c: Paint, random: Rand, width: number, length: number, ink: string) {
  trace(c, '#65824152', width + 0.39);
  trace(c, '#dcc77c', width + 0.202);
  trace(c, ink, width);
  if (length > 0)
    for (let k = 0; k < 125; k++) {
      const x = (random() - 0.5) * width,
        z = 11 - random() * length;
      ellipse(c, k % 3 ? '#aa734535' : '#fff3c03b', x, z, random() * 0.113 + 0.045, 0.069, random() * 2);
    }
}
function forest(c: Paint, random: Rand) {
  for (const f of fixtures.filter((f) => f.place === 0 && f.type === 'pine')) {
    const x = f.x + 26,
      z = f.z + 26;
    stain(c, x, z, 3.42, 3.6, '#323c28b4');
  }
  c.beginPath();
  c.moveTo(0, 10.99);
  c.bezierCurveTo(0, 8.136, 1.621, 5.48, 0.064, 1.391);
  c.bezierCurveTo(-1.248, -2.62, -1.85, -1.673, -4.917, -3.273);
  packed(c, random, 1.864, 14, '#c7a263');
  stain(c, -5.1, -4, 4.69, 4.56, '#ac8049e5');
  for (let i = 0; i < 886; i++) {
    const x = random() * 21.6 - 10.8,
      z = random() * 21.6 - 10.8;
    const w = random() * 0.125 + 0.044;
    ellipse(c, i % 5 ? '#77593363' : '#ffb1298a', x, z, w * 0.347, w, random() * Math.PI);
  }
  way(c, 0.565, 6.34, 5, 0.611, '#68482951');
}
function park(c: Paint, r: Rand) {
  c.beginPath();
  c.moveTo(0, 11);
  c.bezierCurveTo(0.02, 6, -0.237, 4, -3.46, 3.985);
  c.bezierCurveTo(-7.875, 3.986, -8, 2.399, -7.12, -0.42);
  c.quadraticCurveTo(-6.19, -3.87, -1.712, -4.08);
  packed(c, r, 1.507, 0, '#e1bd79');
  c.beginPath();
  c.arc(0, -5.72, 3.581, 0, tau);
  trace(c, '#efe0a5', 1.767);
  trace(c, '#e6c682', 1.48);
  ellipse(c, '#988058', 0, -5.82, 2.913);
  ellipse(c, cream, 0, -5.82, 2.801);
  for (let j = 0; j < 23; j++) {
    const t = (j * tau) / 23;
    ellipse(c, '#c7945b', 2.409 * Math.cos(t), -5.821 + 2.409 * Math.sin(t), 0.262, 0.12, t);
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 12; j++) stain(c, s * (9.6 + r()), -10 + 1.79 * j, 1.31, 1.36, '#4085458e');
  way(c, 0, 10.48, 5, 0.65, '#94694255');
}
function stadium(c: Paint) {
  for (let j = 0; j < 9; j++) {
    tile(c, '#347f482a', -10.06 + 2.28 * j, -8.51, 1.141, 17.1, 0.139);
  }
  for (const s of [-1, 1]) {
    tile(c, '#597b3c70', -10.365, s * 4 - 1.355, 20.724, 2.71, 1.35);
    tile(c, '#f9df97', -10.271, s * 4 - 1.285, 20.54, 2.57, 1.26);
    tile(c, '#db9264', -10.141, s * 4 - 1.145, 20.292, 2.293, 1.14);
    for (let j = 0; j < 26; j++) tile(c, '#fff1c59c', -9.78 + 0.754 * j, s * 4 - 0.036, 0.38, 0.069, 0.032);
    for (const t of [-1, 1])
      for (let j = 0; j < 8; j++)
        tile(
          c,
          j % 2 ? '#fff5ce' : '#814d38',
          t * 8.873 - 0.146,
          s * 4 - 1.145 + j * 0.286,
          0.301,
          0.29,
          0.001,
        );
  }
  c.beginPath();
  c.ellipse(0, 0, 2.24, 2.24, 0, 0, tau);
  trace(c, '#fffae2ad', 0.128);
  stamp(c, 0, 0.38, 1.364, 0.221, '#f3edc798');
}
function beach(c: Paint, random: Rand) {
  tile(c, '#d7c777', -8.51, -10.834, 19.1, 11.616, 3.01);
  tile(c, '#f2d394', -8.24, -10.662, 18.43, 11.104, 3.205);
  for (let j = 0; j < 54; j++) {
    const x = -8.05 + 18.13 * random(),
      z = -2.354 + 2.63 * random();
    ellipse(c, j % 4 ? '#f2d394' : '#e8c984', x, z, 0.896, 0.568);
  }
  c.beginPath();
  c.moveTo(0, 11.09);
  c.bezierCurveTo(-0.77, 7.46, 1.34, 5.19, 0.13, -1.68);
  packed(c, random, 2.513, 13, '#edcd90');
  for (let j = 0; j < 411; j++) {
    const x = -7.55 + random() * 17,
      z = -10 + random() * 10.44;
    ellipse(c, j % 2 ? '#bf99605e' : '#ffe6b4', x, z, 0.063, 0.029, random() * Math.PI);
  }
  way(c, 0.07, 6.646, 8, 0.514, '#b27d4a59');
}
function entry(c: Paint, random: Rand) {
  c.lineCap = 'butt';
  c.beginPath();
  c.moveTo(0, 11);
  c.lineTo(0, 2);
  packed(c, random, 2.471, 7, '#e9c585');
  c.lineCap = 'round';
  for (let i = 0; i < 6; i++)
    wrap(c, 0.095 * Math.sin(i * 12), 4.687 + 1.083 * i, (random() - 0.5) * 0.272, () => {
      tile(c, '#af743f', -0.906, -0.311, 1.855, 0.814, 0.188);
      tile(c, '#fff1c4', -0.933, -0.418, 1.873, 0.844, 0.174);
      tile(c, i % 2 ? '#f5d69f' : '#f2d39a', -0.877, -0.334, 1.781, 0.718, 0.131);
    });
  for (const s of [-1, 1]) {
    stain(c, s * 5.481, 6.6, 3.57, 2, '#3b803d8c');
    for (let i = 0; i < 9; i++) {
      const z = 5.414 + 0.5 * Math.sin(i * 1.987);
      ellipse(c, '#63834441', s * (1.71 + i * 0.528), z, 0.599, 0.448);
    }
  }
}
export function paintGround(c: Paint, width: number) {
  const r = seeded(912152);
  c.setTransform(width / paper, 0, 0, width / paper, width / 2, width / 2);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  country(c, seeded(191978));
  street(c, r);
  for (const [i, p] of places.slice(0, 9).entries())
    wrap(c, p.p.x, p.p.z, 0, () => {
      kerb(c, r);
      lawn(c, i, r);
      if (i === 0) forest(c, r);
      else if (i === 1) park(c, r);
      else if (i === 2) stadium(c);
      else if (i === 4) entry(c, r);
      else if (i === 8) beach(c, r);
      else threshold(c, i, r);
      for (const f of fixtures.filter((f) => i === f.place)) {
        if (
          ![
            'bench',
            'tree',
            'pine',
            'lantern',
            'kennel',
            'log',
            'stand',
            'cafeTable',
            'building',
            'garden',
            'kennelyard',
          ].includes(f.type)
        )
          continue;
        const tree = f.type === 'pine' || f.type === 'tree';
        stain(
          c,
          f.x - p.p.x,
          f.z - p.p.z,
          tree ? 2.667 : f.w * 1.094 + 0.52,
          tree ? 2.416 : f.d * 0.97 + 0.52,
          '#49362c66',
        );
      }
    });
  c.setTransform(1, 0, 0, 1, 0, 0);
}
function country(c: Paint, r: Rand) {
  // Connected paths extend from both sidewalks and weave through much larger
  // tracts of open country. They are the same paths used by the grass mask.
  const horizon = c.createLinearGradient(0, -88, 0, 85);
  for (const [u, tone] of [
    [0, '#788c64'],
    [0.249, '#8dbc5c'],
    [0.346, '#acd36a'],
    [0.592, '#a4cd65'],
    [0.729, '#94bf5e'],
    [0.798, '#c4ce6c'],
    [0.826, '#f3d37e'],
    [0.907, '#f5d686'],
    [0.954, '#ffe7ae'],
    [1, '#73bcba'],
  ] as const)
    horizon.addColorStop(u, tone);
  c.fillStyle = horizon;
  c.fillRect(-paper / 2, -paper / 2, paper, paper);
  for (let i = 0; i < 1360; i++) {
    const x = r() * 175 - 87,
      z = r() * 164 - 86;
    if (Math.max(Math.abs(x), Math.abs(z)) < 35) continue;
    const sunny = i % 3 !== 0;
    stain(
      c,
      x,
      z,
      2.4 + r() * 6.17,
      2.42 + r() * 3.79,
      z > 54 ? (sunny ? '#fff4c475' : '#dc8f4464') : sunny ? '#fff00051' : '#33865871',
    );
  }
  // A lingering snowfield in the north-west, with a mottled margin.
  const pack = c.createRadialGradient(-70, -75, 2, -68, -72, 40);
  pack.addColorStop(0, '#f7faff');
  pack.addColorStop(0.592, '#dbedf0');
  pack.addColorStop(0.77, '#c5e0dcf9');
  pack.addColorStop(0.878, '#d7e4cbe6');
  pack.addColorStop(1, '#8ea69000');
  c.fillStyle = pack;
  c.fillRect(-96, -96, 84, 86);
  for (let i = 0; i < 184; i++) {
    const a = r() * tau,
      d = r() * 36.44;
    const x = -68 + Math.cos(a) * d,
      z = -72 + Math.sin(a) * d;
    ellipse(c, i % 3 ? '#effdff61' : '#a7cdd633', x, z, 0.713 + r() * 2.68, 0.481 + r() * 2.33, a);
  }
  function wayBetween(a: number, b: number) {
    const from = places[a]!.p,
      to = places[b]!.p;
    const dx = to.x - from.x,
      dz = to.z - from.z;
    const bend = (r() - 0.5) * 0.479;
    c.beginPath();
    c.moveTo(from.x, from.z);
    c.bezierCurveTo(
      from.x + dx * 0.392 + dz * bend,
      from.z + dz * 0.392 - dx * bend,
      to.x - dx * 0.29 - dz * bend * 0.316,
      to.z - dz * 0.29 + dx * bend * 0.316,
      to.x,
      to.z,
    );
    const snowy = a === 9 || b === 9,
      sand = a >= 20 || b >= 20;
    trace(c, snowy ? '#98bfce83' : sand ? '#aa703a4e' : '#44692f48', 3.371);
    trace(c, snowy ? '#aed6df' : sand ? '#ffd479' : '#caa852', 3.077);
    trace(c, snowy ? '#e7f2eb' : sand ? '#ffdca1' : '#edc776', 2.867);
  }
  for (let z = 0; z < 5; z++) {
    for (let x = 0; x < 5; x++) {
      const a = mapOrder[z]![x]!;
      for (const b of [mapOrder[z]![x + 1], mapOrder[z + 1]?.[x]]) {
        if (b === undefined || (a < 9 && b < 9)) continue;
        wayBetween(a, b);
      }
    }
  }
  for (const i of [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]) {
    const { p } = places[i]!;
    wrap(c, p.x, p.z, 0, () => {
      const snow = i === 9;
      ellipse(c, snow ? '#e8f4f3' : i >= 20 ? '#ffdda0' : '#edc776', 0, 0, 1.92);
      if (i === 14) {
        for (const x of [-12.985, -7.791, -2.597, 2.597, 7.791, 12.985]) {
          for (let j = 0; j < 3; j++) {
            const z = -7.12 + 6.37 * j;
            stain(c, x, z, 2.69, 2.61, '#596623ba');
            ellipse(c, '#71472d88', x, z, 0.81, 0.787, j);
          }
        }
      }
      if (i === 10) {
        stain(c, -3.1, -0.369, 5.46, 14.4, '#30574cba');
        ellipse(c, '#70a09b', -3.1, 0, 2.77, 14.091);
      }
      if (i === 11) {
        for (const [r, col] of [
          [4.076, '#ac8c7d'],
          [3.958, '#ffe2ae'],
          [3.781, '#9b9091'],
          [3.647, '#d2b798'],
        ] as const)
          ellipse(c, col, 0, -2.472, r);
        for (let j = 0; j < 16; j++) {
          const a = (j * tau) / 16,
            rad = j % 2 === 0 ? 3.29 : 2.33;
          c.beginPath();
          c.moveTo(0.353 * Math.cos(a + 0.954), -2.472 + 0.353 * Math.sin(a + 0.954));
          c.lineTo(rad * Math.cos(a), -2.472 + rad * Math.sin(a));
          c.lineTo(0.336 * Math.cos(a - 0.951), -2.472 + 0.336 * Math.sin(a - 0.951));
          c.fillStyle = j % 2 ? '#fce5a4' : '#ae8061';
          c.fill();
        }
      }
      if (i === 12 || i === 15) {
        const w = i === 12 ? 18.88 : 31,
          d = i === 12 ? 20.41 : 16.87;
        const z = i === 12 ? -1 : 0;
        tile(c, '#578643', -w * 0.5 - 0.146, z - d * 0.5 - 0.146, w + 0.292, d + 0.292, 1.563);
        tile(c, i === 12 ? '#8cbc57' : '#7abb57', -w * 0.5, z - d * 0.5, w, d, 1.416);
        c.save();
        c.clip();
        for (let j = 0; j < 9; j++)
          tile(c, '#e1f5592e', -w * 0.5 + (w * j) / 8, z - d * 0.5, w * 0.0625, d, 0.011);
        for (let j = 0; j < 184; j++)
          stain(
            c,
            (r() - 0.5) * w,
            z + (r() - 0.5) * d,
            0.31 + r() * 2,
            0.37 + r() * 1.7,
            j % 2 ? '#bbce4158' : '#2884413d',
          );
        c.restore();
        if (i === 12) {
          stain(c, 0, -8, 4.79, 4.17, '#b87539b6');
          tile(c, '#dbc172', -3.4, -10.07, 6.8, 4.17, 0.23);
          for (let j = 0; j < 317; j++) {
            const x = (r() - 0.5) * 6.7,
              h = -10 + r() * 3.938;
            ellipse(c, j % 2 ? '#88511973' : '#fbeaa7', x, h, 0.144, 0.024, r() * 4);
          }
        } else {
          tile(c, 'transparent', -14.26, -7.36, 28.52, 14.72, 1.296);
          trace(c, '#e7ffd1', 0.143);
          for (const d of [4, 8, 12]) {
            for (const sign of [-1, 1]) {
              c.beginPath();
              c.moveTo(d * sign, -7.27);
              c.lineTo(d * sign, 7.27);
              trace(c, '#efffecb5', 0.096);
            }
          }
          ellipse(c, '#96c547', 0, 0, 2.531);
          trace(c, '#ffffcd', 0.134);
          stamp(c, 0, 0.37, 1.117, 0.04, '#ffffdc');
        }
      }
      if (i === 16) {
        tile(c, '#a69b44', -17.993, -12.265, 30.82, 20.78, 0.376);
        tile(c, '#e7c976', -17.753, -12.12, 30.46, 20.46, 0.36);
        for (let j = 0; j < 836; j++)
          ellipse(
            c,
            '#a0713339',
            -17.58 + r() * 30.07,
            -12 + r() * 20,
            0.029 + r() * 0.083,
            0.048 + r() * 0.033,
            2.19 * r(),
          );
      }
      if (i === 17) {
        for (const [x, z, r, col] of [
          [-3.74, -3.11, 4.072, '#ee9353'],
          [3.735, -0.886, 3.519, '#4ab6ae'],
          [-4.327, 3.952, 3.074, '#dca044'],
        ] as const) {
          ellipse(c, cream, x, z, r);
          ellipse(c, col, x, z, r - 0.166);
          stamp(c, x + 1.714, z + 1, 0.58, 0.137, cream);
        }
      }
      if (i === 19)
        paving(c, r, ['#b1aa8a', '#beb490', '#c5b495', '#ccd3af'], -8.7, -6.47, 17.4, 8, 1.26, 0.714);
      if (i === 21) paving(c, r, flagstone, -5.79, -7.78, 11.58, 10.989, 2.1, 0.708);
      if (i >= 20) {
        way(c, 0.576, 70.21 - p.z, 6, 0.679, '#ac712762');
        way(c, 0.081, 70.112 - p.z, 6, 0.659, '#ac712762');
      }
    });
  }
  for (let i = 0; i < 13224; i++) {
    const x = r() * 172 - 86,
      z = r() * 155 - 82;
    if (Math.max(Math.abs(x), Math.abs(z)) < 39.821) continue;
    const a = r() * tau;
    ellipse(c, i % 2 ? '#312f2925' : '#fff9e963', x, z, 0.044 + r() * 0.139, 0.027 + r() * 0.067, a);
  }
  for (const f of fixtures.filter((f) => f.place >= 9 && f.w)) {
    const tree = ['tree', 'pine', 'palm', 'snowPine'].includes(f.type);
    stain(c, f.x, f.z, tree ? 2.54 : f.w * 0.77 + 0.491, tree ? 2.41 : f.d * 0.83 + 0.471, '#42322165');
  }
}
