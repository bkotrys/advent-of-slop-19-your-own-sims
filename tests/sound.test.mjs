import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh } from '../src/life.ts';
import { enterNow } from '../src/rooms/inside.ts';
import { beginOuting } from '../src/outings/play.ts';
import { playTick, themes } from '../src/audio/score.ts';
import { pitchHz, defaults, mixGain, volume, tracks } from '../src/audio/synth.ts';
import { landscape } from '../src/audio/landscape.ts';

const scene = () => new Life(fresh('Ola', 0, 1, [{ breed: 3, name: 'Borys' }]));

test('Each original score plays four variations, stays in range, rests and then loops exactly', () => {
  const patterns = [];
  for (const theme of themes) {
    let beats = 0,
      notes = 0,
      time = 0;
    const pattern = [];
    const measure = ['hearth', 'bay', 'dusk'].includes(theme) ? 6 : 8;
    const phrase = 16 * measure;
    for (let i = 0; i < phrase * 4; i++) {
      const tick = playTick(theme, i);
      assert.deepEqual(tick, playTick(theme, i + phrase * 4));
      assert.ok(tick.interval >= 0.18 && tick.interval < 0.57);
      time += tick.interval;
      if (!tick.notes.length) beats++;
      for (const note of tick.notes) {
        notes++;
        pattern.push(note.pitch);
        assert.ok(pitchHz(note.pitch) > 42 && pitchHz(note.pitch) < 1780);
        assert.ok(note.length > 0.05 && note.length < 4.2);
        assert.ok(note.gain > 0 && note.gain < 0.13);
        assert.ok(note.delay >= 0 && note.delay < tick.interval);
        assert.ok(Math.abs(note.pan) < 1);
      }
    }
    assert.ok(time > 93 && time < 224, theme + ' ' + time);
    assert.ok(beats > 40 && notes > 125);
    patterns.push(pattern.join(','));
  }
  assert.equal(new Set(patterns).size, 7);
});
test('Stepping over a threshold changes footing and muffles the rain, including hard floors indoors', () => {
  const g = scene();
  g.travel(4, true);
  assert.equal(landscape(g).theme, 'hearth');
  assert.equal(landscape(g).ground, 'boards');
  g.s.minutes = 2 * 1440 + 648;
  assert.equal(landscape(g).rain, 1);
  assert.ok(landscape(g).cover);
  Object.assign(g.active, { x: 11, z: 13.05 });
  assert.equal(landscape(g).ground, 'path');
  for (const [id, name] of [
    [3, 'tiles'],
    [7, 'boards'],
    [5, 'tiles'],
    [6, 'boards'],
  ]) {
    g.travel(id, true);
    g.s.entry = { place: id };
    enterNow(g);
    const l = landscape(g);
    assert.ok(l.cover);
    assert.equal(l.ground, name);
    assert.equal(l.actor, g.s.room.pack[g.s.active]);
    if (id === 7) assert.ok(l.cafe && l.theme === 'cafe');
    if (id === 3) {
      g.s.room.working = { kind: 'clinic', stage: 'heart' };
      assert.ok(landscape(g).quiet);
      delete g.s.room.working;
    }
  }
});
test('Outdoor music follows the district and sun. Only the listening games duck the background', () => {
  const g = scene();
  for (const [id, theme, ground] of [
    [9, 'ridge', 'snow'],
    [1, 'meadow', 'grass'],
    [22, 'bay', 'sand'],
    [24, 'bay', 'sand'],
    [19, 'meadow', 'path'],
  ]) {
    g.travel(id, true);
    const l = landscape(g);
    assert.equal(l.theme, theme);
    assert.equal(l.ground, ground);
  }
  for (const i of [9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24]) {
    g.travel(i, true);
    assert.ok(beginOuting(g, 'event'));
    const l = landscape(g);
    assert.equal(l.quiet, [9, 21, 23].includes(i));
    assert.equal(l.actor, g.s.outing.player);
    if (i === 20) assert.equal(l.ground, 'air');
    if (i === 11) assert.equal(l.theme, 'dusk');
    if (i === 12 || i === 15) assert.equal(l.theme, 'sport');
    g.cancel();
  }
  g.s.minutes = 120;
  assert.equal(landscape(g).theme, 'dusk');
  assert.ok(landscape(g).night);
});
test('Volume controls have a real zero and recover from missing or invalid settings', () => {
  assert.equal(mixGain(0), 0);
  assert.equal(mixGain(100), 1);
  for (const key of tracks) {
    for (const v of [null, '', '  ', 'NaN', '∞', 'old']) assert.equal(volume(v, key), defaults[key]);
    assert.equal(volume('-5', key), 0);
    assert.equal(volume('111', key), 100);
    assert.equal(volume('37.62', key), 38);
  }
});
