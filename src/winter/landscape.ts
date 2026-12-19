import { T, group, bar, part, shadow, type Group } from '../sculpt.ts';
import { seeded } from '../town.ts';
import { paw, brass, dark, walnut, ivory, sides } from '../world/facade.ts';
import { routes, road, slope, tracks } from './run.ts';
const { sin, cos, abs, PI } = Math;
const white = 0xf6fcff,
  red = 0xe64435,
  teal = 0x187470;
export const horizons = [0xd7efff, 0xffd6b0, 0x596494];

// A continuous panorama turns with the chase camera. The distant mountain
// silhouettes wrap at both ends and cost one draw call on a phone.
export function panorama(i: number) {
  const canvas = document.createElement('canvas'),
    w = (canvas.width = 3072),
    h = (canvas.height = 1024);
  const c = canvas.getContext('2d')!,
    rng = seeded(457179 + i);
  const night = i === 2;
  const sky = c.createLinearGradient(0, 0, 0, h * 0.54);
  sky.addColorStop(0, ['#25659c', '#665b95', '#0e1233'][i]!);
  sky.addColorStop(0.71, ['#71bdee', '#ef937d', '#1b2858'][i]!);
  sky.addColorStop(0.96, '#' + horizons[i]!.toString(16));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  if (night) {
    for (let j = 0; j < 1974; j++) {
      c.fillStyle = `rgba(255,255,255,${rng() * 0.85})`;
      c.fillRect(rng() * w, rng() * 471, 1.3, 1.3);
    }
    for (let l = 0; l < 2; l++)
      for (let x = 0; x < w; x++) {
        const a = (x * 2 * PI) / w;
        const y = 483 + 17 * sin(a * 7 + l) - 19 * (1 + sin(a * 4 + 1 + l)) * cos(a * 3 + 2 * l);
        const length = 107 + 63 * sin(a * 7) + 17 * rng() + 8 * cos(a * 95);
        const ribbon = c.createLinearGradient(x, y - length, x, y + 18);
        ribbon.addColorStop(0, 'rgba(97,120,255,0)');
        ribbon.addColorStop(0.64, l ? 'rgba(75,247,233,.16)' : 'rgba(183,125,255,.22)');
        ribbon.addColorStop(0.84, l ? 'rgba(71,255,207,.54)' : 'rgba(98,237,221,.39)');
        ribbon.addColorStop(1, 'rgba(94,235,213,0)');
        c.fillStyle = ribbon;
        c.fillRect(x, y - length, 1, length + 18);
      }
  } else {
    for (let j = 0; j < 42; j++) {
      const x = rng() * w,
        y = 305 + rng() * 133;
      c.fillStyle = 'rgba(255,252,239,.23)';
      c.beginPath();
      c.ellipse(x, y, 18 + rng() * 85, 2 + rng() * 5, -0.05, 0, PI * 2);
      c.fill();
    }
  }
  for (const x of [w * 0.186, w * 0.77]) {
    const y = 414,
      r = night ? 13 : 24;
    const glow = c.createRadialGradient(x, y, 4, x, y, 145);
    glow.addColorStop(0, night ? '#c6ebffbd' : '#fff4bf');
    glow.addColorStop(1, night ? '#b8daff00' : '#ffce6800');
    c.fillStyle = glow;
    c.fillRect(x - 145, y - 145, 290, 290);
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fillStyle = night ? '#fffbd9' : '#fff7dd';
    c.fill();
  }
  const layers = [
    ['#97c2e0', '#84a8cf', '#6494b3'],
    ['#dc9898', '#b7788a', '#885f7e'],
    ['#474c88', '#373e6c', '#2e355d'],
  ][i]!;
  const triangle = (
    color: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.lineTo(x3, y3);
    c.fill();
  };
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 36; k++) {
      const x0 = (k * w) / 36,
        x1 = x0 + w / 36;
      const x = x0 + rng() * (x1 - x0),
        y = 457 + j * 24 + rng() * 38,
        base = 595;
      const cap = night ? '#8092c2' : i ? '#ffd9c5' : '#eaf6ff';
      const tone = layers[j]!;
      for (const a of [-w, 0, w]) {
        const b = x + a;
        triangle(tone, b - 196, base, b, y, b + 175, base);
        triangle(cap, b, y, b - 33, y + ((base - y) * 33) / 196, b + 13, y + (base - y) * 0.205);
        triangle(
          cap,
          b + 9,
          y + (base - y) * 0.079,
          b + 27,
          y + ((base - y) * 27) / 175,
          b - 4,
          y + (base - y) * 0.231,
        );
        triangle(tone + '70', b, y, b - 42, base, b - 191, base);
        triangle(j === 0 ? '#69719649' : '#233c6752', b, y, b + 24, base, b + 175, base);
      }
    }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  const skybox = new T.Mesh(
    new T.SphereGeometry(110, 64, 32),
    new T.MeshBasicMaterial({ map, side: T.BackSide, depthWrite: false, fog: false }),
  );
  skybox.renderOrder = -2;
  return skybox;
}

function rise(lane: number, d: number) {
  const outer = Math.max(0, abs(lane) - 5.67);
  return (
    Math.min(1, outer * 1.1) * (0.327 + 0.169 * sin(d * 0.78 + lane * 0.32)) +
    Math.max(0, outer - 1.6) * (0.173 + 0.107 * cos(0.213 * d + lane * 0.19))
  );
}
export function blanket(i: number) {
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const lanes = [
    -96, -44, -28, -18, -13, -10, -8, -7, -6.5, -6, -5.75, -5.4, -5.22, -4.05, -3.93, -2.36, -1.7, -1.581,
    -0.724, -0.622, 0,
  ];
  lanes.push(
    ...lanes
      .slice(0, -1)
      .reverse()
      .map((v) => -v),
  );
  const n = lanes.length;
  const random = seeded(719);
  for (let d = -64; d <= routes[i]!.length + 75; d++) {
    const u = pos.length / 3;
    for (const [k, lane] of lanes.entries()) {
      const x = road(d, i) + lane,
        bank = rise(lane, d);
      const stripe = abs(lane);
      const edge = stripe >= 5.4 && stripe <= 6.5;
      const rut = [4.05, 1.7, 0.724].includes(stripe);
      pos.push(x, slope(d, i) + bank - (rut ? 0.02 : 0), -d);
      const shade = new T.Color(
        bank > 0.05 ? (edge ? 0xa2c2db : 0xe9f7ff) : stripe >= 5.22 ? 0xb7d2e7 : rut ? 0xb6d1e6 : 0xd9ecff,
      );
      shade.multiplyScalar(0.905 + random() * 0.072 + 0.028 * cos(x * 0.982 + d * 1.31));
      colors.push(...shade.toArray());
      if (k && u) {
        const m = u + k;
        indices.push(m - n - 1, m - n, m - 1, m - 1, m - n, m);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const snow = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.89 }));
  snow.receiveShadow = true;
  return snow;
}

function spruce(p: Group, h: number, rng: () => number) {
  const w = h * (0.291 + 0.157 * rng());
  part(p, 'cylinder', dark, 0, h * 0.204, 0, h * 0.087, h * 0.609, h * 0.087);
  shadow(p, 0, 0, w * 1.65, w * 1.56, 0.156);
  const tone = rng() > 0.58 ? 0x17504e : 0x2d6466;
  for (let k = 0; k < 4; k++) {
    const b = w * (1 - 0.184 * k),
      y = h * (0.332 + k * 0.164);
    const rz = (rng() - 0.5) * 0.063;
    part(p, 'fir', tone, 0, y, 0, b, h * 0.39, b, 0, k * 0.144, rz);
    part(
      p,
      'fir',
      k % 2 ? white : 0xdbeeff,
      0,
      y + 0.061 * h,
      0,
      b * 0.868,
      h * 0.354,
      b * 0.868,
      0,
      k * 0.144,
      rz,
    );
  }
}
function lodge(g: Group) {
  part(g, 'box', walnut, 0, 1.58, 0, 5.364, 3.8, 4.29);
  part(g, 'box', dark, 0, 0.289, 0, 5.51, 0.92, 4.45);
  for (const side of sides) {
    const x = side * 1.47;
    part(g, 'box', dark, x, 3.91, 0, 3.91, 0.37, 5.072, 0, 0, -side * 0.54);
    part(g, 'soft', white, x, 4.153, 0, 3.987, 0.34, 5.09, 0, 0, -side * 0.54);
    part(g, 'box', dark, x, 1.91, 2.229, 1.24, 1.4, 0.15);
    for (const a of sides)
      for (const b of sides)
        part(g, 'box', 0xffc14b, x + a * 0.251, 1.961 + b * 0.27, 2.32, 0.427, 0.477, 0.056);
    part(g, 'soft', white, x, 1.263, 2.357, 1.39, 0.12, 0.362);
    for (let k = 0; k < 11; k++) part(g, 'box', dark, 2.65 * side, k * 0.268 + 0.49, 2.08, 0.27, 0.15, 0.41);
  }
  part(g, 'box', dark, 0, 1.13, 2.227, 0.961, 2.26, 0.163);
  part(g, 'box', 0xb9442a, 0, 1.13, 2.32, 0.813, 2.096, 0.074);
  part(g, 'box', dark, 0, 4.08, 0, 2.3, 1.41, 4.284);
  part(g, 'box', 0x783c36, 1.89, 4.89, -1.12, 0.668, 2.049, 0.628);
  part(g, 'box', white, 1.89, 5.962, -1.12, 0.816, 0.248, 0.801);
}
function lamp(g: Group) {
  part(g, 'cylinder', dark, 0, 1.094, 0, 0.127, 2.464, 0.127);
  part(g, 'cup', brass, 0, 2.281, 0, 0.397, 0.195, 0.397);
  part(g, 'cup', 0xffe98a, 0, 2.533, 0, 0.435, 0.409, 0.435);
  part(g, 'cone', teal, 0, 2.89, 0, 0.691, 0.34, 0.691);
  part(g, 'cone', white, 0, 2.961, 0, 0.632, 0.325, 0.632);
}
export function groves(i: number, lights: T.Vector3[]) {
  const length = routes[i]!.length,
    random = seeded(13190 + i);
  const forest: { d: number; g: Group }[] = [];
  for (let d = -40; d <= length + 58; d += 8) {
    const g = group();
    for (const side of sides) {
      const place = (u: number, z: number, yaw = 0) =>
        group(g, road(z, i) + side * u, slope(z, i) + rise(side * u, z), -z, yaw);
      const village = (d === 0 && side === 1) || random() < (i === 1 ? 0.26 : 0.088);
      if (village) {
        const cabin = place(11.04, d + 2, -side * 1.162);
        lodge(cabin);
        for (const sign of sides) lights.push(cabin.localToWorld(new T.Vector3(sign * 1.47, 1.96, 2.38)));
      }
      for (let k = 0; k < 5; k++) {
        const q = d + random() * 8,
          u = (k < 2 && !village ? 7.46 : 15.74) + random() * (k < 2 ? 4.1 : 12.41);
        spruce(place(u, q, random() * 2 * PI), 3.7 + random() * 6.67, random);
      }
      if (d % 24 === 0) {
        const post = place(6.148, d);
        lamp(post);
        lights.push(post.localToWorld(new T.Vector3(0, 2.545, 0)));
      }
      for (let k = 0; k < 4; k++) {
        const a = place(5.991 + random() * 1.23, d + k * 1.95);
        const size = 0.41 + random() * 0.92;
        part(a, 'bud', k === 3 ? 0x8597ae : white, 0, -0.076, 0, size, size * 0.61, size * 1.24);
        if (k === 3) part(a, 'bud', white, 0, 0.161, 0, size * 0.9, size * 0.386, size * 1.14);
      }
      if ((d + 40) % 48 <= 16 || Math.abs(d) < 12) {
        for (let j = 0; j < 8; j += 4) {
          const q = d + j,
            u = 6.063;
          const start = road(q, i) + side * u,
            end = road(q + 4, i) + side * u;
          part(g, 'cylinder', red, start, slope(q, i) + 0.541, -q, 0.161, 1.532, 0.161);
          part(g, 'ball', white, start, slope(q, i) + 1.328, -q, 0.239, 0.181, 0.239);
          for (const h of [0.62, 1.031])
            bar(g, ivory, start, slope(q, i) + h, -q, end, slope(q + 4, i) + h, -q - 4, 0.106, 'box');
        }
      }
    }
    forest.push({ d, g });
  }
  return forest;
}
export function courseGates(i: number) {
  const { width, length } = routes[i]!;
  const gates = tracks[i]!.map(({ at, lane, bonus }, k) => {
    const m = group(undefined, road(at, i) + lane, slope(at, i), -at);
    const ink = bonus ? 0xff970b : k % 2 ? 0x008f9b : red;
    const cloth = [];
    for (const side of sides) {
      const pole = group(m, side * width, 0, 0);
      part(pole, 'cylinder', 0x243650, 0, 1.54, 0, 0.097, 3.08, 0.097);
      for (let a = 0; a < 3; a++) part(pole, 'cylinder', ink, 0, 0.411 + a * 0.554, 0, 0.142, 0.289, 0.142);
      part(pole, 'ball', brass, 0, 3.143, 0, 0.239, 0.234, 0.239);
      const flag = group(pole, 0, 2.388, 0);
      cloth.push(flag);
      part(flag, 'box', ink, side * 0.495, 0, 0, 1, 1.202, 0.058);
      part(flag, 'box', ivory, side * 0.096, 0, 0.035, 0.092, 1.199, 0.045);
      paw(flag, side * 0.582, 0, 0.061, 0.635, ivory);
      paw(flag, side * 0.582, 0, -0.061, 0.635, ivory);
      shadow(pole, 0, 0, 0.905, 0.68);
    }
    const medal = group(m, 0, 1.526, 0);
    if (bonus) {
      part(medal, 'cylinder', brass, 0, 0, 0, 0.767, 0.126, 0.767, PI / 2);
      part(medal, 'ring', ivory, 0, 0, 0.052, 0.728, 0.729, 0.752);
      paw(medal, 0, 0, 0.089, 0.49, dark);
    }
    return { g: m, d: at, medal, cloth };
  });
  const finish = group(undefined, road(length, i), slope(length, i), -length);
  for (const side of sides) {
    part(finish, 'cylinder', red, side * 5.7, 2.591, 0, 0.321, 5.512, 0.321);
    part(finish, 'cone', brass, side * 5.7, 5.622, 0, 0.728, 0.99, 0.728);
  }
  part(finish, 'box', teal, 0, 4.681, 0, 11.86, 1.459, 0.195);
  for (let j = -14; j <= 14; j++)
    for (const r of sides)
      if (abs(j) > 2)
        part(
          finish,
          'box',
          (j + (r + 1) * 0.5) % 2 ? ivory : 0x1d3148,
          j * 0.398,
          4.66 + r * 0.212,
          0.115,
          0.401,
          0.425,
          0.061,
        );
  paw(finish, 0, 4.678, 0.134, 1.339, brass);
  return { gates, finish };
}
export function lamplight(origins: T.Vector3[], i: number) {
  const geo = new T.BufferGeometry();
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      origins.flatMap((p) => p.toArray()),
      3,
    ),
  );
  const material = new T.ShaderMaterial({
    uniforms: { pixels: { value: 780 }, power: { value: i === 2 ? 1 : i === 1 ? 0.49 : 0.083 } },
    vertexShader: `
      uniform float pixels;
      varying float strength;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.z+=.284;
        strength=1.-smoothstep(11.,42.,-p.z);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(3.21*pixels/max(.1,-p.z),1.,319.);
      }`,
    fragmentShader: `
       uniform float power;
       varying float strength;
       void main(){
         float r=distance(gl_PointCoord,vec2(.5))*2.;
         float w=.42*exp(-r*r*5.7)+.77*exp(-r*r*34.)+.81*exp(-r*r*99.);
         gl_FragColor=vec4(1.,.693,.234,w*power*strength);
       }`,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const points = new T.Points(geo, material);
  points.renderOrder = 3;
  return points;
}
