import type { Ground, Landscape } from './landscape.ts';
import { Synth } from './synth.ts';

const rnd = (low: number, high: number) => low + Math.random() * (high - low);
const weight = [0.94, 0.99, 1.108, 1.46, 0.863, 1.23, 1.051, 1.301];
export function voice(s: Synth, portrait: number, howl: boolean, puppy = false) {
  const pitch = (weight[portrait] ?? 1) * (puppy ? 1.17 : 1) * rnd(0.966, 1.035);
  const c = s.c,
    out = s.track.effects;
  const sharp = portrait === 3 || portrait === 7 || portrait === 5;
  const count = howl || (!sharp && Math.random() < 0.54) ? 1 : 2;
  for (let j = 0; j < count; j++) {
    const len = howl ? 1.623 : (sharp ? 0.219 : 0.304) * (1 - 0.112 * j);
    const lag = j * 0.287,
      t = c.currentTime + lag;
    const base = pitch * (howl ? 406 : j ? 278 : 242);
    const loud = howl ? 0.101 : j ? 0.127 : 0.158;
    const f0 = howl
      ? [0.64, 0.748, 0.964, 1.03, 1.04, 1.005, 1.018, 1, 0.965, 0.972, 0.893, 0.701]
      : [0.709, 1.109, 1.39, 1.16, 0.889, 0.818, 0.722, 0.643, 0.554, 0.528];
    // The tongue opens for the brighter vowel at the start. Close on
    // a lower, rounder resonance and leave a little breath at the end.
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1.14;
    filter.frequency.setValueAtTime(pitch * (howl ? 1100 : 2370), t);
    filter.frequency.exponentialRampToValueAtTime(pitch * (howl ? 785 : 570), t + len * 0.876);
    filter.connect(out);
    const harmonic = howl
      ? [1, 0.394, 0.174, 0.07, 0.057]
      : [0.86, 0.747, 0.432, 0.381, 0.237, 0.153, 0.143, 0.098, 0.088];
    for (const [i, level] of harmonic.entries()) {
      const o = c.createOscillator(),
        v = c.createGain(),
        f = base * (i + 1) * rnd(0.996, 1.004);
      for (const [k, r] of f0.entries()) {
        const at = t + (len * k) / (f0.length - 1);
        const value = f * r * (howl && k > 2 ? 1 + 0.012 * Math.sin(28 * at) : rnd(0.977, 1.024));
        if (!k) o.frequency.setValueAtTime(value, t);
        else o.frequency.exponentialRampToValueAtTime(value, at);
      }
      v.gain.setValueAtTime(0.00001, t);
      v.gain.linearRampToValueAtTime(level * loud, t + len * (howl ? 0.252 : 0.093));
      v.gain.exponentialRampToValueAtTime(
        level * loud * (howl ? 0.68 : 0.27),
        t + len * (howl ? 0.81 : 0.518),
      );
      v.gain.exponentialRampToValueAtTime(0.00001, t + len);
      o.connect(v);
      v.connect(filter);
      o.start(t);
      o.stop(t + len + 0.01);
    }
    if (howl) {
      s.tone(out, 244 * pitch, 0.361, 0.056, 0.053, 'triangle', 455 * pitch, 0.088);
      s.noise(out, 611 * pitch, 1.84, 0.419, 0.072, 0.076, 0, 0, 1271 * pitch);
    }
    s.noise(out, 1166 * pitch, 0.7, len, howl ? 0.017 : 0.294, howl ? 0.33 : 0.021, lag, 0, 329 * pitch);
    if (!howl) s.noise(out, 2489, 1.73, 0.12, 0.143, 0.011, lag);
  }
}
export function stepSound(s: Synth, ground: Ground, portrait: number, leg: number) {
  if (ground === 'air') return;
  const dog = portrait < 8;
  const f = (dog ? (weight[portrait] ?? 1) : 0.744) * rnd(0.91, 1.083);
  const pan = leg ? 0.123 : -0.123;
  const out = s.stereo(s.track.effects, pan);
  const k = rnd(0.813, 1.13) * (dog ? 0.84 : 1);
  if (ground === 'water') {
    s.noise(out, 1402, 0.53, 0.304, 0.102 * k, 0.016, 0, 0, 486);
    s.tone(out, 489 * f, 0.122, 0.037 * k, 0.028, 'sine', 697 * f);
    return;
  }
  const firm = ground === 'boards' || ground === 'tiles';
  const contact =
    ground === 'snow' ? 971 : ground === 'sand' ? 2250 : ground === 'path' ? 1405 : firm ? 746 : 2863;
  s.tone(
    out,
    (firm ? 213 : 118) * f,
    0.124,
    k * (firm ? 0.064 : 0.041),
    0,
    'sine',
    f * (firm ? 101 : 62),
    0.004,
  );
  s.noise(
    out,
    contact,
    firm ? 1.83 : 0.692,
    firm ? 0.101 : 0.216,
    (firm ? 0.123 : 0.081) * k,
    0.007,
    0,
    0,
    contact * (firm ? 1.62 : 0.468),
  );
  if (firm) {
    s.tone(out, f * (ground === 'tiles' ? 748 : 416), 0.072, k * 0.026, 0.013, 'triangle', f * 337, 0.003);
    if (dog) {
      s.noise(out, 3131, 2.77, 0.052, k * 0.131, 0.002, 0.023);
      s.tone(out, 1287 * f, 0.058, k * 0.025, 0.026, 'sine', 812 * f, 0.003);
    }
  } else {
    const crunch = ground === 'snow' || ground === 'sand';
    s.noise(
      out,
      crunch ? 4357 : 1245,
      crunch ? 1.6 : 0.62,
      crunch ? 0.225 : 0.178,
      k * (crunch ? 0.082 : 0.057),
      0.027,
      0.023,
      0,
      868,
    );
    for (let j = 0; j < (crunch ? 4 : 2); j++)
      s.noise(out, rnd(1781, 3681), 2.431, 0.05, k * rnd(0.019, 0.059), 0.006, rnd(0.023, 0.096));
  }
}
// Layer short, overlapping swells. All sources end by themselves when
// the game is paused or hidden. No loop or interval stays alive.
export function atmosphere(s: Synth, l: Landscape, beat: number) {
  const out = s.air;
  const pan = beat % 2 ? 0.387 : -0.387;
  if (!l.cover) {
    const wind = (l.high ? 0.185 : l.waves ? 0.09 : 0.053) * l.wind;
    s.noise(out, rnd(123, 231), 0.75, 2.82, wind, 0.962, 0, pan, rnd(219, 529));
    if (l.brook || l.waves) {
      const roll = l.waves ? 0.65 + 0.35 * Math.sin(beat * 1.14) : l.place === 10 ? 1 : 0.481;
      s.noise(out, l.waves ? 302 : 836, 0.61, 2.927, roll * 0.22, 1.175, 0, -pan, 621);
      s.noise(out, 2180, 0.947, 2.47, roll * 0.063, 1.131, 0.079, pan, 999);
    }
  }
  if (l.rain > 0.01) {
    const value = l.rain * (l.cover ? 0.69 : 1);
    s.noise(out, l.cover ? 581 : 1881, 0.411, 2.114, value * 0.079, 0.869, 0, -pan, 1123);
    for (let i = 0; i < 5; i++) {
      const f = rnd(829, 2875) * (l.cover ? 0.511 : 1);
      s.noise(
        out,
        f,
        2.42,
        0.206,
        value * rnd(0.017, 0.048),
        0.006,
        rnd(0.03, 0.93),
        rnd(-0.805, 0.805),
        f * 0.571,
      );
    }
  }
}
export function distantCall(s: Synth, l: Landscape) {
  const out = s.stereo(s.air, rnd(-0.774, 0.774));
  if (l.cafe) {
    const f = rnd(1111, 1663);
    for (let j = 0; j < 2; j++) {
      s.tone(out, f, 0.264, 0.039, j * 0.119);
      s.tone(out, f * 2.08, 0.216, 0.017, j * 0.12);
    }
    s.noise(out, 2143, 0.533, 0.886, 0.029, 0.127, 0.211, 0, 1049);
    return;
  }
  if (l.cover || l.rain > 0.43) return;
  if (l.night) {
    if (Math.random() < 0.61) {
      const pitch = rnd(3263, 3975);
      for (let j = 0; j < 4; j++) s.tone(out, pitch, 0.064, 0.013, j * 0.086, 'sine', pitch * 1.06, 0.023);
    } else {
      const f = rnd(325, 412);
      s.tone(out, f, 0.331, 0.056, 0.014, 'sine', f * 0.834, 0.075);
      s.tone(out, f * 0.884, 0.751, 0.049, 0.364, 'sine', f * 0.802, 0.094);
    }
  } else if (l.waves) {
    const f = rnd(984, 1197);
    for (const i of [1, 2]) {
      s.tone(out, f * i, 0.421, 0.024 / i, 0, 'sine', f * 1.48 * i, 0.102);
      s.tone(out, f * i * 1.35, 0.603, 0.029 / i, 0.161, 'sine', f * i * 0.74, 0.063);
    }
  } else {
    const f = rnd(1258, 2068);
    const notes = Math.random() < 0.59 ? [1, 1.3, 1.42, 0.91] : [1.16, 0.86, 0.92];
    for (const [i, r] of notes.entries()) {
      const freq = f * r;
      s.tone(out, freq, 0.163, 0.024, i * 0.146, 'sine', freq * (i % 2 ? 0.72 : 1.591), 0.028);
      s.tone(out, freq * 2, 0.124, 0.006, i * 0.146, 'sine', freq * 1.81, 0.031);
    }
  }
}
export function motor(s: Synth, speed: number) {
  const out = s.stereo(s.track.effects, -0.09),
    pitch = 64 + speed * 8.46;
  s.noise(out, pitch * 1.21, 2.382, 0.473, 0.497, 0.151, 0, 0, pitch * 1.77);
  s.noise(out, 777, 0.733, 0.524, 0.105, 0.155, 0.037, 0, 1983);
}
