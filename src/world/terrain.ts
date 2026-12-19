import * as T from 'three';
import { grain, painted } from './textures.ts';
import { paintGround } from './paving.ts';

export type Meadow = (x: number, z: number, radius?: number) => boolean;
// Sample a tiny copy of the exact paths players see. This also keeps low
// vegetation out of the arena and the open floor of the house.
export function meadow(map: T.CanvasTexture): Meadow {
  const c = document.createElement('canvas');
  const w = (c.width = c.height = 480);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(map.image as HTMLCanvasElement, 0, 0, w, w);
  const bytes = g.getImageData(0, 0, w, w).data;
  const green = (x: number, z: number) => {
    const i = 4 * (Math.floor((x + 48) * 5) + w * Math.floor((z + 48) * 5));
    return bytes[i + 1]! > bytes[i]! + 5 && bytes[i + 1]! > bytes[i + 2]! + 12;
  };
  return (x, z, r = 0) => {
    if (Math.abs(x) < 7.46 + r && z < 4.2 + r && z > -6.34 - r) return false;
    if (Math.abs(x - 26) < 10 + r && Math.abs(z + 26) < 6.01 + r) return false;
    return green(x, z) && (!r || (green(x + r, z) && green(x - r, z) && green(x, z + r) && green(x, z - r)));
  };
}
export function terrain() {
  const map = painted(innerWidth < 680 ? 1536 : 2048, paintGround);
  const width = 152;
  map.repeat.setScalar(width / 96);
  map.center.set(0.5, 0.5);
  const material = new T.MeshStandardMaterial({ map, roughness: 0.957 });
  material.customProgramCacheKey = () => 'meadow-strokes-1';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGrain = { value: grain };
    shader.fragmentShader =
      `uniform sampler2D uGrain;
      ` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 turfUv=vMapUv*11.;
      vec4 hue=texture2D(uGrain,turfUv);
      vec4 dab=texture2D(uGrain,turfUv*vec2(1.63,1.949)+vec2(.34,.08)*hue.rg);
      vec3 ink=diffuseColor.rgb;
      float grass=smoothstep(.017,.117,ink.g-ink.r);
      float turf=.138*(hue.r-.5)+.095*(hue.g-.5)+.063*(dab.r-.5);
      float detail=.124*(hue.a-.5)+.065*(hue.b-.5);
      ink*=1.+turf*(.488+.512*grass)+detail;
      ink+=grass*vec3(.039,.032,-.011)*(hue.r+dab.r-.92);
      diffuseColor.rgb=ink;
      `,
      );
  };
  const plane = new T.Mesh(new T.PlaneGeometry(width, width), material);
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  return { plane, meadow: meadow(map) };
}
