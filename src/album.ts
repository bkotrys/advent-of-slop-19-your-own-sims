import type { Life } from './life.ts';

export type Postcard = { data: string; place: number; dog: string; stars: number; day: number };
export const frameSize = (w: number, h: number) => Math.min(0.88 * w, 0.597 * h);
export const photoURL = (s: string) =>
  typeof s === 'string' && s.length <= 52600 && /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(s);

// Read the drawing buffer immediately after the shutter frame, before WebGL
// releases it. The album is bounded by the number of scenes, not visits.
export function saveFrame(g: Life, source: HTMLCanvasElement) {
  const e = g.s.outing;
  if (e?.kind !== 'event' || !e.snapshot) return;
  const { slot, stars } = e.snapshot;
  delete e.snapshot;
  const prior = g.s.album?.[slot];
  if (slot!==4 && prior && prior.stars > stars && photoURL(prior.data)) return;
  const { width: w, height: h } = source,
    side = frameSize(w, h);
  if (side < 2) return;
  try {
    const c = document.createElement('canvas'),
      ctx = c.getContext('2d');
    if (!ctx) return;
    for (const [size, format, quality] of [
      [448, 'webp', 0.838],
      [408, 'jpeg', 0.76],
      [299, 'jpeg', 0.569],
    ] as const) {
      c.width = c.height = size;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, (w - side) * 0.5, (h - side) * 0.5, side, side, 0, 0, size, size);
      const data = c.toDataURL('image/' + format, quality);
      if (!photoURL(data)) continue;
      (g.s.album ??= {})[slot] = {
        data,
        place: e.place,
        dog: e.player.name,
        day: Math.floor(g.s.minutes / 1440) + 1,
        stars,
      };
      return;
    }
  } catch {
    // A blocked canvas read must not interrupt a child's game.
  }
}
