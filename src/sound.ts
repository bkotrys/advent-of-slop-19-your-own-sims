import { read, write } from './common.ts';
import type { SoundName } from './life.ts';
export class Sound {
  on = read('sound') !== 'off';
  music = read('music') !== 'off';
  private ctx?: AudioContext;
  private output?: GainNode;
  private next = 0;
  private beat = 0;
  private moving = 0;
  start() {
    if (!this.on || !window.AudioContext) return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.output = this.ctx.createGain();
      this.output.gain.value = 0.5;
      this.output.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }
  toggle() {
    this.on = !this.on;
    write('sound', this.on ? 'on' : 'off');
    if (this.on) this.start();
    if (this.output) this.output.gain.value = this.on ? 0.5 : 0;
  }
  toggleMusic() {
    this.music = !this.music;
    write('music', this.music ? 'on' : 'off');
  }
  private tone(hz: number, len: number, amp: number, delay = 0, wave: OscillatorType = 'sine', end = hz) {
    const c = this.ctx;
    if (!c || !this.on) return;
    const t = c.currentTime + delay;
    const v = c.createGain(),
      o = c.createOscillator();
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + len);
    o.type = wave;
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(amp, t + 0.014);
    v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(v);
    v.connect(this.output!);
    o.start(t);
    o.stop(t + len + 0.01);
  }
  play(name: SoundName, portrait = 0) {
    if (name === 'pulse') {
      this.tone(140, 0.235, 0.293, 0, 'sine', 52);
      this.tone(163, 0.172, 0.143, 0.122, 'sine', 67);
    } else if (name === 'woof' || name === 'howl') {
      const howl = name === 'howl';
      const pitch = [0.93, 0.99, 1.12, 1.57, 0.82, 1.39, 1.04, 1.27][portrait] ?? 1;
      for (let j = 0; j < (howl ? 1 : 2); j++) {
        for (let i = 1; i <= 5; i++) {
          this.tone(
            (howl ? 285 : 218) * i * pitch,
            howl ? 1.31 : 0.161,
            0.16 / i,
            0.214 * j,
            'triangle',
            (howl ? 469 : 97) * i * pitch,
          );
        }
      }
    } else if (name === 'water') {
      for (let i = 0; i < 11; i++)
        this.tone(470 + Math.random() * 490, 0.167, 0.084, i * 0.059, 'sine', 1260 + Math.random() * 170);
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
  update(moving: boolean, night: boolean) {
    if (!this.on || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (moving && now >= this.moving) {
      this.moving = now + 0.193;
      this.tone(142, 0.107, 0.041, 0, 'triangle', 64);
    }
    if (!this.music || now < this.next) return;
    this.next = now + (night ? 0.436 : 0.32);
    const n = this.beat++ % 64;
    const root = [261.63, 220, 174.61, 196, 261.63, 329.63, 174.61, 196][Math.floor(n / 8)]!;
    const seq = [1, 1.5, 2, 2.52, 3, 2, 1.5, 2];
    if (n % 4 === 0) this.tone(root * 0.5, 1.523, 0.084, 0, 'triangle');
    if (n % 8 !== 5) this.tone(root * seq[n % 8]!, 1.3, night ? 0.026 : 0.052);
    if (n % 8 === 0) this.tone(root * 1.5, 2.18, 0.026, 0.076, 'triangle');
    if (!night && n % 11 === 5) {
      this.tone(1831, 0.149, 0.015, 0, 'sine', 2316);
      this.tone(2354, 0.162, 0.014, 0.196, 'sine', 1892);
    }
  }
}
