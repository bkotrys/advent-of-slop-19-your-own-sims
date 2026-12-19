import { T, bar, group, part, shadow, type Group } from '../sculpt.ts';
import { clamp } from '../atlas.ts';
import { dark, walnut, brass, ivory, paw, sides } from '../world/facade.ts';
import type { Character } from '../cast.ts';
import type { Parcels } from './inside.ts';
import { piece, counterY } from './layout.ts';
import { cherry, ocean, pepper, lilac, plush } from './supplies.ts';
import { shelves } from './orders.ts';

const { PI, sin } = Math;
const kraft = 0xd6934a,
  flax = 0xf5c587;
const center = piece(5, 'packing');
const base = counterY + 0.023;
const ease = (t: number) => t * t * (3 - 2 * t);
// Every product has a distinct silhouette in the basket and in the overhead
// view of the packing bench. The package tops all fit under both side flaps.
function product(i: number) {
  const g = group();
  if (i === 0) {
    part(g, 'soft', ocean, 0, 0.151, 0, 0.351, 0.243, 0.553);
    for (const s of sides) part(g, 'soft', pepper, 0, 0.113, 0.291 * s, 0.368, 0.067, 0.062);
    part(g, 'box', ivory, 0, 0.283, 0.213, 0.226, 0.018, 0.036);
    part(g, 'cylinder', ivory, 0, 0.274, -0.021, 0.239, 0.023, 0.239);
    paw(g, 0, 0.291, -0.021, 0.201, cherry).rotation.x = -PI / 2;
  } else if (i === 1) {
    part(g, 'cylinder', cherry, 0, 0.174, 0, 0.34, 0.291, 0.34);
    part(g, 'cylinder', flax, 0, 0.199, 0, 0.368, 0.145, 0.368);
    part(g, 'cylinder', walnut, 0, 0.317, 0, 0.369, 0.052, 0.369);
    part(g, 'cylinder', cherry, 0, 0.347, 0, 0.354, 0.03, 0.354);
    part(g, 'cylinder', ivory, 0, 0.364, 0, 0.285, 0.019, 0.285);
    paw(g, 0, 0.378, 0, 0.197, walnut).rotation.x = -PI / 2;
  } else if (i === 2) {
    for (let j = 0; j < 3; j++) {
      const y = 0.051 + j * 0.084,
        c = [ocean, lilac, cherry][j]!;
      part(g, 'ring', c, 0, y, 0, 0.396, 0.396, 0.695, PI / 2);
      part(g, 'soft', brass, 0.082 * (1 - j), y, 0.161, 0.125, 0.095, 0.075);
      part(g, 'soft', walnut, 0.082 * (1 - j), y, 0.191, 0.079, 0.065, 0.028);
    }
  } else if (i === 3) {
    plush(g, 0, 0.125, 0.251, 0.399, 0xce7f42).rotation.x = -PI * 0.421;
  } else {
    part(g, 'cylinder', 0x2d6575, 0, 0.073, 0, 0.409, 0.101, 0.409);
    part(g, 'cup', pepper, 0, 0.149, 0, 0.377, 0.146, 0.377);
    part(g, 'cylinder', ocean, 0, 0.221, 0, 0.339, 0.035, 0.339);
    part(g, 'ring', ivory, 0, 0.24, 0, 0.404, 0.404, 0.389, PI / 2);
    paw(g, 0, 0.242, 0, 0.197, ivory).rotation.x = -PI / 2;
  }
  return g;
}
export function carry() {
  const w = group();
  part(w, 'soft', walnut, 0, 0.029, 0, 1.357, 0.109, 0.74);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const y = 0.085 + 0.071 * i,
        c = i % 2 ? kraft : flax;
      part(w, 'soft', c, 0, y, s * (0.337 + y * 0.128), 1.284 + 0.33 * y, 0.071, 0.061);
      part(w, 'soft', c, s * (0.642 + y * 0.173), y, 0, 0.055, 0.071, 0.719 + y * 0.261);
    }
    for (let k = 0; k < 8; k++)
      bar(w, walnut, k * 0.177 - 0.618, 0, s * 0.341, k * 0.185 - 0.647, 0.33, s * 0.378, 0.029);
    part(w, 'soft', ocean, 0, 0.337, s * 0.367, 1.436, 0.081, 0.094);
    part(w, 'soft', ocean, s * 0.683, 0.337, 0, 0.077, 0.081, 0.768);
    bar(w, brass, s * 0.511, 0.343, -0.31, s * 0.511, 0.584, -0.061, 0.059);
    bar(w, brass, s * 0.511, 0.343, 0.31, s * 0.511, 0.584, 0.061, 0.059);
    bar(w, walnut, s * 0.511, 0.584, -0.157, s * 0.511, 0.584, 0.157, 0.088);
  }
  paw(w, 0, 0.166, 0.404, 0.255, ivory);
  return w;
}
export function holdBasket(crate: Group, keeper: Character, scale = 0.687) {
  const left = keeper.at('palm')!,
    right = keeper.at('otherHand')!;
  crate.position.set(
    (left.x + right.x) * 0.5,
    (left.y + right.y) * 0.5 - 0.302 * scale,
    (left.z + right.z) * 0.5,
  );
  crate.rotation.y = keeper.root.rotation.y;
  crate.scale.setScalar(scale);
}
function parcel() {
  const box = group();
  box.position.set(center.x, base, center.z);
  shadow(box, 0, 0.083, 2.067, 1.702, 0.009);
  part(box, 'box', 0xab602c, 0, 0.029, 0, 1.387, 0.05, 0.916);
  const hinge: Group[] = [];
  for (const sign of sides) {
    part(box, 'box', kraft, 0.671 * sign, 0.214, 0, 0.041, 0.404, 0.901);
    part(box, 'box', kraft, 0, 0.214, 0.452 * sign, 1.393, 0.404, 0.043);
    part(box, 'box', walnut, 0, 0.431, 0.453 * sign, 1.398, 0.024, 0.044);
    const p = group(box, 0.67 * sign, 0.432, 0);
    hinge.push(p);
    part(p, 'box', flax, -sign * 0.307, 0, 0, 0.625, 0.031, 0.865);
    part(p, 'box', kraft, -sign * 0.589, 0, 0, 0.066, 0.032, 0.87);
    for (let k = -3; k <= 3; k++)
      part(p, 'box', walnut, -0.048 * sign, -0.017, k * 0.11, 0.015, 0.006, 0.064);
    paw(p, -sign * 0.332, -0.022, 0, 0.282, 0xb9793c).rotation.x = PI / 2;
  }
  const lid = group(box, 0, 0.473, -0.448);
  hinge.push(lid);
  part(lid, 'box', kraft, 0, 0, 0.455, 1.401, 0.035, 0.925);
  for (const s of sides) part(lid, 'box', flax, s * 0.671, 0, 0.455, 0.049, 0.038, 0.922);
  part(lid, 'box', flax, 0, 0, 0.884, 1.39, 0.039, 0.083);
  for (let k = -5; k <= 5; k++) part(lid, 'box', walnut, k * 0.112, -0.023, 0.047, 0.067, 0.005, 0.014);
  const sticker = group(lid, 0, 0.021, 0.452);
  part(sticker, 'box', 0xfac865, 0, 0.003, 0, 0.207, 0.013, 0.917);
  part(sticker, 'box', 0xfac865, 0, -0.153, 0.465, 0.207, 0.341, 0.015);
  const label = group(sticker, -0.269, 0.018, 0.071, -0.06);
  part(label, 'soft', ivory, 0, 0, 0, 0.499, 0.024, 0.387);
  for (let k = 0; k < 8; k++)
    part(label, 'box', dark, -0.161 + k * 0.043, 0.013, 0.079, k % 3 ? 0.015 : 0.033, 0.005, 0.113);
  for (let k = 0; k < 3; k++)
    part(label, 'box', dark, -0.036 - k * 0.032, 0.013, -0.118 + 0.044 * k, 0.286 - k * 0.055, 0.006, 0.016);
  part(sticker, 'cylinder', cherry, 0.378, 0.02, -0.082, 0.388, 0.031, 0.388);
  paw(sticker, 0.378, 0.045, -0.082, 0.263, ivory).rotation.x = -PI / 2;
  return { box, hinge, sticker };
}
export class PackingProps {
  private crate = carry();
  private goods = shelves.map((_, i) => product(i));
  private packet = parcel();
  private pos = new T.Vector3();
  private dst = new T.Vector3();
  draw(c: Parcels, keeper: Character | undefined, items: Group[]) {
    const { box, hinge, sticker } = this.packet;
    const collecting = c.step === 'collect',
      sealed = c.step === 'sealed';
    const container = collecting ? this.crate : box;
    if (collecting && keeper) {
      holdBasket(this.crate, keeper);
    } else {
      for (const [i, p] of hinge.entries()) {
        const at = c.flaps.indexOf(i);
        const u =
          at === -1 ? 0 : sealed || at < c.flaps.length - 1 ? 1 : ease(clamp(1 - c.foldTime / 0.37, 0, 1));
        if (i === 2) p.rotation.x = -2.219 * (1 - u);
        else p.rotation.z = (i === 0 ? 1 : -1) * 2.717 * (1 - u);
      }
      sticker.visible = sealed;
      const t = sealed ? 1 - c.foldTime / 1.114 : 0;
      sticker.scale.setScalar(0.85 + 0.15 * ease(clamp(t * 5, 0, 1)) + 0.127 * sin(PI * Math.min(1, t * 5)));
      box.position.y = base + 0.088 * sin(PI * clamp((t - 0.186) / 0.513, 0, 1));
      box.rotation.y = -0.062 * sin(PI * clamp((t - 0.106) / 0.91, 0, 1));
    }
    items.push(container);
    container.updateMatrixWorld(true);
    for (const [i, p] of this.goods.entries()) {
      const moving = c.grab?.item === i;
      const k = moving ? c.basket.length : c.basket.indexOf(i);
      if (k < 0) continue;
      const x = (k - (c.order.length - 1) * 0.5) * (c.order.length === 2 ? 0.579 : 0.426);
      this.pos
        .set(x, collecting ? 0.188 : 0.046, 0.039 * cosineOffset(k))
        .applyMatrix4(container.matrixWorld);
      p.position.copy(this.pos);
      p.rotation.set(0, container.rotation.y + 0.107 * cosineOffset(k), 0);
      p.scale.setScalar(container.scale.x);
      if (moving) {
        const q = piece(5, shelves[i]!);
        const u = clamp(c.grab!.time / 0.342, 0, 1);
        this.dst.set(q.x, Math.min(q.h, 1.518), q.z + 0.341);
        p.position.lerp(this.dst, 1 - ease(u));
        p.position.y += 0.651 * sin(PI * u);
        p.rotation.z = 0.347 * sin(PI * u);
      }
      items.push(p);
    }
  }
}
function cosineOffset(k: number) {
  return Math.cos(k * 2.489 + 0.776);
}
