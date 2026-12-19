import { biscuit } from '../hobbies/biscuit.ts';
import { T, part, bar, shadow, group, type Group } from '../sculpt.ts';
import { bone, ivory } from '../world/facade.ts';
import { approachBowl, foodDish } from '../home.ts';
import { type Actor, size } from '../life.ts';
import type { Character } from '../cast.ts';
import { clamp } from '../atlas.ts';
import { kibble } from '../world/petcare.ts';
import { groomingBrush, toy } from './supplies.ts';
import { type Foster } from './inside.ts';
import { sweeping } from './foster.ts';
const { sin, cos, PI } = Math;
function leaf(c: number) {
  const g = group();
  part(g, 'ball', c, 0, 0.014, 0, 0.183, 0.043, 0.298);
  bar(g, 0x85482a, 0, 0.033, -0.136, 0, 0.031, 0.216, 0.016);
  for (const side of [-1, 1])
    for (let n = 0; n < 3; n++)
      bar(g, 0xffd57f, 0, 0.034, -0.006 + n * 0.039, side * 0.075, 0.029, -0.081 + n * 0.052, 0.009);
  return g;
}
function meal() {
  const g = group();
  shadow(g, 0, 0, 1.279, 1.031, 0.002);
  part(g, 'cup', 0xba4c32, 0, 0.095, 0, 0.816, 0.155, 0.816, PI);
  part(g, 'ring', 0xf3bd59, 0, 0.055, 0, 0.854, 0.854, 0.619, PI / 2);
  part(g, 'cup', ivory, 0, 0.168, 0, 0.657, 0.073, 0.657);
  part(g, 'ring', 0xe55c42, 0, 0.217, 0, 0.761, 0.761, 0.832, PI / 2);
  part(g, 'cylinder', 0xca8d53, 0, 0.199, 0, 0.604, 0.019, 0.604);
  bone(g, 0, 0.107, 0.391, 0.261, ivory);
  return g;
}
export class CareProps {
  private brush = groomingBrush();
  private leaves = [leaf(0xcc4837), leaf(0xf8a12c), leaf(0xadcc58)];
  private hair = group();
  private bowl = meal();
  private meal = kibble();
  private stream = group();
  private scoop = group();
  private biscuit?: { code: number; model: Group };
  private toys = [toy(0), toy(1), toy(2)];
  private shade = group();
  private trail = group();
  private launch = new T.Vector3();
  constructor() {
    for (let i = 0; i < 17; i++) {
      part(this.hair, 'ball', i % 3 ? ivory : 0xffe379, 0, 0, 0, 0.074, 0.072, 0.062);
      part(this.stream, 'bud', i % 3 ? 0xaa5824 : 0xeea649, 0, 0, 0, 0.086, 0.073, 0.076);
    }
    part(this.scoop, 'cup', 0x328c83, 0, 0.013, 0, 0.489, 0.452, 0.489);
    part(this.scoop, 'ring', 0x96dac2, 0, 0.243, 0, 0.512, 0.512, 0.537, PI / 2);
    part(this.scoop, 'cylinder', 0xbf7230, 0, 0.238, 0, 0.44, 0.038, 0.44);
    bar(this.scoop, 0x2d8076, 0, -0.076, 0.206, 0, 0.376, 0.56, 0.091);
    bone(this.scoop, 0, 0, 0.226, 0.214, ivory, 0.13);
    shadow(this.shade, 0, 0, 0.854, 0.854);
    for (let i = 0; i < 11; i++)
      part(this.trail, 'ball', i % 2 ? 0xffef99 : 0xfff9da, 0, 0, 0, 0.146, 0.119, 0.133);
  }
  draw(c: Foster, a: Actor, pup: Character, keeper: Character | undefined, t: number, items: Group[]) {
    if (c.stage === 'brush') {
      const scale = pup.root.scale.x;
      for (const [k, v] of this.leaves.entries()) {
        const p = pup.at(sweeping[k]!)!;
        if (!c.cleaned.includes(k)) {
          v.position.copy(p);
          v.position.y += (k ? 0.067 : 0.138) * scale;
          v.position.z += k ? 0.068 : 0.001;
          v.scale.setScalar(0.869 * scale);
          v.rotation.set(0.277 + 0.035 * sin(t * 3), k * 1.871 - 0.717, 0.305);
          items.push(v);
        }
        if (c.sweep?.spot === k) {
          const u = c.sweep.time / 0.48;
          const b = this.brush;
          b.position.copy(p);
          b.position.y += (k ? 0.199 : 0.291) * scale;
          b.position.x += scale * (0.288 - 0.671 * u);
          b.position.z += 0.141;
          b.rotation.set(0.425, -0.662 + 0.266 * cos(u * PI), 0.161 * sin(PI * u));
          b.scale.setScalar(1.331 * scale * Math.min(1, sin(u * PI) * 3.261));
          this.hair.position.copy(p);
          for (const [i, n] of this.hair.children.entries()) {
            n.position.set(
              (0.081 + 0.317 * u) * sin(i * 2.39),
              u * (0.254 + 0.026 * i),
              0.202 + (0.106 + 0.162 * u) * cos(i * 2.39),
            );
            n.rotation.z = i * 1.22;
            n.scale.set(0.041, 0.114, 0.032).multiplyScalar(sin(u * PI));
          }
          items.push(b, this.hair);
        }
      }
    }
    if (c.stage === 'feed' || c.stage === 'eat') {
      const d = approachBowl(a.portrait, size(a)).z - foodDish.z;
      const x = a.x + d * sin(a.yaw),
        z = a.z + d * cos(a.yaw);
      this.bowl.position.set(x, 0.104, z);
      this.bowl.rotation.y = -0.217;
      const fill =
        clamp(c.meter * 1.381, 0, 1) * clamp(c.stage === 'eat' ? 1.481 - c.elapsed * 0.67 : 1, 0, 1);
      this.meal.position.set(x, 0.248 + 0.068 * fill, z);
      this.meal.scale.set(1, fill * 1.081, 1);
      this.meal.children.forEach((v, i) => {
        v.visible = i < 2 + fill * 41;
      });
      items.push(this.bowl);
      if (fill > 0.04) items.push(this.meal);
      if (c.donation && fill > 0.119) {
        const { shape, recipe } = c.donation;
        const code = recipe * 3 + shape;
        if (!this.biscuit || this.biscuit.code !== code)
          this.biscuit = { model: biscuit(shape, recipe, false), code };
        const v = this.biscuit.model;
        v.position.set(x, 0.26 + 0.168 * fill, z);
        v.scale.setScalar(0.534 * fill);
        v.rotation.y = 0.861;
        items.push(v);
      }
      if (c.stage === 'feed') {
        this.scoop.position.set(x + 0.505, 1.263 + 0.067 * sin(4 * t), z + 0.033);
        this.scoop.rotation.set(0.118, -0.834, c.pouring ? 1.792 + 0.094 * cos(9 * t) : 0.433);
        items.push(this.scoop);
        if (c.pouring) {
          for (const [k, n] of this.stream.children.entries()) {
            const u = (t * 2.13 + k * 0.061) % 1;
            n.position.set(
              x + 0.278 - 0.258 * u + 0.107 * u * cos(k * 8),
              1.116 - 0.802 * u * u,
              z + 0.139 * sin(k * 2.781),
            );
            n.rotation.y = k * 2;
          }
          items.push(this.stream);
        }
      }
    }
    if ((c.stage === 'return' || c.stage === 'play') && keeper && c.toy >= 0) {
      const u = this.toys[c.toy]!;
      const f = c.flight;
      const hand = keeper.at('palm')!;
      const rot = c.toy === 2 ? -PI * 0.5 : 0.102;
      u.scale.setScalar(!f || f.picked ? 1 : 1.381);
      if (!f || f.time < 0.431) {
        this.launch.copy(hand);
        u.position.copy(hand);
        u.rotation.set(rot, 0.51, 0.144);
      } else if (f.picked && a.carrying) {
        const p = pup.at('mouth')!;
        u.position.set(p.x + 0.04 * sin(a.yaw), p.y, p.z + 0.044 * cos(a.yaw));
        u.rotation.set(rot, a.yaw, 0.122);
      } else if (f.picked) {
        u.position.set(-3.884, 0.267, 0.378);
        u.rotation.set(rot, 0.179, 0.006);
      } else {
        const p = clamp((f.time - 0.431) / 0.698, 0, 1);
        if (this.launch.lengthSq() < 0.1) this.launch.set(f.from.x, 1.715, f.from.z);
        u.position.set(
          this.launch.x * (1 - p) + f.to.x * p,
          0.253 * p +
            this.launch.y * (1 - p) +
            1.332 * 4 * p * (1 - p) +
            0.132 * sin(clamp((f.time - 1.128) / 0.221, 0, 1) * PI),
          this.launch.z * (1 - p) + f.to.z * p,
        );
        u.rotation.set(
          rot + (c.toy === 1 ? 0.286 * sin(p * PI) : p * PI * 2),
          3.7 * PI * p,
          0.147 * sin(p * PI),
        );
        if (p < 1) {
          for (const [k, n] of this.trail.children.entries()) {
            const t = p - 0.019 * (k + 1);
            n.visible = t > 0;
            n.scale.setScalar(0.119 * (1 - k / 11));
            n.position.set(
              this.launch.x * (1 - t) + f.to.x * t,
              0.253 * t + this.launch.y * (1 - t) + 5.328 * t * (1 - t),
              this.launch.z * (1 - t) + f.to.z * t,
            );
          }
          items.push(this.trail);
        }
      }
      this.shade.position.set(u.position.x, 0.112, u.position.z);
      this.shade.scale.setScalar(clamp(1.12 - 0.184 * u.position.y, 0.47, 1));
      items.push(u, this.shade);
    }
  }
}
