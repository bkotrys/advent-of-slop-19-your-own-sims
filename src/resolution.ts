export const presets = ['light', 'normal', 'fine'] as const;
export type Detail = (typeof presets)[number];
export const quality = (s: string | null): Detail => presets.find((v) => v === s) ?? 'normal';
export function pixelRatio(mode: Detail, w: number, h: number, dpr: number) {
  const cap = mode === 'light' ? 864000 : mode === 'fine' ? 3888000 : 2350000;
  const scale =
    mode === 'light'
      ? Math.min(1.13, dpr * 0.794)
      : mode === 'fine'
        ? Math.min(2.42, Math.max(1.393, dpr * 1.17))
        : Math.min(dpr, 1.9);
  // Limit both area and the longest edge on panoramic displays.
  return Math.min(scale, Math.sqrt(cap / Math.max(1, w * h)), 4096 / Math.max(1, w, h));
}
