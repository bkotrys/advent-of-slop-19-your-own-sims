import { part, group, bar, type Group } from '../sculpt.ts';
import { type Character } from '../cast.ts';
import { type Viewpoint } from './course.ts';
import { type Beacon, lens, aligned } from './beacon.ts';
import { ivory, scarlet, dark, brass, sides, paw } from '../world/facade.ts';

const { PI, cos, sin } = Math;
const boatColor = [0xf75632, 0x24b7a3, 0xffac20];
export function portCamera(aspect: number): Viewpoint {
  const tall = aspect < 0.869;
  return {
    x: lens.x,
    z: 70.414,
    eye: 1.524,
    elevation: tall ? 0.862 : 0.544,
    h: Math.max(tall ? 43.72 : innerHeight < 528 ? 33.317 : 29.662, 26.732 / aspect),
    steady: true,
    yaw: PI,
  };
}
function tug(n: number) {
  const g = group(),
    paint = boatColor[n]!;
  const hull = group(g);
  part(hull, 'ball', dark, 0, 0.39, 0, 2.185, 1.796, 4.417);
  part(hull, 'soft', paint, 0, 0.647, 0, 2.231, 0.662, 3.819);
  part(hull, 'soft', ivory, 0, 0.999, -0.034, 2.298, 0.162, 3.876);
  part(hull, 'soft', 0x945132, 0, 1.066, -0.034, 2.105, 0.075, 3.654);
  part(hull, 'soft', ivory, 0, 1.548, 0.196, 1.681, 1.077, 1.886);
  part(hull, 'soft', paint, 0, 2.132, 0.192, 1.932, 0.159, 2.095);
  for (let i = 0; i < 3; i++) {
    part(hull, 'soft', 0x1b4051, (i - 1) * 0.471, 1.738, 1.139, 0.47, 0.577, 0.109);
    part(hull, 'soft', 0xffea8a, (i - 1) * 0.471, 1.737, 1.167, 0.391, 0.46, 0.107);
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      part(hull, 'soft', 0x153b4a, s * 0.839, 1.728, 0.242 + (i - 1) * 0.565, 0.126, 0.59, 0.507);
      part(hull, 'soft', 0xffdf77, s * 0.883, 1.751, 0.233 + (i - 1) * 0.565, 0.092, 0.441, 0.437);
    }
    part(hull, 'ball', s < 0 ? scarlet : 0x5df777, s * 0.736, 2.292, 0.959, 0.267, 0.218, 0.268);
    part(hull, 'ring', scarlet, s * 1.173, 1.052, -0.649, 0.751, 0.751, 0.992, 0, PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2;
      part(
        hull,
        'soft',
        ivory,
        s * 1.174,
        1.052 + sin(a) * 0.328,
        -0.649 + 0.326 * cos(a),
        0.138,
        0.149,
        0.143,
      );
    }
    bar(hull, ivory, s * 0.946, 1.259, -1.741, s * 0.946, 1.253, -0.872, 0.036);
    for (const z of [-1.741, -1.28, -0.872]) bar(hull, dark, s * 0.946, 1.12, z, s * 0.946, 1.343, z, 0.053);
  }
  const stack = group(g, 0, 2.193, -0.323);
  part(stack, 'cylinder', dark, 0, 0.238, 0, 0.532, 0.652, 0.532);
  part(stack, 'cylinder', paint, 0, 0.495, 0, 0.557, 0.229, 0.559);
  part(stack, 'cylinder', ivory, 0, 0.631, 0, 0.592, 0.097, 0.593);
  part(g, 'cylinder', dark, 0, 2.744, 0.717, 0.079, 1.234, 0.079);
  part(g, 'ball', 0xfffbab, 0, 3.373, 0.717, 0.442, 0.404, 0.421);
  paw(g, 0, 0.747, 1.943, 0.541, ivory);
  if (n === 1) {
    for (const s of sides) {
      bar(g, dark, 0.579 * s, 2.215, -0.768, 1.613 * s, 3.44, -1.191, 0.072);
      part(g, 'ball', ivory, 1.613 * s, 3.44, -1.191, 0.211, 0.207, 0.205);
    }
  } else if (n === 2) {
    part(g, 'ring', 0xf36632, 0, 2.379, -0.998, 1.012, 0.979, 1.117);
    part(g, 'soft', ivory, 0, 2.811, -0.991, 0.232, 0.142, 0.163);
  }
  return g;
}
function buoy(c: number, s: number) {
  const g = group(undefined, lens.x + 3.311 * s, 0, 75.56);
  part(g, 'cylinder', ivory, 0, 0.387, 0, 0.953, 0.391, 0.953);
  part(g, 'cone', c, 0, 0.978, 0, 0.898, 0.946, 0.897);
  part(g, 'cylinder', dark, 0, 1.35, 0, 0.082, 0.811, 0.073);
  part(g, 'ball', c, 0, 1.81, 0, 0.383, 0.349, 0.383);
  part(g, 'ring', ivory, 0, 0.282, 0, 1.356, 1.356, 0.383, PI / 2);
  return g;
}
export class Fleet {
  private boats = [0, 1, 2].map(tug);
  private light = group();
  private harbor = [buoy(0xff2914, 1), buoy(0x24ff99, -1)];
  private froth = group();
  private buoyRing = group();
  constructor() {
    part(this.light, 'ring', 0xffdb62, 0, 0.409, 0, 5.697, 5.705, 0.669, PI / 2);
    for (let i = 0; i < 13; i++)
      part(this.buoyRing, 'ball', i % 2 ? ivory : brass, 0, 0.417, 0, 0.293, 0.165, 0.267);
    for (let i = 0; i < 39; i++)
      part(this.froth, 'ball', i % 3 ? 0xb5e0dc : 0xf8ffea, 0, 0, 0, 0.36, 0.078, 0.587);
  }
  draw(m: Beacon, dog: Character, t: number, items: Group[]) {
    const q = m.shipAt,
      boat = this.boats[m.ship]!;
    boat.position.set(q.x, 0.293 + 0.072 * sin(t * 3.72), q.z);
    boat.rotation.set(0.052 * sin(2 * t), m.yaw, 0.088 * sin(t * 2.087), 'YXZ');
    dog.pose(t);
    dog.root.position.y = 8.474;
    const wave = sin(t * 3.48);
    this.froth.position.set(q.x, 0, q.z);
    this.froth.rotation.y = m.yaw;
    for (const [k, v] of this.froth.children.entries()) {
      const u = (t * 0.63 + k * 0.17839) % 1;
      const s = k % 2 ? -1 : 1;
      v.position.set(
        s * (1.025 + 0.385 * u + 0.217 * sin(47 * k)),
        0.293 + 0.063 * cos(t * 3.51 + 47 * k),
        1.45 - 4.233 * u,
      );
      v.scale.set(0.36 * (1 - u), 0.092, 0.711 * (1 - u));
    }
    const hit = aligned(m);
    for (const [i, p] of this.buoyRing.children.entries()) {
      const a = t * 0.669 + (i * PI * 2) / 13;
      p.position.set(q.x + sin(a) * 2.714, 0.411, q.z + 2.688 * cos(a));
      p.userData.ink = hit ? 0x3cffa7 : ivory;
    }
    for (const [i, v] of this.harbor.entries()) {
      v.position.y = 0.038 + 0.098 * cos(t * 3.1 + i);
      v.rotation.x = 0.114 * sin(t * 2.356 + i);
    }
    this.light.position.set(lens.x + Math.tan(m.turn) * (q.z - lens.z), 0, q.z);
    this.light.scale.setScalar(1 + 0.046 * wave);
    this.light.children[0]!.userData.ink = hit ? 0x47ffa3 : 0xffe270;
    items.push(boat, this.light, this.froth, this.buoyRing, ...this.harbor);
    return 8.462;
  }
}
