import * as T from 'three';
import { sightline } from './sightline.ts';
import { grain } from './textures.ts';

export const finish = {
  plaster: 0,
  boards: 1,
  tile: 2,
  glass: 3,
  fabric: 4,
  brass: 5,
  luminous: 6,
  stone: 7,
  gingham: 8,
  tuft: 9,
  wool: 10,
  paper: 11,
  tilework: 12,
} as const;
const night = { value: 0 };
export function lightWindows(glow: number) {
  night.value = glow;
}

// Surface coordinates are baked before placing each board or stone in the
// street. Turning a beam rotates its grain, and shadows never drift with it.
const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
material.customProgramCacheKey = () => 'wood-stone-fabric-1';
material.onBeforeCompile = (shader) => {
  sightline(shader);
  shader.uniforms.uVarnish = { value: grain };
  shader.uniforms.uLamps = night;
  const common = `varying vec3 vSurface;
    varying float vLayer;
  `;
  shader.vertexShader =
    common +
    `attribute float layer;
    attribute vec3 pattern;
  ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vSurface=pattern;
    vLayer=layer;
  `,
    );
  shader.fragmentShader =
    common +
    `uniform sampler2D uVarnish;
    uniform float uLamps;
  ` +
    shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    vec3 surface=vSurface;
    vec2 uv0=surface.xy+surface.z*vec2(.269,.763);
    vec4 stone=texture2D(uVarnish,uv0*.427);
    float shimmer=0.;
    float shade=1.;
    if(vLayer<.5){
      shade=.89+.124*stone.r+.106*stone.a;
      roughnessFactor=.94;
    }else if(vLayer<1.5){
      // A curl in the growth rings around a knot.
      float across=surface.y+surface.z*.896+.031*stone.r+.006*stone.g;
      vec4 grain=texture2D(uVarnish,vec2(surface.x*.103,across*1.216));
      float ripple=sin(across*118.+grain.r*4.76);
      float blend=1.-smoothstep(.007,.062,fwidth(across));
      shade=.836+.207*grain.r+.102*grain.g+.139*(grain.a-.5)+ripple*.052*blend;
      roughnessFactor=.727;
    }else if(vLayer<2.5){
      shade=.83+.176*stone.r+.137*stone.g+.086*(stone.a-.5);
      roughnessFactor=.711;
    }else if(vLayer<3.5){
      float slope=surface.x-surface.y*.538;
      float gleam=smoothstep(.86,.95,cos(5.37*slope+.4));
      float detail=smoothstep(.952,.99,cos(5.37*slope+1.106));
      vec3 sky=mix(vec3(.029,.194,.239),vec3(.409,.776,.844),smoothstep(.471,3.54,surface.y));
      vec3 amber=mix(vec3(.879,.319,.047),vec3(1.,.817,.357),smoothstep(.031,.88,stone.r));
      sky+=vec3(.181,.255,.274)*(gleam*.618+detail*.36)*(.376+stone.r);
      diffuseColor.rgb=mix(sky,amber,uLamps);
      roughnessFactor=.213;
      shimmer=.11+.78*uLamps;
    }else if(vLayer<4.5){
      vec2 uv1=uv0*46.;
      vec2 weave=cos(uv1*6.2832);
      shade=.884+.133*stone.a+.121*stone.g+.034*(weave.x+weave.y)*(1.-smoothstep(.1,.877,length(fwidth(uv1))));
      roughnessFactor=.979;
    }else if(vLayer<5.5){
      roughnessFactor=.316;
      shade=.92+.15*stone.r;
    }else if(vLayer<6.5){
      shimmer=.34+uLamps*.891;
      roughnessFactor=.31;
    }else if(vLayer<7.5){
      shade=.767+.21*stone.r+.123*stone.g+.112*stone.a;
      roughnessFactor=.924;
    }else if(vLayer<10.5){
      vec2 uv=vec2(surface.x+.13*surface.z,surface.y-surface.z);
      float lod=length(fwidth(uv));
      vec2 thread=cos(uv*252.);
      float fibre=.044*(thread.x+thread.y)*(1.-smoothstep(.004,.033,lod));
      shade=.804+.186*stone.a+.151*stone.g+fibre;
      if(vLayer<8.5){
        vec2 crossing=abs(fract(uv*4.86)-.5);
        vec2 cotton=smoothstep(vec2(.12),vec2(.274),crossing);
        vec3 dye=mix(diffuseColor.rgb,vec3(1.,.945,.755),.336*(cotton.x+cotton.y));
        diffuseColor.rgb=mix(dye,diffuseColor.rgb+.193,smoothstep(.058,.171,lod));
      }else if(vLayer<9.5){
        vec2 q=fract(mat2(.707,.707,-.707,.707)*uv*3.4)-.5;
        float tuft=length(q);
        float thread=smoothstep(.446,.48,max(abs(q.x),abs(q.y)));
        shade*=1.067-(.153*thread+.278*(1.-smoothstep(.0,.181,tuft)))*(1.-smoothstep(.014,.138,lod));
      }else{
        float curl=texture2D(uVarnish,uv*.92).b;
        shade+=.167*(curl-.5);
      }
      roughnessFactor=.97;
    }else if(vLayer<11.5){
      vec2 cr=uv0*vec2(2.44,2.77);
      float motifs=length(abs(fract(cr)-.5)*vec2(.864,1.08));
      float ribbon=smoothstep(.978,.995,cos(12.566*cr.x));
      shade=.947+.096*stone.b-.060*ribbon+.043*(1.-smoothstep(.074,.131,motifs));
      roughnessFactor=.93;
    }else{
      vec2 q=fract(surface.xz*2.7);
      float seam=smoothstep(.469,.5,max(abs(q.x-.5),abs(q.y-.5)));
      vec3 shadeA=vec3(.923,.82,.657);
      vec3 shadeB=vec3(.426,.672,.533);
      float motif=step(.02,sin(floor(surface.x*2.7)*3.142+1.57)*sin(floor(surface.z*2.7)*3.142+1.57));
      diffuseColor.rgb=mix(mix(shadeA,shadeB,motif),vec3(.426,.354,.32),seam*.646);
      roughnessFactor=.518;
    }
    diffuseColor.rgb*=shade;
  `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
    outgoingLight+=diffuseColor.rgb*shimmer;
    #include <opaque_fragment>
  `,
      );
};
export type XYZ = [number, number, number];
const vec = new T.Vector3(),
  a = new T.Vector3(),
  b = new T.Vector3(),
  n = new T.Vector3();
const ink = new T.Color();
export const tint = (hex: number, fade: number) => ink.setHex(hex).multiplyScalar(fade).getHex();

export class Joinery {
  private positions: number[] = [];
  private colors: number[] = [];
  private normals: number[] = [];
  private patterns: number[] = [];
  private layers: number[] = [];
  private indices: number[] = [];
  private matrix = new T.Matrix4();
  private seed = 0;
  place(x: number, y: number, z: number, angle: number, draw: () => void, pitch = 0, roll = 0) {
    const prev = this.matrix;
    const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, angle, roll, 'YXZ'));
    local.setPosition(x, y, z);
    this.matrix = prev.clone().multiply(local);
    draw();
    this.matrix = prev;
  }
  facet(color: number, layer: number, points: XYZ[], light?: number[]) {
    const head = this.layers.length;
    const base = points[0]!;
    a.fromArray(points[1]!);
    b.fromArray(points[2]!);
    vec.fromArray(base);
    n.crossVectors(a.sub(vec), b.sub(vec)).normalize().transformDirection(this.matrix);
    ink.setHex(color);
    for (let i = 0; i < points.length; i++) {
      const point = points[i]!;
      vec.fromArray(point).applyMatrix4(this.matrix);
      this.positions.push(vec.x, vec.y, vec.z);
      this.normals.push(n.x, n.y, n.z);
      const shade = light?.[i] ?? 1;
      this.colors.push(ink.r * shade, ink.g * shade, ink.b * shade);
      this.patterns.push(point[0] + this.seed, point[1], point[2]);
      this.layers.push(layer);
      if (i >= 2) this.indices.push(head, head + i - 1, head + i);
    }
  }
  block(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    layer: number = finish.boards,
  ) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      u = y + h * 0.5,
      b = y - h * 0.5,
      n = z - d * 0.5,
      f = z + d * 0.5;
    this.seed = (this.seed + 1.0647) % 3.384;
    const a0: XYZ = [l, b, f],
      a1: XYZ = [r, b, f],
      a2: XYZ = [r, u, f],
      a3: XYZ = [l, u, f];
    const b0: XYZ = [r, b, n],
      b1: XYZ = [l, b, n],
      b2: XYZ = [l, u, n],
      b3: XYZ = [r, u, n];
    const tone = [0.843, 0.843, 1.036, 1.036];
    this.facet(c, layer, [a0, a1, a2, a3], tone);
    this.facet(c, layer, [b0, b1, b2, b3], tone);
    this.facet(c, layer, [a1, b0, b3, a2], tone);
    this.facet(c, layer, [b1, a0, a3, b2], tone);
    this.facet(c, layer, [a3, a2, b3, b2]);
    this.facet(c, layer, [b1, b0, a1, a0]);
  }
  beam(c: number, start: XYZ, end: XYZ, w: number, d = w, layer: number = finish.boards) {
    const x = end[0] - start[0],
      y = end[1] - start[1],
      z = end[2] - start[2];
    const angle = Math.atan2(-z, x);
    const roll = Math.atan2(y, Math.hypot(x, z));
    this.place(
      start[0] + x * 0.5,
      start[1] + y * 0.5,
      start[2] + z * 0.5,
      angle,
      () => {
        this.block(c, 0, 0, 0, Math.hypot(x, y, z), w, d, layer);
      },
      0,
      roll,
    );
  }
  // A segmental arch with a transom, assembled from stone voussoirs
  // or single pieces of a curved window surround.
  arch(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    width: number,
    depth: number,
    layer: number = 1,
    steps = 16,
  ) {
    for (let k = 0; k < steps; k++) {
      const a = (k * Math.PI) / steps,
        b = ((k + 1) * Math.PI) / steps;
      const at = (d: number, s: number, v: number): XYZ => [
        x + Math.cos(d) * (w - s),
        y + Math.sin(d) * (h - s),
        z + v,
      ];
      const p = at(a, 0, 0),
        q = at(b, 0, 0);
      const u = at(a, width, 0),
        v = at(b, width, 0);
      this.facet(c, layer, [p, q, v, u]);
      if (depth) {
        const p2 = at(a, 0, -depth),
          q2 = at(b, 0, -depth);
        const u2 = at(a, width, -depth),
          v2 = at(b, width, -depth);
        this.facet(c, layer, [p, p2, q2, q]);
        this.facet(c, layer, [u, v, v2, u2]);
        this.facet(c, layer, [p2, u2, v2, q2]);
      }
    }
  }
  fan(c: number, x: number, y: number, z: number, w: number, h: number, layer: number = 3, segments = 16) {
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI) / segments,
        b = ((i + 1) * Math.PI) / segments;
      this.facet(c, layer, [
        [x, y, z],
        [x + w * Math.cos(a), y + h * Math.sin(a), z],
        [x + w * Math.cos(b), y + h * Math.sin(b), z],
      ]);
    }
  }

  private vertex(
    c: number,
    layer: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    light: number,
  ) {
    const i = this.layers.length;
    vec.set(x, y, z).applyMatrix4(this.matrix);
    n.set(nx, ny, nz).normalize().transformDirection(this.matrix);
    this.positions.push(vec.x, vec.y, vec.z);
    this.normals.push(n.x, n.y, n.z);
    ink.setHex(c);
    this.colors.push(ink.r * light, ink.g * light, ink.b * light);
    this.patterns.push(x + this.seed, y, z);
    this.layers.push(layer);
    return i;
  }

  // A rounded volume with a little outward pressure on each face.
  // Samples gather at the seams where the curvature changes quickly.
  padded(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    radius: number,
    pressure = 0,
    layer: number = finish.fabric,
  ) {
    const r = Math.min(w * 0.49, h * 0.49, d * 0.49, radius);
    const extent = [w * 0.5, h * 0.5, d * 0.5] as const;
    const points = extent.map((s) => [
      -s,
      -s + r * 0.493,
      -s + r,
      -(s - r) * 0.571,
      0,
      (s - r) * 0.571,
      s - r,
      s - r * 0.493,
      s,
    ]);
    for (let i = 0; i < 3; i++) {
      const u = (i + 1) % 3,
        v = (i + 2) % 3;
      const a = points[u]!,
        b = points[v]!;
      const p = [0, 0, 0],
        q = [0, 0, 0],
        normal = [0, 0, 0];
      for (const sign of [-1, 1]) {
        for (let l = 0; l < b.length; l++) {
          for (let k = 0; k < a.length; k++) {
            p[i] = sign * extent[i]!;
            p[u] = a[k]!;
            p[v] = b[l]!;
            let n2 = 0;
            for (let f = 0; f < 3; f++) {
              const t = extent[f]! - r;
              q[f] = Math.max(-t, Math.min(t, p[f]!));
              normal[f] = p[f]! - q[f]!;
              n2 += normal[f]! ** 2;
            }
            const m = 1 / Math.sqrt(n2);
            const tu = p[u]! / extent[u]!,
              tv = p[v]! / extent[v]!;
            const softness = (1 - tu * tu) * (1 - tv * tv);
            const amp = Math.min(pressure, extent[i]! * 0.39);
            for (let f = 0; f < 3; f++) {
              normal[f] = normal[f]! * m;
              p[f] = q[f]! + normal[f]! * r;
            }
            p[i] = p[i]! + sign * softness * amp;
            normal[u] = normal[u]! + (2 * tu * (1 - tv * tv) * amp) / extent[u]!;
            normal[v] = normal[v]! + (2 * tv * (1 - tu * tu) * amp) / extent[v]!;
            const dy = p[1]! / extent[1]!;
            const j = this.vertex(
              c,
              layer,
              x + p[0]!,
              y + p[1]!,
              z + p[2]!,
              normal[0]!,
              normal[1]!,
              normal[2]!,
              1 + 0.154 * dy - 0.069 * (1 - softness),
            );
            if (k && l) {
              const prev = j - a.length;
              if (sign > 0) this.indices.push(prev - 1, prev, j, prev - 1, j, j - 1);
              else this.indices.push(prev - 1, j, prev, prev - 1, j - 1, j);
            }
          }
        }
      }
    }
  }

  // Turn a profile around the vertical axis. Each row sets its own glaze,
  // letting a bowl have a bright rim and a darker hollow interior.
  lathe(
    x: number,
    y: number,
    z: number,
    rows: [number, number, number][],
    layer: number = 2,
    steps = 22,
    aspect = 1,
  ) {
    const tau = Math.PI * 2;
    for (let k = 1; k < rows.length; k++) {
      const [ra, ya] = rows[k - 1]!,
        [rb, yb, c] = rows[k]!;
      const dy = yb - ya;
      for (let i = 0; i <= steps; i++) {
        const theta = (i * tau) / steps;
        const u = Math.sin(theta),
          v = Math.cos(theta);
        const point = (r: number, h: number, lit: number) => {
          return this.vertex(
            c,
            layer,
            x + r * u,
            y + h,
            z + r * v * aspect,
            u * dy,
            ra - rb,
            (v * dy) / aspect,
            lit,
          );
        };
        const a = point(ra, ya, 0.889),
          b = point(rb, yb, 1.065);
        if (i) {
          if (ra > 0) this.indices.push(a - 2, a, b);
          if (rb > 0) this.indices.push(a - 2, b, b - 2);
        }
      }
    }
  }
  finish(g: T.Object3D) {
    const geo = new T.BufferGeometry();
    geo.setIndex(this.indices);
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setAttribute('layer', new T.Float32BufferAttribute(this.layers, 1));
    geo.setAttribute('pattern', new T.Float32BufferAttribute(this.patterns, 3));
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.unique = true;
    g.add(mesh);
    return mesh;
  }
}
