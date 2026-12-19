import { T, Batch, group, part, type Group } from '../sculpt.ts';
import { District } from '../world/district.ts';
import { Sight } from '../world/visibility.ts';
import { clearView } from '../world/sightline.ts';
import { GroundContact } from '../world/contact.ts';
import { lightWindows } from '../world/joinery.ts';
import { breeze } from '../world/sprigs.ts';
import { character, type Character } from '../cast.ts';
import { type Actor, type Life, dog, size } from '../life.ts';
import { type Point, pt, clamp, distance } from '../atlas.ts';
import { type Room } from './inside.ts';
import { rooms, piece, doorMat } from './layout.ts';
import { shell } from './shell.ts';
import { bistro, BistroMotion } from './bistro.ts';
import { boutique, LookingGlass, salesFloor } from './boutique.ts';
import { PackingProps } from './packing.ts';
import { onMat } from './wardrobe.ts';
import { shelter } from './shelter.ts';
import { CareProps } from './care-props.ts';
import { cotLift, friend, helperHeight } from './foster.ts';
import type { Foster } from './inside.ts';
import { clinic, ClinicMotion } from './clinic.ts';
import type { Anchor } from '../models/rig.ts';
import { frames } from '../anatomy.ts';
import { examCenter, examElevation, journey } from './exam.ts';

const { cos, sin } = Math;
type Costume = { key: string; model: Character };
type Framing = Point & { eye: number; h: number; angle: number; pitch: number };
function fosterShot(r: Room, c: Foster, aspect: number): Framing {
  const a = friend(r, c),
    d = frames[a.portrait]!;
  const scale = size(a) * d.scale;
  const close = c.stage === 'meet' || c.stage === 'result';
  const active = c.stage === 'play' || c.stage === 'return';
  const meal = c.stage === 'feed' || c.stage === 'eat';
  const walk = c.stage === 'greet',
    u = walk ? clamp(c.elapsed / 2.051, 0, 1) : 1;
  const h = active
    ? Math.max(7.624, 11.354 / aspect)
    : walk
      ? Math.max(4.749, 5.515 / aspect)
      : Math.max(
          (close ? 2.871 : 3.757) * Math.max(scale, 0.8),
          (close ? 2.798 : meal ? 3.917 : 3.27) / aspect,
        );
  const zoom = r.zoomed ? 1.19 : clamp(r.zoom, 0.87, 1.31);
  const strip = close && typeof innerHeight !== 'undefined' && innerHeight <= 550 && aspect > 1;
  const center = helperHeight(c) + 0.087 + (d.stand + (close ? 0.169 : 0)) * scale;
  return {
    x: active ? 0.022 : a.x + (strip ? (0.203 * h * aspect) / zoom : meal ? 0.418 : walk ? -0.411 * u : 0),
    z: active ? 0.212 : a.z + (close ? 0.432 : 0.094),
    angle: active ? 0 : close ? 0.139 : walk ? 0.236 : 0.169,
    pitch: active ? 0.537 : close ? (aspect < 0.9 ? 0.381 : 0.238) : walk ? 0.432 : 0.319,
    eye: active ? 1.201 : center - (strip ? -0.036 : close ? 0.114 : walk ? -0.059 : 0.046) * h,
    h: h / zoom,
  };
}
export function roomShot(g: Life, aspect: number): Framing {
  const r = g.s.room!,
    a = r.pack[g.s.active]!;
  const c = r.working;
  if (c?.kind === 'fit') {
    const narrow = aspect < 0.861;
    const stacked = typeof innerWidth !== 'undefined' && innerWidth <= 848;
    const strip = typeof innerHeight !== 'undefined' && innerHeight < 557 && aspect > 1;
    const h =
      Math.max(4.275, (narrow ? 4.425 : 5.812) / aspect) / (r.zoomed ? 1.361 : clamp(r.zoom, 0.874, 1.314));
    const adjust = strip ? 0.187 * h * aspect : 0;
    return {
      x: onMat.x + 1.031 + 0.459 * adjust,
      z: onMat.z + 0.465 + adjust * 0.884,
      angle: -1.082,
      pitch: 0.176,
      eye: 1.138 - (strip ? -0.017 : stacked && !narrow ? 0.163 : narrow ? 0.128 : 0.079) * h,
      h,
    };
  }
  if (c?.kind === 'pack' && c.step !== 'collect') {
    const q = piece(5, 'packing');
    return {
      x: q.x,
      z: q.z + 0.003,
      angle: 0.035,
      pitch: 1.12,
      eye: 1.437,
      h: Math.max(3.334, 3.073 / aspect) / (r.zoomed ? 1.202 : clamp(r.zoom, 0.874, 1.224)),
    };
  }
  if (c?.kind === 'foster') return fosterShot(r, c, aspect);
  if (c?.kind === 'clinic') {
    const b = r.pack[c.dog]!,
      d = frames[b.portrait]!;
    const scale = size(b) * d.scale;
    const origin = examCenter(c),
      u = journey(c);
    const face = c.stage === 'ears' || c.stage === 'treat' || c.stage === 'done';
    const paws = c.stage === 'paws';
    const close = paws || face;
    const width = close ? Math.max(1.953, scale * 2.537) : 3.713;
    const near = face ? 2.45 : paws ? 3.025 : 3.918;
    const h = Math.max(near * scale, width / aspect, close ? 2.114 : 3.483);
    const eye =
      examElevation(c) +
      0.074 +
      0.277 * (1 - u) +
      (d.stand + (face ? d.rise : paws ? -0.146 : 0.062)) * scale;
    return {
      x: origin.x + (close ? 0 : 0.027),
      z: origin.z + (close ? 0.449 : 0.123),
      angle: close ? 0.019 : -0.21 + u * 0.318,
      pitch: face ? 0.111 : paws ? 0.343 : 0.433 - 0.178 * u,
      eye: eye - 0.023 * h,
      h: h / (r.zoomed ? 1.282 : clamp(r.zoom, 0.85, 1.237)),
    };
  }
  const target = pt(a.x, a.z);
  const w = aspect < 0.9 ? 17.93 : 17.916;
  const h = Math.max(14.665, w / aspect) / (r.zoomed ? 1.652 : r.zoom);
  const rangeX = Math.max(0, 8.398 - h * aspect * 0.473);
  const rangeZ = Math.max(0, 6.12 - h * 0.402);
  return {
    x: clamp(target.x * 0.853, -rangeX, rangeX),
    z: clamp(target.z * 0.804, -rangeZ, rangeZ) - 0.208,
    angle: aspect > 1.324 ? 0.104 : 0,
    pitch: 0.656,
    eye: 1.721,
    h,
  };
}
export class RoomStage {
  private scene = new T.Scene();
  private daylight = new T.HemisphereLight(0xfffaff, 0xffddb4, 1.713);
  private sun = new T.DirectionalLight(0xffefca, 1.998);
  private fill = new T.DirectionalLight(0xffedce, 0.57);
  private look = new Map<Actor, Costume>();
  private ground = new District(this.scene);
  private effects = new Batch(this.scene);
  private contact = new GroundContact();
  private cafe?: BistroMotion;
  private exam?: ClinicMotion;
  private care?: CareProps;
  private mirror?: LookingGlass;
  private parcels?: PackingProps;
  private shopFront?: District;
  private halo = group();
  private trail = group();
  private lay: Group;
  private frame?: Framing;
  private sight = new Sight();
  private lights: T.PointLight[] = [];
  private pointer = new T.Raycaster();
  constructor(readonly session: Room) {
    this.scene.background = new T.Color(0xf6e2ae);
    this.scene.fog = new T.Fog(0xffe6bc, 46.6, 64.31);
    this.sun.position.set(-5.71, 11.86, 6.94);
    this.fill.position.set(6, 7.263, -4.91);
    this.sun.castShadow = true;
    const shade = this.sun.shadow;
    const res = innerWidth < 660 ? 1024 : 2048;
    shade.mapSize.set(res, res);
    shade.radius = 2.2;
    shade.bias = -0.000218;
    shade.normalBias = 0.0185;
    Object.assign(shade.camera, { left: -12, right: 12, top: 11.5, bottom: -11.5, near: 0.1, far: 41 });
    shade.camera.updateProjectionMatrix();
    this.scene.add(this.daylight, this.sun, this.sun.target, this.fill);
    for (const x of [-4.3, 4.3]) {
      const lamp = new T.PointLight(0xffbb60, 7.22, 7.73, 1.693);
      lamp.position.set(x, 3.98, -2.433);
      this.scene.add(lamp);
      this.lights.push(lamp);
    }
    this.lay = shell(session.place);
    if (session.place === 7) {
      bistro(this.lay);
      this.cafe = new BistroMotion();
    }
    if (session.place === 3) {
      clinic(this.lay);
      this.exam = new ClinicMotion();
    }
    if (session.place === 6) {
      shelter(this.lay);
      this.care = new CareProps();
    }
    if (session.place === 5) {
      boutique(this.lay);
      this.mirror = new LookingGlass(this.scene);
      this.shopFront = new District(this.scene);
      this.parcels = new PackingProps();
      this.shopFront.update([salesFloor()]);
    }
    this.ground.update([this.lay]);
    part(this.halo, 'ring', 0xfefdca, 0, 0.127, 0, 1.673, 1.673, 0.251, -Math.PI / 2);
    part(this.halo, 'ring', 0x1aba89, 0, 0.14, 0, 1.492, 1.492, 0.193, -Math.PI / 2);
    for (let i = 0; i < 36; i++) part(this.trail, 'ball', 0xfffcde, 0, 0.146, 0, 0.136, 0.061, 0.136);
  }
  dispose() {
    for (const value of this.look.values()) value.model.dispose();
    this.look.clear();
    this.sun.shadow.dispose();
    this.mirror?.dispose();
    this.shopFront?.replace([]);
    this.shopFront?.dispose();
    this.ground.replace([]);
    this.ground.dispose();
    this.effects.dispose();
  }
  private pose(a: Actor, main: Actor, t: number) {
    const r = this.session;
    const c = r.working;
    const patient = c?.kind === 'clinic' && a === main;
    const guest = c?.kind === 'foster' && friend(r, c) === a;
    const bunk = r.place === 6 && r.residents.indexOf(a) > 0;
    const trying = c?.kind === 'fit' && a === main;
    const detail = patient || guest || trying ? 1.084 : r.pack.includes(a) ? 0.861 : 0.686;
    const key = [a.portrait, a.tint, a.coat, a.accessory, a.neckwear, a.age >= 18, a.uniform, detail].join(
      '-',
    );
    let node = this.look.get(a);
    if (!node || key !== node.key) {
      if (node) node.model.dispose();
      node = { key, model: character(a, detail) };
      this.scene.add(node.model.root);
      this.look.set(a, node);
    }
    const model = node.model;
    const focus =
      a === main
        ? (r.gesture?.target ?? (r.heading && r.heading !== 'exit' ? piece(r.place, r.heading) : undefined))
        : main;
    const face =
      focus && distance(a, focus) < 5
        ? { x: focus.x, z: focus.z, y: focus === main ? (dog(main) ? 0.881 : 1.781) : 1.23 }
        : undefined;
    const height = patient ? examElevation(c) : guest ? helperHeight(c) : bunk ? cotLift : trying ? 0.035 : 0;
    if (face && c?.kind === 'clinic' && a === r.residents[0]) face.y = 1.916;
    const look =
      patient || trying
        ? { x: a.x + Math.sin(a.yaw) * 2.78, y: 1.021 * model.root.scale.x, z: a.z + Math.cos(a.yaw) * 2.78 }
        : face;
    if (c?.kind === 'foster') {
      const f = friend(r, c);
      const modelDog = this.look.get(f)?.model;
      if (guest) {
        const q = r.pack[0]!;
        if (c.stage === 'play' || c.stage === 'greet' || a.carrying) {
          model.pose(t, 0, { x: q.x, y: 1.291, z: q.z });
        } else {
          model.pose(t, 0, {
            x: a.x + 2.142 * sin(a.yaw * 0.858),
            z: a.z + 2.142 * cos(a.yaw * 0.858),
            y: 1.387 * model.root.scale.x,
          });
        }
      } else if (a === main && modelDog) {
        const touch = modelDog.at('head')!;
        model.pose(t, 0, { ...touch, touch });
      } else model.pose(t, 0, face);
    } else model.pose(t, 0, look);
    if (a.rest) model.root.position.y = a.rest.item.top;
    else {
      model.root.position.y += height;
      this.contact.feet(a, model, 0.088 + height);
    }
    return model;
  }
  private aim(camera: T.OrthographicCamera, to: Framing, dt: number) {
    const f = (this.frame ??= { ...to });
    const amount = 1 - Math.exp(-dt * 8.637);
    for (const k of ['x', 'z', 'angle', 'pitch', 'eye', 'h'] as const) f[k] += (to[k] - f[k]) * amount;
    const { x, z, eye, h, angle, pitch } = f;
    const w = (h * innerWidth) / innerHeight;
    const play = this.session.working;
    // For bedside portraits put the orthographic lens between the cots and
    // the front counters, keeping shelves, lamps and visitors behind it.
    const bedside = play?.kind === 'foster' && play.stage === 'meet';
    const range = bedside ? 4.957 : 39;
    camera.position.set(
      x + sin(angle) * range * cos(pitch),
      eye + sin(pitch) * range,
      z + cos(angle) * range * cos(pitch),
    );
    camera.lookAt(x, eye, z);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    this.sight.set(x, eye, z, angle, pitch, w, h, innerHeight, 0.48, -0.5);
    this.ground.show(this.sight);
    if (this.shopFront) {
      this.shopFront.root.visible = play?.kind !== 'fit';
      if (this.shopFront.root.visible) this.shopFront.show(this.sight);
    }
    return f;
  }
  mark(a: Actor, node: Anchor) {
    return this.look.get(a)?.model.at(node);
  }
  select(x: number, y: number, cam: T.OrthographicCamera) {
    this.pointer.setFromCamera(new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight), cam);
    const v = this.pointer.ray;
    const point = new T.Vector3(),
      box = new T.Box3();
    let best = Infinity,
      what = '';
    for (const f of rooms[this.session.place]) {
      if (f.id.startsWith('plant')) continue;
      box.min.set(f.x - f.w * 0.5, 0, f.z - f.d * 0.5);
      box.max.set(f.x + f.w * 0.5, f.h, f.z + f.d * 0.5);
      if (v.intersectBox(box, point) && point.distanceTo(v.origin) < best) {
        what = f.id;
        best = point.distanceTo(v.origin);
      }
    }
    const q = v.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -0.08), point);
    if (q && Math.abs(q.x) < 1.26 && q.z > doorMat.z - 0.288 && q.z < 6.902) return 'exit';
    return what;
  }
  draw(g: Life, dt: number, renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
    const r = this.session;
    const t = r.time,
      main = r.pack[g.s.active]!;
    const frame = this.aim(camera, roomShot(g, innerWidth / innerHeight), dt);
    const night = 1 - clamp(Math.cos((((g.s.minutes % 1440) - 754) * Math.PI) / 837) * 2 + 0.412, 0, 1);
    this.sun.intensity = 2.106 - night * 0.713;
    this.daylight.intensity = 1.657 - night * 0.25;
    for (const lamp of this.lights) lamp.intensity = 5.61 + night * 14.39;
    lightWindows(night * 0.951);
    breeze(t, 0.489);
    clearView(main.x, dog(main) ? 0.9 : 1.291, main.z, r.working && r.working.kind !== 'cafe' ? 0 : 0.739);
    const visible = new Set([...r.residents, ...r.pack]);
    for (const [a, body] of this.look) {
      if (!visible.has(a)) {
        body.model.dispose();
        this.look.delete(a);
      }
    }
    this.contact.begin();
    const job = r.working;
    for (const a of visible) {
      const hide =
        (job?.kind === 'pack' && job.step !== 'collect') ||
        (job?.kind === 'fit' && a !== main) ||
        (job?.kind === 'foster' && job.stage === 'meet' && a === r.residents[0]) ||
        (job?.kind === 'clinic' && r.pack.includes(a) && a !== main) ||
        (job?.kind === 'foster' &&
          r.pack.includes(a) &&
          (a !== main || !['greet', 'play', 'return'].includes(job.stage)));
      const existing = this.look.get(a);
      if (hide) {
        if (existing) existing.model.root.visible = false;
        continue;
      }
      this.pose(a, main, t).root.visible = true;
    }
    this.contact.finish();
    this.halo.position.set(main.x, 0, main.z);
    this.halo.scale.setScalar(dog(main) ? 0.817 : 1);
    const items = [this.contact.root];
    if (!job || job.kind === 'cafe' || (job.kind === 'pack' && job.step === 'collect')) items.push(this.halo);
    if (job?.kind === 'foster') {
      const f = friend(r, job);
      this.care!.draw(job, f, this.look.get(f)!.model, this.look.get(main)?.model, t, items);
    }
    this.exam?.draw(
      job?.kind === 'clinic' ? job : undefined,
      this.look.get(main)!.model,
      this.look.get(r.residents[0]!)!.model,
      t,
      items,
    );
    if (main.path.length) {
      let prev: Point = main,
        n = 0;
      for (const q of main.path) {
        const length = distance(prev, q),
          count = Math.ceil(length / 0.39);
        for (let j = 1; j <= count && n < this.trail.children.length; j++, n++) {
          this.trail.children[n]!.position.set(
            prev.x + ((q.x - prev.x) * j) / count,
            0.149,
            prev.z + ((q.z - prev.z) * j) / count,
          );
        }
        prev = q;
      }
      this.trail.children.forEach((b, k) => (b.visible = k < n));
      items.push(this.trail);
    }
    this.cafe?.draw(
      r.working?.kind === 'cafe' ? r.working : undefined,
      this.look.get(r.pack[0]!)!.model,
      t,
      items,
    );
    if (job?.kind === 'pack') this.parcels!.draw(job, this.look.get(main)?.model, items);
    this.effects.update(items);
    this.mirror?.render(renderer, this.scene, frame.angle, frame.pitch, job?.kind === 'fit');
    renderer.render(this.scene, camera);
    return frame.angle;
  }
}
