import * as T from 'three';
import { seeded } from '../town.ts';

// Four seamless noise channels. The first is a patch of painted tone,
// the second a tighter bloom, the third a fine dry brush, the fourth grain.
export function noiseTile() {
  const random = seeded(191208);
  const n = 256;
  const bytes = new Uint8Array(n * n * 4);
  const ease = (v: number) => v * v * (3 - 2 * v);
  const mix = (a: number, b: number, u: number) => a + (b - a) * u;
  function channel(count: number, slot: number, stretch = 1) {
    const values = Float32Array.from({ length: count * count }, () => random() * 255);
    const get = (x: number, y: number) => values[(x % count) + (y % count) * count]!;
    for (let i = 0; i < n; i++) {
      const sy = (i * count) / n,
        iy = Math.floor(sy),
        ty = ease(sy - iy);
      for (let j = 0; j < n; j++) {
        const sx = (j * count * stretch) / n,
          ix = Math.floor(sx),
          tx = ease(sx - ix);
        const a = mix(get(ix, iy), get(ix + 1, iy), tx);
        const b = mix(get(ix, iy + 1), get(ix + 1, iy + 1), tx);
        bytes[(i * n + j) * 4 + slot] = mix(a, b, ty);
      }
    }
  }
  channel(7, 0);
  channel(29, 1);
  channel(51, 2, 4);
  for (let i = 3; i < bytes.length; i += 4) bytes[i] = Math.floor(random() * 256);
  const tex = new T.DataTexture(bytes, n, n, T.RGBAFormat);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
export const grain = noiseTile();
export function painted(
  width: number,
  draw: (c: CanvasRenderingContext2D, width: number) => void,
  height = width,
) {
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  draw(el.getContext('2d')!, width);
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
