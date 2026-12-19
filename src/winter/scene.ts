import type { Life } from '../life.ts';
import { T, Batch } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { clearView } from '../world/sightline.ts';
import { display } from '../display.ts';
import { road, slope, tangent, routes, type Sled } from './run.ts';
import { lamplight, panorama, horizons, blanket, groves, courseGates } from './landscape.ts';
import { Team } from './team.ts';

function snowfall() {
  const rng = seeded(191955);
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 3900 }, () => rng()),
      3,
    ),
  );
  const material = new T.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDistance: { value: 0 } },
    vertexShader: `uniform float uTime,uDistance;
  void main(){
    vec3 drop=vec3(fract(position.x+uTime*.019)-.5,fract(position.y-uTime*(.059+.067*position.x)),fract(position.z+uDistance/44.)-.5);
    drop*=vec3(34.,16.,44.);
    drop.y-=3.;
    drop.x+=.38*sin(15.*position.z+uTime*2.);
    vec4 p=modelViewMatrix*vec4(drop,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(29.*(.52+position.y)/max(1.,-p.z),1.,6.);
  }`,
    fragmentShader: `void main(){
    float opacity=1.-smoothstep(.07,.5,distance(gl_PointCoord,vec2(.5)));
    gl_FragColor=vec4(.962,.983,1.,opacity*.73);
  }`,
    transparent: true,
    depthWrite: false,
  });
  const points = new T.Points(geo, material);
  points.frustumCulled = false;
  return points;
}
export class WinterStage {
  readonly route: number;
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(54, 1, 0.05, 129);
  private trees = new Batch(this.scene);
  private moving = new Batch(this.scene);
  private light = new T.DirectionalLight();
  private team: Team;
  private ground: ReturnType<typeof blanket>;
  private sky: ReturnType<typeof panorama>;
  private gates: ReturnType<typeof courseGates>;
  private forest: ReturnType<typeof groves>;
  private section = -1000;
  private snow = snowfall();
  private glow: ReturnType<typeof lamplight>;
  private elapsed = 0;
  constructor(g: Life) {
    const i = (this.route = g.s.sled!.route);
    this.ground = blanket(i);
    this.sky = panorama(i);
    this.gates = courseGates(i);
    const lights: T.Vector3[] = [];
    this.forest = groves(i, lights);
    this.glow = lamplight(lights, i);
    this.scene.add(this.glow);
    const night = i === 2;
    this.scene.fog = new T.Fog(horizons[i]!, night ? 13 : 18, night ? 42 : 57);
    const sun = this.light;
    sun.color.setHex(night ? 0xa9d3ff : i === 1 ? 0xffba70 : 0xffe6c1);
    sun.intensity = night ? 1.693 : 2.398;
    const skyLight = new T.HemisphereLight(
      night ? 0x9aabff : 0xfffbff,
      night ? 0x964f93 : 0xb8d4ff,
      night ? 1.513 : 1.695,
    );
    const rim = new T.DirectionalLight(night ? 0xffab69 : 0xfff0ce, night ? 1.303 : 0.758);
    rim.position.set(-4.76, 3.54, -8.82);
    sun.castShadow = true;
    const shade = sun.shadow;
    const size = innerWidth < 620 || display.mode === 'light' ? 1024 : 2048;
    shade.mapSize.set(size, size);
    shade.bias = -0.000324;
    shade.normalBias = 0.018;
    shade.radius = 2;
    Object.assign(shade.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.1, far: 68 });
    shade.camera.updateProjectionMatrix();
    this.scene.add(skyLight, rim, sun, sun.target, this.ground, this.sky, this.snow);
    this.team = new Team(g, this.scene);
  }
  private frame(s: Sled) {
    const cam = this.camera,
      aspect = (cam.aspect = innerWidth / innerHeight);
    const tall = aspect < 0.89,
      small = innerHeight < 519;
    const d = s.meters,
      i = this.route;
    const z = -d,
      y = slope(d, i);
    const center = road(d, i),
      x = center + s.offset;
    const len = this.team.length;
    const steady = s.phase !== 'ride',
      finish = s.phase === 'score';
    const tilt = steady ? 0 : display.close ? s.rush * 0.986 : 0;
    cam.fov = (tall ? 66 : steady ? 54 : 58) + tilt;
    if (steady || s.camera === 2) {
      const yaw = Math.atan(tangent(d, i));
      const angle =
        yaw +
        (finish && s.camera === 0
          ? s.offset > 1
            ? -0.591
            : 0.591
          : steady
            ? [tall ? 0.655 : 0.903, tall ? -0.71 : -0.94, 0.131][s.camera]!
            : 0.144);
      const distance = steady
        ? tall
          ? Math.max(7.3, 4.099 / aspect)
          : finish
            ? 7.19
            : small
              ? 6.194
              : 4.71
        : tall
          ? 6.616
          : 5.341;
      const h = steady ? (s.camera === 1 ? 3.691 : 2.113) : 2.73;
      const aim = steady ? (tall ? len * 0.366 : len * 0.292) : 1.927;
      const cy = steady
        ? finish
          ? tall
            ? -0.8
            : small
              ? -0.664
              : 0.02
          : small
            ? -0.925
            : tall
              ? -0.163
              : i === 2
                ? 0.437
                : 0.097
        : 0.357;
      cam.position.set(x + Math.sin(angle) * distance, y + h, z - Math.cos(angle) * distance);
      cam.lookAt(road(d - aim, i) + s.offset * 0.61 + s.tail * 0.39, y + cy, z + aim);
    } else if (s.camera === 1) {
      cam.position.set(road(d - len, i) + s.tail * 0.656, y + (tall ? 17.15 : 14.14), z + len + 4.519);
      cam.lookAt(road(d, i) + s.offset * 0.502, y, z + (tall ? 1.113 : 2.109));
    } else {
      const follow = tall ? 7.85 : 7.172;
      const back = len + follow;
      const offset = tall ? 1.87 : 3.527;
      const drift = road(d - len, i) - follow * tangent(d - len, i) + s.tail * 0.71 + offset;
      const behind = road(d - back, i);
      cam.position.set(
        Math.max(behind - 5.01, Math.min(behind + 5.01, drift)),
        y + (tall ? 9.441 : 7.193),
        z + back,
      );
      cam.lookAt(road(d - 0.741, i) + s.offset * 0.634, y + (small ? -1.743 : -0.845), z + 0.741);
    }
    cam.updateProjectionMatrix();
    this.sky.position.copy(cam.position);
    this.sky.position.y -= steady ? 0 : 4;
    this.light.position.set(center + 14, y + (i === 1 ? 11 : 21), z + 13);
    this.light.target.position.set(center, y, z);
  }
  draw(g: Life, dt: number, renderer: T.WebGLRenderer) {
    const s = g.s.sled!,
      d = s.meters,
      i = s.route;
    if (s.paused) dt = 0;
    const t = (this.elapsed += dt);
    clearView(0, 0, 0, 0);
    this.frame(s);
    const tile = Math.floor(d / 8);
    if (tile !== this.section) {
      this.section = tile;
      this.trees.update(this.forest.filter((f) => Math.abs(f.d - tile * 8) < 65).map((f) => f.g));
    }
    const parts = this.team.position(s, t, dt);
    for (const [k, { g, d: at, medal, cloth }] of this.gates.gates.entries()) {
      if (at - d > 58 || at - d < -46) continue;
      // Keep the chase camera clear as the runners pass a gate.
      if (d > at + 1.67 && s.camera !== 2) continue;
      medal.rotation.y = t * 1.988;
      medal.position.y = 1.493 + Math.sin(t * 3) * 0.131;
      medal.visible = s.passed <= k;
      for (const [j, flag] of cloth.entries())
        flag.rotation.y = (j ? 1 : -1) * (0.18 + 0.171 * Math.sin(t * 4.82 + at + j));
      parts.push(g);
    }
    if (d > routes[i]!.length - 58) parts.push(this.gates.finish);
    this.moving.update(parts);
    this.snow.position.set(road(d, i), slope(d, i), -d);
    this.glow.material.uniforms.pixels!.value = renderer.domElement.height;
    this.snow.material.uniforms.uTime!.value = t;
    this.snow.material.uniforms.uDistance!.value = d;
    renderer.render(this.scene, this.camera);
  }
  dispose() {
    this.team.dispose();
    this.light.shadow.dispose();
    this.trees.dispose();
    this.moving.dispose();
    this.sky.material.map!.dispose();
    for (const node of [this.ground, this.sky, this.snow, this.glow]) {
      node.material.dispose();
      node.geometry.dispose();
    }
    this.scene.clear();
  }
}
