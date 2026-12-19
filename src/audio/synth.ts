import type { Note } from './score.ts';
export const tracks = ['music', 'nature', 'effects'] as const;
export type Track = (typeof tracks)[number];
export type Levels = Record<Track, number>;
export const defaults: Levels = { music: 67, nature: 78, effects: 82 };
export const volume = (v: string | null, track: Track) => {
  if (v === null || !v.trim() || !Number.isFinite(+v)) return defaults[track];
  return Math.max(0, Math.min(100, Math.round(Number(v))));
};
export const mixGain = (n: number) => Math.pow(n / 100, 1.43);
export function ramp(v: AudioParam, now: number, to: number, tau = 0.018) {
  v.cancelScheduledValues(now);
  v.setTargetAtTime(to, now, tau);
}
export const pitchHz = (pitch: number) => 261.625565 * 2 ** (pitch / 12);
const instruments = {
  // Relative frequency, gain, decay. The piano's short high partials
  // leave the lower strings ringing. Bells are slightly inharmonic.
  felt: [
    [1, 1, 1],
    [2.001, 0.302, 0.67],
    [3.008, 0.144, 0.45],
    [4.041, 0.083, 0.32],
    [0.998, 0.247, 0.86],
  ],
  harp: [
    [1, 1, 1],
    [1.999, 0.337, 0.49],
    [3.003, 0.226, 0.36],
    [5.01, 0.094, 0.223],
  ],
  bell: [
    [1, 1, 1],
    [2.015, 0.315, 0.68],
    [2.787, 0.148, 0.35],
    [4.158, 0.085, 0.23],
  ],
  pluck: [
    [1, 1, 1],
    [2, 0.353, 0.726],
    [3, 0.196, 0.53],
    [4, 0.121, 0.27],
    [6, 0.086, 0.22],
  ],
  bass: [
    [1, 1, 1],
    [2, 0.374, 0.87],
    [3, 0.151, 0.64],
  ],
  flute: [
    [1, 1, 1],
    [2, 0.113, 0.72],
    [3, 0.053, 0.492],
  ],
  reed: [
    [1, 0.97, 1],
    [2, 0.092, 0.83],
    [3, 0.235, 0.71],
    [5, 0.072, 0.67],
  ],
} as const;
export class Synth {
  readonly c: BaseAudioContext;
  readonly output: GainNode;
  readonly track: Record<Track, GainNode>;
  readonly score: GainNode;
  readonly air: GainNode;
  private buffer: AudioBuffer;
  constructor(c: BaseAudioContext, levels: Levels) {
    this.c = c;
    const master = (this.output = c.createGain());
    master.gain.value = 0.584;
    const guard = c.createDynamicsCompressor();
    guard.threshold.value = -5;
    guard.ratio.value = 8;
    guard.attack.value = 0.003;
    guard.release.value = 0.132;
    guard.knee.value = 6;
    master.connect(guard);
    guard.connect(c.destination);
    const channel = (dest: AudioNode, value = 1) => {
      const v = c.createGain();
      v.gain.value = value;
      v.connect(dest);
      return v;
    };
    this.track = {
      music: channel(master, mixGain(levels.music)),
      effects: channel(master, mixGain(levels.effects)),
      nature: channel(master, mixGain(levels.nature)),
    };
    this.score = channel(this.track.music);
    this.air = channel(this.track.nature);
    // Three early reflections give the ensemble a shared room. Keep
    // instructions, birds and direction-sensitive footsteps dry.
    for (const [seconds, pan, gain] of [
      [0.031, -0.69, 0.176],
      [0.058, 0.82, 0.133],
      [0.111, -0.22, 0.082],
    ] as const) {
      const echo = c.createDelay(0.14),
        cutoff = c.createBiquadFilter();
      echo.delayTime.value = seconds;
      cutoff.type = 'lowpass';
      cutoff.frequency.value = 2252;
      this.score.connect(echo);
      echo.connect(cutoff);
      cutoff.connect(channel(this.stereo(this.track.music, pan), gain));
    }
    this.buffer = c.createBuffer(1, Math.floor(c.sampleRate * 3.13), c.sampleRate);
    const data = this.buffer.getChannelData(0);
    let state = 743927;
    for (let i = 0; i < data.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      data[i] = state / 2147483648 - 1;
    }
  }
  levels(active: boolean, levels: Levels) {
    const t = this.c.currentTime;
    ramp(this.output.gain, t, active ? 0.584 : 0, 0.009);
    for (const k of tracks) ramp(this.track[k].gain, t, mixGain(levels[k]));
  }
  focus(quiet: boolean) {
    const t = this.c.currentTime;
    ramp(this.score.gain, t, quiet ? 0 : 1, quiet ? 0.053 : 0.18);
    ramp(this.air.gain, t, quiet ? 0.128 : 1, 0.16);
  }
  stereo(dest: AudioNode, pan: number) {
    if (!pan || !this.c.createStereoPanner) return dest;
    const v = this.c.createStereoPanner();
    v.pan.value = pan;
    v.connect(dest);
    return v;
  }
  // Transient with a pitch glide, shared by menu sounds and field games.
  tone(
    dest: AudioNode,
    hz: number,
    len: number,
    amp: number,
    delay = 0,
    wave: OscillatorType = 'sine',
    end = hz,
    attack = 0.011,
  ) {
    const c = this.c,
      t = c.currentTime + delay;
    const o = c.createOscillator(),
      v = c.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    v.gain.setValueAtTime(0.00001, t);
    v.gain.linearRampToValueAtTime(amp, t + Math.min(attack, len * 0.49));
    v.gain.exponentialRampToValueAtTime(0.00001, t + len);
    o.connect(v);
    v.connect(dest);
    o.start(t);
    o.stop(t + len + 0.01);
  }
  noise(
    dest: AudioNode,
    hz: number,
    q: number,
    length: number,
    amount: number,
    attack: number,
    delay = 0,
    pan = 0,
    end = hz,
  ) {
    const c = this.c,
      t = c.currentTime + delay;
    const src = c.createBufferSource(),
      bp = c.createBiquadFilter(),
      v = c.createGain();
    src.buffer = this.buffer;
    src.loop = true;
    bp.type = 'bandpass';
    bp.Q.value = q;
    bp.frequency.setValueAtTime(hz, t);
    bp.frequency.exponentialRampToValueAtTime(end, t + length);
    const long = attack > 0.1;
    const peak = t + Math.min(length * 0.73, attack);
    v.gain.setValueAtTime(0.00001, t);
    v.gain.linearRampToValueAtTime(amount, peak);
    if (long) {
      v.gain.linearRampToValueAtTime(amount * 0.72, peak + (t + length - peak) * 0.45);
      v.gain.linearRampToValueAtTime(0, t + length);
    } else {
      v.gain.exponentialRampToValueAtTime(
        Math.max(0.00001, amount * 0.186),
        peak + (t + length - peak) * 0.39,
      );
      v.gain.exponentialRampToValueAtTime(0.00001, t + length);
    }
    src.connect(bp);
    bp.connect(v);
    v.connect(this.stereo(dest, pan));
    src.start(t, Math.random() * this.buffer.duration);
    src.stop(t + length + 0.01);
  }
  note(n: Note, delay = 0, dest: AudioNode = this.score) {
    const { instrument, pan, length } = n;
    const c = this.c,
      t = c.currentTime + n.delay + delay;
    const out = this.stereo(dest, pan);
    const hz = pitchHz(n.pitch);
    const held = instrument === 'flute' || instrument === 'reed';
    if (instrument === 'pluck' || instrument === 'harp')
      this.noise(out, hz * 4.76, 1.35, 0.067, n.gain * 0.26, 0.002, n.delay + delay);
    for (const [multiple, weight, decay] of instruments[instrument]) {
      const f = hz * multiple;
      const len = length * decay,
        peak = n.gain * weight;
      const v = c.createGain(),
        o = c.createOscillator();
      v.gain.setValueAtTime(0.00001, t);
      v.gain.linearRampToValueAtTime(
        peak,
        t + Math.min(0.24 * len, held ? 0.069 : instrument === 'bass' ? 0.032 : 0.009),
      );
      if (held) {
        o.frequency.setValueAtTime(f * 0.987, t);
        o.frequency.linearRampToValueAtTime(f, t + len * 0.22);
        for (let i = 1; i <= 9; i++) {
          const elapsed = len * (0.22 + 0.081 * i);
          o.frequency.linearRampToValueAtTime(f * (1 + 0.0041 * Math.sin(29 * elapsed)), t + elapsed);
        }
        v.gain.linearRampToValueAtTime(peak * 0.615, t + 0.638 * len);
        v.gain.linearRampToValueAtTime(0.00001, t + len);
      } else {
        o.frequency.value = f;
        v.gain.exponentialRampToValueAtTime(peak * 0.253, t + len * 0.432);
        v.gain.exponentialRampToValueAtTime(0.00001, t + len);
      }
      o.connect(v);
      v.connect(out);
      o.start(t);
      o.stop(t + len + 0.012);
    }
  }
}
