import { fixtures, places, sectors, type Fixture } from '../town.ts';
import type { Sight } from './visibility.ts';

// Conservative world-space bounds include moving parts, branch tips, the
// shaded footprint and the overshoot of the sails. Only the large landmarks
// need a custom envelope. Ordinary furniture uses its collision footprint.
const extent: Record<string, [number, number, number]> = {
  building: [8.6, 6.35, 10],
  pine: [4.6, 4.6, 7.8],
  tree: [4.6, 4.6, 7.5],
  snowPine: [3.4, 3.4, 7],
  palm: [5.4, 5.4, 8],
  dock: [3, 3, 2],
  pond: [9.6, 6.3, 2.1],
  summit: [11, 8.5, 11],
  cascade: [5.5, 26, 6.5],
  crossing: [4, 3.1, 2],
  mill: [6.5, 5.8, 11],
  aerostat: [4.8, 4.8, 12.4],
  apple: [3.4, 3.4, 5.7],
  tower: [4.5, 4.5, 11.1],
  sailboat: [4.65, 4.61, 7.6],
  boardwalk: [3.5, 6.5, 2],
  bandstand: [8.2, 6, 6.2],
  beacon: [5.5, 5.5, 13.4],
  archway: [3.6, 3.1, 6],
};
function envelope(f: Fixture) {
  const base = Math.max(2.84, f.w * 0.87, f.d * 0.87);
  const [w, d, height]: [number, number, number] = extent[f.type] ?? [base, base, 4.6];
  return { left: f.x - w, right: f.x + w, top: f.z - d, bottom: f.z + d, height };
}
const blocks = places.map((_, i) => fixtures.filter((f) => f.place === i).map(envelope));
const total = blocks.map((pieces, i) => ({
  left: Math.min(sectors[i]!.left, ...pieces.map((f) => f.left)),
  right: Math.max(sectors[i]!.right, ...pieces.map((f) => f.right)),
  top: Math.min(sectors[i]!.top, ...pieces.map((f) => f.top)),
  bottom: Math.max(sectors[i]!.bottom, ...pieces.map((f) => f.bottom)),
  height: Math.max(...pieces.map((f) => f.height)),
}));
export function nearby(sight: Sight, i: number) {
  const b = total[i]!;
  if (!sight.crosses(b, b.height, 1.1)) return false;
  return i === 4 || blocks[i]!.some((q) => sight.crosses(q, q.height, 0.558));
}
