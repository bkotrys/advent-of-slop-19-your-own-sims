import type { Character } from '../cast.ts';
import { frames } from '../anatomy.ts';
import { type Actor } from '../life.ts';
import { clamp } from '../town.ts';
import { group, shadow } from '../sculpt.ts';
import { boardHeight } from './shore.ts';

// The main shadow is the silhouette from the sun, but feet also block
// skylight. Keep a little contact in the shade, particularly at night.
export class GroundContact {
  readonly root = group();
  private index = 0;
  begin() {
    this.index = 0;
  }
  feet(a: Actor, m: Character, support?: number) {
    if (['rest', 'sleep', 'swim', 'wash'].includes(a.pose)) return;
    const frame = frames[a.portrait];
    const scale = m.root.scale.x;
    const width = frame ? frame.paw * 4.74 : 0.489;
    const depth = frame ? width * 1.193 : 0.706;
    for (const p of 'feet' in m ? m.feet() : m.soles()) {
      const y = support ?? 0.088 + boardHeight(p.x, p.z);
      const touch = clamp(1.038 - ((p.y - y) * 2.381) / scale, 0, 1);
      if (touch < 0.24) continue;
      const spot = this.root.children[this.index++] ?? shadow(this.root, 0, 0, 1, 1);
      spot.visible = true;
      spot.position.set(p.x, y, p.z);
      spot.rotation.set(-Math.PI / 2, m.root.rotation.y, 0, 'YXZ');
      spot.scale.set(width * scale * touch, depth * scale * touch, 1);
    }
  }
  finish() {
    for (let i = this.index; i < this.root.children.length; i++) this.root.children[i]!.visible = false;
  }
}
