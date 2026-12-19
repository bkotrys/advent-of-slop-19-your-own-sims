import type { Character } from '../cast.ts';
import { group, part, bar, shadow, type Group } from '../sculpt.ts';
import { brass, ivory, paw, sides } from '../world/facade.ts';
import { clamp } from '../atlas.ts';
import { frameSize } from '../album.ts';
import type { Viewpoint } from './course.ts';
import { type Sand, type Sandwork, plots, site } from './sand.ts';
const { sin, cos, PI } = Math;
const paint = [
  [0xef4737, 0x369bb4],
  [0x334586, 0x42c8bb],
  [0x8e46a7, 0xff83a8],
  [0x157c6b, 0xf39728],
] as const;
const walls = 0xf5c682,
  biscuit = 0xe6a45c,
  shade = 0x9a5629;
function shell(g: Group, c: number, y: number) {
  const b = group(g, 0, y, 0);
  for (let i = 0; i < 9; i++) {
    const k = i - 4,
      t = 1 - k * k * 0.022;
    const node = group(b);
    node.rotation.z = k * 0.278;
    part(node, 'ball', i % 2 === 0 ? c : ivory, 0, t * 0.423, 0, 0.219, t * 0.868, 0.151);
  }
  part(b, 'ball', c, 0, 0.067, 0.017, 0.427, 0.254, 0.253);
  part(b, 'ball', 0xfff9df, 0, 0.236, 0.208, 0.352, 0.359, 0.363);
}
function cast(k: number, theme: number, i: number) {
  const root = group(),
    colors = paint[theme]!,
    c = colors[i % 2]!,
    other = colors[(i + 1) % 2]!;
  shadow(root, 0, 0.029, 1.916, 1.964, 0.074);
  part(root, 'soft', biscuit, 0, 0.099, 0, 1.475, 0.159, 1.453);
  part(root, 'soft', walls, 0, 0.193, 0, 1.428, 0.079, 1.413);
  if (k === 5) {
    part(root, 'cylinder', biscuit, 0, 0.297, 0, 1.082, 0.173, 1.086);
    part(root, 'ring', c, 0, 0.356, 0, 1.092, 1.094, 0.47, PI * 0.5);
    shell(root, other, 0.394);
    return root;
  }
  if (k === 3) {
    for (const s of sides) {
      part(root, 'soft', walls, s * 0.552, 0.642, 0, 0.369, 0.858, 0.712);
      part(root, 'soft', biscuit, s * 0.552, 1.063, 0, 0.423, 0.172, 0.831);
      part(root, 'box', biscuit, s * 0.552, 0.573, 0.361, 0.357, 0.027, 0.014);
    }
    for (let i = 0; i < 13; i++) {
      const a = (PI * (i + 0.5)) / 13;
      part(
        root,
        'soft',
        i === 6 ? c : i % 2 ? biscuit : walls,
        0.549 * cos(a),
        1.152 + 0.545 * sin(a),
        0,
        0.365,
        0.162,
        0.804,
        0,
        0,
        a,
      );
    }
    paw(root, 0, 1.69, 0.418, 0.259, ivory);
    return root;
  }
  if (k === 2) {
    for (let j = 0; j < 3; j++) {
      const y = 0.357 + j * 0.231;
      if (j % 2) part(root, 'soft', walls, 0, y, 0, 1.455, 0.219, 0.763);
      else
        for (const s of sides)
          part(root, 'soft', j === 0 ? biscuit : walls, 0.365 * s, y, 0, 0.721, 0.219, 0.777);
    }
    part(root, 'soft', biscuit, 0, 0.988, 0, 1.48, 0.147, 0.862);
    for (let n = 0; n < 3; n++) part(root, 'soft', walls, (n - 1) * 0.551, 1.171, 0, 0.363, 0.262, 0.787);
    return root;
  }
  const h = k === 4 ? 1.624 : 1.174;
  part(root, 'cup', walls, 0, h * 0.5 + 0.207, 0, 1.193, h, 1.19, PI);
  part(root, 'cylinder', biscuit, 0, 0.263, 0, 1.21, 0.121, 1.206);
  for (let j = 0; j < 6; j++) {
    const a = group(root, 0, h * 0.673 + 0.176, 0, (j * PI) / 3);
    part(a, 'soft', shade, 0, 0, 0.469, 0.133, 0.322, 0.091);
    part(a, 'cylinder', biscuit, 0, -0.17, 0.476, 0.176, 0.059, 0.139);
  }
  part(root, 'cylinder', biscuit, 0, h + 0.183, 0, 1.118, 0.166, 1.117);
  if (k === 1) {
    for (let i = 0; i < 8; i++) {
      const a = group(root, 0, h + 0.367, 0, i * PI * 0.25);
      part(a, 'soft', walls, 0, 0, 0.433, 0.237, 0.283, 0.218);
    }
    part(root, 'ring', c, 0, h + 0.249, 0, 1.142, 1.142, 0.374, PI / 2);
  } else {
    part(root, 'cone', c, 0, h + 0.677, 0, 1.246, 0.899, 1.236);
    part(root, 'ring', other, 0, h + 0.426, 0, 0.783, 0.781, 0.416, PI / 2);
    bar(root, shade, 0, h + 1.052, 0, 0, h + 1.958, 0, 0.047);
    part(root, 'ball', brass, 0, h + 1.974, 0, 0.15, 0.15, 0.15);
    const flag = group(root, 0, h + 1.672, 0, 0.193);
    part(flag, 'soft', other, 0.303, 0, 0, 0.594, 0.39, 0.048);
    paw(flag, 0.303, 0, 0.038, 0.313, ivory);
  }
  return root;
}
class Palace {
  root = group(undefined, site.x, 0, site.z, PI);
  private design?: Sandwork;
  private nodes: (Group | undefined)[] = [];
  draw(work: Sandwork, items: Group[], changed = -1, time = 0) {
    if (this.design?.theme !== work.theme || this.design.tiles.some((n, i) => n !== work.tiles[i])) {
      for (const [i, n] of work.tiles.entries()) {
        if (this.design?.theme === work.theme && this.design.tiles[i] === n) continue;
        this.nodes[i]?.removeFromParent();
        const p = plots[i]!;
        const piece = n ? cast(n, work.theme, i) : undefined;
        this.nodes[i] = piece;
        if (!piece) continue;
        this.root.add(piece);
        piece.position.set(site.x - p.x, 0, site.z - p.z);
      }
      this.design = { tiles: work.tiles.slice(), theme: work.theme };
    }
    for (const [i, a] of this.nodes.entries()) {
      if (!a) continue;
      const u = i === changed ? clamp(time * 2.652, 0, 1) : 1;
      a.scale.y = 0.035 + 0.965 * (1 - (1 - u) ** 3) + sin(u * PI) * 0.121;
    }
    items.push(this.root);
  }
}
export function beachCamera(m: Sand, aspect: number): Viewpoint {
  const n = m.step === 'build' ? 0 : clamp(m.age / 1.26, 0, 1);
  const v = n * n * (3 - 2 * n);
  const wide = innerHeight < 537;
  const h = Math.max(wide ? 12.346 : 11.603, 10.971 / aspect);
  return {
    x: site.x + v * 0.218,
    z: site.z - 0.642 - v * 0.34,
    h: h * (1 - v) + (v * 10.64) / frameSize(aspect, 1),
    eye: 0.261 + v * 0.573,
    elevation: 1.061 - v * 0.719,
    yaw: PI - v * 0.235,
    steady: true,
  };
}
export class Sandpit {
  private castle = new Palace();
  private island = group();
  private tools = group();
  private dust = group();
  private cursor = group();
  private keep = new Palace();
  constructor() {
    this.keep.root.scale.setScalar(0.471);
    for (const [i, p] of plots.entries()) {
      part(this.island, 'soft', i % 2 ? 0xf9dc9d : 0xf8d9a1, p.x, 0.039, p.z, 1.441, 0.067, 1.435);
      for (const side of sides)
        part(this.island, 'soft', 0xc08245, p.x, 0.091, p.z, 0.367, 0.032, 0.092, 0, side > 0 ? 0 : PI / 2);
    }
    part(this.cursor, 'ring', 0x1d7b6e, 0, 0.118, 0, 1.535, 1.536, 0.302, PI / 2);
    for (let j = 0; j < 23; j++)
      part(this.dust, 'bud', j % 3 === 0 ? biscuit : walls, 0, 0, 0, 0.112, 0.104, 0.126);
    const bucket = group(this.tools, site.x + 3.878, 0.03, site.z - 1.446);
    part(bucket, 'cup', 0x2d98bc, 0, 0.331, 0, 0.767, 0.663, 0.777);
    part(bucket, 'ring', ivory, 0, 0.674, 0, 0.856, 0.855, 0.591, PI / 2);
    part(bucket, 'cylinder', biscuit, 0, 0.652, 0, 0.73, 0.081, 0.732);
    part(bucket, 'ring', brass, 0, 0.561, 0, 0.924, 0.911, 0.394, -0.428);
    bar(bucket, shade, 0, 0.704, 0, 0.331, 1.257, 0, 0.054);
    part(bucket, 'soft', 0xef5b4c, 0.391, 1.321, 0, 0.261, 0.385, 0.056, 0, 0, -0.46);
    shadow(bucket, 0, 0, 1.177, 1.153);
  }
  display(work: Sandwork, items: Group[]) {
    this.keep.draw(work, items);
  }
  draw(m: Sand, dog: Character, human: Character, t: number, items: Group[]) {
    const photo = m.step === 'photo';
    const target = photo ? { x: site.x + 1.915, y: 2.361, z: site.z - 8, portrait: true } : undefined;
    dog.pose(t, 0, target);
    human.pose(t, 0, target);
    this.castle.draw(m.work, items, photo ? -1 : m.last, m.age);
    items.push(this.tools);
    if (photo) return;
    items.push(this.island);
    const k = plots[m.marker];
    if (k) {
      this.cursor.position.set(k.x, 0, k.z);
      items.push(this.cursor);
    }
    const p = plots[m.last];
    if (!p || m.age > 0.724) return;
    this.dust.position.set(p.x, 0, p.z);
    const u = m.age / 0.724;
    for (const [i, v] of this.dust.children.entries()) {
      const angle = 2.315 * i,
        r = 0.251 + u * (0.724 + 0.591 * sin(4 * i));
      v.position.set(
        r * cos(angle),
        0.173 + 4 * u * (1 - u) * (0.764 + 0.415 * cos(5.83 * i)),
        r * sin(angle),
      );
      v.scale.setScalar(0.135 * (1 - u));
    }
    items.push(this.dust);
  }
}
