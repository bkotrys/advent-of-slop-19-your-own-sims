import { clamp, distance, edge, coast, pt, type Point } from './atlas.ts';
import type { Navigation } from './town.ts';
export const chartExtent = 108;
const full = 87;
export type WindowOnMap = Point & { radius: number };
export const wholeTown = (): WindowOnMap => ({ x: 0, z: -3, radius: full });
export function paneAt(p: Point, r: number): WindowOnMap {
  const radius = clamp(r, 6, full);
  return {
    x: clamp(p.x, radius - full, full - radius),
    z: clamp(p.z, radius - full - 3, full - 3 - radius),
    radius,
  };
}
export function localMap(p: Point): WindowOnMap {
  return { x: clamp(p.x, -75, 75), z: clamp(p.z, -75, 75), radius: 32.75 };
}
export const onMap = (p: Point, area: WindowOnMap) =>
  pt(0.5 + (p.x - area.x) / (2 * area.radius), 0.5 + (p.z - area.z) / (2 * area.radius));
export const fromMap = (u: number, v: number, area: WindowOnMap) =>
  pt(area.x + (u - 0.5) * area.radius * 2, area.z + (v - 0.5) * area.radius * 2);
export function zoomMap(area: WindowOnMap, factor: number, u = 0.5, v = 0.5) {
  const r = clamp(area.radius / factor, 6, full),
    p = fromMap(u, v, area);
  return paneAt(pt(p.x - (u - 0.5) * r * 2, p.z - (v - 0.5) * r * 2), r);
}
export function walkPoint(nav: Navigation, q: Point) {
  // Never send a walker beyond the fence or deep into the sea.
  const p = pt(clamp(q.x, -edge, edge), clamp(q.z, -edge, coast));
  return nav.nearest(p);
}
export function groupAt(q: Point, nav: Navigation, leader: number, count: number) {
  const center = walkPoint(nav, q),
    taken: Point[] = [center];
  const pier = Math.abs(center.x + 61) < 1.569 && center.z >= 68.901;
  return Array.from({ length: count }, (_, i) => {
    if (i === leader) return center;
    if (pier) {
      for (let j = 0; j < 12; j++) {
        const p = pt(-61 + (j % 2 ? 0.766 : -0.766), center.z - 1.383 - 1.438 * Math.floor(j / 2));
        if (taken.every((m) => distance(m, p) > 1.349) && nav.line(center, p)) {
          taken.push(p);
          return p;
        }
      }
    }
    for (let j = 0; j < 68; j++) {
      const rad = 1.697 + 0.502 * Math.floor(j / 13),
        a = 2.39996 * (j + i) + 0.046;
      const p = pt(center.x + rad * Math.sin(a), center.z + rad * Math.cos(a));
      if (taken.every((m) => distance(m, p) > 1.349) && nav.line(center, p)) {
        taken.push(p);
        return p;
      }
    }
    for (let j = 0; j < 44; j++) {
      const p = walkPoint(
        nav,
        pt(center.x + Math.sin(j * 2.39) * 3.846, center.z + Math.cos(j * 2.39) * 3.846),
      );
      if (taken.every((m) => distance(m, p) > 1.252) && nav.route(center, p).length) {
        taken.push(p);
        return p;
      }
    }
    return center;
  });
}
