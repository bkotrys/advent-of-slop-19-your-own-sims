import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { beginOuting, pointAt } from '../src/outings/play.ts';
import { eventKey, eventInput } from '../src/activities/play.ts';
import { nearestLamb, pressureSpot } from '../src/activities/herding.ts';
import { distance, pt } from '../src/atlas.ts';

function start(place, i = 0) {
  const g = new Life(fresh('Ola', 0, 0, [{ name: 'Fafik', breed: i % 8 }]));
  g.travel(place, true);
  for (let n = 0; n < i * 5; n++) g.random();
  assert.ok(beginOuting(g, 'event'));
  return g;
}
function tick(g, seconds) {
  for (let f = 0; f < seconds * 60; f++) g.step(1 / 60);
}
test('An assisted sheep drive and a hand-guided dog both work across starting positions, breeds and frame rates', () => {
  for (let trial = 0; trial < 40; trial++) {
    const g = start(12, trial),
      e = g.s.outing,
      h = e.game;
    const player = g.pup,
      from = pt(player.x, player.z),
      money = g.s.cash;
    const hz = [30, 45, 60, 90, 120][trial % 5];
    const assisted = trial % 2 === 0;
    let last = 0;
    for (let f = 0; f < hz * 74 && !e.result; f++) {
      if (f % Math.ceil(hz * 0.31) === 0 && h.tucked < 4) {
        if (assisted) {
          if (h.lead < 0) eventInput(g, 'lead');
        } else pointAt(g, pressureSpot(h.lambs[nearestLamb(e, h)]), true);
      }
      g.step(1 / hz);
      assert.ok(h.tucked >= last);
      last = h.tucked;
      assert.ok(g.nav.walkable(e.player));
    }
    assert.equal(h.tucked, 4);
    assert.ok(h.lambs.every((q) => q.home));
    assert.ok(e.result.stars >= 2);
    assert.equal(e.assisted, assisted);
    assert.equal(g.s.passport[12].play.visits, 1);
    assert.equal(g.s.passport[12].stars, e.result.stars);
    assert.equal(g.s.cash, money + e.result.paid);
    const credit = g.s.cash;
    const loaded = restore(JSON.stringify(g.s));
    tick(loaded, 1);
    assert.equal(loaded.s.cash, credit);
    loaded.cancel();
    assert.equal(loaded.s.outing, undefined);
    assert.equal(loaded.s.count.stamp, 1);
    assert.ok(distance(from, loaded.pup) < 0.001);
  }
});
test('An individual sheep responds to a tap. Moving cancels the guide and the bark has a cooldown', () => {
  let g = start(12);
  const e = g.s.outing,
    h = e.game;
  pointAt(g, h.lambs[2]);
  assert.equal(h.lead, 2);
  tick(g, 0.51);
  g.step(0.02, pt(1, 0));
  assert.equal(h.lead, -1);
  eventKey(g, '1');
  assert.equal(h.lead, 0);
  const d = h.lambs[0];
  Object.assign(e.player, pt(d.x, d.z + 1));
  eventKey(g, ' ');
  assert.ok(d.fright > 0);
  tick(g, 0.1);
  const t = h.bark;
  eventInput(g, 'woof');
  assert.equal(h.bark, t);
  g = restore(JSON.stringify(g.s));
  assert.equal(g.s.outing.game.lead, 0);
  tick(g, 2);
  assert.equal(g.s.outing.game.bark, 0);
  g.cancel();
  assert.equal(g.s.passport?.[12], undefined);
  assert.ok(beginOuting(g, 'hike'));
});
test('An empty place has no special mission, and sleepy or sick pets need care first', () => {
  const g = start(12);
  g.cancel();
  g.pup.energy = 3;
  assert.equal(beginOuting(g, 'event'), false);
  g.pup.energy = 100;
  g.pup.sick = true;
  assert.equal(beginOuting(g, 'event'), false);
  g.pup.sick = false;
  g.travel(13, true);
  assert.equal(beginOuting(g, 'event'), false);
});
import { perfect, catchTime, release, rise, flight } from '../src/activities/disc.ts';
test('The disc accounts for crosswind, leaves the palm and meets every breed in the catch zone', () => {
  for (let i = 0; i < 24; i++) {
    let g = start(15, i),
      e = g.s.outing,
      h = e.game;
    const assist = i % 2 === 0;
    if (assist) eventInput(g, 'assist');
    for (let j = 0; j < 3; j++) {
      assert.equal(h.step, 'aim');
      if (!assist) pointAt(g, pt(h.target.x, h.target.z - h.wind));
      tick(g, 0.15);
      eventKey(g, ' ');
      assert.equal(h.step, 'fly');
      const start = { x: 54.021, y: 1.83, z: -26 };
      const catchDisc = flight(h, start, 1);
      assert.ok(distance(h.target, catchDisc) < 1e-8);
      assert.deepEqual(flight(h, start, 0), start);
      assert.ok(flight(h, start, 0.5).y > catchDisc.y);
      assert.ok(catchTime(h) > release + 1);
      while (h.age < perfect(h)) tick(g, 0.016);
      if (!assist) eventInput(g, 'cast');
      if (j === 1) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        h = e.game;
      }
      while (h.step === 'fly') tick(g, 0.016);
      assert.ok(rise(h) > 0.891);
      assert.ok(h.caught);
      assert.equal(h.hits, j + 1);
      assert.equal(h.zones, j + 1);
      tick(g, 4);
    }
    assert.equal(e.result.stars, 3);
    assert.ok(e.result.score > 510);
    assert.equal(g.s.passport[15].play.best, e.result.score);
    assert.equal(g.s.count.disc, 1);
  }
});
test('A mistimed jump ends in a ground pickup and returns the disc for the next throw', () => {
  const g = start(15);
  const h = g.s.outing.game;
  for (let j = 0; j < 3; j++) {
    pointAt(g, pt(400, -600));
    eventInput(g, 'cast');
    eventInput(g, 'cast');
    tick(g, 0.17);
    eventInput(g, 'cast');
    assert.equal(h.leap, 0);
    tick(g, catchTime(h));
    assert.equal(h.step, 'miss');
    assert.equal(h.caught, false);
    tick(g, 4.4);
  }
  assert.equal(h.hits, 0);
  assert.equal(g.s.outing.result.stars, 1);
  assert.ok(!g.s.outing.player.carrying);
});
import { stone, frogAt, openStone, lastStone } from '../src/activities/brook.ts';
test('The frog makes every firefly reachable with Enter and a reload mid-jump keeps the same path', () => {
  for (let breed = 0; breed < 8; breed++) {
    let g = start(10, breed);
    let e = g.s.outing,
      h = e.game;
    for (let i = 0; i < lastStone; i++) {
      for (let f = 0; f < 350 && (h.step !== 'choose' || openStone(h) !== h.pads[i]); f++) g.step(1 / 60);
      assert.equal(h.step, 'choose');
      eventInput(g, 'leap');
      assert.equal(h.lane, h.pads[i]);
      assert.ok(!h.startle);
      tick(g, 0.255);
      if (i === 2) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        h = e.game;
      }
      tick(g, 0.456);
      assert.equal(h.light, i + 1);
      assert.ok(distance(e.player, stone(i + 1, h.lane)) < 0.001);
    }
    tick(g, 1.5);
    assert.equal(h.wet, 0);
    assert.equal(e.result.stars, 3);
    assert.ok(!g.pup.wet);
  }
});
test('A frog causes a splash instead of contact, the dog returns to the chosen rock and the trail continues', () => {
  const g = start(10, 4);
  const e = g.s.outing,
    h = e.game;
  const jump = frogAt(h).side;
  pointAt(g, stone(1, jump));
  tick(g, 0.874);
  assert.equal(h.step, 'splash');
  assert.ok(Math.abs(e.player.x - h.to.x) > 0.38);
  tick(g, 1.5);
  assert.equal(h.step, 'choose');
  assert.ok(distance(e.player, stone(1, jump)) < 0.01);
  assert.equal(h.wet, 1);
  assert.ok(g.pup.wet);
  assert.equal(h.light, 0);
  assert.equal(h.index, 1);
});
import { push, nextToy } from '../src/activities/playground.ts';
test('Every permutation of stations has a usable route, scores without timing help and can be saved on a jump', () => {
  for (const [index, order] of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 2, 0],
    [1, 0, 2],
    [2, 1, 0],
    [2, 0, 1],
  ].entries()) {
    let g = start(17, index);
    let jumps = false;
    for (let i = 0; i < 3800; i++) {
      const e = g.s.outing,
        m = e.game;
      if (e.result) break;
      if (m.step === 'choose') {
        const target = order[m.done.length];
        if (index === 0) {
          assert.equal(nextToy(m), target);
          assert.ok(eventKey(g, ' '));
        } else assert.ok(eventKey(g, String(target + 1)));
      } else if (m.step === 'ready' && (index % 2 === 0 || Math.abs(push(m) - 0.5) < 0.1)) {
        eventInput(g, 'play');
      }
      if (m.step === 'bounce' && m.air > 0.4 && !jumps) {
        jumps = true;
        g = restore(JSON.stringify(g.s));
      }
      if (m.step === 'run') assert.ok(g.nav.walkable(e.player), 'route must avoid other equipment');
      g.step(1 / 60);
    }
    const e = g.s.outing;
    assert.deepEqual(e.game.done, order);
    assert.ok(jumps);
    assert.equal(e.result.stars, index % 2 === 0 ? 1 : 3);
    assert.equal(e.game.hits, index % 2 === 0 ? 0 : 5);
    assert.equal(g.s.passport[17].play.best, e.result.score);
  }
});
import { picks, dropAt, fallX } from '../src/activities/orchard.ts';
test('The dog can rescue every dropped apple, even after a reload, while aimed catches earn the streak', () => {
  for (let trial = 0; trial < 24; trial++) {
    let g = start(14, trial);
    const mode = trial % 3,
      treats = g.s.snacks;
    let loaded = false;
    assert.ok(eventKey(g, ' '));
    for (let i = 0; i < 60 * 82 && !g.s.outing.result; i++) {
      const e = g.s.outing,
        m = e.game;
      if (m.step === 'drop' && mode === 0) pointAt(g, pt(fallX(m), 0));
      if (m.step === 'miss' && mode === 1) eventInput(g, 'basket');
      if (m.step === 'drop' && mode === 2) pointAt(g, pt(dropAt(m), 0), true);
      if (m.step === 'return' && !loaded) {
        g = restore(JSON.stringify(g.s));
        loaded = true;
      }
      g.step(1 / 60);
    }
    const e = g.s.outing;
    assert.equal(e.game.held.length, picks);
    assert.equal(e.game.direct, mode === 1 ? 0 : picks);
    assert.equal(e.game.record, e.game.direct);
    assert.equal(e.result.stars, mode === 1 ? 2 : 3);
    assert.equal(g.s.snacks, treats + 1);
    assert.equal(loaded, mode === 1);
    tick(g, 5);
    assert.equal(g.s.snacks, treats + 1);
  }
});
test('Missed fruit leaves the round playable, without granting a basket of snacks', () => {
  const g = start(14),
    treats = g.s.snacks;
  eventInput(g, 'basket');
  tick(g, 75);
  const e = g.s.outing;
  assert.equal(e.game.held.length, 0);
  assert.equal(g.s.snacks, treats);
  assert.ok(e.result);
});
import { phrases } from '../src/activities/melody.ts';
import { peaks } from '../src/activities/echo.ts';
test('The foxes teach a growing phrase, retries keep progress, hints and individual voices work without audio', () => {
  for (let trial = 0; trial < 8; trial++) {
    let g = start(9, trial),
      e = g.s.outing,
      m = e.game;
    const listen = () => {
      for (let i = 0; i < 480 && m.step === 'listen'; i++) g.step(1 / 60);
      assert.equal(m.step, 'reply');
    };
    eventInput(g, 'sing');
    let prior = [];
    for (let i = 0; i < 4; i++) {
      listen();
      assert.equal(m.pattern.length, 2 + i);
      assert.deepEqual(m.pattern.slice(0, prior.length), prior);
      prior = m.pattern.slice();
      const heard = phrases(e).filter((c) => c.voice === 'echo');
      assert.equal(heard.length, m.pattern.length);
      if (i === 2) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        m = e.game;
        assert.equal(phrases(e), undefined);
      }
      for (const [j, n] of m.pattern.entries()) {
        if (j === 1 && trial === 1) {
          eventKey(g, 'r');
          listen();
          assert.equal(m.index, 1);
          assert.equal(phrases(e).length, m.pattern.length - 1);
        }
        if (trial === 2) {
          eventInput(g, 'sing', (n + 1) % 3);
          tick(g, 0.52);
          assert.equal(m.index, j);
          assert.equal(m.selected, n);
          eventKey(g, ' ');
        } else if (trial === 3) {
          eventKey(g, 'h');
          eventInput(g, 'sing');
        } else if (trial % 2) pointAt(g, peaks[n]);
        else eventKey(g, String(n + 1));
        const cues = phrases(e);
        assert.equal(cues.findLast((c) => c.voice === 'dog').pitch, heard[j].pitch);
        assert.equal(m.index, j + 1);
        tick(g, 0.572);
      }
      assert.equal(m.step, 'chorus');
      tick(g, 0.891);
    }
    assert.equal(e.result.stars, trial === 2 || trial === 3 ? 1 : 3);
  }
});
import { tracks, sheet, period, song, hitOffset } from '../src/activities/concert.ts';
test('Every arrangement can be played to the last beat across frame rates with a restored band', () => {
  for (let i = 0; i < 12; i++) {
    let g = start(21, i),
      e = g.s.outing,
      m = e.game;
    for (let j = 0; j < i % 3; j++) assert.ok(eventKey(g, 'arrowright'));
    eventKey(g, ' ');
    const tune = tracks[i % 3];
    assert.equal(song(m), tune);
    assert.equal(m.backing.length, 2);
    assert.ok(m.backing.every((b) => b.portrait < 8));
    const hz = [30, 45, 60, 120][Math.floor(i / 3)];
    let played = 0,
      resumed = false;
    for (let j = 0; j < 40 * hz && !e.result; j++) {
      if (Math.abs(hitOffset(m)) < 1 / hz / period(m)) {
        assert.ok(eventKey(g, ' '));
        played++;
      }
      g.step(1 / hz);
      if (!resumed && m.hits > 4) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        m = e.game;
        resumed = true;
      }
    }
    assert.equal(e.result.stars, 3);
    assert.equal(played, sheet(m).length);
    assert.equal(m.hits, played);
    assert.equal(m.perfect, m.hits);
    assert.equal(m.peak, m.hits);
    assert.equal(m.next, m.hits);
  }
});
test('A missed song ends even without any taps and allows a second attempt', () => {
  const g = start(21);
  eventInput(g, 'rhythm');
  tick(g, 32);
  const e = g.s.outing;
  assert.equal(e.result.stars, 1);
  assert.equal(e.game.hits, 0);
  assert.equal(e.game.next, sheet(e.game).length);
  g.cancel();
  assert.ok(beginOuting(g, 'event'));
  assert.equal(g.s.outing.game.step, 'ready');
});
import { ready, aligned, lens } from '../src/activities/beacon.ts';
test('The lighthouse beam tracks each boat by hand, locks on for children and survives restoring while docking', () => {
  for (let trial = 0; trial < 8; trial++) {
    let g = start(23, trial),
      e = g.s.outing,
      m = e.game;
    const auto = trial % 2 === 0;
    if (auto) eventKey(g, 'f');
    let pulses = 0,
      resumed = false;
    for (let i = 0; i < 60 * 50 && !e.result; i++) {
      g.step(1 / 60);
      if (ready(m)) {
        if (!auto) pointAt(g, m.shipAt, true);
        assert.ok(aligned(m));
        assert.ok(eventKey(g, ' '));
        assert.ok(!ready(m));
        pulses++;
      }
      if (m.ship === 2 && m.step === 'guided' && !resumed) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        m = e.game;
        resumed = true;
      }
    }
    assert.ok(resumed);
    assert.ok(Math.abs(m.shipAt.x - lens.x) < 0.1);
    assert.equal(pulses, 9);
    assert.equal(m.misses, 0);
    assert.equal(m.bonus, auto ? 0 : 9);
    assert.equal(e.result.stars, auto ? 2 : 3);
  }
});
test('A missed flash can be corrected without losing the previous signals', () => {
  const g = start(23),
    e = g.s.outing,
    m = e.game;
  pointAt(g, m.shipAt);
  eventInput(g, 'signal');
  tick(g, 1.3);
  pointAt(g, pt(lens.x - 12, lens.z + 8));
  eventInput(g, 'signal');
  assert.equal(m.signals, 1);
  assert.equal(m.misses, 1);
  tick(g, 0.5);
  assert.ok(aligned(m));
  eventInput(g, 'signal');
  assert.equal(m.signals, 2);
});
import { constellations } from '../src/activities/stargaze.ts';
test('The three telescope patterns are contained in the lens, playable as one stroke or with the keyboard', () => {
  for (let trial = 0; trial < 3; trial++) {
    let g = start(11, trial);
    eventInput(g, 'guide');
    for (const pattern of constellations) {
      const m = g.s.outing.game;
      for (const [k, q] of pattern.stars.entries()) {
        assert.ok(Math.hypot(q.x, q.z) < 0.935);
        if (!trial) eventKey(g, ' ');
        else pointAt(g, q, trial === 1);
        assert.equal(m.count, k + 1);
        tick(g, 0.14);
      }
      assert.equal(m.step, 'shine');
      g = restore(JSON.stringify(g.s));
      tick(g, 2.4);
    }
    const e = g.s.outing;
    assert.equal(e.result.stars, trial ? 3 : 1);
    assert.equal(e.game.missteps, 0);
    assert.ok(e.game.preview);
  }
});
import { wingScore, blossoms } from '../src/activities/flutter.ts';
import { photoURL } from '../src/album.ts';
test('All eight dogs can pose at the three flowers in any order, including across a reload', () => {
  for (let trial = 0; trial < 8; trial++) {
    let g = start(18, trial);
    for (const k of [1, 2, 0]) {
      const e = g.s.outing,
        m = e.game;
      assert.equal(m.step, 'choose');
      if (trial % 2) eventKey(g, String(k + 1));
      else pointAt(g, blossoms[k]);
      assert.equal(m.bug, k);
      tick(g, 3.8);
      assert.equal(m.step, 'pose');
      while (wingScore(m) < 3) g.step(1 / 60);
      eventInput(g, 'shutter');
      eventInput(g, 'shutter');
      assert.equal(m.quality, 3);
      assert.deepEqual(e.snapshot, { slot: k, stars: 3 });
      assert.equal(m.album[k], 3);
      delete e.snapshot;
      g = restore(JSON.stringify(g.s));
      tick(g, 3.5);
    }
    assert.equal(g.s.outing.result.stars, 3);
    assert.equal(g.s.passport[18].play.visits, 1);
  }
});
test('Album limits stored image formats, lengths and embedded data', () => {
  assert.ok(photoURL('data:image/webp;base64,UkAAA='));
  assert.ok(photoURL('data:image/jpeg;base64,zz+702/8=='));
  for (const invalid of [
    'data:image/svg+xml;base64,YQ==',
    'http://example.test/x',
    'data:image/webp;base64,UkAAA="bad',
    'data:image/jpeg;base64,' + '0'.repeat(54000),
  ])
    assert.ok(!photoURL(invalid));
});
import { solution, cell, options } from '../src/activities/relic.ts';
test('The castle has three solvable floors. Walks around the stone and mid-push saves preserve the best path', () => {
  let arrangements = new Set();
  for (let n = 0; n < 28; n++) {
    let g = start(19, n);
    let restored = false;
    for (let i = 0; i < 60 * 82 && !g.s.outing.result; i++) {
      const m = g.s.outing.game;
      if (m.step === 'plan') {
        if (m.level === 2 && !m.past.length) arrangements.add(m.floor.stone + '/' + m.floor.goal);
        const d = solution(m.floor)[0];
        assert.ok(d >= 0 && d <= 3);
        const v = options(m.floor).find((o) => o.d === d);
        assert.ok(v.path.every((j) => j !== m.floor.stone && !m.floor.walls.includes(j)));
        if (n % 2) pointAt(g, cell(v.dest));
        else eventKey(g, ['w', 'd', 's', 'a'][d]);
      }
      if (!restored && m.level === 1 && m.step === 'push' && m.slide > 0.27) {
        g = restore(JSON.stringify(g.s));
        restored = true;
      }
      g.step(1 / 60);
    }
    const e = g.s.outing;
    assert.ok(restored);
    assert.equal(e.game.cost, e.game.par);
    assert.equal(e.result.stars, 3);
    assert.deepEqual(e.snapshot, { slot: 3, stars: 3 });
  }
  assert.ok(arrangements.size > 10);
});
test('A cornered gem can be freed by undo or Enter help without restarting the board', () => {
  const g = start(19),
    m = g.s.outing.game;
  for (let i = 0; i < 3; i++) {
    eventKey(g, 'd');
    tick(g, 3);
  }
  assert.ok(m.stuck);
  eventInput(g, 'solve');
  assert.ok(!m.stuck);
  assert.equal(m.floor.stone, 19);
  eventKey(g, 'z');
  eventKey(g, 'z');
  assert.equal(m.floor.stone, 17);
  assert.equal(m.floor.dog, 31);
});
import { buoy, checkpoint, starboard } from '../src/activities/regatta.ts';
test('The helmsman and touchscreen sail a full circle with 12 center hits at multiple frame rates', () => {
  for (let trial = 0; trial < 24; trial++) {
    let g = start(20, trial),
      e = g.s.outing,
      m = e.game;
    const auto = trial % 2 === 0;
    if (auto) eventKey(g, 'h');
    assert.equal(m.angle, 0);
    eventInput(g, 'speed');
    let prev = -1,
      reloaded = false;
    const hz = [30, 45, 60, 120][trial % 4];
    for (let n = 0; n < 42 * hz && !e.result; n++) {
      if (!m.cool) eventKey(g, ' ');
      if (prev !== m.passed && !auto) {
        prev = m.passed;
        pointAt(g, buoy(m.angle, checkpoint(m)), true);
      }
      if (m.passed === 6 && !reloaded) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        m = e.game;
        reloaded = true;
      }
      g.step(1 / hz);
      assert.ok(Math.abs(m.lane) < 5.531);
      assert.ok(e.player.z > 73 && e.helper.z > 73);
      assert.ok(Math.abs(distance(e.player, e.helper) - 2.031) < 0.02);
    }
    assert.equal(m.passed, 12);
    assert.ok(reloaded);
    assert.equal(m.bumps, 0);
    assert.ok(m.scores.every((n) => n === 3));
    assert.equal(e.result.stars, auto ? 2 : 3);
  }
});
test('A turn takes over from the pilot, a missed gate slows but never strands the boat', () => {
  const g = start(20),
    e = g.s.outing,
    m = e.game;
  eventKey(g, 'h');
  eventInput(g, 'speed');
  for (let i = 0; i < 60 * 52 && !e.result; i++) g.step(1 / 60, starboard(m.angle));
  assert.ok(!m.pilot);
  assert.ok(m.assisted);
  assert.ok(m.bumps >= 4);
  assert.equal(m.passed, 12);
  assert.ok(e.result.stars);
  assert.ok(e.result.paid);
});
import { plots, filled, forms } from '../src/activities/sand.ts';
test('The sandcastle survives a save, unfinished edits stay separate from the beach, and only the player can finish it', () => {
  let g = start(22),
    m = g.s.outing.game;
  eventInput(g, 'done');
  assert.equal(m.step, 'build');
  for (let i = 0; i < 5; i++) {
    eventKey(g, String(i + 1));
    pointAt(g, plots[i]);
  }
  assert.equal(forms(m), 5);
  assert.equal(filled(m), 5);
  assert.equal(g.s.sandwork, undefined);
  eventKey(g, '6');
  pointAt(g, plots[2]);
  assert.equal(filled(m), 4);
  eventKey(g, 'z');
  assert.equal(m.work.tiles[2], 3);
  eventKey(g, 'c');
  g = restore(JSON.stringify(g.s));
  m = g.s.outing.game;
  assert.equal(m.work.theme, 1);
  assert.equal(filled(m), 5);
  for (let i = 0; i < 7; i++) eventInput(g, 'suggest');
  assert.equal(filled(m), 12);
  eventInput(g, 'done');
  tick(g, 4);
  assert.equal(g.s.outing.result.stars, 3);
  assert.deepEqual(g.s.outing.snapshot, { slot: 4, stars: 3 });
  assert.deepEqual(g.s.sandwork, m.work);
  const saved = JSON.stringify(m.work);
  g.cancel();
  g = restore(JSON.stringify(g.s));
  g.travel(22, true);
  beginOuting(g, 'event');
  m = g.s.outing.game;
  assert.equal(filled(m), 0);
  assert.ok(m.hasPrevious);
  eventInput(g, 'copy');
  eventInput(g, 'tool', 0);
  eventKey(g, 'arrowup');
  eventKey(g, ' ');
  eventKey(g, 'c');
  assert.equal(filled(m), 11);
  assert.equal(m.work.theme, 2);
  assert.equal(saved, JSON.stringify(g.s.sandwork));
});
import { baby, litter, shadowLane, guarding } from '../src/activities/hatch.ts';
test('The dog skirts the nests, guards hatchlings and never needs to touch a baby turtle', () => {
  for (let trial = 0; trial < 20; trial++) {
    let g = start(24, trial),
      e = g.s.outing,
      m = e.game;
    const react = trial % 2 === 1;
    let resume = false;
    for (let h = 0; h < 45 * 72 && !e.result; h++) {
      if (m.step === 'clean') {
        const n = [1, 0, 2].find((i) => !m.swept[i]);
        pointAt(g, litter[n]);
      }
      if (guarding(m) && react && m.age > 0.632) {
        if (trial % 3) eventInput(g, 'protect');
        else eventKey(g, String(shadowLane(m) + 1));
      }
      if (['hatching', 'guard', 'clear'].includes(m.step)) {
        for (let i = 0; i < 3; i++) assert.ok(distance(e.player, baby(m, i)) > 1.31);
      }
      if (m.wave === 3 && !resume) {
        g = restore(JSON.stringify(g.s));
        e = g.s.outing;
        m = e.game;
        resume = true;
      }
      g.step(1 / 45);
    }
    assert.ok(resume);
    assert.ok(m.swept.every(Boolean));
    assert.ok(m.line > 74);
    assert.equal(m.rescued, react ? 6 : 0);
    assert.equal(e.result.stars, react ? 3 : 1);
    assert.equal(e.snapshot.slot, 5);
    assert.ok(e.result.paid);
  }
});
