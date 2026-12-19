export type Phrase = readonly [string, string];
export type Lang = 'pl' | 'en';
export const say = (pl: string, en: string): Phrase => [pl, en];
export type Point = { x: number; z: number };
export const pt = (x: number, z: number) => ({ x, z });
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (a: number, l = 0, h = 100) => Math.min(h, Math.max(l, a));

export const breeds = [
  {
    name: say('Husky syberyjski', 'Siberian husky'),
    dog: 'Nuka',
    desc: say(
      'Uwielbia biegać. Lubi wyć z radości i prowadzić stado.',
      'Loves to run, howl for joy and lead the pack.',
    ),
    color: 0x242636,
    accent: 0xff7b21,
    speed: 5.7,
    likes: 'race',
  },
  {
    name: say('Wyżeł węgierski', 'Hungarian vizsla'),
    dog: 'Mango',
    desc: say(
      'Czuły tropiciel. Wyłapuje każdy zapach i trzyma się blisko człowieka.',
      'A gentle tracker. Follows every scent and stays close to you.',
    ),
    color: 0xbf5b23,
    accent: 0x00a89e,
    speed: 5.4,
    likes: 'track',
  },
  {
    name: say('Whippet', 'Whippet'),
    dog: 'Figa',
    desc: say(
      'Najszybszy sprinter w miasteczku. Po biegu szuka miękkiego legowiska.',
      'The fastest sprinter in town. Loves a soft bed after a race.',
    ),
    color: 0xc49161,
    accent: 0xe24142,
    speed: 6.7,
    likes: 'race',
  },
  {
    name: say('Sznaucer miniaturowy', 'Miniature schnauzer'),
    dog: 'Borys',
    desc: say(
      'Mały odkrywca z wielkim charakterem. Zawsze coś wykopie.',
      'A little explorer with a big personality and a talent for digging.',
    ),
    color: 0x585860,
    accent: 0x5168d6,
    speed: 4.3,
    likes: 'dig',
  },
  {
    name: say('Golden retriever', 'Golden retriever'),
    dog: 'Milo',
    desc: say(
      'Przyjaciel wszystkich. Szaleje za wodą i piłkami.',
      'A friend to everyone. Loves swimming and chasing balls.',
    ),
    color: 0xe8a33d,
    accent: 0x329cf5,
    speed: 4.9,
    likes: 'swim',
  },
  {
    name: say('Welsh corgi', 'Welsh corgi'),
    dog: 'Bunia',
    desc: say(
      'Krótkie łapki, mnóstwo energii. W parku bawi się bez końca.',
      'Short legs, boundless energy. Never tires of playing in the park.',
    ),
    color: 0xd77932,
    accent: 0xe44980,
    speed: 4,
    likes: 'fetch',
  },
  {
    name: say('Border collie', 'Border collie'),
    dog: 'Pixel',
    desc: say(
      'Uwielbia się uczyć i zaskakiwać nowymi sztuczkami.',
      'A quick learner who loves showing off new tricks.',
    ),
    color: 0x343038,
    accent: 0x61b555,
    speed: 5.6,
    likes: 'train',
  },
  {
    name: say('Jamnik', 'Dachshund'),
    dog: 'Keks',
    desc: say(
      'Niezależny poszukiwacz skarbów. Zajrzy w każdy zakamarek.',
      'An independent treasure hunter who explores every corner.',
    ),
    color: 0x3c2a28,
    accent: 0xfab122,
    speed: 3.9,
    likes: 'dig',
  },
] as const;
export const people = ['Ola', 'Leon', 'Maja', 'Roman'];
export const shirt = [0x239880, 0x357aca, 0xffac20, 0xc94a43, 0x985fcc, 0xee779d];
export const places = [
  {
    name: say('Leśny szlak', 'Pine trail'),
    desc: say('Tropy i ukryte skarby', 'Scents and hidden treasure'),
    icon: 'trees',
    p: pt(-26, -26),
    color: '#467e55',
  },
  {
    name: say('Psi park', 'Dog park'),
    desc: say('Przyjaciele i aportowanie', 'Friends and fetch'),
    icon: 'tree',
    p: pt(0, -26),
    color: '#5a9940',
  },
  {
    name: say('Tor agility', 'Agility arena'),
    desc: say('Trening i puchary', 'Training and trophies'),
    icon: 'cup',
    p: pt(26, -26),
    color: '#da7b29',
  },
  {
    name: say('Weterynarz', 'Vet clinic'),
    desc: say('Badania i leczenie', 'Checkups and treatment'),
    icon: 'vet',
    p: pt(-26, 0),
    color: '#e05962',
  },
  {
    name: say('Nasz dom', 'Home'),
    desc: say('Opieka, odpoczynek i wystrój', 'Care, rest and decorating'),
    icon: 'home',
    p: pt(0, 0),
    color: '#dc7e38',
  },
  {
    name: say('Psi sklep', 'Pet shop'),
    desc: say('Akcesoria, karma i zabawki', 'Gear, food and toys'),
    icon: 'shop',
    p: pt(26, 0),
    color: '#a460af',
  },
  {
    name: say('Schronisko', 'Shelter'),
    desc: say('Adopcje i wolontariat', 'Adopt or volunteer'),
    icon: 'paw',
    p: pt(-26, 26),
    color: '#259e91',
  },
  {
    name: say('Kawiarnia', 'Café'),
    desc: say('Praca i nowe znajomości', 'Jobs and new friends'),
    icon: 'cafe',
    p: pt(0, 26),
    color: '#a56b43',
  },
  {
    name: say('Jezioro', 'Lake'),
    desc: say('Kaczątka, kąpiel i piknik', 'Ducklings, swimming and picnics'),
    icon: 'water',
    p: pt(26, 26),
    color: '#328eb8',
  },
] as const;
export const district = (p: Point) =>
  clamp(Math.round(p.x / 26) + 1, 0, 2) + 3 * clamp(Math.round(p.z / 26) + 1, 0, 2);
export const decor = [
  { type: 'plant', name: say('Monstera', 'Monstera'), price: 25 },
  { type: 'rug', name: say('Dywan w paski', 'Striped rug'), price: 40 },
  { type: 'cushion', name: say('Legowisko', 'Dog bed'), price: 45 },
  { type: 'lamp', name: say('Lampa', 'Lamp'), price: 30 },
  { type: 'chair', name: say('Fotel', 'Armchair'), price: 55 },
  { type: 'flower', name: say('Donica', 'Flower pot'), price: 20 },
  { type: 'kennel', name: say('Buda', 'Doghouse'), price: 75 },
  { type: 'ball', name: say('Piłka', 'Ball'), price: 12 },
] as const;
export type Decor = { kind: number; rot: number; tint: number } & Point;
export type Fixture = Point & { type: string; w: number; d: number; angle: number; place: number };
export const fixtures: Fixture[] = [];
function add(type: string, place: number, x: number, z: number, w = 0, d = 0, angle = 0) {
  const base = places[place]!.p;
  fixtures.push({ type, place, x: base.x + x, z: base.z + z, w, d, angle });
}
// Walkable floor, low cutaway walls and an open porch. The coordinates here are shared by rendering and pathfinding.
add('back', 4, 0, -5.7, 14, 0.25);
add('side', 4, -6.9, -0.85, 0.25, 9.7);
add('side', 4, 6.9, -0.85, 0.25, 9.7);
add('shelf', 4, -5.35, -4.94, 2.1, 1);
add('desk', 4, -2.36, -4.93, 2.7, 1);
add('kitchen', 4, 3.8, -4.95, 5.4, 1.05);
add('sofa', 4, -5.9, -0.9, 1.35, 3.65, Math.PI / 2);
add('rug', 4, -3.65, -0.78);
add('table', 4, -3.5, -0.87, 1.25, 1.08);
add('plant', 4, -6, 2.72, 0.8, 0.8);
add('lamp', 4, -6, -3.35, 0.48, 0.48);
add('cushion', 4, 4.52, 2.5);
add('tub', 4, 6, -1.92, 1.15, 2.45, Math.PI / 2);
add('bowl', 4, 2.65, -3.37);
add('kennelyard', 4, -5.45, 6.86, 2.05, 1.7);
add('mail', 4, 2.15, 8.2, 0.6, 0.7);
add('garden', 4, 6, 6.9, 3.2, 1.55);
for (const i of [3, 5, 6, 7]) add('building', i, 0, -5.7, 10, 7.2);
for (const i of [3, 5, 6, 7, 1, 2, 4]) {
  for (const sign of [-1, 1]) {
    add('fence', i, sign * 6.2, 9.9, 8, 0.27);
    add('lantern', i, sign * 2, 9.95, 0.32, 0.32);
  }
}
for (const i of [0, 1, 3, 5, 6, 7, 8]) {
  add('bench', i, -7, 4.7, 3.2, 0.82);
  add('lantern', i, -8.92, 4.55, 0.28, 0.28);
}
for (const s of [-1, 1]) {
  add('cafeTable', 7, s * 5, 2.1, 2.85, 1.65);
  add('cafeTable', 7, s * 5, 6.2, 2.85, 1.65);
  add('kennel', 6, s * 5, 3.2, 2, 2);
  add('kennel', 6, s * 8, 3.2, 2, 2);
  add('stand', 5, s * 6.7, 1, 2.9, 1.4);
}
add('pond', 8, 1, -5.6, 15, 8.3);
add('dock', 8, 0, -1.9);
add('pierSign', 8, 2.1, -0.48, 0.5, 0.5);
add('fountain', 1, 0, -5.8, 4, 4);
add('tunnel', 1, 5, 3.5, 2.75, 1.8);
for (const x of [-5, 1, 7]) add('hurdle', 2, x, -4);
for (const x of [-5, 0, 5]) add('hurdle', 2, x, 4);
add('finish', 2, 9, -4);
add('tent', 0, -5, -5, 4, 3);
add('log', 0, 4.5, 4, 3.8, 0.7);
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seeded(19126);
for (const [i, place] of places.entries()) {
  for (let j = 0; j < (i === 0 ? 36 : 14); j++) {
    const x = (random() - 0.5) * 22,
      z = (random() - 0.5) * 22;
    if (Math.max(Math.abs(x), Math.abs(z)) < (i === 0 ? 5.8 : 8.55) || Math.abs(x) < 2 || Math.abs(z) < 2)
      continue;
    if (fixtures.some((f) => distance(f, pt(x + place.p.x, z + place.p.z)) < Math.max(f.w, f.d) * 0.5 + 1.86))
      continue;
    add(i === 0 || random() < 0.33 ? 'pine' : 'tree', i, x, z, 0.71, 0.71, random() * 6);
  }
}
export const obstacles = fixtures.filter((f) => f.w > 0);
export const inside = (p: Point, f: Point, w: number, d: number) =>
  Math.abs(p.x - f.x) < w * 0.5 && Math.abs(p.z - f.z) < d * 0.5;
export const edge = 40;
export const walkable = (p: Point, pad = 0.35) =>
  Math.abs(p.x) < edge + 0.17 &&
  Math.abs(p.z) < edge + 0.17 &&
  !obstacles.some((f) => inside(p, f, f.w + pad * 2, f.d + pad * 2));
// Static grid shared by homes. Each edited layout changes just the relevant cells.
const center = edge * 2,
  N = center * 2 + 1,
  from = (k: number) => pt(((k % N) - center) / 2, (Math.floor(k / N) - center) / 2);
const passable = Uint8Array.from({ length: N * N }, (_, i) => Number(walkable(from(i))));
const queue = new Int32Array(N * N),
  prev = new Int32Array(N * N);
const dimensions = [
  [0.66, 0.66],
  [0, 0],
  [0, 0],
  [0.5, 0.5],
  [1.32, 1.35],
  [0.6, 0.6],
  [2, 1.65],
  [0, 0],
] as const;
export function footprint(p: Decor) {
  const d = dimensions[p.kind]!;
  return { x: p.x, z: p.z, w: d[p.rot % 2]!, d: d[(p.rot + 1) % 2]! };
}
export class Navigation {
  private grid: Uint8Array;
  private extras: ReturnType<typeof footprint>[];
  constructor(items: Decor[] = []) {
    this.extras = items.map(footprint).filter((f) => f.w > 0);
    this.grid = this.extras.length ? passable.slice() : passable;
    for (const f of this.extras) {
      for (let z = Math.floor(f.z * 2) - 4; z <= f.z * 2 + 4; z++)
        for (let x = Math.floor(f.x * 2) - 4; x <= f.x * 2 + 4; x++) {
          if (inside(pt(x / 2, z / 2), f, f.w + 0.7, f.d + 0.7)) this.grid[(z + center) * N + x + center] = 0;
        }
    }
  }
  walkable(p: Point) {
    return walkable(p) && !this.extras.some((f) => inside(p, f, f.w + 0.7, f.d + 0.7));
  }
  line(a: Point, b: Point) {
    if (!this.walkable(b)) return false;
    // Intersect the whole segment with each expanded rectangle. Even a very short
    // cut across a corner matters near fences, tables and the kitchen counter.
    const vx = b.x - a.x,
      vz = b.z - a.z;
    const hits = (f: Point & { w: number; d: number }) => {
      const dx = f.x - a.x,
        dz = f.z - a.z,
        w = f.w * 0.5 + 0.35,
        d = f.d * 0.5 + 0.35;
      if ((!vx && Math.abs(dx) >= w) || (!vz && Math.abs(dz) >= d)) return false;
      const loX = vx ? (dx - Math.sign(vx) * w) / vx : -Infinity,
        hiX = vx ? (dx + Math.sign(vx) * w) / vx : Infinity;
      const loZ = vz ? (dz - Math.sign(vz) * d) / vz : -Infinity,
        hiZ = vz ? (dz + Math.sign(vz) * d) / vz : Infinity;
      return Math.max(loX, loZ, 0) < Math.min(hiX, hiZ, 1);
    };
    return !obstacles.some(hits) && !this.extras.some(hits);
  }
  nearest(p: Point) {
    const origin = pt(clamp(p.x, -edge, edge), clamp(p.z, -edge, edge));
    if (this.walkable(origin)) return origin;
    for (let r = 0.5; r < 14; r += 0.5)
      for (let k = 0; k < 24; k++) {
        const q = pt(
          origin.x + r * Math.sin((k * Math.PI) / 12),
          origin.z + r * Math.cos((k * Math.PI) / 12),
        );
        if (this.walkable(q)) return q;
      }
    return pt(0, 0);
  }
  private cell(p: Point) {
    const i = (Math.round(p.z * 2) + center) * N + Math.round(p.x * 2) + center;
    for (const j of [i, i + 1, i - 1, i + N, i - N, i - N - 1, i + N + 1, i - N + 1, i + N - 1])
      if (this.grid[j] && this.line(p, from(j))) return j;
    return i;
  }
  route(a: Point, destination: Point): Point[] {
    const b = this.nearest(destination);
    if (this.line(a, b)) return [b];
    const start = this.cell(a),
      end = this.cell(b);
    prev.fill(-1);
    prev[start] = start;
    queue[0] = start;
    let size = 1;
    for (let head = 0; head < size && prev[end] === -1; head++) {
      const here = queue[head]!;
      for (const step of [1, -1, N, -N]) {
        const next = here + step;
        if (prev[next] !== -1 || !this.grid[next] || Math.abs((next % N) - (here % N)) > 1) continue;
        prev[next] = here;
        queue[size++] = next;
      }
    }
    if (prev[end] === -1) return [];
    const path = [b];
    let last = b;
    for (let k = end; k !== start;) {
      const parent = prev[k]!;
      if (!this.line(last, from(parent))) {
        last = from(k);
        path.push(last);
      }
      k = parent;
    }
    if (!this.line(last, a)) path.push(from(start));
    return path.reverse();
  }
}
const town = new Navigation();
export const nearest = town.nearest.bind(town);
export const route = town.route.bind(town);
export const line = town.line.bind(town);
