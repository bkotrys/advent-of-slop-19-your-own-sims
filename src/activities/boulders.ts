import type { Character } from '../cast.ts';
import { type Event, type Viewpoint } from './course.ts';
import { bar, group, part, shadow, type Group } from '../sculpt.ts';
import { clamp } from '../atlas.ts';
import { ivory, brass, dark, sides, paw } from '../world/facade.ts';
import { type Brook, stone, frogAt, mid, leapU, lastStone, splashU } from './brook.ts';

const { PI, sin, cos } = Math;
const platform = 0.331;
const lime = 0x8ac738,
  boil = 0xfcfb81,
  pond = 0x307b6f;
export function brookCamera(e: Event, m: Brook, aspect: number): Viewpoint {
  const y = e.player.z;
  const wide = aspect > 1.187;
  const closer = clamp((m.index - 5) / 2, 0, 1);
  return {
    x: mid,
    z: Math.max(-68.203, y - (wide ? 1.736 : 1.881)),
    eye: 1.098 + closer * 0.015,
    yaw: 0,
    h: Math.max(innerHeight < 564 ? 10.866 : 9.128, 6.804 / aspect),
    elevation: (wide ? 0.701 : 0.839) - 0.339 * closer,
  };
}
function island(n: number, k: number) {
  const g = group(),
    q = stone(n, k);
  g.position.set(q.x, 0, q.z);
  const light = (k + n) % 2;
  for (let j = 0; j < 3; j++) {
    const c = j === 0 ? 0x515e5b : j === 1 ? (light ? 0x858681 : 0x757b70) : light ? 0xe0c586 : 0xd9bf84;
    part(
      g,
      'cylinder',
      c,
      0,
      0.101 + 0.091 * j,
      0,
      1.751 - j * 0.084,
      0.206 - 0.047 * j,
      1.997 - j * 0.087,
      0,
      0.078 * sin(n * k + 1),
    );
  }
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.39 + n * 4.116;
    const f = 0.076 + 0.051 * cos(angle * 8);
    part(
      g,
      'ball',
      i % 2 ? 0x859e38 : 0x678639,
      0.742 * sin(angle),
      0.316,
      0.79 * cos(angle),
      f * 2.813,
      f * 0.607,
      f * 1.621,
      0.18,
      angle,
    );
    const p = 0.761 * cos(angle);
    part(g, 'ball', 0xe8feff, 0.936 * sin(angle), 0.142, 0.268 + p, 0.076, 0.064, 0.133, 0.16, angle);
  }
  if (!n) paw(g, 0, 0.349, 0.116, 0.646, ivory).rotation.x = -PI / 2;
  return g;
}
function frog() {
  const g = group();
  shadow(g, 0, 0, 1.04, 0.956, 0.014);
  part(g, 'ball', lime, 0, 0.203, -0.073, 0.747, 0.437, 0.647);
  part(g, 'ball', 0xffefa2, 0, 0.217, 0.092, 0.62, 0.39, 0.455);
  part(g, 'ball', lime, 0, 0.441, 0.093, 0.891, 0.465, 0.658);
  part(g, 'ball', 0xffdc86, 0, 0.346, 0.296, 0.591, 0.204, 0.243);
  for (const s of sides) {
    part(g, 'ball', 0x659927, s * 0.36, 0.176, -0.081, 0.317, 0.252, 0.468, 0.268, 0.917 * s, 0.217 * s);
    part(g, 'ball', lime, s * 0.367, 0.061, 0.14, 0.316, 0.122, 0.256);
    part(g, 'ball', lime, s * 0.236, 0.612, 0.187, 0.325, 0.322, 0.281);
    part(g, 'ball', ivory, s * 0.236, 0.628, 0.284, 0.272, 0.272, 0.217);
    part(g, 'ball', dark, s * 0.236, 0.63, 0.343, 0.193, 0.219, 0.182);
    part(g, 'ball', 0xffffff, s * 0.236 - 0.043, 0.684, 0.413, 0.076, 0.078, 0.073);
    part(g, 'ball', 0xf59165, s * 0.29, 0.466, 0.351, 0.127, 0.089, 0.056);
    bar(g, pond, 0, 0.412, 0.427, 0.123 * s, 0.435, 0.409, 0.022);
    bar(g, lime, s * 0.182, 0.315, 0.171, s * 0.131, 0.102, 0.382, 0.121);
    part(g, 'ball', 0xc4e735, s * 0.136, 0.088, 0.383, 0.198, 0.087, 0.164);
  }
  return g;
}
function firefly() {
  const g = group();
  part(g, 'ball', 0xff870f, 0, 0.009, 0, 0.365, 0.458, 0.37);
  part(g, 'ball', boil, 0, -0.045, 0.074, 0.376, 0.371, 0.36);
  part(g, 'ball', dark, 0, 0.203, 0, 0.307, 0.281, 0.306);
  for (const s of sides) {
    bar(g, dark, 0.061 * s, 0.256, 0, 0.149 * s, 0.379, 0.008, 0.023);
    part(g, 'ball', brass, s * 0.154, 0.397, 0.007, 0.077, 0.081, 0.067);
    part(g, 'ball', ivory, 0.062 * s, 0.214, 0.135, 0.071, 0.089, 0.054);
    part(g, 'ball', 0xfff9cd, s * 0.286, 0.129, 0, 0.361, 0.237, 0.074, 0, 0, 0.542 * s);
  }
  for (let k = 0; k < 8; k++) {
    const q = group(g);
    q.rotation.z = (k * PI) / 4;
    part(q, 'soft', k % 2 ? brass : boil, 0, 0.567, 0, 0.049, 0.142, 0.054);
  }
  return g;
}
function foam() {
  const g = group();
  for (let k = 0; k < 38; k++) part(g, 'ball', k % 3 ? 0xfffcf4 : 0x7be6ff, 0, 0, 0, 0.1, 0.1, 0.1);
  return g;
}
export class StreamProps {
  private stones = Array.from({ length: 8 }, (_, n) => [island(n, 0), island(n, 1)]);
  private creature = frog();
  private glows = Array.from({ length: 7 }, () => firefly());
  private ripples = foam();
  private ring = group();
  private markers = [group(), group()];
  private foot = 0.089;
  constructor() {
    part(this.ring, 'ring', 0xf5ffff, 0, 0.136, 0, 1, 1, 0.511, PI / 2);
    for (const g of this.markers) part(g, 'ring', 0xfafde0, 0, 0.353, 0, 1.798, 1.859, 0.31, PI / 2);
  }
  draw(e: Event, m: Brook, dog: Character, t: number, items: Group[]) {
    const a = e.player,
      n = m.index,
      jump = leapU(m);
    for (const [i, pair] of this.stones.entries()) {
      if (Math.abs(i - n) > 6) continue;
      items.push(pair[0]!);
      if (i) items.push(pair[1]!);
      if (i <= n || !i) continue;
      const light = this.glows[i - 1]!,
        p = stone(i, m.pads[i - 1]!);
      const next = i === n + 1;
      light.position.set(p.x + 0.034 * sin(t * 5 + i), 0.988 + 0.065 * sin(t * 3 + i), p.z - 0.144);
      light.rotation.set(-0.429, 0.163 * sin(t * 3), 0.15 * cos(t * 2.42));
      light.scale.setScalar(next ? 0.84 : 0.522);
      items.push(light);
      if (next)
        for (const [k, g] of this.markers.entries()) {
          const pos = stone(i, k);
          g.position.set(pos.x, 0, pos.z);
          g.scale.setScalar(0.955 + 0.033 * sin(t * 3));
          items.push(g);
        }
    }
    const frogState = frogAt(m);
    if (n < lastStone && (m.step === 'choose' || m.step === 'jump')) {
      const x = stone(n + 1, 0).x + 2.142 * frogState.x;
      const fly = m.startle ? jump : 0;
      const z = stone(n + 1, 0).z;
      this.creature.position.set(
        x + (x > mid ? 1 : -1) * 1.111 * fly,
        platform + 0.017 + 1.009 * frogState.air + 3.967 * fly * (1 - fly) - 0.389 * fly,
        z + 0.268 - 0.95 * fly,
      );
      this.creature.rotation.y = (frogState.side ? -1 : 1) * frogState.air + 0.119 * sin(t * 2.621);
      this.creature.scale.set(1, 1 + 0.046 * cos(t * 7), 1);
      items.push(this.creature);
    }
    const damp = splashU(m),
      u = m.step === 'splash' ? clamp(m.fall / 0.943, 0, 1) : 0;
    const floor =
      m.step === 'jump' && m.startle
        ? platform * (1 - jump)
        : m.step === 'splash'
          ? 0.016 + u * platform
          : platform - 0.055;
    const air =
      jump * (1 - jump) * 4.447 +
      (m.step === 'splash' ? 0.34 * Math.sin(PI * clamp((u - 0.35) / 0.534, 0, 1)) : 0);
    this.foot = 0.09 + floor;
    dog.pose(t, air, n < lastStone ? { ...stone(n + 1, m.pads[n]!), y: 0.891 } : undefined);
    dog.root.position.y += floor - 0.376 * damp;
    if (damp > 0) {
      this.ripples.position.set(a.x, 0.084, a.z);
      for (const [k, b] of this.ripples.children.entries()) {
        const phi = k * 2.399,
          w = 0.411 + 0.492 * sin(k * 2.611);
        const progress = clamp(u * 1.731 - 0.267 * w, 0, 1);
        const p = 0.585 + progress * (0.841 + w * 0.219);
        b.position.set(sin(phi) * p, 0.14 + 4 * progress * (1 - progress) * (0.596 + w * 0.88), cos(phi) * p);
        b.scale.set(0.107, 0.176, 0.107).multiplyScalar(Math.sin(PI * progress));
      }
      this.ring.position.set(a.x, 0, a.z);
      const wide = 1.392 + u * 1.497;
      this.ring.scale.set(wide, damp, wide);
      items.push(this.ring, this.ripples);
    }
    return this.foot;
  }
}
