import { T, Batch, bar, group, part, type Group } from './sculpt.ts';
import { seeded, type Point } from './town.ts';

type SetDesign = { sky: number; glow: number; floor: number; edge: number; key: number; rim: number };
const designs: SetDesign[] = [
  { sky: 0x63c1c4, glow: 0xfff2b9, floor: 0xf3e7ad, edge: 0xc3d792, key: 0xffebce, rim: 0xfffbd6 },
  { sky: 0xef927e, glow: 0xffdfb8, floor: 0xffc7a6, edge: 0xf1a585, key: 0xffeed9, rim: 0xffe6cb },
  { sky: 0x202657, glow: 0x6358a6, floor: 0x535da4, edge: 0x36376b, key: 0xf8e3ff, rim: 0xaca8ff },
];

// The painted sweep fills the frame behind the physical set. A separate
// transparent plane catches the moving paw and tail shadows.
function sweep() {
  const uniforms = {
    sky: { value: new T.Color() },
    glow: { value: new T.Color() },
    floorTone: { value: new T.Color() },
    edge: { value: new T.Color() },
  };
  const shader = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 v;
      void main(){ v=uv; gl_Position=vec4(position.xy, .999, 1.); }`,
    fragmentShader: `uniform vec3 sky, glow, floorTone, edge;
      varying vec2 v;
      void main(){
        float light=1.-smoothstep(.0,.79,length((v-vec2(.45,.426))*vec2(.85,1.3)));
        vec3 paper=mix(sky,glow,light);
        float groundLight = (1.-smoothstep(.1,.77,length((v-vec2(.48,.255))*vec2(.96,1.6))));
        vec3 floorColor=mix(edge,floorTone,groundLight);
        vec3 ink=mix(floorColor,paper,smoothstep(.285,.498,v.y));
        float textureNoise=fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00583))))-.5;
        gl_FragColor=vec4(ink,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=.016*textureNoise;
      }`,
  });
  const canvas = new T.Mesh(new T.PlaneGeometry(2, 2), shader);
  canvas.frustumCulled = false;
  canvas.renderOrder = -100;
  const color = (design: SetDesign) => {
    uniforms.sky.value.setHex(design.sky);
    uniforms.glow.value.setHex(design.glow);
    uniforms.floorTone.value.setHex(design.floor);
    uniforms.edge.value.setHex(design.edge);
  };
  return { canvas, color };
}
const { PI, cos, sin } = Math;

function daisy(parent: Group, x: number, y: number, z: number, size: number, shade: number, angle: number) {
  const g = group(parent, x, y, z, angle);
  g.scale.setScalar(size);
  const leaves = 9;
  for (let i = 0; i < leaves; i++) {
    const a = (2 * PI * i) / leaves;
    part(g, 'ball', shade, -0.29 * sin(a), 0.29 * cos(a), 0, 0.227, 0.54, 0.123, -0.13, 0, a);
  }
  part(g, 'ball', 0xffb120, 0, 0, 0.07, 0.407, 0.407, 0.172);
  for (let j = 0; j < 7; j++) {
    part(g, 'ball', 0xffdb4d, 0.117 * sin(j * 0.91), 0.117 * cos(j * 0.91), 0.147, 0.044, 0.044, 0.033);
  }
}
function stems(parent: Group, x: number, y: number, s: number, random: () => number) {
  const g = group(parent, x, y, -1);
  g.scale.setScalar(s);
  for (let i = 0; i < 9; i++) {
    const angle = (i - 4) * 0.277,
      d = 0.47 + 0.61 * random();
    const leaf = group(g, 0, 0, i * 0.005, random() * 0.45 - 0.2);
    leaf.rotation.z = angle;
    const c = [0x287a5b, 0x409553, 0x5ca869, 0xb0cb52, 0x397d5c][i % 5]!;
    part(leaf, 'ball', c, 0, 0.39 * d, 0, 0.192, 0.78 * d, 0.06, 0, 0.6);
    bar(leaf, 0x95c35d, 0, 0, 0.021, 0, 0.67 * d, 0.021, 0.011);
  }
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * (0.27 + 0.1 * random()),
      h = 0.59 + random() * 0.364;
    bar(g, 0x559552, 0, 0.066, 0.06, dx, h, 0.12, 0.021);
    daisy(
      g,
      dx,
      h,
      0.14,
      0.208 + random() * 0.133,
      [0xfff1de, 0xffc041, 0xfff9eb][i]!,
      random() * 0.86 - 0.43,
    );
  }
}

function meadow(root: Group, w: number) {
  const rand = seeded(1301);
  const unit = Math.min(1, w / 0.767);
  const g = group(root);
  g.scale.setScalar(unit);
  g.position.y = (1 - unit) * 0.186;
  w = (w / unit) * (1 + 0.213 * (1 - unit));
  for (const s of [-1, 1]) {
    const x = s * w;
    const bank = group(g, x, 0.023, -1.85);
    for (let i = 0; i < 7; i++) {
      const a = i / 6;
      part(
        bank,
        'ball',
        [0x9cd899, 0xb5dc8d, 0x90ceb0][i % 3]!,
        -s * w * 0.63 * a,
        -0.054 - rand() * 0.084,
        -0.127 * a,
        0.59,
        0.22 + rand() * 0.097,
        0.14,
      );
    }
    for (let i = 0; i < 4; i++) {
      const u = group(g, x * (1 - 0.12 * i), -0.02 - rand() * 0.067, -1.48 - 0.023 * i);
      const h = 0.1 + rand() * 0.126;
      bar(u, 0x765741, 0, 0, 0, 0, h, 0, 0.016);
      part(u, 'ball', i % 2 ? 0x4ca078 : 0x82bd66, 0, h, 0.02, 0.127 + rand() * 0.077, h * 1.14, 0.122);
      part(u, 'ball', 0x97cd6d, 0.038, h + 0.012, 0.05, 0.077, h * 0.87, 0.087);
    }
    for (let i = 0; i < 3; i++) {
      const px = x * (0.683 + i * 0.183);
      stems(g, px, -0.152 - i * 0.018, 0.25 + rand() * 0.096, rand);
    }
    for (let i = 0; i < 12; i++) {
      const px = x * (0.56 + rand() * 0.65);
      const y = -0.147 - rand() * 0.11;
      daisy(
        g,
        px,
        y,
        -0.951 + i * 0.012,
        0.029 + rand() * 0.046,
        i % 4 === 0 ? 0xff9671 : 0xfff4e3,
        rand() - 0.5,
      );
    }
    if (unit < 0.84) {
      const front = group(root, s * w * unit * 0.973, -0.324, -0.84);
      front.scale.setScalar(0.19 + unit * 0.064);
      stems(front, 0, 0, 1.094, rand);
      stems(front, -s * 0.43, -0.14, 0.783, rand);
    }
    const cloud = group(root, x * 0.735 * unit, 0.36 - rand() * 0.068, -2.16);
    cloud.scale.setScalar(0.467 + unit * 0.533);
    for (let i = 0; i < 6; i++)
      part(
        cloud,
        'ball',
        0xfffce5,
        (i - 2.5) * 0.064,
        rand() * 0.066,
        rand() * 0.04,
        0.17,
        0.086 + rand() * 0.081,
        0.13,
      );
  }
}

function party(g: Group, w: number) {
  const shades = [0xf36563, 0x2da994, 0xffc434, 0xffe3b2, 0xa38fca, 0x5ca3c4];
  const rand = seeded(1997);
  for (const s of [-1, 1]) {
    let prev = 0;
    for (let i = 0; i < 6; i++) {
      const ball = group(g, s * w * (0.893 + rand() * 0.178), -0.102 + i * 0.089, -1.47 + 0.053 * i);
      ball.scale.setScalar(Math.min(1, 0.17 + w * 1.23));
      const c = shades[(i + (s > 0 ? 1 : 4)) % 6]!;
      const size = 0.148 + 0.135 * rand();
      ball.rotation.z = s * (rand() - 0.5) * 0.547;
      part(ball, 'ball', c, 0, 0, 0, size * 0.853, size, size * 0.84);
      part(ball, 'cone', c, 0, -0.498 * size, 0, 0.023, 0.02, 0.02);
      part(
        ball,
        'ball',
        0xfff9dd,
        -size * 0.21,
        0.201 * size,
        size * 0.315,
        size * 0.077,
        0.147 * size,
        0.039 * size,
        -0.39,
        -0.317,
        -0.48,
      );
      let xx = 0,
        yy = -0.501 * size;
      for (let j = 1; j <= 12; j++) {
        const nx = 0.025 * sin(j * 0.561),
          ny = yy - 0.051;
        bar(ball, 0xfff3cf, xx, yy, 0, nx, ny, 0, 0.00246);
        xx = nx;
        yy = ny;
      }
    }
    for (let i = 0; i < 40; i++) {
      const xx = s * w * (0.43 + rand() * 0.635),
        yy = rand() - 0.5;
      const c = shades[Math.floor(rand() * 6)]!;
      part(
        g,
        i % 4 ? 'box' : 'ball',
        c,
        xx,
        yy,
        -1.038 + rand() * 0.21,
        0.008 + rand() * 0.017,
        0.013 + rand() * 0.026,
        0.005,
        rand() * 2,
        rand() * 2,
        rand() * 4,
      );
    }
    const steps = Math.max(4, Math.ceil(w * 8));
    for (let i = 0; i <= steps; i++) {
      const x = (w * i) / steps,
        y = 0.526 - 0.096 * sin((PI * i) / steps);
      if (i) {
        const d = w / steps;
        bar(g, 0x8e5840, s * (x - d), prev, -1.91, s * x, y, -1.91, 0.0043);
        const j = (i + (s > 0 ? 2 : 0)) % 6;
        const flag = part(
          g,
          'cone',
          shades[j]!,
          s * (x - d * 0.5),
          (y + prev) * 0.5 - 0.043,
          -1.905,
          d * 0.86,
          0.105,
          0.012,
          0,
          0,
          PI + Math.atan((y - prev) / (s * d)),
        );
        flag.scale.z = 0.009;
      }
      prev = y;
    }
  }
}
function night(g: Group, w: number) {
  const rand = seeded(1874);
  const unit = Math.min(1, w / 0.754);
  const x = -w * 0.633;
  const moon = group(g, x, 0.298, -1.241);
  moon.scale.setScalar(unit);
  moon.rotation.z = -0.49;
  // Stacked arcs give the crescent real thickness and a soft bevel.
  for (let i = 0; i < 81; i++) {
    const u = i / 80,
      a = PI * (0.286 + u * 1.43),
      r = 0.007 + 0.087 * sin(PI * u);
    part(moon, 'ball', 0xffd96d, 0.116 * cos(a), 0.125 * sin(a), 0, r, r, r);
  }
  for (const s of [-1, 1]) {
    const offset = w * s;
    for (let i = 0; i < 43; i++) {
      const x = offset * (0.13 + 0.92 * rand()),
        y = rand() * 0.71 - 0.18;
      if (s === -1 && Math.hypot(x + w * 0.633, y - 0.298) < 0.17 * unit) continue;
      const q = group(g, x, y, -1.71 + rand() * 0.065);
      const h = 0.007 + 0.045 * rand() ** 3;
      if (i % 4) {
        part(q, 'ball', 0xfff2cf, 0, 0, 0, h * 0.36, h * 0.36, h * 0.36);
      } else {
        const shade = i % 3 ? 0xffe5a1 : 0xf9bdc1;
        part(q, 'ball', shade, 0, 0, 0, 0.29 * h, 1.3 * h, 0.32 * h);
        part(q, 'ball', shade, 0, 0, 0, h, 0.29 * h, 0.32 * h);
        q.rotation.z = rand() * 0.83;
      }
    }
    for (let i = 0; i < 14; i++) {
      const q = group(
        g,
        offset * (0.276 + 0.773 * rand()),
        -0.148 + rand() * 0.104 + (1 - unit) * 0.256,
        -1.635 + rand() * 0.087,
      );
      q.scale.setScalar(unit);
      const h = 0.194 + rand() * 0.274;
      for (let j = 0; j < 3; j++)
        part(
          q,
          'cone',
          [0x252955, 0x33396b, 0x41497f][j]!,
          0,
          h * (0.05 + j * 0.25),
          j * 0.002,
          h * (0.52 - j * 0.115),
          h * 0.61,
          0.065,
        );
    }
    for (let i = 0; i < 6; i++) {
      const cx = offset * (0.946 + rand() * 0.18),
        y = rand() * 0.2 - 0.231;
      const radius = (0.097 + rand() * 0.186) * unit;
      part(g, 'ball', 0x6675a7, cx, y, -0.99, radius, radius * 0.612, radius * 0.723);
    }
  }
}

// The scenery is a static 3D diorama. Photograph it once through a wider
// aperture, then composite in linear light behind the sharp animated actors.
function lens(target: T.WebGLRenderTarget) {
  const aperture = { value: new T.Vector2() };
  const material = new T.ShaderMaterial({
    uniforms: { picture: { value: target.texture }, aperture },
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 v;
      void main(){v=uv; gl_Position=vec4(position.xy,.999,1.);}`,
    fragmentShader: `uniform sampler2D picture;
      uniform vec2 aperture;
      varying vec2 v;
      void main(){
        float fade = smoothstep(.16,.47, v.y);
        vec2 spread=aperture*(.53+.47*fade);
        vec3 film=texture2D(picture,v).rgb*2.;
        for(int i=0;i<14;i++){
          float r=sqrt((float(i)+.5)/14.);
          float a=float(i)*2.399963;
          film+=texture2D(picture,v+spread*r*vec2(cos(a),sin(a))).rgb;
        }
        film/=16.;
        film=mix(film, vec3(.96,.87,.78),.052*fade);
        film*=1.-.172*dot(v-.5,v-.5);
        gl_FragColor=vec4(film,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=.013*(fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00583))))-.5);
      }`,
  });
  const result = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  result.frustumCulled = false;
  result.renderOrder = -100;
  const setAperture = (aspect: number) =>
    aperture.value.set(0.0065 / aspect, 0.0065).multiplyScalar(Math.min(1, 0.44 + aspect * 0.6));
  return { result, setAperture };
}

export class Studio {
  scene = new T.Scene();
  private background = sweep();
  private shadow = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.ShadowMaterial({ opacity: 0.26, color: 0x492942, depthWrite: false }),
  );
  private offscreen = new T.Scene();
  private props = new Batch(this.offscreen);
  private film = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  private lens = lens(this.film);
  private camera = new T.OrthographicCamera(-1, 1, 0.5, -0.5, 0.1, 10);
  private softLight = new T.DirectionalLight(0xfff0ce, 1.36);
  private ambient = new T.HemisphereLight(0xfffdfb, 0xffddb5, 2.14);
  private key = new T.DirectionalLight();
  private rim = new T.DirectionalLight();
  private sky = new T.HemisphereLight(0xfffafe, 0xffdebf, 1.54);
  private last = '';
  constructor() {
    this.shadow.rotation.x = -PI / 2;
    this.shadow.receiveShadow = true;
    this.shadow.renderOrder = -1;
    this.key.castShadow = true;
    const shade = this.key.shadow;
    shade.mapSize.set(1024, 1024);
    Object.assign(shade.camera, { left: -4.6, right: 4.6, bottom: -4.6, top: 4.6, near: 0.1, far: 32 });
    shade.camera.updateProjectionMatrix();
    shade.bias = -0.00034;
    shade.normalBias = 0.009;
    shade.radius = 3.12;
    this.camera.position.set(0, 0, 4);
    this.softLight.position.set(-4, 7, 5);
    this.offscreen.add(this.background.canvas, this.softLight, this.ambient);
    this.scene.add(
      this.lens.result,
      this.key,
      this.rim,
      this.sky,
      this.shadow,
      this.key.target,
      this.rim.target,
    );
  }
  update(theme: number, origin: Point, aspect: number, renderer: T.WebGLRenderer) {
    const tag = [theme, origin.x, origin.z, aspect].join(',');
    if (this.last === tag) return;
    const { x, z } = origin,
      design = designs[theme - 1]!;
    this.background.color(design);
    this.shadow.position.set(x, 0.065, z);
    this.shadow.material.opacity = theme === 3 ? 0.46 : 0.196;
    this.key.position.set(x - 4.1, 7.77, z + 4.746);
    this.key.target.position.set(x, 1, z);
    this.key.color.setHex(design.key);
    this.key.intensity = 2.04;
    this.rim.position.set(x + 5.73, 3.8, z - 3.61);
    this.rim.target.position.set(x, 1, z);
    this.rim.color.setHex(design.rim);
    this.rim.intensity = theme === 3 ? 2.16 : 1.26;
    this.sky.color.setHex(theme === 3 ? 0xe0d5ff : 0xfffafe);
    this.sky.groundColor.setHex(theme === 3 ? 0xb7afdb : 0xffdebf);
    const set = group();

    const fill = [meadow, party, night][theme - 1]!;
    fill(set, aspect * 0.5);
    this.props.update([set]);
    for (const node of this.props.root.children) node.receiveShadow = node.castShadow = false;
    this.ambient.color.setHex(theme === 3 ? 0xc1bdff : 0xfffdfb);
    const long = 1320;
    this.film.setSize(Math.round(long * Math.min(1, aspect)), Math.round(long * Math.min(1, 1 / aspect)));
    this.camera.left = -aspect * 0.5;
    this.camera.right = aspect * 0.5;
    this.camera.updateProjectionMatrix();
    this.lens.setAperture(aspect);
    const before = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(this.film);
      renderer.render(this.offscreen, this.camera);
    } finally {
      renderer.setRenderTarget(before);
    }
    this.last = tag;
  }
  dispose() {
    this.props.dispose();
    this.film.dispose();
    this.lens.result.geometry.dispose();
    this.lens.result.material.dispose();
    this.background.canvas.geometry.dispose();
    this.background.canvas.material.dispose();
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
    this.key.shadow.dispose();
  }
}
