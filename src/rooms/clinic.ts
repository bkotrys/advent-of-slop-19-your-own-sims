import { T, group, part, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { brass, ivory, paw, heart, sides, walnut, bone } from '../world/facade.ts';
import { pot } from '../world/housewares.ts';
import { linen, steel, rug } from './shell.ts';
import { cabinetry, cupboard, jar, register } from './fittings.ts';
import { piece } from './layout.ts';
import type { Character } from '../cast.ts';
import type { Checkup } from './inside.ts';
import { pulsePosition, pulseDistance, trace, scaleReading, tableHeight, scaleHeight } from './exam.ts';
const { cos, sin, PI } = Math;
const coat = 0xf5fffb,
  teal = 0x327982,
  trim = 0x7abab6,
  green = 0x97e68a,
  rose = 0xe14a50,
  deep = 0x173b4a;
function crosses(j: Joinery, x: number, y: number, z: number, r: number, c = rose) {
  j.block(c, x, y, z, r, 0.353 * r, 0.041, 2);
  j.block(c, x, y, z, 0.353 * r, r, 0.046, 2);
}
function kit(g: Group, j: Joinery, x: number, y: number, z: number, c = rose) {
  j.padded(c, x, y + 0.287, z, 0.967, 0.564, 0.488, 0.128, 0, 2);
  j.block(steel, x, y + 0.313, z, 0.989, 0.044, 0.459, 5);
  for (const s of sides) {
    j.block(brass, x + s * 0.31, y + 0.31, z + 0.259, 0.114, 0.135, 0.029, 5);
    bar(g, deep, x + s * 0.147, y + 0.527, z, x + s * 0.147, y + 0.71, z, 0.058);
  }
  j.padded(deep, x, y + 0.712, z, 0.353, 0.065, 0.09, 0.03, 0, 5);
  part(g, 'cylinder', linen, x, y + 0.293, z + 0.248, 0.43, 0.031, 0.43, PI / 2);
  crosses(j, x, y + 0.299, z + 0.28, 0.331, c);
}
function folders(j: Joinery, x: number, y: number, z: number, n: number) {
  for (let k = 0; k < n; k++) {
    const px = x + (k - (n - 1) * 0.5) * 0.167,
      h = 0.593 + (k % 4) * 0.038;
    const c = [teal, trim, 0xfdb964, rose][k % 4]!;
    j.block(c, px, y + h * 0.5, z, 0.15, h, 0.538, 4);
    j.block(linen, px, y + h * 0.528, z + 0.273, 0.113, 0.349, 0.017);
    for (const level of [0.171, 0.398]) j.block(steel, px, y + level, z + 0.292, 0.074, 0.02, 0.018, 5);
  }
}
function weighing(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(3, 'scale');
  j.padded(steel, x, 0.149, z, w, 0.154, d, 0.121, 0, 5);
  for (const s of sides)
    for (const t of sides) part(g, 'cylinder', deep, x + s * 1.03, 0.099, z + t * 0.664, 0.18, 0.115, 0.18);
  j.padded(coat, x, 0.229, z, w - 0.058, 0.088, d - 0.043, 0.122, 0, 5);
  j.padded(0x397472, x, scaleHeight + 0.05, z, w - 0.156, 0.039, d - 0.132, 0.102, 0, 4);
  for (let i = 0; i < 29; i++) {
    const dx = x + (i - 14) * 0.079;
    j.block(trim, dx, scaleHeight + 0.071, z, 0.014, 0.006, d - 0.352, 4);
  }
  for (const s of sides) j.block(steel, x + s * 0.39, 1.002, z - 0.823, 0.106, 1.781, 0.104, 5);
  j.padded(coat, x, 1.875, z - 0.796, 1.479, 0.719, 0.26, 0.12, 0, 2);
  j.padded(deep, x - 0.106, 1.876, z - 0.657, 1.096, 0.561, 0.06, 0.085, 0, 5);
  for (const s of sides)
    part(
      g,
      'cylinder',
      s > 0 ? green : rose,
      x + 0.534,
      1.876 + s * 0.116,
      z - 0.644,
      0.143,
      0.095,
      0.143,
      PI / 2,
    );
}
function monitor(g: Group, j: Joinery) {
  const { x, z } = piece(3, 'monitor');
  cabinetry(g, j, x, z, 4.478, 1.183, 1.263, trim, coat, 6, false);
  kit(g, j, x + 1.543, 1.276, z + 0.028);
  for (let k = 0; k < 3; k++)
    jar(g, j, x - 1.819 + k * 0.397, 1.265, z + 0.157, 0.165, 0.584 - 0.082 * k, [teal, rose, 0xbd9861][k]!);
  j.block(steel, x, 1.628, z - 0.226, 0.478, 0.896, 0.194, 5);
  j.padded(steel, x, 1.324, z - 0.109, 1.139, 0.083, 0.517, 0.042, 0, 5);
  j.padded(0xe4faf4, x, 2.638, z - 0.153, 3.686, 1.942, 0.383, 0.172, 0, 2);
  j.padded(deep, x - 0.123, 2.65, z + 0.046, 3.179, 1.632, 0.046, 0.128, 0, 5);
  const grid = 0x346263;
  for (let i = -6; i <= 6; i++) j.block(grid, x - 0.122 + i * 0.228, 2.65, z + 0.072, 0.009, 1.439, 0.013, 6);
  for (let i = -3; i <= 3; i++) j.block(grid, x - 0.122, 2.65 + i * 0.212, z + 0.074, 2.987, 0.009, 0.012, 6);
  heart(g, x - 1.393, 3.151, z + 0.122, 0.261, rose);
  for (let k = 0; k < 7; k++)
    j.block(green, x + 0.804 + k * 0.083, 2.071, z + 0.094, 0.051, k % 2 ? 0.13 : 0.081, 0.034, 6);
  for (const s of sides)
    part(
      g,
      'cylinder',
      s < 0 ? trim : rose,
      x + 1.65,
      2.66 + s * 0.25,
      z + 0.054,
      0.196,
      0.062,
      0.196,
      PI / 2,
    );
  for (let i = 0; i < 3; i++)
    part(g, 'ball', green, x - 0.949 + i * 0.118, 3.092, z + 0.118, 0.061, 0.061, 0.061);
}
function examTable(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(3, 'exam');
  j.padded(steel, x, 0.184, z, w - 0.587, 0.182, d - 0.28, 0.109, 0, 5);
  for (const s of sides) {
    j.block(teal, x + 1.059 * s, 0.265, z, 0.223, 0.201, d - 0.116);
    for (const t of sides)
      part(g, 'cylinder', deep, x + 1.067 * s, 0.171, z + t * 0.718, 0.269, 0.126, 0.269, 0, 0, PI / 2);
    j.beam(
      coat,
      [x - s * 1.184, 0.312, z + s * 0.243],
      [x + s * 1.201, 1.186, z + s * 0.243],
      0.226,
      0.191,
      5,
    );
    j.beam(
      steel,
      [x - s * 0.876, 0.311, z + s * 0.091],
      [x + s * 0.76, 1.188, z + s * 0.095],
      0.089,
      0.096,
      5,
    );
    bar(g, trim, x - s * 1.122, 0.392, z + 0.363, x - s * 0.682, 0.569, z + 0.359, 0.103);
  }
  part(g, 'cylinder', teal, x, 0.733, z + 0.377, 0.351, 0.127, 0.352, PI / 2);
  part(g, 'cylinder', brass, x, 0.733, z + 0.462, 0.167, 0.062, 0.167, PI / 2);
  j.padded(steel, x, 1.163, z, w - 0.013, 0.147, d, 0.109, 0, 5);
  j.padded(coat, x, 1.239, z, w, 0.142, d + 0.036, 0.123, 0, 5);
  j.padded(0x5ab6a7, x, tableHeight + 0.016, z, w - 0.091, 0.109, d - 0.079, 0.101, 0.008, 4);
  for (const s of sides) {
    for (let k = 0; k < 23; k++) {
      j.block(ivory, x + (k - 11) * 0.137, tableHeight + 0.072, z + s * 0.763, 0.089, 0.009, 0.014, 4);
    }
    for (let k = 0; k < 10; k++)
      j.block(ivory, x + s * 1.586, tableHeight + 0.072, z + (k - 4.5) * 0.146, 0.014, 0.009, 0.092, 4);
    paw(g, x + s * 1.308, tableHeight + 0.076, z + 0.534, 0.226, ivory).rotation.x = -PI / 2;
  }
}
function frontDesk(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(3, 'desk');
  cabinetry(g, j, x, z, w, d, 1.368, teal, coat, 4);
  j.padded(teal, x, 0.832, z + 0.67, 1.286, 0.906, 0.14, 0.121, 0, 1);
  part(g, 'cylinder', ivory, x, 0.857, z + 0.748, 0.803, 0.096, 0.803, PI / 2);
  heart(g, x, 0.853, z + 0.819, 0.682, rose);
  paw(g, x, 0.913, z + 0.918, 0.34, ivory);
  register(g, j, x + 0.789, 1.359, z, -0.316);
  folders(j, x - 1.213, 1.359, z - 0.245, 5);
  for (let n = 0; n < 6; n++) {
    j.place(x - 0.681, 1.373 + n * 0.019, z + 0.263, n * 0.038, () => {
      j.block(n === 5 ? trim : linen, 0, 0.01, 0, 0.661, 0.02, 0.518);
    });
  }
  bar(g, teal, x - 0.911, 1.523, z + 0.356, x - 0.512, 1.523, z + 0.171, 0.047);
  pot(g, 5.896, 0.06, -1.741, 0.847, false, rose);
}
function storage(g: Group, j: Joinery) {
  const { x, z, w, d, h } = piece(3, 'cabinet');
  cupboard(j, x, z, w, d, h, teal);
  crosses(j, x, 4.124, -5.356, 0.821);
  for (let k = 0; k < 4; k++) {
    const px = x + (k - 1.5) * 0.749;
    for (let i = 0; i < 3; i++) {
      part(
        g,
        'cylinder',
        i % 2 ? trim : coat,
        px,
        0.351 + i * 0.22,
        z + 0.094,
        0.221,
        0.628,
        0.221,
        0,
        0,
        PI * 0.5,
      );
      part(
        g,
        'cylinder',
        steel,
        px + 0.327,
        0.351 + i * 0.22,
        z + 0.091,
        0.094,
        0.011,
        0.094,
        0,
        0,
        PI * 0.5,
      );
    }
    if (k < 2) kit(g, j, x + (k - 0.5) * 1.551, 1.313, z + 0.113, k ? teal : rose);
    for (let i = 0; i < 2; i++)
      jar(
        g,
        j,
        px + (i - 0.5) * 0.349,
        2.304,
        z + 0.214,
        0.147,
        0.632 + (i - (k % 2)) * 0.096,
        [trim, rose, 0xca8b42, 0x996c8d][k]!,
      );
  }
  const sink = piece(3, 'washbasin');
  const a = sink.x,
    b = sink.z;
  cabinetry(g, j, a, b, sink.w, sink.d, 1.294, trim, coat, 4, false);
  j.padded(steel, a, 1.304, b, 1.615, 0.139, 1.011, 0.169, 0, 5);
  j.padded(coat, a, 1.375, b, 1.489, 0.098, 0.939, 0.123, 0, 2);
  j.padded(0x7ebbbe, a, 1.419, b, 1.193, 0.03, 0.644, 0.089, 0.015, 2);
  const tap = group(g, a, 1.341, b - 0.496);
  bar(tap, steel, 0, 0, 0, 0, 0.64, 0, 0.093);
  for (let k = 0; k < 9; k++) {
    const u = (PI * k) / 9,
      v = (PI * (k + 1)) / 9;
    bar(
      tap,
      steel,
      0,
      0.633 + 0.178 * sin(u),
      0.176 - 0.176 * cos(u),
      0,
      0.633 + 0.178 * sin(v),
      0.176 - 0.176 * cos(v),
      0.094,
    );
  }
  for (const s of sides)
    part(tap, 'cylinder', s < 0 ? teal : rose, s * 0.264, 0.076, 0.044, 0.172, 0.177, 0.172);
  jar(g, j, a + 1.141, 1.292, b, 0.206, 0.579, teal);
  for (let i = 0; i < 3; i++)
    j.padded(i === 1 ? trim : coat, a - 1.271, 1.34 + 0.121 * i, b, 0.618, 0.13, 0.669, 0.071, 0.011, 4);
}
function restArea(g: Group, j: Joinery) {
  const { x, z, w } = piece(3, 'waiting');
  rug(g, -5.617, 3.351, 3.829, 3.349, 0x5b9e91, linen);
  for (const s of sides)
    for (const t of sides) j.block(walnut, x + 1.154 * s, 0.28, z + 0.411 * t, 0.128, 0.362, 0.128);
  j.padded(teal, x, 0.467, z, w, 0.285, 1.297, 0.14, 0, 4);
  j.padded(teal, x, 0.965, z - 0.598, w, 1.157, 0.316, 0.145, 0.05, 9);
  for (const s of sides) {
    j.padded(trim, x + s * 0.679, 0.694, z + 0.056, 1.336, 0.291, 1.048, 0.153, 0.073, 4);
    j.padded(teal, x + s * 1.462, 0.776, z, 0.253, 0.738, 1.302, 0.115, 0, 4);
    j.place(
      x + s * 0.963,
      1.121,
      z - 0.102,
      0.177 * s,
      () => {
        j.padded(s > 0 ? ivory : 0xffae60, 0, 0, 0, 0.669, 0.684, 0.269, 0.164, 0.113, 8);
      },
      -0.309,
      -0.172 * s,
    );
  }
  const p = piece(3, 'reading');
  j.lathe(
    p.x,
    0.067,
    p.z,
    [
      [0, 0.014, steel],
      [0.383, 0.018, steel],
      [0.429, 0.043, teal],
      [0.314, 0.079, teal],
      [0.078, 0.147, teal],
      [0.075, 0.702, teal],
      [0.398, 0.761, teal],
      [0.526, 0.786, walnut],
      [0.536, 0.866, ivory],
      [0, 0.866, ivory],
    ],
    2,
    22,
  );
  for (let k = 0; k < 3; k++)
    j.place(p.x, 0.966 + 0.069 * k, p.z, k * 0.301, () => {
      j.block(k === 2 ? rose : teal, 0, 0, 0, 0.507, 0.067, 0.672);
      j.block(linen, -0.019, 0, 0.015, 0.481, 0.042, 0.639);
    });
}
export function clinic(g: Group) {
  const j = new Joinery();
  weighing(g, j);
  monitor(g, j);
  examTable(g, j);
  frontDesk(g, j);
  storage(g, j);
  restArea(g, j);
  j.finish(g);
}
const digits = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'abcdfg'];
const bars = [
  [0, 0.16, 1],
  [0.089, 0.08, 0],
  [0.089, -0.08, 0],
  [0, -0.16, 1],
  [-0.089, -0.08, 0],
  [-0.089, 0.08, 0],
  [0, 0, 1],
];
function scope() {
  const m = group();
  part(m, 'cylinder', steel, 0, 0, 0, 0.323, 0.064, 0.323, PI / 2);
  part(m, 'cylinder', deep, 0, 0, 0.042, 0.298, 0.061, 0.298, PI / 2);
  part(m, 'cylinder', 0xaad0cc, 0, 0, 0.077, 0.233, 0.101, 0.233, PI / 2);
  part(m, 'ball', steel, 0, 0, 0.112, 0.187, 0.156, 0.121);
  part(m, 'ring', coat, 0, 0, 0.118, 0.165, 0.165, 0.13);
  bar(m, steel, 0, 0, 0.114, -0.143, 0.104, 0.261, 0.067);
  return m;
}
function connector(a: T.Object3D, p: T.Vector3, q: T.Vector3) {
  const v = q.clone().sub(p);
  a.position.lerpVectors(p, q, 0.5);
  a.scale.y = v.length() + 0.017;
  a.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
}
export class ClinicMotion {
  private display = group();
  private signal = group();
  private sensor = scope();
  private cord = group();
  private wiper = group();
  private wand = group();
  private air = group();
  private reward = group();
  constructor() {
    const { x, z } = piece(3, 'scale');
    this.display.position.set(x - 0.121, 1.877, z - 0.611);
    for (let i = 0; i < 3; i++) {
      for (const [a, b, horizontal] of bars) {
        part(
          this.display,
          'soft',
          green,
          (i - 1) * 0.295 + a! + (i === 2 ? 0.035 : 0),
          b!,
          0,
          horizontal ? 0.166 : 0.026,
          horizontal ? 0.026 : 0.149,
          0.016,
        );
      }
    }
    part(this.display, 'ball', green, 0.168, -0.151, 0, 0.051, 0.056, 0.031);
    const screen = piece(3, 'monitor');
    this.signal.position.set(screen.x - 0.11, 2.638, screen.z + 0.105);
    for (let j = 0; j < 93; j++)
      part(this.signal, 'soft', tint(0x81ff91, 0.672 + (0.439 * j) / 93), 0, 0, 0, 0.041, 0.013, 0.024);
    for (let j = 0; j < 56; j++)
      part(
        this.cord,
        'cylinder',
        j >= 36 ? steel : deep,
        0,
        0,
        0,
        j >= 36 ? 0.036 : 0.053,
        0.1,
        j >= 36 ? 0.036 : 0.053,
      );
    part(this.wiper, 'soft', 0x69c0b9, 0, 0, 0, 0.297, 0.176, 0.184, 0.076, 0.412);
    for (const s of sides)
      part(this.wiper, 'soft', coat, 0, s * 0.044, 0.102, 0.283, 0.027, 0.039, 0.037, 0.372);
    part(this.wand, 'soft', teal, 0, 0.046, 0, 0.129, 0.444, 0.133);
    part(this.wand, 'soft', coat, 0, 0.113, 0.046, 0.138, 0.047, 0.107);
    part(this.wand, 'cup', steel, 0, 0.239, 0, 0.229, 0.147, 0.219);
    part(this.wand, 'ball', 0xffef8b, 0, 0.331, 0, 0.184, 0.074, 0.185);
    for (let i = 0; i < 13; i++) part(this.air, 'ball', i % 3 ? coat : 0x9be5ed, 0, 0, 0, 0.07, 0.07, 0.07);
    bone(this.reward, 0, 0, 0, 0.386, 0xe29b38);
  }
  draw(c: Checkup | undefined, model: Character, vet: Character, time: number, items: Group[]) {
    const q = String(Math.round((c ? scaleReading(c) : 0) * 10)).padStart(3, '0');
    for (let i = 0; i < 21; i++) {
      const n = digits[Number(q[Math.floor(i / 7)])]!;
      this.display.children[i]!.visible = n.includes('abcdefg'[i % 7]!);
    }
    const phase = c?.stage === 'heart' ? pulsePosition(c) : time * 0.775;
    const at = (k: number) => trace((k / 43 - (phase % 1) + 1.479) % 1);
    for (const [k, p] of this.signal.children.entries()) {
      const v = at(k),
        w = at(k + 1);
      const y = (w - v) * 0.548;
      p.position.set((k - 46) * 0.031, (v + w) * 0.274, 0);
      p.scale.y = Math.hypot(0.031, y) + 0.022;
      p.rotation.z = Math.atan2(y, 0.031) - PI / 2;
    }
    items.push(this.display, this.signal);
    if (!c) return;
    const h = c.hit;
    if (c.stage === 'heart') {
      const st = this.sensor;
      st.position.copy(model.at('rib')!);
      st.position.z += 0.039 - (0.016 * Math.max(0, 0.27 - pulseDistance(c))) / 0.27;
      st.rotation.set(-0.164, -0.217, 0.118);
      const start = st.localToWorld(new T.Vector3(-0.143, 0.104, 0.262));
      const end = vet.at('rib')!;
      const grip = vet.at('otherHand')!;
      const hose = new T.CatmullRomCurve3([
        start,
        start.clone().add(new T.Vector3(-0.146, 0.017, 0.041)),
        start.clone().add(new T.Vector3(-0.551, -0.353, 0.13)),
        new T.Vector3(-0.873, 1.477, -0.51),
        grip,
        grip
          .clone()
          .lerp(end, 0.577)
          .add(new T.Vector3(-0.049, -0.057, 0)),
        end,
      ]);
      let prev = start;
      for (let k = 0; k < 32; k++) {
        const next = hose.getPoint((k + 1) / 32);
        connector(this.cord.children[k]!, prev, next);
        prev = next;
      }
      for (const side of sides) {
        const ear = vet.at(side === 1 ? 'rightEar' : 'leftEar')!;
        const tip = ear.clone().add(new T.Vector3(0.153 * side, 0, 0.033));
        const tube = new T.CatmullRomCurve3([
          end,
          end.clone().add(new T.Vector3(0.15 * side, 0.089, 0.056)),
          tip.clone().add(new T.Vector3(0, -0.207, 0.117)),
          tip,
          ear,
        ]);
        let p = end;
        for (let i = 0; i < 12; i++) {
          const next = tube.getPoint((i + 1) / 12);
          connector(this.cord.children[(side === 1 ? 32 : 44) + i]!, p, next);
          p = next;
        }
      }
      items.push(st, this.cord);
    } else if (h && (c.stage === 'ears' || c.stage === 'paws')) {
      const ears = c.stage === 'ears';
      const p = ears ? model.at(h.index ? 'rightEar' : 'leftEar')! : model.at(h.index ? 'paw' : 'otherPaw')!;
      const t = h.time / 0.623,
        s = h.index ? 1 : -1;
      const tool = ears ? this.wand : this.wiper;
      tool.position.copy(p);
      if (ears) {
        tool.position.add(
          new T.Vector3(s * (0.261 + 0.056 * cos(t * PI * 2)), -0.155, 0.197 + 0.147 * (1 - sin(t * PI))),
        );
        tool.rotation.set(-0.637, 0, s * 0.911 + 0.132 * sin(t * PI * 4));
      } else
        tool.position.add(new T.Vector3(s * 0.088 * sin(t * PI * 6), 0.108, 0.152 + 0.039 * cos(t * PI * 4)));
      tool.scale.setScalar(Math.min(1, sin(PI * t) * 2.113));
      this.air.position.copy(p);
      this.air.position.z += 0.193;
      for (const [i, n] of this.air.children.entries()) {
        const a = i * 2.347;
        n.position.set(0.416 * t * cos(a), 0.25 * t * (1.234 + sin(a)), 0.067 * cos(a));
        n.scale.setScalar(0.063 * sin(PI * t) * (0.72 + (i % 3) * 0.361));
      }
      items.push(tool, this.air);
    } else if (c.stage === 'done' && c.elapsed < 0.812) {
      const p = model.at('mouth')!;
      const f = c.elapsed / 0.812;
      this.reward.position.copy(p);
      this.reward.position.z += 0.796 * (1 - f);
      this.reward.position.y += 0.201 * sin(f * PI);
      this.reward.scale.setScalar(Math.min(1, (1 - f) * 7.47));
      this.reward.rotation.set(0.311, 0.31, 0.772 * cos(PI * f));
      items.push(this.reward);
    }
  }
}
