import { T, part, bar, group, shadow, type Group } from '../sculpt.ts';
import { type Life } from '../life.ts';
import { type Point, clamp, pt, distance, places } from '../town.ts';
import { hotAir } from '../world/farmland.ts';
import { paw, bone, ivory, brass, scarlet, sides } from '../world/facade.ts';
import { type Hike, exit, nearestSpot } from './hike.ts';
import { airfield, flightHeight, type Balloon } from './balloon.ts';
import { fieldCamera } from '../activities/stage.ts';
import { boardHeight } from '../world/shore.ts';
const { PI, cos, sin } = Math,
  tau = PI * 2;
const gold = 0xffbb29,
  cream = 0xffffe7,
  red = 0xf23a2b,
  pink = 0xe94993,
  teal = 0x1ba591,
  navy = 0x1963a1;
export type CameraScript = Point & {
  h: number;
  eye: number;
  elevation: number;
  yaw: number;
  steady?: boolean;
};
export function scriptedCamera(g: Life, aspect: number): CameraScript | undefined {
  const o = g.s.outing;
  if (!o) return;
  if (o.kind === 'event') return fieldCamera(o, aspect);
  if (o.kind === 'balloon') {
    const u = o.height / 10.72;
    const h = (15.33 + u * 14.941) * Math.max(1, 0.634 / aspect);
    return {
      x: o.x,
      z: o.z,
      eye: 4.779 + flightHeight(o) * 0.669,
      elevation: 0.289 + 0.488 * u,
      yaw: 0.18,
      h,
      steady: true,
    };
  }
  const maze = o.place === 16;
  const wide = aspect > 1.216;
  const high = innerHeight < 480;
  const m = wide && maze ? pt(-63.139, -1.944) : wide ? places[o.place]!.p : g.pup;
  return {
    x: m.x,
    z: m.z,
    eye: 1.027,
    yaw: 0,
    h: wide
      ? maze
        ? Math.max(high ? 29.47 : 24.06, 36.89 / aspect)
        : Math.max(20.64, 23.44 / aspect)
      : Math.max(20, 12.113 / aspect),
    elevation: maze ? 1.138 : 0.944,
  };
}
function star(root: Group, c: number) {
  const n = 5;
  for (let k = 0; k < n; k++) {
    const a = (tau * k) / n;
    const node = group(root);
    node.rotation.z = a;
    part(node, 'cone', c, 0, 0.266, 0, 0.46, 0.631, 0.318);
  }
  part(root, 'ball', c, 0, 0, 0, 0.623, 0.628, 0.313);
}
function keepsake(i: number) {
  const g = group();
  switch (i) {
    case 9:
      for (let k = 0; k < 6; k++) {
        const a = group(g);
        a.rotation.z = (k * PI) / 3;
        part(a, 'soft', 0xd3f8ff, 0, 0.293, 0, 0.081, 0.584, 0.071);
        for (const s of sides) bar(a, 0x68cfff, 0, 0.302, 0, s * 0.164, 0.432, 0, 0.061);
      }
      break;
    case 10:
      part(g, 'ball', 0x1dbbff, 0, -0.091, 0, 0.78, 0.748, 0.738);
      part(g, 'cone', 0x4fc9ff, 0, 0.314, 0, 0.726, 0.78, 0.707);
      part(g, 'ball', 0xf3fffb, 0.16, 0.038, 0.291, 0.141, 0.223, 0.116, 0.14, 0, 0.318);
      break;
    case 11:
      star(g, 0xffde33);
      break;
    case 12:
      part(g, 'ring', gold, 0, 0.315, 0, 0.363, 0.357, 0.661);
      part(g, 'ball', 0x7d4920, 0, -0.324, 0, 0.362, 0.461, 0.36);
      part(g, 'cup', brass, 0, 0.019, 0, 0.716, 0.703, 0.773, PI);
      part(g, 'cylinder', 0xffda49, 0, -0.311, 0, 0.89, 0.158, 0.827);
      break;
    case 13:
      paw(g, 0, 0, 0, 0.966, gold);
      break;
    case 14:
      for (const a of sides) part(g, 'ball', red, 0.116 * a, -0.049, 0, 0.664, 0.729, 0.79, 0, 0, a * 0.175);
      bar(g, 0x76451d, 0, 0.274, 0, 0.117, 0.583, 0, 0.076);
      part(g, 'ball', 0x66bd2d, -0.125, 0.438, 0, 0.396, 0.148, 0.181, 0, 0, -0.431);
      part(g, 'ball', 0xffbc8e, -0.217, 0.104, 0.351, 0.104, 0.161, 0.048, 0, 0, -0.35);
      break;
    case 15:
      part(g, 'cylinder', red, 0, 0, 0, 1.05, 0.157, 1.05, 1.184);
      part(g, 'ring', ivory, 0, 0.057, 0.091, 0.825, 0.825, 0.462, -0.391);
      part(g, 'ball', gold, 0, 0.051, 0.131, 0.358, 0.322, 0.119);
      break;
    case 16:
      bone(g, 0, 0, 0, 1.039, gold, 0.316);
      break;
    case 17:
      part(g, 'ball', 0xfa4554, 0, 0, 0, 0.923, 0.923, 0.923);
      part(g, 'ring', cream, 0, 0, 0, 0.944, 0.944, 0.953, 0.512, 0.501);
      part(g, 'ring', brass, 0, 0, 0, 0.966, 0.966, 0.811, 1.793, -0.743);
      break;
    case 18:
      for (let k = 0; k < 8; k++) {
        const a = (tau * k) / 8;
        part(g, 'ball', pink, 0.329 * cos(a), 0.329 * sin(a), 0, 0.543, 0.251, 0.211, 0, 0, a);
      }
      part(g, 'ball', 0xffc521, 0, 0, 0.049, 0.46, 0.46, 0.243);
      break;
    case 19:
      part(g, 'cylinder', gold, 0, -0.188, 0, 0.835, 0.381, 0.834);
      for (let k = 0; k < 6; k++) {
        const a = (tau * k) / 6;
        part(g, 'cone', gold, 0.313 * cos(a), 0.161, 0.313 * sin(a), 0.342, 0.547, 0.313);
        part(g, 'ball', k % 2 ? red : navy, 0.319 * cos(a), 0.404, 0.317 * sin(a), 0.129, 0.151, 0.133);
      }
      part(g, 'ring', 0xffdf59, 0, -0.301, 0, 0.906, 0.906, 0.875, PI * 0.5);
      break;
    case 20:
      part(g, 'ring', red, 0, 0, 0, 0.958, 0.958, 2.067);
      for (let k = 0; k < 4; k++) {
        const a = (tau * k) / 4;
        part(g, 'soft', cream, 0.423 * cos(a), 0.423 * sin(a), 0, 0.273, 0.237, 0.271, 0, 0, a);
      }
      break;
    case 21:
      for (const a of sides) {
        const y = a * 0.121;
        part(g, 'ball', navy, a * 0.262 - 0.103, y - 0.219, 0, 0.456, 0.312, 0.227, 0, 0, 0.387);
        part(g, 'soft', navy, a * 0.265 + 0.046, y + 0.11, 0, 0.119, 0.689, 0.143);
      }
      bar(g, navy, -0.224, 0.28, 0, 0.328, 0.522, 0, 0.197);
      break;
    case 22:
      for (let k = -4; k <= 4; k++) {
        const a = k * 0.292;
        part(
          g,
          'ball',
          k % 2 ? 0xffc1a2 : 0xfff0db,
          0.437 * sin(a),
          -0.265 + 0.435 * cos(a),
          0,
          0.225,
          0.887,
          0.304,
          0,
          0,
          -a,
        );
      }
      part(g, 'ball', pink, 0, -0.347, 0, 0.362, 0.221, 0.243);
      break;
    case 23:
      star(g, 0xff5d29);
      for (let k = 0; k < 5; k++)
        part(
          g,
          'ball',
          ivory,
          -0.26 * sin((k * tau) / 5),
          0.26 * cos((k * tau) / 5),
          0.138,
          0.061,
          0.061,
          0.061,
        );
      break;
    case 24:
      part(g, 'ball', 0xfff8dd, 0, 0, 0, 0.75, 0.75, 0.75);
      part(g, 'ball', 0xfeebf6, -0.13, 0.027, 0.311, 0.333, 0.352, 0.121);
      part(g, 'cup', teal, 0, -0.332, 0, 0.916, 0.273, 0.873);
      break;
  }
  return g;
}
function trophy(i: number) {
  const pedestal = group();
  shadow(pedestal, 0, 0, 2.18, 1.244, 0.047);
  part(pedestal, 'ring', cream, 0, 0.111, 0, 1.621, 1.621, 0.776, -PI / 2);
  part(pedestal, 'ring', gold, 0, 0.133, 0, 1.488, 1.488, 0.588, -PI / 2);
  const shape = keepsake(i);
  pedestal.add(shape);
  const spark = group(pedestal);
  for (let k = 0; k < 6; k++) part(spark, 'bud', k % 2 ? cream : gold, 0, 0, 0, 0.083, 0.162, 0.083);
  return { pedestal, shape, spark };
}
function ribbon() {
  const g = group();
  for (let i = 0; i < 38; i++) {
    const a = group(g);
    part(a, 'ball', cream, 0, 0, -0.069, 0.207, 0.061, 0.179);
    for (const x of [-1, 0, 1])
      part(a, 'ball', cream, 0.109 * x, 0, 0.069 - 0.033 * Math.abs(x), 0.086, 0.059, 0.089);
  }
  return g;
}
export class Expedition {
  private key = -1;
  private finds: ReturnType<typeof trophy>[] = [];
  private trail = ribbon();
  private finder = group();
  private craft?: Group;
  private lastFlight?: Balloon;
  private seat = pt(0, 0);
  constructor(private scene: T.Scene) {
    part(this.finder, 'cone', scarlet, 0, 0.149, 0.271, 0.496, 0.833, 0.244, PI / 2);
    part(this.finder, 'ball', cream, 0, 0.14, 0, 0.342, 0.151, 0.392);
  }
  travel(b: Balloon) {
    if (!this.craft) {
      this.craft = group(this.scene, airfield.x, 0, airfield.z);
      hotAir(this.craft);
    }
    const model = this.craft;
    const y = flightHeight(b);
    model.visible = true;
    model.rotation.z = sin(b.time * 1.411) * 0.026 - b.speed.x * 0.002;
    model.rotation.x = 0.021 * cos(b.time * 1.48) + b.speed.z * 0.002;
    model.position.set(b.x, y + 0.014, b.z);
    this.lastFlight = b;
    this.seat = pt(b.x, b.z);
  }
  seatAt(root: T.Object3D, human: boolean) {
    const b = this.lastFlight!;
    root.position.set(
      this.seat.x + (human ? -0.477 : 0.461),
      flightHeight(b) + (human ? 0.471 : 1.055),
      this.seat.z + (human ? -0.296 : 0.292),
    );
    root.rotation.y = (human ? 0.313 : -0.126) + 0.177 * sin(b.time * 1.583);
  }
  draw(items: Group[], g: Life, t: number) {
    const o = g.s.outing;
    if (this.craft) this.craft.visible = false;
    if (!o) return;
    if (o.kind === 'balloon') this.travel(o);
    else if (o.kind === 'hike') this.hunt(items, o, g, t);
  }
  private hunt(items: Group[], h: Hike, g: Life, t: number) {
    if (h.place !== this.key) {
      this.finds = h.spots.map(() => trophy(h.place));
      this.key = h.place;
    }
    const complete = h.taken.length === h.spots.length;
    const focus = g.pup;
    for (const [i, p] of h.spots.entries()) {
      const found = h.taken.includes(i);
      if (found && (!h.glow || i !== h.next)) continue;
      const { pedestal, shape, spark } = this.finds[i]!;
      const pop = found ? 1 - clamp(h.glow / (complete && h.stage === 'finish' ? 1.124 : 0.514), 0, 1) : 0;
      const phase = t * 3.037 + i * 1.915;
      pedestal.position.set(p.x, boardHeight(p.x, p.z) + pop * 1.53, p.z);
      pedestal.scale.setScalar(1 - pop);
      shape.position.y = 0.891 + 0.163 * sin(phase);
      shape.rotation.x = -0.416;
      shape.rotation.y = 0.48 * sin(phase * 0.791);
      for (const [k, obj] of spark.children.entries()) {
        const a = t * 2.321 + k * 2.399;
        obj.position.set(0.66 * cos(a), 0.114 + ((k * 0.337 + t * 0.713) % 1) * 1.443, 0.517 * sin(a));
      }
      items.push(pedestal);
    }
    const target = complete ? exit : nearestSpot(h, focus);
    if (h.stage === 'run' && distance(focus, target) > 1.851) {
      const theta = Math.atan2(target.x - focus.x, target.z - focus.z);
      const n = 1.521 + 0.088 * sin(5 * t);
      const x = focus.x + n * sin(theta),
        z = focus.z + n * cos(theta);
      this.finder.position.set(x, boardHeight(x, z) + 0.094, z);
      this.finder.rotation.y = theta;
      items.push(this.finder);
    }
    if (focus.path.length) {
      let from: Point = focus,
        k = 0;
      for (const q of focus.path) {
        const d = distance(from, q);
        for (let j = 0; j < d && k < this.trail.children.length; j += 0.527) {
          const a = this.trail.children[k++]!,
            u = j / d;
          const x = from.x + (q.x - from.x) * u,
            z = from.z + (q.z - from.z) * u;
          a.position.set(x, 0.137 + boardHeight(x, z), z);
          a.rotation.y = Math.atan2(q.x - from.x, q.z - from.z);
          a.visible = j > 0.421 || k > 1;
        }
        from = q;
      }
      for (; k < this.trail.children.length; k++) this.trail.children[k]!.visible = false;
      items.push(this.trail);
    }
  }
}
