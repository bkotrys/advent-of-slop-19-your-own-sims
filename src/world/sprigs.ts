import * as T from 'three';
import { grain } from './textures.ts';
const tau = Math.PI * 2;
const { sin, cos } = Math;
const inks = new Map<number, T.Color>();
function ink(c: number) {
  let tone = inks.get(c);
  if (!tone) {
    tone = new T.Color(c);
    inks.set(c, tone);
  }
  return tone;
}

// Wind varies across the park. Stems are still at the root, while the
// outer leaves follow a travelling gust and a quicker flutter.
const focus = { value: new T.Vector4(0, 0, 0, 0) };
export function clearView(x: number, y: number, z: number, radius: number) {
  focus.value.set(x, y, z, radius);
}
const time = { value: 0 },
  gust = { value: 1 };
export function breeze(t: number, strength: number) {
  time.value = t;
  gust.value = strength;
}
const leafMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.964,
});
const wind = `
  float a=worldRoot.x*.716+worldRoot.z*.812+uGroveTime*1.534;
  float twitch=sin(uGroveTime*4.6+worldRoot.x*3.59+worldRoot.y*1.642);
  float sweep=uBreeze*bend*(sin(a)+.463*cos(1.37*a+worldRoot.y));
  transformed.x+=.105*sweep+.034*twitch*bend;
  transformed.z+=.047*sweep;
  transformed.y+=.018*twitch*bend;
`;
const leafShadows = new T.MeshDepthMaterial();
leafShadows.customProgramCacheKey = () => 'branch-shadow-1';
leafShadows.onBeforeCompile = (shader) => {
  shader.uniforms.uGroveTime = time;
  shader.uniforms.uBreeze = gust;
  shader.vertexShader =
    `attribute float bend;
    uniform float uGroveTime,uBreeze;
  ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vec3 worldRoot=(modelMatrix*vec4(position,1.)).xyz;
    ${wind}
  `,
    );
};
leafMaterial.customProgramCacheKey = () => 'branch-light-1';
leafMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uGrain = { value: grain };
  shader.uniforms.uFocus = focus;
  shader.uniforms.uGroveTime = time;
  shader.uniforms.uBreeze = gust;
  shader.vertexShader =
    `attribute float bend;
    uniform float uGroveTime,uBreeze;
    varying vec3 vLeaf;
  ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
    #include <begin_vertex>
    vec3 worldRoot=(modelMatrix*vec4(position,1.)).xyz;
    vLeaf=worldRoot;
    ${wind}
  `,
    );
  shader.fragmentShader =
    `uniform sampler2D uGrain;
   varying vec3 vLeaf;
   uniform vec4 uFocus;
  ` +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     vec3 delta=(viewMatrix*vec4(vLeaf-uFocus.xyz,0.)).xyz;
     if(uFocus.w>.02 && delta.z>-.226){
       float edge=length(delta.xy*vec2(1.,.945))/uFocus.w;
       float cut=(1.-smoothstep(.85,1.56,edge))*smoothstep(-.226,.386,delta.z);
       float noise=fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00583))));
       if(cut>noise)discard;
     }
     vec3 tone=texture2D(uGrain,(vLeaf.xz+vLeaf.yy*vec2(.31,-.224))*.41).rgb;
     diffuseColor.rgb*=1.+.157*(tone.r-.5)+.113*(tone.b-.5);
   `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
     outgoingLight+=diffuseColor.rgb*(.051+.095*(1.-abs(normal.z)));
     #include <opaque_fragment>
   `,
      );
};

// One mesh per patch, with per-vertex spring weights and colour gradients.
// No object allocations in the render loop, even for thousands of blades.
export class Sprigs {
  positions: number[] = [];
  normals: number[] = [];
  colors: number[] = [];
  bends: number[] = [];
  indices: number[] = [];
  vertex(x: number, y: number, z: number, c: number, bend = 0, light = 1, nx = 0, ny = 1, nz = 0) {
    const id = this.bends.length;
    this.positions.push(x, y, z);
    this.normals.push(nx, ny, nz);
    const color = ink(c);
    this.colors.push(color.r * light, color.g * light, color.b * light);
    this.bends.push(bend);
    return id;
  }
  face(a: number, b: number, c: number) {
    this.indices.push(a, b, c);
  }
  quad(a: number, b: number, c: number, d: number) {
    this.indices.push(a, b, d, b, c, d);
  }
  grass(x: number, z: number, angle: number, h: number, w: number, c: number) {
    const dx = cos(angle),
      dz = sin(angle);
    const a = this.vertex(x - dz * w, 0.004, z + dx * w, c, 0, 0.524);
    this.vertex(x + dz * w, 0.004, z - dx * w, c, 0, 0.553);
    this.vertex(x + h * dx * 0.49, h, z + h * dz * 0.49, c, h * 1.693, 1.419, -dx * 0.48, 0.86, -dz * 0.48);
    this.face(a, a + 2, a + 1);
  }
  leaf(
    x: number,
    y: number,
    z: number,
    a: number,
    length: number,
    rise: number,
    width: number,
    arc: number,
    col: number,
    base: number,
    tip: number,
    light = 1,
  ) {
    const dx = cos(a),
      dz = sin(a);
    const l = Math.hypot(length, rise) || 1;
    const nx = (-rise * dx) / l,
      nz = (-rise * dz) / l,
      ny = length / l;
    const id = this.vertex(x, y, z, col, base, 0.62 * light, nx, ny, nz);
    const mx = x + dx * length * 0.468,
      my = y + rise * 0.468 + arc,
      mz = z + dz * length * 0.468;
    this.vertex(
      mx - dz * width,
      my,
      mz + dx * width,
      col,
      base + (tip - base) * 0.48,
      0.913 * light,
      nx - 0.37 * dz,
      ny,
      nz + 0.37 * dx,
    );
    this.vertex(mx, my + width * 0.267, mz, col, base + (tip - base) * 0.48, 1.17 * light, nx, ny, nz);
    this.vertex(
      mx + dz * width,
      my,
      mz - dx * width,
      col,
      base + (tip - base) * 0.48,
      light,
      nx + 0.37 * dz,
      ny,
      nz - 0.37 * dx,
    );
    this.vertex(x + dx * length, y + rise, z + dz * length, col, tip, 1.14 * light, nx, ny + 0.11, nz);
    this.face(id, id + 1, id + 2);
    this.face(id, id + 2, id + 3);
    this.face(id + 1, id + 4, id + 2);
    this.face(id + 2, id + 4, id + 3);
  }
  // Tubes with an optional taper, used for twigs and flower stalks.
  rod(
    x: number,
    y: number,
    z: number,
    tx: number,
    ty: number,
    tz: number,
    r: number,
    end: number,
    c: number,
    stiff = 0,
    flex = 0,
    steps = 4,
  ) {
    const axis = new T.Vector3(tx - x, ty - y, tz - z).normalize();
    const u = new T.Vector3()
      .crossVectors(axis, Math.abs(axis.z) > 0.874 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1))
      .normalize();
    const v = new T.Vector3().crossVectors(axis, u);
    const start = this.bends.length;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * tau;
      const nx = u.x * cos(a) + v.x * sin(a),
        ny = u.y * cos(a) + v.y * sin(a),
        nz = u.z * cos(a) + v.z * sin(a);
      const n = this.vertex(x + r * nx, y + r * ny, z + r * nz, c, stiff, 0.769, nx, ny, nz);
      this.vertex(tx + end * nx, ty + end * ny, tz + end * nz, c, flex, 1.039, nx, ny, nz);
      const k = start + ((i + 1) % steps) * 2;
      this.quad(n, k, k + 1, n + 1);
    }
  }
  // Smooth lobed volumes shade from cool roots to light-catching tips.
  bud(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    bend = 0,
    warp = 0,
    steps = 8,
    levels = 5,
    brightness = 1,
  ) {
    const start = this.bends.length;
    for (let row = 0; row <= levels; row++) {
      const t = row / levels;
      const v = (t - 0.5) * Math.PI,
        ny = sin(v);
      for (let j = 0; j < steps; j++) {
        const a = (tau * (j + 0.34 * sin(t * 4))) / steps;
        const nx = cos(v) * cos(a),
          nz = cos(v) * sin(a);
        const b = 1 + warp * sin(nx * 5 + z + ny * 4) * cos(nz * 3.2 + y + 0.248);
        const lum = brightness * (0.562 + 0.684 * t + warp * 0.527 * sin(a * 2));
        const n = this.vertex(
          x + w * nx * b,
          y + h * ny * b,
          z + d * nz * b,
          c,
          bend * (0.72 + t * 0.43),
          lum,
          nx,
          ny,
          nz,
        );
        if (row) {
          const k = start + row * steps + ((j + 1) % steps);
          if (row > 1) this.face(n - steps, n, k - steps);
          if (row < levels) this.face(k - steps, n, k);
        }
      }
    }
  }
  flower(
    x: number,
    y: number,
    z: number,
    h: number,
    size: number,
    color: number,
    a: number,
    petals = 7,
    stem = true,
  ) {
    const dx = cos(a),
      dz = sin(a);
    const tx = x + dx * h * 0.25,
      tz = z + dz * h * 0.25,
      ty = y + h;
    const sway = h * 0.773 + size * 0.87;
    if (stem) {
      this.rod(x, y, z, tx, ty, tz, 0.018 * h + 0.003, 0.014 * h + 0.003, 0x53813d, 0, sway, 3);
      if (h > 0.237)
        for (const s of [-1, 1]) {
          const u = 0.47 + 0.16 * s;
          this.leaf(
            x + dx * h * 0.25 * u,
            y + h * u,
            z + dz * h * 0.25 * u,
            a + s * 1.71,
            h * 0.32,
            h * 0.201,
            h * 0.088,
            0.031,
            0x699f44,
            sway * u,
            sway * (u + 0.3),
          );
        }
    }
    for (let i = 0; i < petals; i++) {
      const phase = (tau * i) / petals + a;
      this.leaf(
        tx,
        ty,
        tz,
        phase,
        size,
        size * (0.227 + 0.532 * cos(phase - a)),
        size * 0.316,
        0.078 * size,
        color,
        sway,
        sway * 1.062,
      );
    }
    this.bud(tx, ty + size * 0.18, tz, size * 0.384, size * 0.26, size * 0.384, 0xffbb29, sway, 0, 5, 3);
  }
  mesh(cast = false) {
    const geo = new T.BufferGeometry();
    geo.setIndex(this.indices);
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setAttribute('bend', new T.Float32BufferAttribute(this.bends, 1));
    geo.computeBoundingSphere();
    geo.boundingSphere!.radius += 0.31;
    const mesh = new T.Mesh(geo, leafMaterial);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    if (cast) mesh.customDepthMaterial = leafShadows;
    mesh.userData.unique = true;
    return mesh;
  }
}
