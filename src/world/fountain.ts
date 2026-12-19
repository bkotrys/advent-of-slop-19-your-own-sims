import { T, group, part, type Group } from '../sculpt.ts';
import { grain } from './textures.ts';
import { Joinery, type XYZ } from './joinery.ts';
import { sightline } from './sightline.ts';
import { ivory, dark, walnut, brass, mint, scarlet, sides, paw } from './facade.ts';
import { Sprigs } from './sprigs.ts';
const { PI, cos, sin } = Math;
const tau = 2 * PI;
const viridian = 0x218482,
  glaze = 0x46b1a2,
  teal = 0x185c65,
  shell = 0xffdb94,
  bronze = 0xb06931,
  shadow = 0x4e3740;
const clock = { value: 0 };
export function waterClock(t: number) {
  clock.value = t;
}
const streams = 8;
const impact = 1.493;
const level = 0.594;
const pressure = 0.364;
export function jet(a: number, t: number) {
  const r = 0.854 + (impact - 0.854) * t;
  return new T.Vector3(cos(a) * r, 1.929 + pressure * t - (1.929 + pressure - level) * t * t, sin(a) * r);
}
// One continuous surface per jet, narrowing as gravity accelerates the
// stream. The lit crest travels down the tube and into a moving ripple.
function water() {
  const geo = new T.BufferGeometry();
  const points: number[] = [],
    normals: number[] = [],
    stroke: number[] = [],
    indices: number[] = [];
  const vertex = (p: T.Vector3, n: T.Vector3, u: number, v: number) => {
    const i = points.length / 3;
    points.push(...p.toArray());
    normals.push(...n.toArray());
    stroke.push(u, v);
    return i;
  };
  const radial = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const polygon = 80;
  const center = vertex(new T.Vector3(0, level, 0), up, -1, 0);
  for (let i = 0; i < polygon; i++) {
    const a = (tau * i) / polygon;
    const k = vertex(new T.Vector3(1.831 * cos(a), level, 1.831 * sin(a)), up, -1, 0);
    indices.push(center, 1 + ((i + 1) % polygon), k);
  }
  for (let i = 0; i < streams; i++) {
    const a = (tau * i) / streams;
    const lateral = new T.Vector3(-sin(a), 0, cos(a));
    const width = 10;
    const steps = 21;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const c = jet(a, t);
      const along = jet(a, t + 0.005)
        .sub(c)
        .normalize();
      const top = lateral.clone().cross(along);
      for (let q = 0; q < width; q++) {
        const angle = (tau * q) / width;
        radial.copy(top).multiplyScalar(cos(angle)).addScaledVector(lateral, sin(angle));
        const p = c.clone().addScaledVector(radial, 0.071 - 0.037 * t);
        const k = vertex(p, radial, t, angle);
        const next = k + (q === width - 1 ? 1 - width : 1);
        if (j > 0) indices.push(k - width, k, next, next, next - width, k - width);
      }
    }
  }
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute('stroke', new T.Float32BufferAttribute(stroke, 2));
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.279 });
  mat.customProgramCacheKey = () => 'cascade-1';
  mat.onBeforeCompile = (shader) => {
    sightline(shader);
    shader.uniforms.uFlow = clock;
    shader.uniforms.uWave = { value: grain };
    const shared = `varying vec3 vBasin;
    varying vec2 vJet;
    uniform float uFlow;
   `;
    shader.vertexShader =
      shared +
      'attribute vec2 stroke;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   vBasin=position;
   vJet=stroke;
   if(stroke.x>0.){
    float flow=sin(stroke.x*27.-uFlow*19.+stroke.y*2.);
    transformed+=normal*flow*.013*stroke.x;
   }`,
      );
    shader.fragmentShader =
      shared +
      'uniform sampler2D uWave;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
     #include <map_fragment>
     vec3 tone=vec3(.047,.579,.615);
     float gleam=0.;
     if(vJet.x<0.){
       vec2 p=vBasin.xz;
       vec4 n=texture2D(uWave,p*.231+uFlow*vec2(.033,-.017));
       vec4 shimmer=texture2D(uWave,p*.389+vec2(n.r*.069,.013*uFlow));
       float r=length(p);
       float a=atan(p.y,p.x);
       float wedge=floor(.5+a*1.2732395)*.78539816;
       float d=distance(p,vec2(cos(wedge),sin(wedge))*${impact});
       float wiggle=.056*(n.g-.5)+.047*(shimmer.g-.5);
       float ring=sin((d+wiggle)*26.-uFlow*6.86);
       float bubbles=1.-smoothstep(.067,.234,d+wiggle);
       float glow=smoothstep(.839,.995,ring)*(1.-smoothstep(.156,.846,d));
       float caustic=smoothstep(.829,.95,shimmer.r*.52+n.g*.48);
       tone=mix(vec3(.019,.246,.287),vec3(.108,.79,.716),.389+.52*n.r-.281*shimmer.g+.285*(r-1.11));
       tone*=1.-.39*smoothstep(1.58,1.807,r);
       gleam=.873*bubbles+.516*glow+.431*caustic;
     }else{
       float streak=cos(4.*vJet.y+.866*sin(vJet.x*22.-uFlow*14.));
       tone=mix(vec3(.069,.437,.561),vec3(.427,.894,.978),streak*.5+.5);
       gleam=.084+.386*smoothstep(.722,.965,streak);
     }
     diffuseColor.rgb=mix(tone,vec3(.896,1.,1.),gleam);
     `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
     #include <emissivemap_fragment>
     totalEmissiveRadiance+=diffuseColor.rgb*(.094+.171*gleam);
    `,
        );
  };
  const mesh = new T.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.userData.unique = true;
  return mesh;
}
function statue(g: Group) {
  const gold = 0xcf893b,
    patina = 0x83452a;
  const u = group(g, 0, 2.067, 0);
  const oval = (
    ink: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    rz = 0,
  ) => part(u, 'ball', ink, x, y, z, w, h, d, rx, 0, rz);
  oval(bronze, 0, 0.446, -0.087, 0.524, 0.814, 0.526, 0.414);
  oval(gold, 0, 0.463, 0.007, 0.461, 0.731, 0.427, 0.346);
  oval(teal, 0, 0.729, 0.083, 0.526, 0.134, 0.512, -0.124);
  oval(brass, 0, 0.689, 0.357, 0.101, 0.116, 0.039);
  oval(gold, 0, 0.993, 0.116, 0.706, 0.61, 0.596, 0.116);
  oval(shell, 0, 0.913, 0.378, 0.412, 0.246, 0.326);
  oval(shadow, 0, 0.986, 0.523, 0.147, 0.102, 0.127);
  for (const s of sides) {
    oval(patina, 0.328 * s, 0.973, 0.128, 0.213, 0.448, 0.319, 0.047, s * 0.176);
    oval(shadow, 0.146 * s, 1.072, 0.383, 0.059, 0.096, 0.057);
    oval(ivory, 0.139 * s, 1.096, 0.408, 0.022, 0.025, 0.02);
    oval(bronze, 0.221 * s, 0.223, -0.132, 0.306, 0.43, 0.423, 0.512);
    oval(gold, 0.126 * s, 0.321, 0.133, 0.137, 0.504, 0.151, 0.117);
    oval(gold, 0.126 * s, 0.079, 0.197, 0.183, 0.143, 0.264);
    oval(brass, 0.127 * s, 0.078, 0.272, 0.151, 0.118, 0.181);
    oval(bronze, 0.259 * s, 0.104, 0.033, 0.212, 0.167, 0.279);
  }
  oval(brass, 0, 0.808, 0.567, 0.247, 0.245, 0.242);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    oval(
      bronze,
      0.518 * sin(t * PI * 0.669),
      0.134 + 0.228 * t * t,
      -0.329 - 0.122 * sin(t * PI),
      0.134,
      0.171 - 0.063 * t,
      0.149,
    );
  }
}
export function fountain(g: Group) {
  const j = new Joinery();
  j.lathe(
    0,
    0,
    0,
    [
      [2.057, 0.012, dark],
      [2.051, 0.109, 0xcfac87],
      [1.989, 0.153, ivory],
      [1.89, 0.192, shell],
      [1.871, 0.514, teal],
      [1.948, 0.565, viridian],
      [1.973, 0.602, ivory],
      [1.867, 0.628, ivory],
      [1.783, 0.584, glaze],
      [1.746, 0.164, teal],
      [0, 0.161, teal],
    ],
    7,
    60,
  );
  const radial = (a: number, r: number, y: number): XYZ => [r * cos(a), y, r * sin(a)];
  // Hand-set turquoise, cobalt and ivory tiles around the basin.
  for (let i = 0; i < 64; i++) {
    const a = (tau * (i + 0.034)) / 64,
      b = (tau * (i + 0.967)) / 64;
    const darkTile = [teal, viridian, glaze, 0x337991][i % 4]!;
    j.facet(darkTile, 2, [
      radial(a, 1.906, 0.19),
      radial(b, 1.906, 0.19),
      radial(b, 1.906, 0.528),
      radial(a, 1.906, 0.528),
    ]);
    const c = (a + b) * 0.5;
    j.facet(i % 2 ? ivory : shell, 2, [
      radial(c, 1.913, 0.256),
      radial(a + 0.012, 1.913, 0.36),
      radial(c, 1.913, 0.463),
      radial(b - 0.012, 1.913, 0.36),
    ]);
    if (i % 2)
      j.facet(i % 4 === 1 ? shell : ivory, 7, [
        radial(a, 1.783, 0.657),
        radial(b + 0.087, 1.783, 0.657),
        radial(b + 0.087, 2.008, 0.657),
        radial(a, 2.008, 0.657),
      ]);
  }
  j.lathe(
    0,
    0,
    0,
    [
      [0.497, 0.526, mint],
      [0.653, 0.561, mint],
      [0.539, 0.797, glaze],
      [0.389, 0.819, teal],
      [0.389, 0.87, shell],
      [0.326, 0.923, ivory],
      [0.267, 1.392, ivory],
      [0.353, 1.421, shell],
      [0.442, 1.453, teal],
      [0.681, 1.553, mint],
      [0.847, 1.761, glaze],
      [0.872, 1.86, shell],
      [0.936, 1.917, ivory],
      [0.896, 1.993, brass],
      [0.429, 2.009, viridian],
      [0.392, 2.068, ivory],
      [0, 2.073, shell],
    ],
    7,
    42,
  );
  for (let i = 0; i < streams; i++) {
    const a = (tau * i) / streams;
    const x = 0.826 * cos(a),
      z = 0.826 * sin(a);
    j.place(x, 1.92, z, PI * 0.5 - a, () => {
      j.padded(brass, 0, 0, 0.039, 0.266, 0.164, 0.149, 0.061, 0, 5);
      j.block(teal, 0, 0.009, 0.112, 0.166, 0.101, 0.034, 5);
    });
    const emblem = group(g, 0, 0, 0, ((i + 0.5) * tau) / streams);
    paw(emblem, 0, 1.661, 0.831, 0.204, ivory);
  }
  j.finish(g);
  statue(g);
  g.add(water());
}
export function pierSign(g: Group) {
  const j = new Joinery();
  j.block(walnut, 0, 0.947, 0, 0.201, 1.898, 0.186);
  j.block(dark, 0, 0.219, 0.009, 0.267, 0.452, 0.253, 5);
  j.block(brass, 0, 0.413, -0.005, 0.279, 0.054, 0.271, 5);
  j.padded(0x9a5637, 0, 1.496, 0.021, 1.848, 1.1, 0.211, 0.106, 0, 1);
  j.padded(0x276771, 0, 1.496, 0.133, 1.716, 0.969, 0.066, 0.028, 0, 0);
  j.padded(0x57b8b9, 0, 1.374, 0.173, 1.628, 0.616, 0.026, 0.014, 0, 0);
  for (let k = 0; k < 2; k++) {
    let prev: XYZ = [-0.801, 1.126 + 0.161 * k, 0.205];
    for (let i = 1; i <= 29; i++) {
      const v: XYZ = [-0.801 + (i * 1.602) / 29, 1.138 + 0.156 * k + 0.041 * sin(i * 0.88), 0.205];
      j.beam(k ? ivory : 0x9ce5df, prev, v, 0.034, 0.021, 2);
      prev = v;
    }
  }
  for (const s of sides) {
    j.block(brass, s * 0.734, 1.826, 0.173, 0.077, 0.081, 0.017, 5);
    j.block(0x529e9d, s * 0.464, 1.82, 0.169, 0.252, 0.038, 0.016, 2);
  }
  j.beam(ivory, [-0.309, 1.86, 0.19], [0.24, 1.86, 0.19], 0.06, 0.04, 0);
  for (const s of sides)
    j.beam(ivory, [-0.183, 1.86 + s * 0.091, 0.194], [-0.317, 1.86, 0.194], 0.062, 0.038, 0);
  const life = group(g, 0.697, 0.967, 0.263);
  const hoop = (start: number, c: number) => {
    const point = (u: number): XYZ => [0.697 + 0.366 * cos(u), 0.967 + 0.366 * sin(u), 0.263];
    for (let i = 0; i < 6; i++)
      j.beam(c, point(start + (PI * i) / 24), point(start + (PI * (i + 1.069)) / 24), 0.135, 0.121, 4);
  };
  for (let i = 0; i < 8; i++) hoop(i * PI * 0.25, i % 2 ? scarlet : ivory);
  part(life, 'ring', walnut, 0, 0, -0.077, 1.073, 1.073, 0.28);
  for (let i = 0; i < 5; i++) {
    const q = group(g, -0.341 + 0.156 * i, 1.541 + 0.036 * cos(i * 0.72), 0.213);
    part(q, 'ball', 0xffce44, 0, 0, 0, 0.137, 0.106, 0.064);
    part(q, 'ball', 0xffc448, -0.048, 0.053, 0, 0.088, 0.086, 0.061);
    part(q, 'ball', 0xfa7732, -0.103, 0.048, 0.009, 0.054, 0.034, 0.037);
  }
  const reeds = new Sprigs();
  for (let i = 0; i < 19; i++) {
    const a = 2.399 * i,
      d = 0.183 + 0.133 * sin(i);
    reeds.leaf(
      0.189 * cos(a),
      0.018,
      0.179 * sin(a),
      a,
      d,
      0.383 + 0.182 * sin(i * 1.83),
      0.065,
      0.117,
      0x619537,
      0,
      0.26,
    );
  }
  g.add(reeds.mesh(true));
  j.finish(g);
}
