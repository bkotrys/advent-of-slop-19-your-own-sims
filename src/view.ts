import { Planting } from './world/planting.ts';
import { settling } from './rest.ts';
import { bathMotion, bathtub } from './home.ts';
import { lightWindows } from './world/joinery.ts';
import { WetTrails } from './world/wet.ts';
import { Lake, jumpHeight, positionInWater } from './world/lake.ts';
import { boardHeight } from './world/shore.ts';
import { landing, pool } from './swim.ts';
import { Photo } from './photos.ts';
import { Studio } from './studio.ts';
import { garden } from './world/garden.ts';
import { clearView, cutout } from './world/sightline.ts';
import { breeze } from './world/sprigs.ts';
import { terrain } from './world/terrain.ts';
import { District } from './world/district.ts';
import { Sight } from './world/visibility.ts';
import { Props } from './props.ts';
import { T, Batch, group, part, shapes, type Group } from './sculpt.ts';
import { ground, lot, interior, furniture } from './scenery.ts';
import { character, attention } from './cast.ts';
import { type Life, type Actor, day, weather, dog, size } from './life.ts';
import {
  places,
  fixtures,
  pt,
  distance,
  decor,
  clamp,
  shirt,
  seeded,
  type Point,
  type Decor,
  type Fixture,
} from './town.ts';

const color = new T.Color(),
  up = new T.Vector3(0, 1, 0),
  plane = new T.Plane(up, -0.065);
type Puppet = {
  portrait: number;
  coat?: number;
  senior: boolean;
  skin: number;
  accessory: number;
  neckwear?: number;
  model: ReturnType<typeof character>;
};
export class View {
  private scene = new T.Scene();
  private studio?: Studio;
  private photo?: Photo;
  private models: ReturnType<typeof character>[] = [];
  portrait(next?: Photo) {
    this.initialized = false;
    this.endPortrait();
    this.photo = next;
    if (!next) {
      this.follow();
      return;
    }
    this.models = next.cast.map((a) => character(a, next.solo ? 1.32 : 1.04));
  }
  private endPortrait() {
    for (const model of this.models) model.dispose();
    this.models = [];
    this.photo = undefined;
  }
  exportPicture(g: Life) {
    // Use the display's composition even on a small phone. Restore the original
    // drawing buffer and pixel budget whether encoding succeeds or fails.
    const long = Math.max(innerWidth, innerHeight);
    const scale = clamp(long * devicePixelRatio, 2048, 3072) / long;
    const r = this.renderer;
    try {
      r.setDrawingBufferSize(innerWidth, innerHeight, scale);
      this.draw(g, 0);
      const data = this.canvas.toDataURL('image/png');
      if (!data.startsWith('data:image/png')) throw Error('PNG');
      return data;
    } finally {
      this.resize();
      this.draw(g, 0);
    }
  }
  private renderer: T.WebGLRenderer;
  private cam = new T.OrthographicCamera(-12, 12, 8, -8, 0.1, 157);
  private sun = new T.DirectionalLight(0xffefd0, 1.94);
  private sky = new T.HemisphereLight(0xfffaff, 0xffddb5, 1.73);
  private pointer = new T.Raycaster();
  private puppets = new Map<Actor, Puppet>();
  private sight = new Sight();
  private land = new District(this.scene);
  private meadow: ReturnType<typeof garden>;
  private lots = places.map(() => new District(this.scene));
  private room = new District(this.scene);
  private layout?: Group;
  private animation = new Batch(this.scene);
  private focus = pt(0, 0);
  private ring = group();

  readonly props = new Props();
  private rain = group();
  private moths = group();
  private lights = Array.from({ length: 3 }, () => new T.PointLight(0xffb54c, 0, 9, 1.66));
  private lampSites = fixtures
    .filter((f) => f.type === 'lantern' || f.type === 'lamp')
    .map((f) => ({ x: f.x, z: f.z, y: f.type === 'lamp' ? 1.77 : 2.88 }));
  private splash = group();
  private trail = group();
  private guide = group();
  private sample = new District(this.scene);
  private furnKey = '';
  private rainSeed = seeded(1919);
  private initialized = false;
  private yaw = 0.51;
  private angle = 0.51;
  private scale = 1;
  private zoom = 1;
  private pan = pt(0, 0);
  private snapped = true;
  private showGuide = '';
  private stageTime = 0;
  private scenery: { root: Group; high: { f: Fixture; node: Group }[] }[] = [];
  private scentMarks = group();
  private sparkles = group();
  private lake = new Lake(this.scene);
  private plants = new Planting(this.scene);
  private wet = new WetTrails(this.scene);
  private swimming = false;
  private lakeYaw = 0;
  private race = false;
  constructor(readonly canvas: HTMLCanvasElement) {
    const r = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    this.scene.background = new T.Color(0xfde5b5);
    this.scene.fog = new T.Fog(0xffedc6, 59, 86);
    this.sun.castShadow = true;
    const res = innerWidth < 700 ? 1024 : 2048;
    this.sun.shadow.mapSize.set(res, res);
    this.sun.shadow.bias = -0.00032;
    this.sun.shadow.normalBias = 0.026;
    Object.assign(this.sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 0.1, far: 91 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.radius = 2;
    this.scene.add(this.sky, this.sun, this.sun.target, ...this.lights);
    for (let i = 0; i < 36; i++) {
      const moth = group(this.moths);
      for (const s of [-1, 1]) {
        const wing = group(moth);
        part(
          wing,
          'ball',
          [0xffcf33, 0xea6434, 0xffeee0, 0x68a6ff][i % 4]!,
          s * 0.11,
          0,
          0,
          0.224,
          0.036,
          0.298,
        );
        part(wing, 'ball', 0xfff8cf, s * 0.11, 0, -0.139, 0.152, 0.04, 0.16);
      }
    }
    const fill = new T.DirectionalLight(0xfffbde, 0.5);
    fill.position.set(6, 5, -11);
    this.scene.add(fill);
    const field = terrain();
    this.scene.add(field.plane);
    this.meadow = garden(this.scene, field.meadow);
    this.land.update([ground()]);
    for (let i = 0; i < places.length; i++) {
      const g = lot(i);
      const high = [];
      for (const node of g.children) {
        const f = node.userData.fixture as Fixture | undefined;
        if (
          f &&
          [
            'back',
            'building',
            'pine',
            'tree',
            'stand',
            'tent',
            'lantern',
            'mail',
            'cafeTable',
            'hurdle',
            'kennel',
            'tunnel',
            'log',
            'shelf',
            'kitchen',
          ].includes(f.type)
        )
          high.push({ f, node: node as Group });
      }
      this.scenery.push({ root: g, high });
      this.lots[i]!.update([g]);
    }
    for (const [w, c, y] of [
      [1.968, 0xfffdea, 0.129],
      [1.878, 0x24bd93, 0.143],
    ] as const)
      part(this.ring, 'ring', c, 0, y, 0, w, w, 0.44, -Math.PI / 2);

    for (let i = 0; i < 6; i++) {
      const paw = group(this.scentMarks);
      part(paw, 'cylinder', 0xff9f0b, 0, 0, -0.055, 0.33, 0.06, 0.24);
      for (const toe of [-1, 0, 1])
        part(paw, 'cylinder', 0xffd132, toe * 0.147, 0.01, 0.16 - Math.abs(toe) * 0.059, 0.121, 0.07, 0.131);
    }
    for (let j = 0; j < 12; j++)
      part(this.sparkles, 'bud', j % 3 === 0 ? 0xff9c16 : 0xfff9a9, 0, 0, 0, 0.1, 0.19, 0.1);
    for (let i = 0; i < 38; i++) part(this.trail, 'ball', 0xfff3bd, 0, 0.163, 0, 0.125, 0.095, 0.125);
    for (let i = 0; i < 480; i++) {
      const rand = this.rainSeed;
      part(
        this.rain,
        'box',
        0xc7e6f4,
        rand() * 34 - 17,
        rand() * 16,
        rand() * 34 - 17,
        0.018,
        0.407,
        0.018,
        0,
        0,
        0.214,
      );
    }
    for (let i = 0; i < 28; i++)
      part(this.splash, 'ball', i % 2 ? 0xa9eded : 0xffffff, 0, 0, 0, 0.183, 0.192, 0.182);
    this.resize();
  }
  resize() {
    const ratio = Math.max(
      0.65,
      Math.min(devicePixelRatio, 1.9, Math.sqrt(2350000 / (innerWidth * innerHeight))),
    );
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(innerWidth, innerHeight, false);
  }
  reset() {
    this.showGuide = '';
    this.wet.reset();
    this.initialized = false;
    this.angle = this.yaw = 0.51;
    this.scale = this.zoom = 1;
    this.endPortrait();
    for (const { model } of this.puppets.values()) model.dispose();
    this.puppets.clear();
    this.follow();
  }
  follow() {
    this.snapped = true;
    this.pan = pt(0, 0);
  }
  turn(sign: number) {
    this.yaw += (sign * Math.PI) / 2;
  }
  magnify(m: number) {
    this.zoom = clamp(this.zoom * m, 0.52, 2.38);
  }
  centerAt(q: Point) {
    this.snapped = false;
    this.pan = pt(q.x, q.z);
  }
  panBy(dx: number, dy: number) {
    const a = this.projectDown(innerWidth / 2, innerHeight / 2),
      b = this.projectDown(innerWidth / 2 + dx, innerHeight / 2 + dy);
    const old = this.snapped ? this.focus : this.pan;
    this.centerAt(pt(clamp(old.x + a.x - b.x, -39, 39), clamp(old.z + a.z - b.z, -39, 39)));
  }
  direction(x: number, y: number) {
    const a = this.swimming ? this.lakeYaw : this.angle;
    return pt(Math.cos(a) * x + Math.sin(a) * y, Math.cos(a) * y - Math.sin(a) * x);
  }
  projectDown(x: number, y: number, height = 0.065) {
    plane.constant = -height;
    this.pointer.setFromCamera(new T.Vector2((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight), this.cam);
    const v = this.pointer.ray.intersectPlane(plane, new T.Vector3())!;
    return pt(v.x, v.z);
  }
  pickProp(x: number, y: number, place: number) {
    const lot = this.scenery[place];
    if (!lot || !this.lots[place]?.root.visible) return;
    const interactive = [
      'building',
      'stand',
      'cafeTable',
      'kennel',
      'tent',
      'fountain',
      'dock',
      'pierSign',
      'hurdle',
      'tunnel',
      'finish',
      'bench',
      'desk',
      'mail',
      'garden',
      'sofa',
      'chair',
      'cushion',
      'kitchen',
      'tub',
      'bowl',
      'kennelyard',
      'ball',
      'shelf',
      'table',
    ];
    this.pointer.setFromCamera(new T.Vector2((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight), this.cam);
    const props = [...lot.root.children, ...(place === 4 && this.layout ? this.layout.children : [])].filter(
      (o) => o.visible && interactive.includes(o.userData.fixture?.type),
    );
    const hits = this.pointer.intersectObjects(props, true);
    for (const hit of hits) {
      if ((hit.object as T.Mesh).geometry === shapes.shadow || cutout(hit.point, this.cam)) continue;
      let root = hit.object;
      while (root.parent && root.parent !== lot.root && root.parent !== this.layout) root = root.parent;
      if (root.userData.fixture) return root.userData.fixture as Fixture;
    }
  }
  actorPosition(a: Actor) {
    return this.puppets.get(a)?.model.root.position ?? a;
  }
  screen(q: Point, height = 0) {
    const v = new T.Vector3(q.x, height, q.z).project(this.cam);
    return { x: ((1 + v.x) * innerWidth) / 2, y: ((1 - v.y) * innerHeight) / 2 };
  }
  private camera(life: Life, dt: number) {
    const race = life.round?.kind === 'race';
    const show = life.round?.kind === 'show';
    const focus = life.s.task?.started ? life.s.family[life.s.task.who]! : life.active;
    const swim = !!life.dip;
    const portrait = innerWidth / innerHeight < 0.883;
    this.lakeYaw = portrait ? -Math.PI / 2 : 0;
    const resting = focus.pose === 'rest' || focus.pose === 'sleep';
    const center =
      focus.pose === 'wash'
        ? bathtub
        : focus.pose === 'sleep'
          ? pt(0, 0)
          : resting && focus.rest
            ? focus.rest.seat
            : focus;
    const target = swim ? pool : (this.photo?.origin ?? (this.snapped ? center : this.pan));
    const m = 1 - Math.exp(-dt * 8.6);
    if (
      !this.initialized ||
      this.race !== race ||
      this.swimming !== swim ||
      distance(this.focus, target) > 16
    ) {
      this.focus = pt(target.x, target.z);
      this.initialized = true;
    }
    this.race = race;
    this.swimming = swim;
    this.focus.x += (target.x - this.focus.x) * m;
    this.focus.z += (target.z - this.focus.z) * m;
    this.angle += ((race ? Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2 : this.yaw) - this.angle) * m;
    const closeup =
      life.s.task?.started &&
      ['train', 'pet', 'play', 'treat', 'bark', 'social', 'wash', 'meal', 'rest'].includes(life.s.task.act);
    this.scale +=
      ((race
        ? 1.13
        : focus.pose === 'sleep' && this.snapped
          ? Math.min(1.197, (innerWidth / innerHeight) * 0.969)
          : closeup && this.snapped
            ? Math.max(1.58, this.zoom)
            : this.zoom) -
        this.scale) *
      m;
    const frame = this.photo?.compose(innerWidth / innerHeight);
    const lakeHeight = portrait
      ? Math.max(17.66, (10.81 * innerHeight) / innerWidth)
      : Math.max(innerHeight < 490 ? 12.026 : 10.566, (16.748 * innerHeight) / innerWidth);
    const h = swim
        ? lakeHeight
        : (frame?.h ??
          (show
            ? Math.max(innerHeight < 490 ? 6.73 : 5.7, (4.32 * innerHeight) / innerWidth)
            : Math.max(13.45, (9.25 * innerHeight) / innerWidth) / this.scale)),
      w = (h * innerWidth) / innerHeight;
    const x = this.focus.x,
      z = this.focus.z;
    const alpha = swim ? this.lakeYaw : frame || show ? 0 : this.angle;
    const elevation = swim
      ? portrait
        ? 0.908
        : 0.789
      : (frame?.elevation ??
        (show ? 0.235 : race ? 0.456 : this.scale > 1 ? 0.75 - (this.scale - 1) * 0.178 : 0.75));
    const eye = swim ? 0.364 : (frame?.eye ?? (show ? -0.155 : 0.65));
    this.cam.position.set(
      x + Math.sin(alpha) * 52 * Math.cos(elevation),
      eye + 52 * Math.sin(elevation),
      z + Math.cos(alpha) * 52 * Math.cos(elevation),
    );
    this.cam.lookAt(x, eye, z);
    Object.assign(this.cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
    if (frame && this.photo?.set) {
      this.studio ??= new Studio();
      this.studio.update(this.photo.set, this.photo.origin, w / h, this.renderer);
      return;
    }
    this.sight.set(x, eye, z, alpha, elevation, w, h, this.canvas.height, 11 / 23, -10 / 23);
    this.land.show(this.sight);
    this.meadow(this.sight);
    const main = life.round ? life.pup : focus;
    const pos = this.puppets.get(main)?.model.root.position;
    const projected = (main.pose === 'swim' || main.pose === 'wash' || resting) && pos ? pos : main;
    const height =
      resting && main.rest
        ? main.rest.item.top + (dog(main) ? 0.443 : 0.716)
        : dog(main)
          ? main.pose === 'wash'
            ? 1.318
            : 0.794
          : 1.291;
    clearView(
      projected.x,
      height,
      projected.z,
      frame || show || main.pose === 'sleep' ? 0 : main.pose === 'rest' ? 0.821 : closeup ? 1.119 : 1.087,
    );
    // Cut away only scenery that intersects the line of sight to the character.

    for (const [i, l] of this.lots.entries()) {
      const center = places[i]!.p;
      l.root.visible = this.sight.covers(center.x, 3, center.z, 17);
      if (!l.root.visible) continue;
      const lot = this.scenery[i]!;
      let change = false;
      for (const { f, node } of lot.high) {
        const length =
          (f.type === 'pine' || f.type === 'tree' ? 5.5 : f.type === 'building' ? 8.7 : 3.1) /
          Math.tan(elevation);
        const halfW = f.w * 0.5 + 0.35,
          halfD = f.d * 0.5 + 0.29;
        // A group occupies more than the centre ray. Keep the whole row
        // clear in photos, including the paws nearest the edge of frame.
        const posing = !!this.photo || show;
        const hide =
          posing &&
          f.z > z &&
          f.z - z < length + halfD &&
          Math.abs(f.x - x) < halfW + (this.photo?.solo ? 1.27 : 2.86);
        if (node.visible === hide) {
          node.visible = !hide;
          change = true;
        }
      }
      if (change) l.update([lot.root]);
      l.show(this.sight);
    }
    const sx = Math.round(x),
      sz = Math.round(z);
    this.sun.position.set(sx - 11, 23, sz + 10);
    this.sun.target.position.set(sx, 0, sz);
  }
  private light(life: Life, nodes: Group[]) {
    const night = life.s.task?.act === 'sleep' && life.s.task.started ? life.s.task : null;
    const h = (life.s.minutes / 60) % 24;
    const hour = night ? h + (h < 7.5 ? 7.5 - h : 31.5 - h) * clamp(night.time / night.duration, 0, 1) : h,
      overcast = weather(day(life.s));
    const shine = clamp(Math.sin((((hour % 24) - 6.1) * Math.PI) / 13.12) * 2, 0, 1);
    lightWindows(1 - shine);
    breeze(this.stageTime, [0.74, 1.26, 1.97][overcast]!);
    this.sky.color.setHex(0x99a9f3).lerp(color.setHex(0xfffaff), shine);
    this.sky.intensity = 1.016 + 0.63 * shine;
    this.sun.intensity = (0.32 + 1.73 * shine) * (1 - overcast * 0.216);
    this.sun.color.setHex(0xff9958).lerp(color.setHex(0xffefd0), shine);
    const lamps = this.lampSites.concat(
      life.s.furnishings.filter((p) => p.kind === 3).map((p) => ({ x: p.x, z: p.z, y: 1.75 })),
    );
    lamps.sort((a, b) => distance(a, this.focus) - distance(b, this.focus));
    this.lights.forEach((lamp, i) => {
      const q = lamps[i]!;
      lamp.position.set(q.x, q.y, q.z);
      lamp.intensity = (1 - shine) * clamp(17 - distance(this.focus, q), 0, 1) * 18;
    });
    if (overcast !== 2 && !this.photo && shine > 0.43) {
      const t = this.stageTime;
      this.moths.children.forEach((m, i) => {
        const p = places[i % 9]!.p,
          offset = i * 1.76;
        m.position.set(
          p.x + 5 * Math.sin(offset + 0.47 * t),
          1.01 + 0.44 * Math.sin(offset + t * 1.92),
          p.z + 5.68 + 2.36 * Math.cos(offset + t * 0.636),
        );
        m.rotation.y = Math.atan2(2.35 * Math.cos(offset + 0.47 * t), -1.5 * Math.sin(offset + t * 0.636));
        m.visible = distance(m.position, this.focus) < 16 && !(i % 9 === 4 && m.position.z < 5);
        const wing = 0.7 + Math.sin(t * 21 + i) * 0.76;
        m.children[0]!.rotation.z = -wing;
        m.children[1]!.rotation.z = wing;
      });
      nodes.push(this.moths);
    }
    if (overcast === 2) {
      this.rain.position.set(this.focus.x, -1, this.focus.z);
      const indoors = Math.abs(this.focus.x) < 7 && this.focus.z < 4 && this.focus.z > -6;
      if (!indoors) {
        for (const [i, drop] of this.rain.children.entries())
          drop.position.y = 16 - ((this.stageTime * 13 + i * 5.726) % 16);
        nodes.push(this.rain);
      }
    }
  }
  private drawPortrait(t: number, scene: T.Scene) {
    const focus = this.photo!.focus();
    for (const model of this.models) {
      if (model.root.parent !== scene) scene.add(model.root);
      model.pose(t, 0, focus);
    }
    this.renderer.render(scene, this.cam);
  }
  draw(life: Life, dt: number, preview?: Decor, moving = -1) {
    this.stageTime += dt;
    const t = this.stageTime,
      s = life.s,
      items: Group[] = [];
    this.camera(life, dt);
    if (this.photo?.set) {
      this.drawPortrait(t, this.studio!.scene);
      return;
    }
    this.light(life, items);
    if (this.photo) this.plants.draw([], this.sight, life, undefined, t);
    this.lake.draw(items, this.sight, t, life);
    const key = s.floor + ':' + !!this.photo + ':' + moving + JSON.stringify(s.furnishings);
    if (this.furnKey !== key) {
      this.layout = interior(
        s.floor,
        s.furnishings.filter(
          (p, i) =>
            i !== moving &&
            (!this.photo || this.photo.origin.x || this.photo.origin.z || Math.abs(p.x) > 3 || p.z < -1),
        ),
      );
      this.room.replace([this.layout]);
      this.furnKey = key;
    }
    this.room.show(this.sight);
    this.sample.root.visible = !!preview;
    if (preview) {
      const id = [preview.kind, preview.tint, preview.rot, preview.x, preview.z, moving, key].join('.');
      if (id !== this.showGuide) {
        this.guide = group();
        furniture(decor[preview.kind]!.type, this.guide, shirt[preview.tint]);
        this.showGuide = id;
        part(
          this.guide,
          'ring',
          life.canPlace(preview, moving) ? 0x14824c : 0xed3a2f,
          0,
          0.114,
          0,
          2.48,
          2.48,
          0.8,
          -Math.PI / 2,
        );
        this.guide.position.set(preview.x, 0.14, preview.z);
        this.guide.rotation.y = (preview.rot * Math.PI) / 2;
        this.sample.replace([this.guide]);
      }
      this.sample.show(this.sight);
    }
    for (const { model } of this.puppets.values()) model.root.visible = false;
    if (this.photo) {
      this.animation.update(items);
      this.drawPortrait(t, this.scene);
      return;
    }
    const main = life.round ? life.pup : life.active;
    const clue = life.scent;
    if (clue && dog(main) && !preview && !life.round && !s.task) {
      const angle = Math.atan2(clue.x - main.x, clue.z - main.z),
        d = distance(main, clue);
      for (const [j, mark] of this.scentMarks.children.entries()) {
        const u = j * 0.71 + 1.24;
        mark.visible = d > u;
        mark.position.set(
          main.x + u * Math.sin(angle) + 0.144 * Math.cos(angle) * (-1) ** j,
          0.115,
          main.z + u * Math.cos(angle) - 0.144 * Math.sin(angle) * (-1) ** j,
        );
        mark.rotation.y = angle;
        mark.scale.setScalar(0.93 + Math.sin(j * 1.6 - t * 5) * 0.24);
      }
      for (const [j, spark] of this.sparkles.children.entries()) {
        const u = (t * 0.76 + j * 0.618) % 1;
        spark.position.set(
          clue.x + 0.48 * Math.cos(j * 2.7),
          0.12 + u * 1.37,
          clue.z + 0.42 * Math.sin(j * 2.7),
        );
        spark.scale.set(0.137, 0.25, 0.137).multiplyScalar(Math.sin(u * Math.PI));
      }
      items.push(this.scentMarks, this.sparkles);
    }
    this.wet.start();
    const actors = [...s.family, ...s.town];
    const modelOf = (who: Actor) => this.puppets.get(who)?.model;
    for (const a of actors.sort((a, b) => Number(dog(b)) - Number(dog(a)))) {
      const extent = a.pose === 'swim' ? 7.26 : a.move ? 2.387 : 2.02;
      const acting = s.task?.started && (a === life.pup || a === life.human);
      if (a !== main && !acting && !this.sight.covers(a.x, 1.173, a.z, extent)) continue;
      let puppet = this.puppets.get(a);
      if (
        !puppet ||
        puppet.portrait !== a.portrait ||
        puppet.coat !== a.coat ||
        puppet.senior !== a.age >= 18 ||
        puppet.skin !== a.tint ||
        puppet.accessory !== a.accessory ||
        puppet.neckwear !== a.neckwear
      ) {
        puppet?.model.dispose();
        puppet = {
          portrait: a.portrait,
          coat: a.coat,
          senior: a.age >= 18,
          skin: a.tint,
          accessory: a.accessory,
          neckwear: a.neckwear,
          model: character(a, s.family.includes(a) ? 0.831 : 0.574),
        };
        this.scene.add(puppet.model.root);
        this.puppets.set(a, puppet);
      }
      const jump = life.round?.jump || 0;
      const dip = a === main && a.pose === 'swim' ? life.dip : undefined;
      const bath =
        s.task?.started && a.pose === 'wash' && dog(a)
          ? bathMotion(s.task.time, s.task.duration, a.portrait, size(a))
          : null;
      const napTask =
        s.task?.started && (s.task.act === 'sleep' || a === s.family[s.task.who]) ? s.task : null;
      const nap =
        a.rest && (a.pose === 'rest' || a.pose === 'sleep')
          ? settling(napTask?.time ?? 6 - a.wait, napTask ? napTask.duration - napTask.time : a.wait, a)
          : null;
      let height = dip ? jumpHeight(dip) : (bath?.air ?? nap?.air ?? 0);
      if (a === main && life.round?.kind === 'race') height = 1.396 * Math.sin((Math.PI * jump) / 0.65);
      puppet.model.pose(t, height, attention(life, a, modelOf));
      const root = puppet.model.root;
      if (
        s.task?.started &&
        s.task.act === 'play' &&
        a.pose === 'play' &&
        (a === s.family[s.task.who] || a === s.family[s.task.partner])
      ) {
        const pal = s.family[s.task.partner]!,
          buddy = s.family[s.task.who]!;
        const phi =
          Math.atan2(a.x - (pal.x + buddy.x) / 2, a.z - (pal.z + buddy.z) / 2) +
          (s.task.time * Math.PI * 4) / s.task.duration;
        root.position.x = (buddy.x + pal.x) * 0.5 + Math.sin(phi) * 0.81;
        root.position.z = (buddy.z + pal.z) * 0.5 + Math.cos(phi) * 0.81;
        root.rotation.y = phi + Math.PI * 0.78;
      }
      if (bath) {
        root.position.set(bath.x, bath.floor + bath.air, bath.z);
        root.rotation.y = bath.turn;
      }
      if (nap) {
        root.position.set(nap.x, nap.floor + nap.air, nap.z);
        root.rotation.y +=
          Math.atan2(Math.sin(a.yaw - root.rotation.y), Math.cos(a.yaw - root.rotation.y)) * nap.t;
      }
      if (dip) positionInWater(dip, root, a.portrait);
      else root.position.y += boardHeight(root.position.x, root.position.z);
      root.visible = true;
      if (a.wet) this.wet.animal(a, puppet.model, items, t);
      if (a === main && !life.round && !nap && !bath && a.pose !== 'sleep') {
        this.ring.position.set(
          root.position.x,
          boardHeight(root.position.x, root.position.z),
          root.position.z,
        );
        this.ring.scale.setScalar(dog(a) ? 0.845 : 0.931);
        items.push(this.ring);
        if (a.path.length && a.pose !== 'fetch') {
          let prev: Point = a,
            k = 0;
          for (const q of a.path) {
            const d = distance(prev, q),
              n = Math.ceil(d / 0.493);
            for (let j = 1; j <= n && k < this.trail.children.length; j++, k++) {
              this.trail.children[k]!.position.set(
                prev.x + ((q.x - prev.x) * j) / n,
                0.191,
                prev.z + ((q.z - prev.z) * j) / n,
              );
            }
            prev = q;
            if (k === this.trail.children.length) break;
          }
          this.trail.children.forEach((v, i) => (v.visible = i < k));
          items.push(this.trail);
        }
      }
      const wet = dip
        ? Math.max(
            0,
            1 - Math.abs(dip.elapsed - landing) * 1.416,
            dip.phase === 'ashore' ? 1 - dip.age * 1.814 : 0,
          )
        : 0;
      if ((bath && bath.blend > 0.3) || wet > 0) {
        this.splash.scale.setScalar(dip ? wet : 0.676);
        this.splash.position.set(root.position.x, bath ? 0.595 : 0, root.position.z);
        for (const [i, p] of this.splash.children.entries()) {
          const n = (t * 1.3 + i * 0.482) % 1;
          p.position.set(
            Math.sin(i * 12) * (0.47 + n),
            0.36 + Math.sin(n * Math.PI) * 0.95,
            Math.cos(i * 12) * (0.47 + n),
          );
          p.scale.setScalar(0.12 * (1 - n) + 0.07);
        }
        items.push(this.splash);
      }
    }
    this.wet.finish(t, this.sight);
    if (!this.photo) this.plants.draw(items, this.sight, life, modelOf(life.human), t);
    this.props.draw(life, items, modelOf, t, this.sight);
    this.animation.update(items);
    this.renderer.render(this.scene, this.cam);
  }
}
