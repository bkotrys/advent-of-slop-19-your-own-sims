import { seeded } from '../town.ts';
import { type Group, shadow } from '../sculpt.ts';
import { Sprigs } from './sprigs.ts';
const tau = Math.PI * 2;
const { sin, cos } = Math;
type Rand = () => number;
const golden = 2.39996323;
const needles = [
  [0x1e6048, 0x297558, 0x26825d, 0x499846, 0x70ae48, 0x98c24e],
  [0x195849, 0x1b684f, 0x24785e, 0x379059, 0x68a753, 0x85b65c],
  [0x275f41, 0x39734b, 0x458147, 0x61953c, 0x79aa3d, 0x9ebd4d],
];
const fruit = [
  [0x498c42, 0x62a33f, 0x83b737, 0xa9d04e, 0xeb582b],
  [0x2d814d, 0x449448, 0x5eb846, 0x90cc4a, 0xff9632],
  [0x437a43, 0x719b36, 0x90b638, 0xacc94b, 0xffb239],
  [0xb36578, 0xd8798b, 0xff9f9e, 0xffc7b5, 0xffe6d1],
];
function root(s: Sprigs, h: number, r: Rand, spruce: boolean) {
  const wood = spruce ? 0x70412d : 0x995032;
  const lean = (r() - 0.5) * 0.24;
  s.rod(0, -0.074, 0, lean, 0.611, 0, 0.373, 0.241, wood, 0, 0.005, 11);
  s.rod(lean, 0.602, 0, 0, h, 0, 0.246, 0.063, wood, 0.005, 0.089, 10);
  for (let i = 0; i < 8; i++) {
    const a = i * golden,
      l = 0.433 + r() * 0.431;
    s.rod(cos(a) * l, 0.017, sin(a) * l, lean * 0.41, 0.18 + r() * 0.198, 0, 0.044, 0.194, wood, 0, 0, 6);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * golden;
    s.bud(cos(a) * 0.328, 0.062, sin(a) * 0.318, 0.245, 0.097, 0.192, 0x688343, 0.03, 0.151, 6, 3);
  }
}
function spruce(s: Sprigs, r: Rand) {
  const greens = needles[Math.floor(r() * 3)]!;
  const levels = 5 + Math.floor(r() * 2);
  const height = 0.913 + r() * 0.163;
  const width = 1.41 + r() * 0.33;
  root(s, 4.52 * height, r, true);
  for (let level = 0; level < levels; level++) {
    const t = level / (levels - 1);
    const y = (1.34 + t * 3.479) * height;
    const c = greens[Math.round(t * 5)]!;
    const reach = width * (1 - 0.706 * t);
    const offset = r() * tau;
    const branches = 12 - Math.round(t * 5);
    const points = branches * 3;
    const center = s.vertex(0, y + 1.328 * height, 0, c, (t + 0.66) * 0.324, 1.235);
    const bottom = s.vertex(0, y - 0.038, 0, c, (t + 0.3) * 0.286, 0.421, 0, -1, 0);
    for (let i = 0; i < points; i++) {
      const a = (i / points) * tau + offset;
      const dx = cos(a),
        dz = sin(a);
      const tip = i % 3 === 0;
      const h = y + (0.5 - r()) * 0.32 + (tip ? -0.252 : 0.069);
      const len = reach * (tip ? 0.922 + 0.211 * r() : 0.737 + 0.167 * r());
      const b = 0.364 + 0.19 * t + r() * 0.052;
      const shade = 0.91 + r() * 0.294;
      const n = s.vertex(
        dx * len * 0.491,
        y + 0.474 * height,
        dz * len * 0.491,
        c,
        b * 0.69,
        shade,
        dx,
        0.808,
        dz,
      );
      s.vertex(dx * len, h, dz * len, c, b, shade * 0.939, dx, 0.525, dz);
      s.vertex(dx * len * 0.836, h - 0.151, dz * len * 0.836, c, b * 0.96, shade * 0.536, dx, -0.626, dz);
      const k = bottom + 1 + ((i + 1) % points) * 3;
      s.face(center, k, n);
      s.quad(n, k, k + 1, n + 1);
      s.quad(n + 1, k + 1, k + 2, n + 2);
      s.face(n + 2, k + 2, bottom);
    }
    for (let i = 0; i < branches; i++) {
      const a = (i / branches) * tau + offset;
      for (let j = 0; j < 4; j++) {
        const d = a + (r() - 0.5) * 0.482;
        const l = reach * (0.52 + 0.246 * r());
        const x = cos(d) * l,
          z = sin(d) * l;
        const shade = greens[Math.min(5, Math.round(t * 5) + (j % 2))]!;
        s.leaf(
          x,
          y + 0.126 + 0.183 * r(),
          z,
          d + 0.1,
          reach * (0.407 + 0.164 * r()),
          -0.239 - 0.237 * r(),
          0.124 * reach,
          0.042,
          shade,
          0.264 + t * 0.23,
          0.696,
          0.945,
        );
      }
    }
  }
}
function tree(s: Sprigs, r: Rand, blossom: boolean) {
  const colors = fruit[blossom ? 3 : Math.floor(r() * 3)]!;
  root(s, 3, r, false);
  const tilt = r() * 0.26;
  for (let i = 0; i < 9; i++) {
    const a = i * golden + r() * 0.45;
    const d = i < 6 ? 1.071 + r() * 0.365 : i < 8 ? 0.63 : 0.093;
    const x = d * cos(a),
      z = d * sin(a);
    const y = i < 6 ? 2.945 + r() * 0.715 : 3.88 + r() * 0.616;
    const mid = 0.411 + r() * 0.173;
    const sway = 0.274 + tilt * 0.831;
    s.rod(0, 1.011 + 0.87 * r(), 0, x * mid, y - 0.763, z * mid, 0.171, 0.124, 0x78442f, 0, 0.17, 7);
    s.rod(x * mid, y - 0.763, z * mid, x, y, z, 0.135, 0.064, 0x8e5732, 0.17, sway, 7);
    const tone = colors[i < 6 ? i % 3 : 2]!;
    const span = 0.893 + 0.346 * r();
    s.bud(x, y, z, span, span * 0.912, span, tone, sway, 0.128, 11, 7);
    for (let j = 0; j < 4; j++) {
      const v = j * golden + a;
      const radius = 0.286 + r() * 0.383;
      const h = y + (0.46 - r()) * span;
      s.bud(
        x + 0.81 * span * cos(v),
        h,
        z + 0.81 * span * sin(v),
        radius,
        radius * 0.887,
        radius,
        colors[j % 3]!,
        sway,
        0.113,
        7,
        5,
        0.951,
      );
    }
    for (let j = 0; j < 66; j++) {
      const phase = j * golden + 0.267 * tilt;
      const u = r() * 1.753 - 0.714,
        l = Math.sqrt(Math.max(0, 1 - u * u));
      const dx = cos(phase),
        dz = sin(phase);
      const px = x + l * dx * span * 0.971,
        pz = z + l * dz * span * 0.971,
        py = y + u * span * 0.792;
      const shade = colors[Math.min(3, Math.max(0, Math.floor(r() * 3.41 + u * 0.863)))]!;
      const v = (0.146 + r() * 0.29) * span;
      s.leaf(
        px,
        py,
        pz,
        phase + (r() - 0.5),
        v * (0.655 + 0.36 * l),
        v * (u - 0.1),
        0.409 * v,
        0.144 * v,
        shade,
        sway,
        sway + 0.28,
        0.877 + 0.22 * u,
      );
      if (blossom && j % 6 === 0) {
        s.flower(px + 0.171 * dx, py, pz + 0.171 * dz, 0.156, 0.121, colors[4]!, phase, 5, false);
      } else if (!blossom && j % 21 === 0) {
        const fx = px + dx * 0.214,
          fz = pz + dz * 0.214;
        s.bud(fx, py - 0.135, fz, 0.112, 0.129, 0.125, colors[4]!, sway, 0.063, 8, 5);
        s.leaf(fx, py - 0.018, fz, phase + 0.764, 0.199, 0.048, 0.095, 0.073, 0x3e8245, sway, sway + 0.089);
      }
    }
  }
}
export function growTree(g: Group, fir: boolean, place: number) {
  const r = seeded(Math.abs(Math.floor(g.position.x * 78 + g.position.z * 47)) + 3);
  const size = 0.802 + r() * 0.331;
  g.scale.setScalar(size);
  const s = new Sprigs();
  if (fir) spruce(s, r);
  else tree(s, r, (place === 1 || place === 3 || place === 6 || place === 7) && r() < 0.658);
  g.add(s.mesh(true));
  shadow(g, 0, 0, 5.51, 5.22, 0.034);
}
