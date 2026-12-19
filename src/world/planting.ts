import { T, part, bar, group, type Group } from '../sculpt.ts';
import { type Life } from '../life.ts';
import { ripe, watered, nextBed, soil } from '../hobbies/garden.ts';
import { clamp, pt } from '../town.ts';
import type { Character } from '../cast.ts';
import { Sprigs } from './sprigs.ts';
import type { Sight } from './visibility.ts';
const { PI, cos, sin } = Math;
const leaves = [0x39803f, 0x679f31, 0x459545, 0x96bf42];
const red = 0xe63c2b,
  emerald = 0x197e75,
  ivory = 0xfffce9;
function foliage(v: Sprigs, k: number) {
  for (let i = 0; i < 18; i++) {
    const a = 2.397 * i;
    const r = 0.047 + (i % 3) * 0.039;
    v.leaf(
      r * cos(a),
      0.018,
      r * sin(a),
      a,
      0.173 + 0.121 * cos(i * 19.313 + k),
      0.154 + 0.151 * sin(i),
      0.081,
      0.161,
      leaves[i % 4]!,
      0,
      0.183,
    );
  }
}
export function crop(k: number) {
  const v = new Sprigs();
  foliage(v, k);
  if (k === 1 || k === 4) {
    // Lobed squash and carrot tops.
    const pumpkin = k === 4;
    const size = pumpkin ? 0.184 : 0.107;
    for (let i = 0; i < (pumpkin ? 2 : 4); i++) {
      const x = pumpkin ? (i - 0.5) * 0.392 : 0.127 * i - 0.186,
        z = i % 2 ? 0.084 : -0.097;
      const r = size + 0.017 * sin(i * 7);
      if (pumpkin) {
        for (let l = 0; l < 9; l++) {
          const a = (2 * PI * l) / 9;
          v.bud(
            x + cos(a) * r * 0.542,
            0.122,
            z + sin(a) * r * 0.542,
            r * 0.498,
            r * 0.913,
            r * 0.498,
            l % 2 ? 0xfd7921 : 0xf48a22,
            0,
            0.026,
            7,
            5,
          );
        }
      } else v.bud(x, 0.021, z, r, r * 1.25, r, 0xf26c2b, 0.007, 0.036);
      v.rod(x, r, z, x + 0.014, r + 0.157, z, 0.023, 0.011, 0x629537, 0.017, 0.089);
      for (let j = 0; j < 7; j++) {
        const a = j * 2.39 + i;
        v.leaf(
          x,
          r + 0.107,
          z,
          a,
          0.076 + 0.081 * cos(j),
          pumpkin ? 0.104 : 0.241,
          0.045,
          0.093,
          j % 2 ? 0x5ca336 : 0x9dab29,
          0.083,
          0.281,
        );
      }
    }
  } else if (k === 3) {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399;
      const x = 0.23 * cos(a),
        z = 0.214 * sin(a);
      const h = 0.347 + 0.142 * sin(i * 10.547);
      v.rod(0, 0.026, 0, x, h, z, 0.027, 0.014, 0x7d9926, 0.002, 0.138);
      v.leaf(x, h * 0.773, z, a, 0.182, 0.021, 0.068, 0.071, 0x80a431, 0.085, 0.199);
      v.bud(x, h - 0.087, z, 0.092, 0.121, 0.092, red, 0.138, 0.093, 8, 7);
      for (let j = 0; j < 4; j++)
        v.leaf(x, h, z, j * PI * 0.5, 0.089, 0.021, 0.026, 0.016, 0x438931, 0.153, 0.211);
      for (let j = 0; j < 6; j++) {
        const b = (2 * PI * j) / 6;
        v.bud(
          x + sin(b) * 0.089,
          h - 0.087,
          z + cos(b) * 0.089,
          0.008,
          0.017,
          0.011,
          0xffdb83,
          0.158,
          0,
          4,
          3,
        );
      }
    }
  } else {
    const sunflower = k === 2;
    const number = sunflower ? 3 : 12;
    for (let i = 0; i < number; i++) {
      const a = i * 2.3994;
      const x = sunflower ? (i - 1) * 0.264 : 0.227 * cos(a),
        z = 0.157 * sin(a);
      const h = (sunflower ? 1.004 : 0.459) + 0.143 * cos(i * 11.83 + k);
      if (sunflower) {
        v.rod(x, 0.011, z, x, h, z, 0.026, 0.017, 0x769832, 0.02, 0.276);
        for (let j = 0; j < 6; j++)
          v.leaf(x, 0.191 + j * 0.113, z, 2.4 * j, 0.221, 0.143, 0.128, 0.071, 0x89ac37, 0.15, 0.233);
        for (let j = 0; j < 15; j++) {
          const b = (j * 2 * PI) / 15,
            u = cos(b),
            w = sin(b);
          const n = v.vertex(x + 0.041 * u, h + 0.035 * w, z, 0xd1931e, 0.281, 0.835);
          const p = v.vertex(
            x + 0.157 * u - 0.059 * w,
            h + 0.155 * w + 0.048 * u,
            z - 0.018 * w,
            0xffc42f,
            0.297,
          );
          const q = v.vertex(x + 0.205 * u, h + 0.196 * w, z - 0.026 * w, 0xffca24, 0.364, 1.211);
          const r = v.vertex(
            x + 0.147 * u + 0.059 * w,
            h + 0.14 * w - 0.049 * u,
            z - 0.018 * w,
            0xffdc40,
            0.293,
          );
          v.quad(n, p, q, r);
        }
        v.bud(x, h, z + 0.018, 0.115, 0.121, 0.076, 0x6a4621, 0.281, 0.136);
      } else {
        v.flower(
          x,
          0,
          z,
          h,
          0.104 + 0.031 * cos(i * 9.163),
          k === 5 ? [0xdd66ab, 0xff98ae, 0xad6bb7][i % 3]! : ivory,
          a,
          8,
        );
      }
    }
  }
  return v.mesh(true);
}
export function can() {
  const m = group();
  part(m, 'cup', emerald, 0, 0, 0, 0.514, 0.473, 0.497);
  part(m, 'cylinder', 0x316d63, 0, -0.214, 0, 0.387, 0.058, 0.381);
  part(m, 'cylinder', 0x184d48, 0, 0.232, 0, 0.446, 0.013, 0.441);
  part(m, 'ring', ivory, 0, 0.233, 0, 0.528, 0.521, 0.31, PI * 0.5);
  part(m, 'ring', 0xf3b12c, 0, 0.214, 0.016, 0.567, 0.54, 0.371, 0, PI * 0.5);
  part(m, 'ring', emerald, 0, 0.068, -0.253, 0.356, 0.377, 0.498, 0, PI * 0.5);
  bar(m, emerald, 0, -0.106, 0.198, 0, 0.298, 0.839, 0.111, 'cup');
  part(m, 'cup', 0xebae40, 0, 0.309, 0.824, 0.231, 0.164, 0.225, 0.992);
  part(m, 'cylinder', 0x34716c, 0, 0.354, 0.893, 0.223, 0.022, 0.217, 0.992);
  return m;
}
let stock: T.Mesh[] | undefined;
export function seedModels() {
  const types = (stock ??= Array.from({ length: 6 }, (_, i) => crop(i)));
  return types.map((t) => {
    const plant = t.clone();
    plant.customDepthMaterial = t.customDepthMaterial;
    plant.userData.shared = true;
    return plant;
  });
}
export function grow(seedling: T.Mesh[], life: Life) {
  const s = life.s,
    p = s.patch!;
  const types = stock!;
  seedling.forEach((v, i) => {
    const bed = p.beds[i];
    v.visible = !!bed;
    if (!bed) return;
    v.geometry = types[bed.crop]!.geometry;
    const act = p.work?.slot === i ? p.work : undefined;
    const moist = watered(bed, s.minutes) !== undefined;
    const ratio = ripe(bed, s.minutes);
    const effort = act ? act.time / act.length : 1;
    const curve = act?.tool === 'water' ? clamp((effort - 0.17) * 1.31, 0, 1) : 1;
    const young = moist ? 0.153 + 0.249 * curve : act?.tool === 'seed' ? 0.153 * Math.sqrt(effort) : 0.153;
    const rise = young + (1 - young) * (1 - (1 - ratio) ** 1.831);
    const h = bed.crop === 2 && i >= 3 ? 0.662 : 1;
    const spread = 0.367 + 0.636 * Math.sqrt(rise);
    v.scale.set(spread, h * rise, spread);
    v.rotation.y = 0.18 * Math.sin(i * 3.43);
  });
}
export class Planting {
  private root = group();
  private seedling = seedModels();
  private arrangement = seedModels().slice(0, 3);
  private can = can();
  private drops = group();
  constructor(scene: T.Scene) {
    scene.add(this.root);
    for (const [i, p] of this.seedling.entries()) {
      const q = this.at(i);
      this.root.add(p);
      p.position.set(q.x, 0.421, q.z);
    }
    for (const v of this.arrangement) {
      scene.add(v);
      v.visible = false;
    }
    for (let i = 0; i < 32; i++)
      part(this.drops, 'ball', i % 3 ? 0x99ecff : 0xffffff, 0, 0, 0, 0.031, 0.083, 0.029);
  }
  at(k: number) {
    const base = soil(k);
    return pt(6 + base.x, 6.901 + base.z);
  }
  draw(items: Group[], sight: Sight, life: Life, human: Character | undefined, t: number) {
    const s = life.s,
      j = s.task;
    this.root.visible = sight.covers(6, 1.007, 6.9, 2.214);
    const count = s.count.garden ?? 0;
    const slot = nextBed(s);
    const watering = j?.started && j.act === 'garden';
    const progress = watering ? j.time / j.duration : 0;
    const bouquet = s.patch?.bouquet;
    this.arrangement.forEach((v, i) => {
      v.visible = !!bouquet && sight.covers(-3.17, 1.077, -1.088, 0.697);
      if (!v.visible) return;
      const kind = bouquet![i]!;
      v.geometry = stock![kind]!.geometry;
      v.position.set(-3.181 + (i - 1) * 0.063, 0.803, -1.093 + (i % 2 ? 0.011 : -0.027));
      v.scale.set(0.422, kind === 2 ? 0.621 : 1.034, 0.414);
      v.rotation.z = (1 - i) * 0.343;
    });
    if (this.root.visible && s.patch) grow(this.seedling, life);
    else if (this.root.visible) {
      this.seedling.forEach((v, i) => {
        v.geometry = stock![i]!.geometry;
        v.visible = true;
        v.rotation.y = 0;
        const offset = (slot - i + 5) % 6;
        const then = s.planted?.at(-1 - offset);
        const age = then === undefined ? 1 : clamp((s.minutes - then) / 17, 0, 1);
        let rise = i < count ? 0.51 + 0.49 * (1 - (1 - age) ** 2) : 0.056;
        if (i === slot && watering) {
          rise = Math.max(rise, 0.056 + 0.46 * clamp((progress - 0.203) * 1.3, 0, 1));
          rise += 0.081 * sin(PI * progress);
        }
        v.scale.set(0.461 + 0.534 * rise, rise, 0.461 + 0.534 * rise);
      });
    }
    if (!watering || !human) return;
    const grip = human.at('palm')!;
    const q = this.at(slot);
    const yaw = Math.atan2(q.x - grip.x, q.z - grip.z);
    const tilt = 0.241 + 0.537 * sin(PI * progress) + 0.049 * sin(t * 4);
    this.can.rotation.set(tilt, yaw, 0, 'YXZ');
    this.can.position.copy(grip);
    const handle = new T.Vector3(0, 0.453, 0).applyQuaternion(this.can.quaternion);
    this.can.position.sub(handle);
    items.push(this.can);
    const tip = this.can.localToWorld(new T.Vector3(0, 0.352, 0.901));
    for (const [i, drop] of this.drops.children.entries()) {
      const u = (t * 2.21 + i * 0.3819) % 1;
      const a = 2.397 * i + sin(t * 3);
      const dx = q.x + 0.358 * cos(a) - tip.x,
        dz = q.z + 0.311 * sin(a) - tip.z;
      const travel = u * (1 - 0.288 * u);
      const y = tip.y + (0.437 - tip.y) * u * u + 0.114 * sin(u * PI);
      drop.position.set(tip.x + (dx * travel) / 0.712, y, tip.z + (dz * travel) / 0.712);
      drop.rotation.set(-Math.atan2(dz * 0.633, 0.121 + u), 0, Math.atan2(dx * 0.633, 0.121 + u));
      drop.visible = progress > 0.072 + 0.146 * u && progress < 0.781 + 0.146 * u;
    }
    items.push(this.drops);
  }
}
