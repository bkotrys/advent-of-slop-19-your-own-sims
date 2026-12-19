import { T, part, group, bar, type Group } from '../sculpt.ts';
import { Joinery, tint } from '../world/joinery.ts';
import { ivory, brass, walnut, paw, bone, sides, heart } from '../world/facade.ts';
import { shirt } from '../town.ts';
import { linen, rug, sand } from './shell.ts';
import { cabinetry, cupboard, jar, register } from './fittings.ts';
import { piece, counterY } from './layout.ts';
import { cherry, ocean, lilac, pepper, plush, wicker, ration, toy } from './supplies.ts';

const { PI, sin, cos } = Math;
const berry = 0x774664,
  mulberry = 0x583857,
  pink = 0xe68083,
  ink = 0x24423f;
function shelf(g: Group, j: Joinery, name: string) {
  const { x, z, w, d, h } = piece(5, name);
  const dogFood = name === 'food',
    wear = name === 'gear';
  const paint = wear ? 0x705179 : dogFood ? 0x308177 : 0xb35843;
  cupboard(j, x, z, w, d - 0.169, h, paint, 3);
  j.padded(tint(paint, 0.742), x, h + 0.122, z, w + 0.14, 0.191, d + 0.024, 0.092, 0, 1);
  j.padded(sand, x, h + 0.19, z, w + 0.136, 0.087, d + 0.081, 0.042, 0, 1);
  j.padded(paint, x, h + 0.486, z + 0.023, w * 0.681, 0.697, 0.236, 0.127, 0.006, 1);
  j.padded(ivory, x, h + 0.486, z + 0.161, w * 0.621, 0.54, 0.088, 0.176, 0.003, 1);
  if (dogFood) bone(g, x, h + 0.519, z + 0.247, 0.844, paint);
  else if (wear) paw(g, x, h + 0.529, z + 0.261, 0.514, paint);
  else heart(g, x, h + 0.501, z + 0.285, 0.487, paint);
  for (const side of sides) {
    for (let i = 0; i < 3; i++)
      part(g, 'ball', brass, x + side * (0.511 + 0.134 * i), h + 0.49, z + 0.216, 0.063, 0.071, 0.061);
    for (let k = 0; k < 2; k++) {
      const p = toy((k + 1) % 3);
      p.rotation.set(-PI / 2, -0.12, 0.243);
      g.add(p);
      p.position.set(x + side * 1.467, h + 0.292 + 0.137 * k, z + (k - 0.5) * 0.454);
    }
  }
  for (let row = 0; row < 3; row++) {
    const y = 0.238 + ((h - 0.24) * row) / 3;
    const f = z + d * 0.5 - 0.103;
    const count = dogFood ? 5 : 6;
    for (let k = 0; k < count; k++) {
      const a = x + ((k + 0.5 - count * 0.5) * (w - 0.378)) / count;
      const c = [ocean, cherry, lilac, pepper, 0xe89c41, 0xa94e68][(k + row) % 6]!;
      if (dogFood) {
        for (let m = 0; m < 2; m++) ration(g, j, a, y, f - 0.329 - m * 0.491, 0.797, c);
      } else if (wear) {
        const q = group(g, a, y + 0.577, f - 0.19);
        part(q, 'ball', 0xc18a45, 0, 0.131, 0, 0.143, 0.121, 0.121);
        part(q, 'cylinder', brass, 0, 0.137, -0.308, 0.061, 0.699, 0.061, PI / 2);
        part(q, 'ring', shirt[(k + row * 2) % 6]!, 0, -0.116, 0, 0.386, 0.539, 1.173);
        part(q, 'soft', c, 0, -0.34, 0.067, 0.199, 0.073, 0.102);
        part(q, 'cylinder', brass, 0, -0.422, 0.089, 0.129, 0.054, 0.129, PI / 2);
        paw(q, 0, -0.412, 0.124, 0.084, walnut);
      } else {
        jar(g, j, a, y, f - 0.354, 0.217, 0.624 + 0.073 * (k % 2), c);
        if (k % 2 === 0) jar(g, j, a, y, f - 0.91, 0.213, 0.731, c);
      }
      const bx = a - 0.056;
      j.block(linen, bx, y - 0.041, f + 0.062, 0.321, 0.118, 0.027);
      j.block(ink, bx - 0.012, y - 0.037, f + 0.083, 0.179, 0.023, 0.009);
    }
  }
}
function island(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(5, 'stand');
  rug(g, x - 0.083, z + 0.044, 3.985, 2.658, 0xbd7d88, linen);
  cabinetry(g, j, x, z, w, d, 0.975, lilac, ivory, 3);
  j.padded(berry, x, 1.123, z - 0.404, w - 0.26, 0.336, 0.601, 0.06, 0, 1);
  for (let row = 0; row < 2; row++)
    for (let k = 0; k < 4; k++) {
      const a = x + (k - 1.5) * 0.642,
        y = row ? 1.287 : 0.973,
        b = z + 0.343 - 0.728 * row;
      const c = shirt[(k + row * 2) % shirt.length]!;
      part(g, 'cup', c, a, y + 0.109, b, 0.582, 0.237, 0.587, PI);
      part(g, 'ring', ivory, a, y + 0.225, b, 0.481, 0.481, 0.461, PI / 2);
      part(g, 'cylinder', tint(c, 0.474), a, y + 0.218, b, 0.386, 0.029, 0.386);
      paw(g, a, y + 0.123, b + 0.267, 0.156, ivory);
    }
  const rack = piece(5, 'toys');
  cabinetry(g, j, rack.x, rack.z, rack.w, rack.d, 1.098, 0x45837a, sand, 4);
  for (let k = 0; k < 3; k++) {
    const x = rack.x + (k - 1) * 0.753;
    plush(
      g,
      x,
      1.09,
      rack.z - 0.217,
      0.711,
      [0xe7be74, 0xfeeee4, 0x9d5736][k]!,
      k === 2 ? 0.328 : -0.061,
      k === 1,
    );
    const p = toy(k);
    g.add(p);
    p.position.set(x, 1.239, rack.z + 0.491);
    p.rotation.set(-0.743, 0.117, 0.273);
  }
}
function counters(g: Group, j: Joinery) {
  const { x, z, w, d } = piece(5, 'packing');
  cabinetry(g, j, x, z, w, d, counterY, berry, linen, 4);
  j.block(pepper, x, counterY + 0.007, z, 2.372, 0.021, d - 0.067, 4);
  for (const s of sides) {
    part(g, 'cylinder', ink, x + s * 1.353, counterY + 0.131, z, 0.243, 0.243, 0.243);
    part(g, 'cylinder', s === 1 ? lilac : cherry, x + s * 1.353, counterY + 0.223, z, 0.259, 0.214, 0.259);
    part(g, 'ball', ivory, x + s * 1.353, counterY + 0.331, z, 0.143, 0.064, 0.136);
  }
  for (let k = 0; k < 25; k++)
    j.block(linen, x + (k - 12) * 0.087, counterY + 0.019, z + 0.513, 0.016, 0.006, k % 5 ? 0.048 : 0.081);
  j.padded(sand, x, 0.629, z + 0.622, 1.107, 0.534, 0.097, 0.171, 0, 1);
  for (const s of sides) {
    j.block(berry, x + s * 0.234, 0.626, z + 0.681, 0.064, 0.443, 0.031);
    j.block(berry, x, 0.626 + s * 0.177, z + 0.682, 0.694, 0.042, 0.034);
  }
  heart(g, x, 0.628, z + 0.709, 0.304, berry);
  const a = piece(5, 'checkout');
  cabinetry(g, j, a.x, a.z, a.w, a.d, 1.314, 0x356d62, sand, 5);
  register(g, j, a.x, 1.326, a.z - 0.096, -0.291);
  for (let k = 0; k < 3; k++)
    jar(
      g,
      j,
      a.x - 0.792 - 0.371 * k,
      1.317,
      a.z - 0.084,
      0.169,
      0.418 + k * 0.105,
      [cherry, lilac, pepper][k]!,
    );
  wicker(g, j, a.x + 1.193, 1.32, a.z, 0.763, 0xda8b51);
  plush(g, a.x + 1.184, 1.83, a.z, 0.468, ivory, -0.264);
}
export const glass = { x: 6.193, z: -0.771, y: 1.689, w: 3.214, h: 2.883 };
function fitting(g: Group, j: Joinery) {
  const { x, z, y, w, h } = glass;
  const pitch = -PI / 2;
  const a = group(g, x, y, z, pitch);
  rug(g, 4.118, -1.092, 3.226, 3.728, 0x907095, 0xf6d68d);
  j.place(x, y, z, pitch, () => {
    j.padded(berry, 0, 0, -0.192, w + 0.334, h + 0.354, 0.289, 0.134, 0, 1);
    j.padded(brass, 0, 0, -0.077, w + 0.219, h + 0.226, 0.148, 0.072, 0, 5);
    j.block(0x88b6b5, 0, 0, -0.014, w + 0.021, h + 0.018, 0.016, 3);
    for (const s of sides) {
      j.block(mulberry, s * (w * 0.5 - 0.124), -y + 0.154, -0.389, 0.269, 0.183, 1.004);
      j.block(walnut, s * (w * 0.5 - 0.119), -0.611, -0.497, 0.158, 1.881, 0.124);
      j.block(brass, s * (w * 0.5 + 0.106), 0, 0, 0.091, h + 0.261, 0.063, 5);
      j.block(brass, 0, s * (h * 0.5 + 0.083), 0, w + 0.238, 0.108, 0.073, 5);
      for (let k = 0; k < 8; k++) {
        const py = (k - 3.5) * 0.372;
        part(a, 'ball', 0xfff7cb, s * (w * 0.5 + 0.102), py, 0.078, 0.147, 0.147, 0.128);
      }
    }
    j.arch(berry, 0, h * 0.5 + 0.164, -0.083, w * 0.5 + 0.186, 0.492, 0.129, 0.221);
    j.padded(pink, 0, h * 0.5 + 0.31, -0.029, 1.817, 0.496, 0.181, 0.074, 0, 4);
  });
  for (const s of sides) heart(a, s * 0.592, h * 0.5 + 0.319, 0.112, 0.197, linen);
  paw(a, 0, h * 0.5 + 0.351, 0.101, 0.423, ivory);
}
export function boutique(g: Group) {
  const j = new Joinery();
  for (const n of ['food', 'snack', 'gear']) shelf(g, j, n);
  fitting(g, j);
  for (let k = 0; k < 22; k++) {
    const x = (k - 10.5) * 0.668;
    bar(g, walnut, x, 4.566, -5.192, x, 4.143 - 0.143 * sin(k), -4.992, 0.027);
    part(g, 'ball', k % 2 ? brass : ivory, x, 4.105 - 0.143 * sin(k), -4.968, 0.168, 0.201, 0.172);
  }
  j.finish(g);
}

export function salesFloor() {
  const g = group(),
    j = new Joinery();
  island(g, j);
  counters(g, j);
  j.finish(g);
  return g;
}

// The mirror is a second orthographic view of the same animated scene.
// A shear projects each point toward the glass along the reflected viewing
// direction. This keeps the direct and reflected paws touching the same rug.
export class LookingGlass {
  private target = new T.WebGLRenderTarget(552, 504, { depthBuffer: true });
  private camera = new T.OrthographicCamera(-glass.w / 2, glass.w / 2, glass.h / 2, -glass.h / 2, 0.048, 34);
  private material = new T.MeshBasicMaterial({ map: this.target.texture, color: 0xe9f9ff });
  private pane = new T.Mesh(new T.PlaneGeometry(glass.w, glass.h), this.material);
  private shear = new T.Matrix4();
  constructor(scene: T.Scene) {
    this.target.texture.repeat.set(-1, 1);
    this.target.texture.offset.x = 1;
    this.camera.position.set(glass.x, glass.y, glass.z);
    this.camera.lookAt(glass.x - 7, glass.y, glass.z);
    this.pane.rotation.y = -PI / 2;
    this.pane.position.copy(glass);
    this.pane.visible = false;
    scene.add(this.pane);
  }
  render(renderer: T.WebGLRenderer, scene: T.Scene, angle: number, pitch: number, active: boolean) {
    this.pane.visible = false;
    if (!active || angle > -0.422) return;
    const dx = -sin(angle);
    this.shear.set(1, 0, cos(angle) / dx, 0, 0, 1, -Math.tan(pitch) / dx, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    this.camera.updateProjectionMatrix();
    this.camera.projectionMatrix.multiply(this.shear);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    const old = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(old);
    this.pane.visible = true;
  }
  dispose() {
    this.target.dispose();
    this.pane.geometry.dispose();
    this.material.dispose();
    this.pane.removeFromParent();
  }
}
