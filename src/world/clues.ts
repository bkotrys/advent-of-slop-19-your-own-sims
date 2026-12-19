import { T, group, part, type Group } from '../sculpt.ts';
import { type Life } from '../life.ts';
import { type Keepsake } from '../trail.ts';
import { clamp } from '../town.ts';
import { ivory, dark, brass, mint, scarlet, sides } from './facade.ts';
import { Joinery } from './joinery.ts';
import { District } from './district.ts';
import { hamper } from './outpost.ts';
import { Sprigs } from './sprigs.ts';
import type { Sight } from './visibility.ts';

const { PI, sin, cos } = Math;
const paper = 0xfffae3;
function invitation(g: Group, j: Joinery) {
  j.padded(0xf6c48f, 0, 0.032, 0, 0.791, 0.043, 0.522, 0.023, 0, 0);
  j.block(paper, 0, 0.055, 0, 0.768, 0.024, 0.512, 0);
  j.facet(0xe4c096, 0, [
    [-0.381, 0.068, -0.25],
    [0.381, 0.068, -0.25],
    [0, 0.068, 0.107],
  ]);
  j.facet(ivory, 0, [
    [-0.381, 0.072, -0.25],
    [0.381, 0.072, -0.25],
    [0, 0.072, 0.077],
  ]);
  part(g, 'cylinder', scarlet, 0, 0.079, 0.023, 0.174, 0.046, 0.169);
  part(g, 'cylinder', brass, 0, 0.103, 0.028, 0.074, 0.009, 0.067);
  for (const s of [-1, 0, 1])
    part(g, 'cylinder', brass, 0.036 * s, 0.103, -0.012 + 0.011 * Math.abs(s), 0.027, 0.009, 0.026);
}
function daisyPouch(g: Group, j: Joinery) {
  j.padded(mint, 0, 0.096, 0, 0.544, 0.146, 0.638, 0.059, 0.031, 4);
  j.block(ivory, 0, 0.157, 0.046, 0.485, 0.031, 0.436, 4);
  j.block(brass, 0, 0.176, -0.229, 0.537, 0.044, 0.048, 5);
  j.block(0x74ac53, 0, 0.174, 0.157, 0.021, 0.022, 0.228, 4);
  const v = new Sprigs();
  v.leaf(0.012, 0.193, 0.18, -0.393, 0.156, 0.016, 0.047, 0.021, 0x469552, 0.011, 0.036);
  v.flower(0, 0.177, -0.022, 0.042, 0.131, paper, -0.211, 8, false);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.399;
    v.leaf(0.41 * cos(a), 0.019, 0.37 * sin(a), a, 0.116, 0.063, 0.078, 0.033, ivory, 0.027, 0.077);
    part(g, 'ball', dark, 0.393 * sin(a), 0.052, 0.41 * cos(a), 0.054, 0.068, 0.09);
  }
  g.add(v.mesh());
}
function bib(j: Joinery) {
  j.padded(0x194979, 0, 0.063, 0, 0.773, 0.084, 0.586, 0.033, 0.021);
  j.block(paper, 0, 0.107, 0, 0.716, 0.036, 0.512, 4);
  for (const s of sides) {
    j.block(scarlet, 0, 0.128, 0.211 * s, 0.677, 0.022, 0.04, 4);
    j.block(brass, s * 0.287, 0.131, -0.138, 0.061, 0.024, 0.056, 5);
  }
  const blue = 0x203551;
  j.block(blue, -0.141, 0.135, 0, 0.061, 0.019, 0.283, 0);
  j.beam(blue, [-0.216, 0.135, -0.061], [-0.141, 0.135, -0.121], 0.019, 0.056, 0);
  j.block(blue, -0.141, 0.135, 0.117, 0.141, 0.02, 0.048, 0);
  j.block(blue, 0.176, 0.135, 0, 0.055, 0.021, 0.277, 0);
  j.block(blue, 0.054, 0.135, -0.064, 0.052, 0.021, 0.144, 0);
  for (const z of [-0.117, 0.005, 0.117]) j.block(blue, 0.114, 0.135, z, 0.153, 0.022, 0.048, 0);
}
function piece(g: Group, key: Keepsake) {
  const j = new Joinery();
  switch (key.kind) {
    case 'letter':
      invitation(g, j);
      break;
    case 'hamper':
      hamper(j, g);
      break;
    case 'seeds':
      daisyPouch(g, j);
      break;
    case 'number':
      bib(j);
      break;
  }
  j.finish(g);
  g.position.set(key.x, 0.037, key.z);
  g.rotation.y = key.kind === 'hamper' ? 0 : -0.341;
}
// All the story objects are part of the world. The position used for
// hit testing, the last sparkle and the direction of sniffing is identical.
export class Clues {
  private objects = new Map<Keepsake, District>();
  private active?: District;
  private scene: T.Scene;
  constructor(scene: T.Scene) {
    this.scene = scene;
  }
  draw(g: Life, sight: Sight) {
    if (this.active) this.active.root.visible = false;
    const obj = g.story?.find;
    if (!obj || !sight.covers(obj.x, 0.653, obj.z, 1.66, false)) return;
    let model = this.objects.get(obj);
    if (!model) {
      model = new District(this.scene);
      const root = group();
      piece(root, obj);
      model.update([root]);
      this.objects.set(obj, model);
    }
    this.active = model;
    model.root.visible = true;
    const j = g.s.task;
    const life = j?.started && j.act === 'hunt' ? j.time / j.duration : 0;
    const bounce = clamp((life - 0.527) / 0.473, 0, 1);
    model.root.position.y = sin(bounce * PI * 0.708) ** 2 * 1.13;
    model.show(sight);
  }
}
