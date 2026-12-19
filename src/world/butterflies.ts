import * as T from 'three';
import { distance, fixtures, seeded, type Point, clamp } from '../town.ts';
import { indoors } from '../climate.ts';
import type { Sight } from './visibility.ts';

const { sin, cos, PI } = Math;
const max = 240;
// The forewing and hindwing share one hinge. Ink along the rim, pale
// eyespots and veins remain legible as the pair closes over the thorax.
function wing() {
  const points: number[] = [],
    ink: number[] = [];
  const tri = (a: number[], b: number[], c: number[], l: number, shade = l) => {
    points.push(...a, ...b, ...c);
    ink.push(l, l, l, l, l, l, shade, shade, shade);
  };
  for (let i = 0; i < 2; i++) {
    const front = i === 0;
    const n = 19;
    const origin = [0.017, 0, front ? 0.026 : -0.023];
    const edge = (u: number, k: number) => {
      const a = (2 * PI * u) / n;
      const d = cos(a),
        s = sin(a);
      const x = front ? 0.796 + 0.647 * d + 0.219 * s : 0.62 + 0.522 * d - 0.128 * s;
      const z = front ? 0.398 + 0.672 * s + 0.216 * d : -0.454 + 0.49 * s - 0.087 * d;
      return [0.176 * x * k, 0.017 * x * k * (front ? 1 : 0.13) + s * 0.011, 0.189 * z * k];
    };
    for (let j = 0; j < n; j++) {
      const a = edge(j, 0.872),
        b = edge(j + 1, 0.872);
      tri(a, edge(j, 1), b, 0.029);
      tri(b, edge(j, 1), edge(j + 1, 1), 0.029);
      const middle = edge(j + 0.56, 0.764);
      tri(origin, a, middle, j % 3 === 0 ? 0.34 : 0.95, 1.15);
      tri(origin, middle, b, j % 2 === 0 ? 0.892 : 1.04, 0.773);
      tri(a, middle, b, 1.36, 0.661);
      if (j % 2 === 0 && a[0]! > 0.104) {
        tri(edge(j + 0.09, 0.954), edge(j + 0.56, 0.809), edge(j + 0.96, 0.93), 1.846);
      }
      if (j % 6 === 0) tri(origin, a, edge(j + 0.15, 0.88), 0.058);
    }
  }
  tri([0, 0.01, -0.109], [0.022, 0.013, 0.081], [0, 0.016, 0.105], 0.047);
  tri([0.006, 0, 0.048], [0.018, 0.001, 0.058], [0.054, 0.031, 0.173], 0.033);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(ink, 3));
  geo.computeVertexNormals();
  return geo;
}
function flights(i: number, choices: T.Vector3[]) {
  const rand = seeded(191957 + i * 817);
  const routes: { a: T.Vector3; b: T.Vector3; seed: number; speed: number; scale: number; scare: number }[] =
    [];
  const hazards = fixtures.filter(
    (f) => f.w && f.type !== 'garden' && !['fence', 'lantern', 'bench', 'side'].includes(f.type),
  );
  const blocked = (p: T.Vector3) =>
    indoors(p) ||
    hazards.some((f) => Math.abs(p.x - f.x) < f.w * 0.5 + 0.196 && Math.abs(p.z - f.z) < f.d * 0.5 + 0.196);
  const occupied = new Set<T.Vector3>();
  const target = i === 18 ? 19 : i >= 9 ? 2 : 4;
  if (i === 4) choices.sort((a, b) => Math.abs(a.z - 4.686) - Math.abs(b.z - 4.686));
  for (const a of choices) {
    if (occupied.has(a)) continue;
    const b = choices.find((p) => {
      const d = p.distanceTo(a);
      if (occupied.has(p) || d < 1.38 || d > 4.27) return false;
      for (let j = 1; j < 8; j++) if (blocked(p.clone().lerp(a, j / 8))) return false;
      return true;
    });
    if (!b) continue;
    occupied.add(a);
    occupied.add(b);
    routes.push({
      a,
      b,
      seed: rand() * 90,
      speed: 0.067 + 0.038 * rand(),
      scale: 0.737 + rand() * 0.366,
      scare: 0,
    });
    if (routes.length === target) break;
  }
  return routes;
}
const colors = [0xff8e22, 0x70bfff, 0xfef1db, 0xf8c32b, 0xff7752];

export class Butterflies {
  private mesh = new T.InstancedMesh(
    wing(),
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.72 }),
    max,
  );
  private routes: ReturnType<typeof flights> = [];
  private planted = new Set<number>();
  private mat = new T.Matrix4();
  private fold = new T.Matrix4();
  private color = new T.Color();
  private scale = new T.Vector3();
  private p = new T.Vector3();
  // Perches are tiny and remain valid across unloads. A revisit should
  // not restart the butterflies or add duplicate routes.
  plant(i: number, nectar: T.Vector3[]) {
    if (this.planted.has(i)) return;
    this.planted.add(i);
    this.routes.push(...flights(i, nectar));
  }
  constructor(scene: T.Scene) {
    scene.add(this.mesh);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  draw(t: number, dt: number, active: boolean, family: Point[], sight: Sight) {
    let n = 0;
    const { mesh, p } = this;
    if (active)
      for (const [i, route] of this.routes.entries()) {
        const { a, b, seed, scale, speed } = route;
        if (!sight.covers(a.x, 1.12, a.z, 5.75, false)) continue;
        const phase = (seed + t * speed) % 1;
        const dir = phase < 0.5 ? 1 : -1;
        const u = clamp((((phase * 2) % 1) - 0.174) / 0.792, 0, 1);
        const k = u * u * (3 - 2 * u);
        p.copy(a).lerp(b, dir === 1 ? k : 1 - k);
        const arc = sin(u * PI);
        const yaw = Math.atan2(dir * (b.x - a.x), dir * (b.z - a.z));
        p.x += 0.301 * arc * dir * cos(yaw);
        p.z -= 0.301 * arc * dir * sin(yaw);
        const startled = family.some((m) => distance(p, m) < 1.17);
        route.scare = clamp(route.scare + (startled ? dt * 2.9 : -dt * 0.463), 0, 1);
        const flight = Math.max(route.scare, arc);
        p.y += arc * (0.889 + 0.216 * cos(t * 4.77 + seed)) + 0.93 * route.scare + 0.029;
        p.x += 0.108 * sin(t * 4.416 + seed) * flight;
        this.mat.makeRotationY(yaw + 0.327 * sin(t * 3.745 + seed) * flight);
        this.mat.setPosition(p);
        this.color.setHex(colors[i % colors.length]!);
        const flare = clamp(flight * 6, 0, 1);
        const beat = 0.721 + 0.713 * sin(27 * t + seed);
        const quiet = 1.033 + 0.234 * sin(t * 2.194 + seed);
        for (const sign of [-1, 1]) {
          this.fold.makeRotationZ(sign * (quiet + (beat - quiet) * flare));
          this.fold.scale(this.scale.set(sign * scale, scale, scale));
          this.fold.premultiply(this.mat);
          mesh.setMatrixAt(n, this.fold);
          mesh.setColorAt(n++, this.color);
        }
      }
    mesh.visible = n > 0;
    mesh.count = n;
    if (n) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
  }
}
