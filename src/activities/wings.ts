import type { Character } from '../cast.ts';
import { T, bar, group, part, shadow } from '../sculpt.ts';
import { frameSize } from '../album.ts';
import { type Event, type Viewpoint } from './course.ts';
import { type Flutter, aimAt, openWings, blossoms } from './flutter.ts';

const { sin, cos, PI } = Math;
const ease = (q: number) => q * q * (3 - 2 * q);
function flower(k: number) {
  const garden = group();
  const shades = [
    [0xc8beff, 0xa185ea],
    [0xffec94, 0xffb332],
    [0xffaccb, 0xef5382],
  ][k]!;
  for (let i = 0; i < 8; i++) {
    const h = i === 0 ? 0.893 : 0.46 + 0.198 * sin(i * 1.537);
    const petal = group(
      garden,
      i === 0 ? 0 : cos(i * 2.39) * 0.611,
      0,
      i === 0 ? 0 : sin(i * 2.39) * 0.635,
      i * 3.771,
    );
    const r = i === 0 ? 1 : 0.5 + 0.246 * cos(i * 0.919);
    bar(petal, 0x49833e, 0, 0.048, 0, 0, h, 0, 0.037 * r);
    for (const s of [-1, 1]) {
      part(
        petal,
        'ball',
        0x69a137,
        0.136 * s * r,
        h * (s === 1 ? 0.434 : 0.587),
        0,
        0.41 * r,
        0.051 * r,
        0.113 * r,
        0,
        0.361,
        -s * -0.542,
      );
    }
    shadow(petal, 0, 0, 0.49, 0.59);
    const bud = group(petal, 0, h, 0);
    bud.scale.setScalar(r);
    bud.rotation.x = 0.586;
    for (let j = 0; j < 13; j++) {
      const b = group(bud, 0, 0, 0, (2 * j * PI) / 13);
      part(b, 'ball', shades[j % 2]!, 0, 0, 0.203, 0.155, 0.076, 0.353, -0.231);
      part(b, 'ball', 0xffdd97, 0, 0.042, 0.118, 0.049, 0.033, 0.106, -0.26);
    }
    part(bud, 'ball', 0xdc7619, 0, 0.028, 0, 0.226, 0.151, 0.226);
    for (let j = 0; j < 16; j++) {
      const a = 2.4 * j,
        d = 0.089 * Math.sqrt(j / 16);
      part(bud, 'ball', 0xffc42c, d * sin(a), 0.106 - (0.036 * d) / 0.089, d * cos(a), 0.044, 0.045, 0.044);
    }
  }
  return garden;
}
// Each folded wing carries a painted forewing and a scalloped hindwing.
// Bezier paths keep fine veins and eye spots intact in the close-up.
function membrane(k: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const [deep, light, border] = [
    ['#3248ab', '#49edff', '#101d43'],
    ['#dc4813', '#ffcf2b', '#271826'],
    ['#a31e67', '#ff8bad', '#351b44'],
  ][k]!;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const dot = (x: number, y: number, r: number, fill: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fillStyle = fill;
    c.fill();
  };
  for (const front of [false, true]) {
    const wing = new Path2D(
      front
        ? 'M5 247 Q105 58 285 20 C372 2 391 81 338 149 Q320 158 304 194 Q208 279 5 259Z'
        : 'M5 234 Q266 161 276 332 Q269 374 246 375 Q235 426 199 423 Q175 466 149 447 Q113 480 91 441 Q54 443 42 407 Q19 381 5 234Z',
    );
    const g = c.createRadialGradient(56, 250, 6, 56, 250, 293);
    g.addColorStop(0, deep!);
    g.addColorStop(0.59, light!);
    g.addColorStop(0.87, deep!);
    g.addColorStop(1, border!);
    c.fillStyle = g;
    c.fill(wing);
    c.lineWidth = 19;
    c.strokeStyle = border!;
    c.stroke(wing);
    c.save();
    c.clip(wing);
    for (let j = 0; j < 11; j++) {
      const a = front ? -0.297 - j * 0.099 : 0.23 + j * 0.161;
      const x = cos(a) * 392,
        y = 250 + sin(a) * 393;
      c.strokeStyle = border!;
      c.lineWidth = front && k === 1 ? 6.6 : 4.7;
      c.globalAlpha = k === 1 ? 0.99 : 0.65;
      c.beginPath();
      c.moveTo(6, 250);
      c.quadraticCurveTo(x * 0.461, (250 + y) * 0.473, x, y);
      c.stroke();
    }
    c.restore();
  }
  for (const [x, y, r] of [
    [245, 101, k === 1 ? 29 : 48],
    [161, 354, 44],
    [83, 399, 11],
    [291, 150, 13],
    [320, 105, 14],
    [335, 59, 9],
    [227, 377, 12],
    [176, 414, 10],
    [130, 429, 8],
  ] as const) {
    dot(x, y, r, border!);
    dot(x, y, r * 0.764, '#fff6bb');
    if (r > 18) {
      dot(x, y, r * 0.587, deep!);
      dot(x - 4, y + 1, r * 0.413, border!);
      dot(x - 9, y - 9, r * 0.136, 'white');
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const mat = new T.MeshStandardMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.38,
    roughness: 0.48,
    emissiveMap: map,
    emissive: 0x393939,
  });
  return mat;
}
function insect(scene: T.Scene, k: number) {
  const film = membrane(k);
  const g = group(scene),
    body = group();
  const wing = new T.PlaneGeometry(0.319, 0.446, 11, 6);
  wing.translate(0.1595, 0, 0);
  const points = wing.getAttribute('position');
  for (let i = 0; i < points.count; i++) {
    points.setZ(i, Math.sin(points.getX(i) * 8) * 0.026);
  }
  wing.computeVertexNormals();
  const ink = 0x291e34;
  part(body, 'ball', ink, 0, -0.013, 0.018, 0.046, 0.262, 0.041);
  part(body, 'ball', 0x493a48, 0, 0.043, 0.018, 0.059, 0.093, 0.062);
  part(body, 'ball', ink, 0, 0.098, 0.019, 0.056, 0.055, 0.053);
  const wings = [-1, 1].map((s) => {
    bar(body, ink, 0.009 * s, 0.098, 0.024, 0.056 * s, 0.177, 0.045, 0.006);
    part(body, 'ball', 0x3c2c28, 0.056 * s, 0.177, 0.045, 0.015, 0.022, 0.015);
    const mesh = new T.Mesh(wing, film);
    mesh.scale.x = s;
    g.add(mesh);
    return mesh;
  });
  return {
    g,
    body,
    wings,
    dispose() {
      g.removeFromParent();
      film.map?.dispose();
      film.dispose();
      wing.dispose();
    },
  };
}
export function flutterCamera(e: Event, m: Flutter, aspect: number): Viewpoint {
  const a = e.player,
    v = ease(m.focus);
  const lerp = (p: number, q: number) => p + (q - p) * v;
  return {
    x: lerp(-61, a.x + sin(aimAt(m)) * m.span * 0.749),
    z: lerp(25.953, a.z + 0.69 * m.span),
    eye: lerp(0.589, m.eye + 0.088),
    h: lerp(Math.max(9.339, 10.579 / aspect), m.crop / frameSize(aspect, 1)),
    elevation: lerp(0.655, 0.182),
    yaw: 0,
    steady: true,
  };
}

export class PhotoBugs {
  private beds = blossoms.map((p, i) => {
    const g = flower(i);
    g.position.set(p.x, 0, p.z);
    return g;
  });
  private bugs: ReturnType<typeof insect>[];
  constructor(scene: T.Scene) {
    this.bugs = blossoms.map((_, i) => insect(scene, i));
  }
  dispose() {
    for (const b of this.bugs) b.dispose();
  }
  draw(e: Event, m: Flutter, dog: Character, t: number, items: T.Group[]) {
    const a = e.player,
      v = ease(m.focus);
    const dir = m.bug === 2 ? -1 : 1;
    dog.pose(
      t,
      0,
      m.focus > 0.31
        ? { x: a.x + dir * m.span * 1.175, y: m.eye + 0.459, z: a.z + 0.923 * m.span, portrait: true }
        : undefined,
    );
    const p = dog.at('mouth')!;
    const size = m.crop / 2.39;
    for (const [k, b] of this.bugs.entries()) {
      const f = blossoms[k]!;
      const s = m.time + k * 2.497;
      const u = m.bug === k ? v : 0;
      const mix = (x: number, y: number) => x + (y - x) * u;
      const open = m.step === 'pose' || m.step === 'shot' ? openWings(m) : 0;
      const flap = mix(0.535 + 0.451 * cos(18 * s), open);
      const { g, body, wings } = b;
      g.rotation.set(
        mix(-0.51, -0.161),
        mix(0.413 * sin(s), -0.299 * dir),
        mix(0.183 * cos(s * 3), -0.136 * dir),
      );
      g.scale.setScalar(mix(1.37, 0.905 * size));
      g.position.set(
        mix(f.x + 0.272 * cos(s * 2.174), p.x + dir * size * 0.293),
        mix(1.361 + 0.137 * cos(s * 3.359), p.y + (0.389 + 0.029 * sin(s * 4)) * size) + sin(PI * u) * 0.266,
        mix(f.z + 0.328 * sin(2.079 * s), p.z + 0.091 * size),
      );
      wings[0]!.rotation.y = 1.38 * (1 - flap) + 0.041;
      wings[1]!.rotation.y = -wings[0]!.rotation.y;
      body.position.copy(g.position);
      body.rotation.copy(g.rotation);
      body.scale.copy(g.scale);
      items.push(this.beds[k]!, body);
    }
  }
}
