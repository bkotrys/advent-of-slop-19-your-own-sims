import type { Cue } from './activities/melody.ts';
import { read, write } from './common.ts';
import type { Life, SoundName } from './life.ts';
import { Synth, defaults, pitchHz, volume, type Levels, type Track } from './audio/synth.ts';
import { voice } from './audio/foley.ts';
import { Player } from './audio/player.ts';
export class Sound {
  on = read('sound') !== 'off';
  levels: Levels = {
    music: read('music') === 'off' ? 0 : volume(read('volume.music'), 'music'),
    nature: volume(read('volume.nature'), 'nature'),
    effects: volume(read('volume.effects'), 'effects'),
  };
  private ctx?: AudioContext;
  private studio?: Synth;
  private player = new Player();
  private unavailable = false;
  private audition = 0;
  get music() {
    return this.levels.music > 0;
  }
  start() {
    if (!this.on || this.unavailable || !window.AudioContext) return;
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        this.studio = new Synth(this.ctx, this.levels);
      } catch {
        this.unavailable = true;
        return;
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }
  refresh() {
    this.studio?.levels(this.on && !document.hidden, this.levels);
  }
  toggle() {
    this.on = !this.on;
    write('sound', this.on ? 'on' : 'off');
    if (this.on) this.start();
    this.refresh();
  }
  mute(key: Track) {
    this.set(key, this.levels[key] ? 0 : volume(read('last.' + key), key) || defaults[key], true);
  }
  set(key: Track, value: number, sample = false) {
    const n = volume(String(value), key);
    if (this.levels[key] > 0 && !n)
      write('last.' + key, String(this.levels[key] < 6 ? defaults[key] : this.levels[key]));
    this.levels[key] = n;
    if (key === 'music') write('music', n ? 'on' : 'off');
    if (n || key !== 'music') write('volume.' + key, String(n));
    this.refresh();
    if (!sample || !this.on || !n) return;
    this.start();
    const s = this.studio;
    if (!s || s.c.currentTime < this.audition) return;
    this.audition = s.c.currentTime + 0.178;
    if (key === 'music') {
      for (const [i, pitch] of [0, 4, 7].entries())
        s.note(
          { instrument: 'felt', pitch: pitch + 5, gain: 0.076, pan: 0, length: 1.04, delay: 0.061 * i },
          0.043,
          s.track.music,
        );
    } else if (key === 'nature') {
      s.noise(s.track.nature, 641, 0.631, 1.219, 0.126, 0.31, 0, -0.339, 1282);
      s.tone(s.track.nature, 1698, 0.152, 0.036, 0.087, 'sine', 2194, 0.023);
      s.tone(s.track.nature, 2382, 0.163, 0.028, 0.245, 'sine', 1831, 0.024);
    } else this.play('happy');
  }
  private tone(hz: number, len: number, amp: number, delay = 0, wave: OscillatorType = 'sine', end = hz) {
    if (!this.on || !this.studio || !this.levels.effects) return;
    this.studio.tone(this.studio.track.effects, hz, len, amp, delay, wave, end);
  }
  perform({ voice, pitch, duration, level, delay }: Cue) {
    if (!this.on || !this.ctx || !this.studio) return;
    const hz = pitchHz(pitch);
    const band = (...args: Parameters<Sound['tone']>) => this.studio!.tone(this.studio!.track.music, ...args);
    if (voice === 'bass' || voice === 'kit' || voice === 'pluck') {
      if (!this.music) return;
      if (voice === 'kit') {
        band(hz, 0.172, 0.181 * level, delay, 'sine', 52);
        band(1381, 0.052, 0.045 * level, delay, 'triangle', 344);
      } else if (voice === 'bass') {
        band(hz, duration, 0.135 * level, delay, 'triangle', hz * 0.995);
        band(hz * 2, duration * 0.56, 0.029 * level, delay);
      } else {
        band(hz, duration, 0.109 * level, delay, 'triangle');
        band(hz * 2.01, duration * 0.438, 0.052 * level, delay + 0.006);
      }
    } else if (voice === 'chime' || voice === 'signal') {
      this.tone(hz, duration, 0.221 * level, delay);
      this.tone(hz * 2.006, duration * 0.563, 0.062 * level, delay + 0.004);
      this.tone(hz * 3.018, duration * 0.309, 0.024 * level, delay + 0.005);
      if (voice === 'chime') this.tone(hz * 1.003, duration * 0.647, 0.053 * level, delay + 0.293);
    } else {
      // A short pitch scoop, then a soft vibrato and release. The echoes
      // use the same melody but fewer harmonics than a nearby singer.
      const c = this.ctx,
        t = c.currentTime + delay;
      const far = voice === 'echo',
        high = voice === 'whistle';
      for (let i = 1; i <= (high ? 2 : far ? 3 : 6); i++) {
        const v = c.createGain(),
          o = c.createOscillator();
        const f = hz * i;
        const gain = level * (far ? 0.131 : 0.191) * (i === 2 && !high ? 0.49 : 1 / i ** 1.72);
        o.frequency.setValueAtTime(f * (high ? 0.966 : 0.807), t);
        o.frequency.exponentialRampToValueAtTime(f, t + duration * 0.232);
        for (let n = 1; n < 10; n++) {
          const tt = duration * (0.232 + n * 0.066);
          o.frequency.linearRampToValueAtTime(f * (1 + 0.0127 * Math.sin(31 * tt)), t + tt);
        }
        o.frequency.exponentialRampToValueAtTime(f * (far ? 0.943 : 0.875), t + duration);
        v.gain.setValueAtTime(0.0001, t);
        v.gain.linearRampToValueAtTime(gain, t + duration * 0.133);
        v.gain.exponentialRampToValueAtTime(gain * 0.681, t + duration * 0.637);
        v.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        o.connect(v);
        v.connect(this.studio.track.effects);
        o.start(t);
        o.stop(t + duration + 0.01);
      }
      if (far) this.tone(hz, duration + 0.231, 0.057 * level, delay + 0.253, 'triangle', hz * 0.965);
    }
  }
  play(name: SoundName, portrait = 0, age = 3) {
    if (!this.studio || !this.on || !this.levels.effects) return;
    if (name === 'pulse') {
      this.tone(140, 0.235, 0.293, 0, 'sine', 52);
      this.tone(163, 0.172, 0.143, 0.122, 'sine', 67);
    } else if (name === 'woof' || name === 'howl') {
      voice(this.studio, portrait, name === 'howl', age < 3);
    } else if (name === 'water') {
      this.studio.noise(this.studio.track.effects, 836, 0.611, 0.859, 0.19, 0.042, 0, 0, 2656);
      for (let i = 0; i < 6; i++)
        this.tone(470 + Math.random() * 490, 0.167, 0.061, i * 0.059, 'sine', 1260 + Math.random() * 170);
    } else if (name === 'click') this.tone(533, 0.104, 0.097, 0, 'sine', 350);
    else {
      const notes = {
        happy: [587, 740, 880],
        coin: [880, 1320],
        jump: [523, 1046],
        bell: [659, 988],
        start: [392, 523, 659, 784, 1046],
        sleep: [523, 392, 262],
      }[name];
      notes.forEach((v, i) => this.tone(v, 0.489, 0.101, 0.092 * i));
    }
  }

  update(g: Life) {
    if (!this.on || !this.ctx || !this.studio || this.ctx.state !== 'running') return;
    this.player.frame(g, this.studio, this.levels);
  }
}
