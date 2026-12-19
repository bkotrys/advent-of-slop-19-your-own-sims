import type { Event } from './course.ts';

// Short sound cues live outside the saved game. A resumed duet carries on
// with its next note instead of replaying the previous frame.
export type Voice = 'chime' | 'echo' | 'dog' | 'bass' | 'pluck' | 'kit' | 'signal' | 'whistle';
export type Cue = { voice: Voice; pitch: number; duration: number; level: number; delay: number };
const score = new WeakMap<Event, Cue[]>();
export function sing(e: Event, voice: Voice, pitch: number, duration = 0.48, level = 1, delay = 0) {
  const notes = score.get(e) ?? [];
  if (notes.length >= 20) notes.shift();
  notes.push({ voice, pitch, duration, level, delay });
  score.set(e, notes);
}
export function phrases(e: Event) {
  const notes = score.get(e);
  if (notes) score.delete(e);
  return notes;
}
