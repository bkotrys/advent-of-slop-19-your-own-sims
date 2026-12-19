import * as T from 'three';
import { seeded } from '../town.ts';

// One skinned draw for the whole character. The signed surface parameter separates
// shiny eyes, cloth and short/long fur without a material switch for each part.
export const surface = {
  linen: 0,
  plaid: 2,
  knit: 3,
  twill: 4,
  velvet: 0.26,
  short: 0.54,
  plush: 1,
  leather: -0.28,
  wet: -0.66,
  eyes: -0.86,
  glint: -1.65,
} as const;

// Repeating fur grain, hand-combed in the bind pose. Mipmaps filter the
// fine strokes into a single tone at the normal town camera distance.
function grainMap() {
  const w = 256,
    random = seeded(191013),
    data = new Uint8Array(w * w);
  const base = Float32Array.from({ length: w * w }, () => random() * 2 - 1);
  const at = (x: number, y: number) => base[(x & (w - 1)) + w * (y & (w - 1))]!;
  for (let i = 0; i < w * w; i++) {
    const x = i % w,
      y = Math.floor(i / w);
    let v = 0;
    for (let k = -6; k <= 6; k++) {
      const drift = Math.round(1.43 * Math.sin(((x + y + k * 3) * Math.PI * 4) / w));
      v += at(x + drift, y + k) * (7 - Math.abs(k));
    }
    data[i] = T.MathUtils.clamp(128 + 4.45 * v + at(x * 3, y * 5) * 17, 0, 255);
  }
  const map = new T.DataTexture(data, w, w, T.RedFormat);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
const grain = grainMap();
export const skinMaterial = new T.MeshStandardMaterial({ roughness: 0.88, vertexColors: true });
skinMaterial.customProgramCacheKey = () => 'paw-satin-2';
skinMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uFleece = { value: grain };
  shader.uniforms.uWetness = { value: 0 };
  shader.vertexShader =
    `attribute float coat;
 varying float vCoat;
 varying vec3 vSculpt;
 ` +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 vCoat = coat;
 vSculpt = position;
 `,
    );
  shader.fragmentShader =
    `varying float vCoat;
 varying vec3 vSculpt;
 uniform sampler2D uFleece;
 uniform float uWetness;
 ` +
    shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
 #include <roughnessmap_fragment>
 float velvet = clamp(vCoat, 0., 1.);
 float gloss = clamp(-vCoat, 0., 1.);
 float pearl = clamp((-vCoat-1.)*1.52,0.,1.);
 roughnessFactor = clamp(.81 + .16*velvet - .68*gloss, .24, .97);
 vec2 hairUV = vec2(vSculpt.x + .39 * vSculpt.z, .63 * vSculpt.z - .43 * vSculpt.y);
 float tufts = texture2D(uFleece,hairUV*.93).r-.5;
 float frost = texture2D(uFleece,(vSculpt.zy + vSculpt.xx * vec2(.15,-.12))*.51).r-.5;
 diffuseColor.rgb *= 1. + (.196 * tufts + .132 * frost) * velvet;
 // Flat wet fur combs into darker strands. Preserve the eyes, nose, tag
 // and collar. As the dog dries the original roughness returns.
 float soaked=uWetness*smoothstep(.15,.43,vCoat)*(1.-step(1.5,vCoat));
 float sheen=texture2D(uFleece,hairUV*.334).r;
 diffuseColor.rgb*=1.-soaked*(.279+.164*sheen);
 roughnessFactor=mix(roughnessFactor,.261+.186*sheen,soaked);
 // Weave patterns follow the rest pose so elbows never slide through the cloth.
 vec2 clothUV = vec2(vSculpt.x + .26 * vSculpt.z, vSculpt.y - .17 * vSculpt.z);
 vec2 checkUV = abs(fract(clothUV * 5.32)-.5);
 float repeatRate = dot(fwidth(clothUV),vec2(1.));
 if (vCoat > 1.5 && vCoat < 2.5) {
    vec2 weave = 1. - smoothstep(vec2(.12),vec2(.169),checkUV);
    vec2 thread = 1. - smoothstep(vec2(.011),vec2(.046),abs(checkUV-.35));
    vec3 checkColor = diffuseColor.rgb * (1.-.52*weave.x)*(1.-.49*weave.y);
    checkColor += .061*max(thread.x,thread.y)*vec3(1.,.823,.67);
    diffuseColor.rgb = mix(checkColor,diffuseColor.rgb*.76,smoothstep(.04,.19,repeatRate));
 } else if(vCoat>2.5) {
    float slant = sin(clothUV.y*185.)*.81;
    float stitch = (vCoat < 3.5) ? sin(clothUV.x*233.+slant) : sin(347.*(clothUV.x-clothUV.y));
    diffuseColor.rgb *= 1. + .117*stitch*(1.-smoothstep(.004,.033,repeatRate));
 }
 `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
 float grazing = 1. - max(dot(normal,geometryViewDir),0.);
 float halo = grazing*grazing*grazing;
 float sideLight = smoothstep(-.4,.84, normal.y-normal.x*.5);
 outgoingLight += halo*(.008 + velvet*.071)*(.22+.78*sideLight)*vec3(1.,.876,.74);
 outgoingLight+=soaked*grazing*grazing*vec3(.039,.099,.108)*(.543+sheen);
 outgoingLight = mix(outgoingLight,diffuseColor.rgb * 1.17,pearl);
 #include <opaque_fragment>
 `,
      );
};
// Canines share a shader program but keep their own saturation.
export function damp() {
  const wetness = { value: 0 };
  const material = skinMaterial.clone();
  material.customProgramCacheKey = skinMaterial.customProgramCacheKey;
  material.onBeforeCompile = (shader, renderer) => {
    skinMaterial.onBeforeCompile(shader, renderer);
    shader.uniforms.uWetness = wetness;
  };
  return { material, wetness };
}
