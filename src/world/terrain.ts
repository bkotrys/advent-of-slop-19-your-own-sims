import * as T from 'three';
import { grain, painted } from './textures.ts';
import { paper } from '../atlas.ts';
import { paintGround } from './paving.ts';

export type Meadow = (x: number, z: number, radius?: number) => boolean;
// Sample a tiny copy of the exact paths players see. This also keeps low
// vegetation out of the arena and the open floor of the house.
export function meadow(map: T.CanvasTexture): Meadow {
  const c = document.createElement('canvas');
  const w = (c.width = c.height = paper * 5);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(map.image as HTMLCanvasElement, 0, 0, w, w);
  const bytes = g.getImageData(0, 0, w, w).data;
  const green = (x: number, z: number) => {
    const i = 4 * (Math.floor((x + paper / 2) * 5) + w * Math.floor((z + paper / 2) * 5));
    return bytes[i + 1]! > bytes[i]! + 5 && bytes[i + 1]! > bytes[i + 2]! + 12;
  };
  return (x, z, r = 0) => {
    if (Math.abs(x) < 7.46 + r && z < 4.2 + r && z > -6.34 - r) return false;
    if (Math.abs(x - 26) < 10 + r && Math.abs(z + 26) < 6.01 + r) return false;
    return green(x, z) && (!r || (green(x + r, z) && green(x - r, z) && green(x, z + r) && green(x, z - r)));
  };
}
const sky = { value: new T.Vector4(0, 0, 1, 0) };
export function groundWeather(time: number, shower: number, light: number, cloud: number) {
  sky.value.set(time, shower, light, cloud);
}
export function terrain() {
  const map = painted(innerWidth < 680 ? 2304 : 3584, paintGround);
  const width = 256;
  map.repeat.setScalar(width / paper);
  map.center.set(0.5, 0.5);
  const material = new T.MeshStandardMaterial({ map, roughness: 0.957 });
  material.customProgramCacheKey = () => 'meadow-strokes-1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGrain = { value: grain };
    shader.uniforms.uSky = sky;
    shader.fragmentShader =
      `uniform sampler2D uGrain;
      uniform vec4 uSky;
      ` +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      vec2 turfUv=vMapUv*22.;
      vec4 hue=texture2D(uGrain,turfUv);
      vec4 dab=texture2D(uGrain,turfUv*vec2(1.63,1.949)+vec2(.34,.08)*hue.rg);
      vec3 ink=diffuseColor.rgb;
      float grass=smoothstep(.017,.117,ink.g-ink.r);
      float turf=.138*(hue.r-.5)+.095*(hue.g-.5)+.063*(dab.r-.5);
      float detail=.124*(hue.a-.5)+.065*(hue.b-.5);
      ink*=1.+turf*(.488+.512*grass)+detail;
      ink+=grass*vec3(.039,.032,-.011)*(hue.r+dab.r-.92);
      vec2 yard=(vMapUv-.5)*vec2(${paper}.,-${paper}.);
      float weatherTime=uSky.x;
      float wet=uSky.y;
      float light=uSky.z;
      // Long, soft shadows drift across the paths and the lawn in a breeze.
      vec4 shade=texture2D(uGrain,yard*.011+weatherTime*vec2(-.0038,.0012));
      float cloudCover=smoothstep(.22,.82,.863*shade.r+.137*shade.g);
      float shadows=(.49-cloudCover)*(.109+.207*uSky.w)*light;
      ink*=1.+shadows;
      float puddle=0.;
      if(wet>.004){
        vec4 bed=texture2D(uGrain,yard*vec2(.072,.103)+.014*dab.rg);
        float depth=.501*hue.r+.105*hue.g+.061*dab.g+.316*bed.r+.017*hue.b;
        puddle=smoothstep(.619,.671,depth)*wet*(1.-.966*grass);
        ink*=1.-wet*(.142+.087*grass+.096*smoothstep(.551,.61,depth));
        float glint=texture2D(uGrain,yard*vec2(.039,.486)+vec2(0.,-.081)*weatherTime).g;
        vec3 reflection=mix(vec3(.091,.137,.26),vec3(.411,.528,.744),light);
        ink=mix(ink,reflection*(.716+.426*glint),.39*puddle);
      }
      diffuseColor.rgb=ink;
      `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
      #include <emissivemap_fragment>
      if(wet>.004) {
        roughnessFactor=mix(roughnessFactor,.336,puddle);
        totalEmissiveRadiance+=vec3(.018,.035,.057)*puddle*(.457+light);
        #if NUM_POINT_LIGHTS > 0
          // Reflect each nearby lamp along the orthographic view vector.
          // Small water ripples break the vertical light streak into flecks.
          vec3 shine=reflect(vec3(0.,0.,-1.),normal);
          vec3 axis=normalize(cross(shine,normal));
          vec3 vertical=cross(shine,axis);
          float drift=texture2D(uGrain,yard*vec2(.106,.518)+vec2(-.018,.081)*weatherTime).g-.5;
          for(int i=0;i<NUM_POINT_LIGHTS;i++){
            vec3 ray=pointLights[i].position+vViewPosition;
            float across=dot(ray,axis)+drift*.41;
            float along=dot(ray,vertical);
            float column=exp(-across*across*3.4-along*along*.338);
            float flicker=.54+drift*.829+.167*dab.g;
            totalEmissiveRadiance+=pointLights[i].color*column*flicker*(.019+.067*puddle)*wet;
          }
        #endif
      }
      `,
        );
  };
  const plane = new T.Mesh(new T.PlaneGeometry(width, width), material);
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  return { plane, meadow: meadow(map) };
}
