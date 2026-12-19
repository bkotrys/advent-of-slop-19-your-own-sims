import { T } from '../sculpt.ts';
import { places, fixtures, seeded, sectors } from '../town.ts';
import { Sprigs } from './sprigs.ts';
import { coldSpots, type Sight } from './visibility.ts';
import type { Meadow } from './terrain.ts';

type Rand = () => number;
const tau = Math.PI * 2;
const { sin, cos } = Math;
const meadow = [0x88b43d, 0x68a738, 0xc0cd49, 0x4f9853, 0x8fb746, 0x6bb760];
const sunny = [0xfff8d4, 0xfffcf4, 0xffc537, 0xf36661];
const violet = [0xe58aba, 0xde8cee, 0xafa3f9, 0xac75c7];
export function bush(s: Sprigs, x: number, y: number, z: number, r: number, random: Rand, blossoms = false) {
  const c = [0x5da34a, 0x368a56, 0x78ae44, 0x629a43][Math.floor(random() * 4)]!;
  s.bud(x, y + 0.448 * r, z, r, 0.79 * r, r * 0.881, c, r * 0.29, 0.16, 9, 6);
  for (let i = 0; i < 5; i++) {
    const a = 2.394 * i,
      u = x + cos(a) * r * 0.626,
      v = z + sin(a) * r * 0.558,
      b = r * (0.37 + random() * 0.239);
    s.bud(u, y + b * 0.916, v, b, b * 0.91, b, c, r * 0.26, 0.124, 7, 4);
  }
  for (let i = 0; i < 35; i++) {
    const a = i * 2.3999,
      tip = random() * 0.968;
    const dx = cos(a),
      dz = sin(a),
      side = Math.sqrt(1 - tip * tip);
    const u = x + dx * r * side * 0.88,
      v = z + dz * r * side * 0.785;
    const h = y + (0.516 + tip * 0.579) * r;
    const tone = [c, 0x5daa3f, 0x8ebe36, 0x89b951, 0x428e51][i % 5]!;
    s.leaf(
      u,
      h,
      v,
      a + random() - 0.5,
      r * (0.224 + random() * 0.267) * (0.74 + side * 0.37),
      r * (tip * 0.383 - 0.026),
      0.188 * r,
      0.147 * r,
      tone,
      r * 0.258,
      r * 0.717,
    );
    if (blossoms && i % 5 === 1) {
      s.flower(
        u + dx * 0.185 * r,
        h + 0.092 * r,
        v + dz * 0.185 * r,
        0.188 * r,
        r * (0.139 + random() * 0.103),
        sunny[i % 4]!,
        a,
        6,
        false,
      );
    }
  }
}

function frond(s: Sprigs, x: number, z: number, r: number, random: Rand) {
  for (let i = 0; i < 7; i++) {
    const a = 2.399 * i,
      dx = cos(a),
      dz = sin(a);
    const w = r * (0.31 + random() * 0.645),
      h = r * (0.192 + random() * 0.481);
    s.leaf(x, 0.019, z, a, w, h, w * 0.044, r * 0.113, 0x3c783a, 0, r * 0.47);
    for (let j = 1; j <= 6; j++) {
      const t = j / 6,
        arc = Math.sin(t * Math.PI) * r * 0.108;
      const color = [0x56a73e, 0x7dbc46, 0x6eab39, 0x438f40][i % 4]!;
      for (const sign of [-1, 1]) {
        s.leaf(
          x + dx * w * t,
          h * t + arc,
          z + dz * w * t,
          a + sign * 1.028,
          w * (0.251 - 0.177 * t),
          0.059 * r,
          w * 0.07,
          0.062 * r,
          color,
          t * r * 0.47,
          t * r * 0.673,
        );
      }
    }
  }
}

export function mushrooms(s: Sprigs, x: number, z: number, r: number, random: Rand) {
  for (let i = 0; i < 3; i++) {
    const u = x + (random() - 0.5) * r * 0.51,
      v = z + (random() - 0.5) * r * 0.371;
    const h = r * (0.132 + random() * 0.193);
    s.rod(u, 0.003, v, u, h, v, h * 0.281, h * 0.156, 0xffebc3, 0, 0.03, 6);
    s.bud(u, h, v, h * 0.644, h * 0.483, h * 0.644, i === 0 ? 0xcf7541 : 0xdd432c, 0.03, 0.046, 9, 5);
    for (let j = 0; j < 5; j++) {
      const dx = 0.414 * h * sin(j * 1.257),
        dz = 0.414 * h * cos(j * 1.257);
      s.bud(u + dx, h * 1.314, v + dz, h * 0.086, h * 0.07, h * 0.086, 0xffedcd, 0.03, 0, 4, 3);
    }
  }
}

function grow(scene: T.Scene, plant: Meadow, place: number, nectar: T.Vector3[]) {
  const areas: T.Mesh[] = [];
  const { p } = places[place]!;
  const outer = place >= 9,
    pasture = place === 12 || place === 15;
  const { left, right, top, bottom } = sectors[place]!;
  const w = outer ? right - left - 2.31 : 21.87,
    d = outer ? bottom - top - 2.31 : 21.87;
  const across = outer ? Math.ceil(w / 10) : 3,
    rows = outer ? Math.ceil(d / 10) : 3;
  const patches = Array.from({ length: across * rows }, () => new Sprigs());
  const fromX = outer ? left + 1.155 : p.x - w * 0.5,
    fromZ = outer ? top + 1.155 : p.z - d * 0.5;
  const picker = (x: number, z: number) =>
    Math.min(across - 1, Math.max(0, Math.floor(((x - fromX) / w) * across))) +
    across * Math.min(rows - 1, Math.max(0, Math.floor(((z - fromZ) / d) * rows)));
  const pick = (x: number, z: number) =>
    patches[
      outer
        ? picker(x, z)
        : Math.min(2, Math.max(0, Math.floor((x - p.x + 12) / 8))) +
          3 * Math.min(2, Math.max(0, Math.floor((z - p.z + 12) / 8)))
    ]!;
  const random = seeded(1913471 + place);
  const grove = place === 0;
  const blocks = fixtures.filter((f) => f.place === place && f.w);
  const within = (x: number, z: number, r: number) =>
    plant(x, z, r) &&
    !blocks.some((f) => Math.abs(x - f.x) < f.w * 0.5 + r && Math.abs(z - f.z) < f.d * 0.5 + r);
  const count = place === 18 ? 2352 : outer ? Math.floor(w * d * 0.731) : 1138;
  for (let j = 0; j < count; j++) {
    const x = fromX + random() * w,
      z = fromZ + random() * d;
    if (pasture && Math.abs(z - p.z) < 9.445 && Math.abs(x - p.x) < (place === 12 ? 9.58 : 15.49)) continue;
    if (!plant(x, z, 0.121)) continue;
    const patch = pick(x, z);
    const h = 0.085 + random() * 0.107;
    const k = random() * tau;
    for (let b = 0; b < 5; b++) {
      patch.grass(
        x + (random() - 0.5) * 0.167,
        z + (random() - 0.5) * 0.167,
        k + b * 2.39,
        h * (0.466 + random() * 0.82),
        0.019 + h * 0.127,
        meadow[(j + b) % 6]!,
      );
    }
    if (j % (place === 18 ? 10 : 31) === 0 && within(x, z, 0.416)) {
      const hue = (place === 18 && random() < 0.58) || j % 8 === 0 ? violet : sunny;
      const n = 2 + Math.floor(random() * 4);
      for (let i = 0; i < n; i++) {
        const a = i * 2.399 + random(),
          size = 0.066 + random() * 0.063;
        const bloom = 0.161 + random() * 0.27;
        if (i === 0)
          nectar.push(
            new T.Vector3(
              x + 0.267 * cos(a) + bloom * 0.25 * cos(a),
              bloom + 0.027,
              z + 0.219 * sin(a) + bloom * 0.25 * sin(a),
            ),
          );
        patch.flower(x + 0.267 * cos(a), 0, z + 0.219 * sin(a), bloom, size, hue[j % 4]!, a, 5 + (i % 3));
      }
    }
    if (grove && j % 48 === 0 && within(x, z, 0.42)) mushrooms(patch, x, z, 1.176, random);
  }
  const planted: { x: number; z: number }[] = [];
  for (let j = 0; j < (grove ? 61 : 27); j++) {
    const x = fromX + 0.73 + random() * (w - 1.45),
      z = fromZ + 0.73 + random() * (d - 1.45);
    if (pasture && Math.abs(z - p.z) < 11.378 && Math.abs(x - p.x) < (place === 12 ? 9.58 : 16.49)) continue;
    const r = 0.399 + random() * 0.434;
    if (Math.max(Math.abs(x - p.x), Math.abs(z - p.z)) < (grove ? 4.5 : 7.13)) continue;
    if (!within(x, z, r + 0.175) || planted.some((q) => Math.hypot(q.x - x, q.z - z) < r + 0.685)) continue;
    planted.push({ x, z });
    if (grove && j % 2) frond(pick(x, z), x, z, r * 1.324, random);
    else bush(pick(x, z), x, 0.012, z, r, random, j % 3 === 0);
  }
  if (place === 4) {
    for (const sign of [-1, 1]) {
      for (let k = 1; k < 7; k++) {
        const x = sign * (1.131 + k * 0.853),
          z = 4.686;
        const r = 0.467 + random() * 0.25;
        nectar.push(new T.Vector3(x, r * 1.173 + 0.142, z));
        bush(pick(x, z), x, 0.015, z, r, random, true);
      }
    }
  }
  for (const f of blocks) {
    if (f.type !== 'tree' && f.type !== 'pine') continue;
    for (let n = 0; n < 3; n++) {
      const a = random() * tau,
        x = f.x + cos(a) * 1.044,
        z = f.z + sin(a) * 1.044;
      if (!plant(x, z, 0.32)) continue;
      if (n === 0 && grove) frond(pick(x, z), x, z, 0.64, random);
      else if (n === 1) mushrooms(pick(x, z), x, z, 0.893, random);
      else bush(pick(x, z), x, 0.007, z, 0.344 + random() * 0.18, random, false);
    }
  }
  for (const patch of patches)
    if (patch.bends.length) {
      const cover = patch.mesh(true);
      cover.name = 'meadow ' + place;
      scene.add(cover);
      areas.push(cover);
    }

  return areas;
}
export function garden(scene: T.Scene, plant: Meadow, flowers?: (i: number, v: T.Vector3[]) => void) {
  const rows = new Map<number, { rendered: number; patches: T.Mesh[] }>();
  let revision = -1;
  return (sight: Sight) => {
    if (revision === sight.revision) return;
    revision = sight.revision;
    for (const [i, box] of sectors.entries()) {
      let row = rows.get(i);
      if (!sight.crosses(box, 2.4, 2.9)) {
        if (row) for (const mesh of row.patches) mesh.visible = false;
        continue;
      }
      if (!row) {
        const nectar: T.Vector3[] = [];
        row = { rendered: revision, patches: grow(scene, plant, i, nectar) };
        rows.set(i, row);
        flowers?.(i, nectar);
      }
      row.rendered = revision;
      for (const area of row.patches) {
        const bounds = area.geometry.boundingSphere!;
        const { x, y, z } = bounds.center;
        area.visible = sight.covers(x, y, z, bounds.radius);
      }
    }
    for (const i of coldSpots(rows, revision, 7)) {
      for (const mesh of rows.get(i)!.patches) {
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
      rows.delete(i);
    }
  };
}
