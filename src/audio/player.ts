import type { Actor, Life } from '../life.ts';
import { footCycle, landscape, type Landscape } from './landscape.ts';
import { atmosphere, distantCall, stepSound, motor } from './foley.ts';
import { playTick, type Theme } from './score.ts';
import type { Levels, Synth } from './synth.ts';

export class Player {
  private nextBeat = 0;
  private barPosition: Partial<Record<Theme, number>> = {};
  private lastTheme?: Theme;
  private focus = false;
  private nextWind = 0;
  private waves = 0;
  private nextBird = 0;
  private nextStep = 0;
  private nextMotor = 0;
  private previous?: Actor;
  private leg = -1;
  private lastShake = false;
  private previousAction = '';
  private rustle = 0;
  private lastPlace = -1;
  private jam(s: Synth, theme: Theme) {
    const now = s.c.currentTime;
    if (theme !== this.lastTheme || this.nextBeat < now - 0.2) {
      this.nextBeat = now + 0.06;
      this.lastTheme = theme;
    }
    // Schedule on the audio clock, independent of frame rate and of 2×/3×
    // game speed. Skip time spent in menus, never replay a backlog.
    while (this.nextBeat <= now + 0.194) {
      const index = this.barPosition[theme] ?? 0;
      const { notes, interval } = playTick(theme, index);
      const delay = Math.max(0, this.nextBeat - now);
      for (const note of notes) s.note(note, delay);
      this.nextBeat += interval;
      this.barPosition[theme] = index + 1;
    }
  }
  private feet(s: Synth, l: Landscape) {
    const { actor: a, ground } = l,
      now = s.c.currentTime;
    const phase = footCycle.get(a);
    const stride = a.move > 0.01 && phase !== undefined && !l.silentSteps;
    const half = stride ? Math.floor(phase * 2) : -1;
    const changed = a !== this.previous;
    if (half >= 0 && (changed || half !== this.leg) && now >= this.nextStep) {
      stepSound(s, ground, a.portrait, half);
      this.nextStep = now + (ground === 'water' ? 0.196 : 0.104);
    }
    this.leg = half;
    this.previous = a;
    const shake = !!a.shake;
    if (shake && (!this.lastShake || changed)) {
      for (let i = 0; i < 8; i++)
        s.noise(
          s.track.effects,
          2270,
          1.66,
          0.162,
          0.126,
          0.024,
          0.05 + i * 0.094,
          i % 2 ? 0.288 : -0.288,
          589,
        );
    }
    this.lastShake = shake;
    if (l.engine > 0.5 && now >= this.nextMotor) {
      this.nextMotor = now + 0.211;
      motor(s, l.engine);
    }
    const pose = a.pose;
    if ((pose !== this.previousAction || now >= this.rustle) && !stride) {
      if (pose === 'sniff') {
        for (let j = 0; j < 2; j++)
          s.noise(s.track.effects, 1246, 0.911, 0.164, 0.069, 0.049, 0.166 * j, 0, 2390);
      } else if (pose === 'dig') {
        s.noise(s.track.effects, 714, 0.743, 0.353, 0.176, 0.026, 0, -0.17, 2995);
      } else if (pose === 'meal') {
        s.noise(s.track.effects, 2219, 1.51, 0.157, 0.171, 0.011, 0, 0.132, 934);
        s.tone(s.track.effects, 211, 0.129, 0.054, 0.03, 'triangle', 146);
      }
      this.rustle = now + (pose === 'sniff' ? 1.76 : pose === 'dig' ? 0.37 : 0.553);
    }
    this.previousAction = pose;
  }
  frame(g: Life, s: Synth, levels: Levels) {
    const now = s.c.currentTime;
    const l = landscape(g);
    if (l.quiet !== this.focus) {
      s.focus(l.quiet);
      this.focus = l.quiet;
    }
    if (l.quiet) return;
    if (levels.effects) this.feet(s, l);
    if (levels.nature) {
      if (now >= this.nextWind) {
        atmosphere(s, l, this.waves++);
        this.nextWind = now + 0.997;
      }
      if (this.lastPlace !== l.place) {
        this.lastPlace = l.place;
        this.nextBird = now + 0.535 + Math.random() * 1.79;
      }
      if (now >= this.nextBird) {
        distantCall(s, l);
        this.nextBird = now + (l.cafe ? 3.7 : 5.7) + Math.random() * 6.17;
      }
    }
    if (levels.music) this.jam(s, l.theme);
  }
}
