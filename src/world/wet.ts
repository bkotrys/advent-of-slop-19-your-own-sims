import { T, group, part, type Group } from '../sculpt.ts';
import { type Actor } from '../life.ts';
import type { Character } from '../cast.ts';
import { frames } from '../anatomy.ts';
import { clamp, distance, type Point, pt } from '../town.ts';
import { painted } from './textures.ts';
import { boardHeight } from './shore.ts';
import type { Sight } from './visibility.ts';

const { sin, cos, PI } = Math;
const maxTracks = 80;
type Print = Point & { size: number; damp: number; t: number; angle: number; y: number };
const pawMap = () => {
  const map = painted(64, (g) => {
    g.fillStyle = 'white';
    const oval = (x: number, y: number, w: number, h: number, turn = 0) => {
      g.beginPath();
      g.ellipse(x, y, w, h, turn, 0, PI * 2);
      g.fill();
    };
    oval(32, 23, 14, 12);
    oval(24, 18, 9, 7);
    oval(40, 18, 9, 7);
    for (const s of [-1, 1]) {
      oval(32 + s * 7, 46, 5.38, 8.85, -s * 0.238);
      oval(32 + s * 20.36, 37.28, 5.15, 7.77, -s * 0.481);
    }
    g.fillStyle = 'rgba(255,255,255,.52)';
    oval(11, 26, 2, 2);
    oval(45, 53, 1.3, 1.4);
  });
  return map;
};

function stampLayer() {
  const ink = new T.MeshBasicMaterial({
    map: pawMap(),
    color: 0x274448,
    depthWrite: false,
    transparent: true,
  });
  ink.customProgramCacheKey = () => 'drying-pads';
  ink.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `attribute float humidity;
      varying float wetAlpha;
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        wetAlpha=humidity;
      `,
      );
    shader.fragmentShader =
      'varying float wetAlpha;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        diffuseColor.a*=wetAlpha;
      `,
      );
  };
  const humidity = new T.InstancedBufferAttribute(new Float32Array(maxTracks), 1);
  humidity.setUsage(T.DynamicDrawUsage);
  const plane = new T.PlaneGeometry(1, 1);
  plane.rotateX(-PI * 0.5);
  plane.setAttribute('humidity', humidity);
  const mesh = new T.InstancedMesh(plane, ink, maxTracks);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.count = 0;
  mesh.visible = false;
  mesh.frustumCulled = false;
  return { mesh, humidity };
}

function droplets() {
  const drops = group();
  for (let i = 0; i < 34; i++) part(drops, 'ball', i % 3 ? 0x9fe5f4 : 0xd9fcff, 0, 0, 0, 1, 1, 1);
  return drops;
}
export class WetTrails {
  private marks: Print[] = [];
  private prev = new WeakMap<Actor, Point[]>();
  private layer = stampLayer();
  private matrix = new T.Matrix4();
  private waves = Array.from({ length: 4 }, droplets);
  private wavesUsed = 0;
  private scale = new T.Vector3();
  constructor(scene: T.Scene) {
    scene.add(this.layer.mesh);
  }
  reset() {
    this.marks.length = 0;
    this.layer.mesh.visible = false;
  }
  start() {
    this.wavesUsed = 0;
  }
  animal(a: Actor, model: Character, items: Group[], t: number) {
    if (!a.wet || !('feet' in model)) return;
    if (a.pose === 'swim' || a.pose === 'wash') return;
    const root = model.root,
      frame = frames[a.portrait]!;
    if (a.shake && this.wavesUsed < this.waves.length) {
      const drops = this.waves[this.wavesUsed++]!;
      const u = 1.42 - a.shake;
      drops.position.copy(root.position);
      drops.rotation.y = root.rotation.y;
      drops.scale.setScalar(root.scale.y);
      for (const [i, bead] of drops.children.entries()) {
        const v = (u - ((i * 0.614917) % 1) * 0.745 - 0.095) / 0.57;
        bead.visible = v >= 0 && v < 1;
        if (!bead.visible) continue;
        const s = i % 2 ? 1 : -1;
        const h = frame.stand + 0.13 + sin(i) * 0.143;
        const x = s * (frame.chest * 0.84 + v * (0.986 + 0.36 * cos(i * 3)));
        const z = cos(i * 59) * frame.span * 0.63 + v * sin(i * 1.442) * 0.914;
        const r = 0.056 * (1 - 0.37 * v) + 0.023 * sin(i);
        bead.position.set(x, h + (0.72 + 0.325 * cos(i)) * sin(PI * v) - v * v * h, z);
        bead.scale.set(r, r * 1.54, r);
        bead.rotation.z = s * (v * PI - 1.566);
      }
      items.push(drops);
    }
    if (!a.move || a.pose === 'rest' || a.wet < 3) return;
    const previous = this.prev.get(a) ?? [];
    for (const [index, p] of model.feet().entries()) {
      // Read the actual articulated toe positions. A raised paw leaves no
      // mark, and standing on one leg must never produce a stack of prints.
      if (p.y - root.position.y > 0.041) continue;
      if (previous[index] && distance(p, previous[index]!) < 0.289) continue;
      previous[index] = pt(p.x, p.z);
      this.marks.push({
        ...previous[index]!,
        size: frame.paw * 4.68 * root.scale.y,
        t,
        angle: root.rotation.y,
        y: 0.079 + boardHeight(p.x, p.z),
        damp: clamp(a.wet / 21, 0, 1),
      });
      if (this.marks.length > maxTracks) this.marks.shift();
    }
    this.prev.set(a, previous);
  }
  finish(t: number, sight: Sight) {
    const { mesh, humidity } = this.layer;
    while (this.marks.length && this.marks[0]!.t + 5.54 < t) this.marks.shift();
    let n = 0;
    for (const p of this.marks) {
      if (!sight.covers(p.x, p.y, p.z, 0.417, false)) continue;
      const life = clamp(1 - (t - p.t) / 5.54, 0, 1);
      const size = p.size * (0.862 + 0.138 * life);
      this.matrix.makeRotationY(p.angle);
      this.matrix.scale(this.scale.set(size, 1, size));
      this.matrix.setPosition(p.x, p.y, p.z);
      mesh.setMatrixAt(n, this.matrix);
      humidity.setX(n++, 0.652 * life * p.damp);
    }
    mesh.visible = !!n;
    mesh.count = n;
    if (n) {
      mesh.instanceMatrix.needsUpdate = true;
      humidity.needsUpdate = true;
    }
  }
}
