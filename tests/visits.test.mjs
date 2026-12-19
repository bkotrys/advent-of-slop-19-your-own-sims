import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh, restore } from '../src/life.ts';
import { pt, distance, places } from '../src/town.ts';
import { invite, endWalk, bringAlong, itinerary, companion, bonus } from '../src/visits.ts';
import { beginOuting } from '../src/outings/play.ts';
import { enterRequest, exitRoom } from '../src/rooms/inside.ts';
import { placeWithNeighbor, residentDogs, replaceGuest } from '../src/rooms/rescue.ts';
import { victory } from '../src/activities/course.ts';
import { Photo } from '../src/photos.ts';
const freshGame = () => new Life(fresh('Ola', 0, 1, [{ breed: 3, name: 'Borys' }]));
const reload = (g) => restore(JSON.stringify(g.s));
function wait(g, f) {
  for (let i = 0; i < 50 * 65; i++) {
    if (f()) return;
    g.step(1 / 50);
  }
  assert.fail('Timed out ' + g.s.task?.act);
}
function leg(g, l) {
  g.travel(l.place, true);
  assert.equal(g.here, l.place);
  if (companion(g)) assert.ok(distance(g.active, companion(g)) < 5);
  if (l.act === 'event') {
    assert.ok(beginOuting(g, 'event'));
    victory(g.s.outing, ['OK', 'OK'], ['test', 'test'], 2, 100);
    g.step(1 / 60);
    const paid = g.s.cash;
    g.step(1 / 60);
    assert.equal(g.s.cash, paid);
    g.cancel();
  } else if (['volunteer', 'work'].includes(l.act)) {
    enterRequest(g);
    wait(g, () => g.s.room);
    g.finishService(l.act);
    exitRoom(g);
  } else {
    assert.ok(g.begin(l.act));
    wait(g, () => !g.s.task);
  }
}
test('All eight residents unlock a shared portrait after the right two activities, even when reloaded between stops', () => {
  for (let i = 0; i < 8; i++) {
    let g = freshGame();
    assert.ok(invite(g, i));
    const b = companion(g).name;
    const it = itinerary(g, i);
    assert.ok(it.walk.hello.every((t) => t.length > 10));
    leg(g, it.walk.legs[0]);
    assert.equal(it.log.step, 1);
    endWalk(g);
    g = reload(g);
    assert.ok(!companion(g));
    assert.ok(invite(g, i));
    assert.equal(itinerary(g, i).stage, 1);
    leg(g, it.walk.legs[1]);
    assert.equal(g.s.contacts[i].step, 2);
    assert.equal(g.s.contacts[i].completed, 1);
    assert.equal(g.s.count.neighbors, 1);
    assert.ok(g.human.friends[b] >= 60 && g.pup.friends[b] >= 60);
    assert.equal(bonus(g, i), 0);
    g = reload(g);
    g.pup.accessory = 1;
    g.pup.age = 19;
    g.human.tint = 2;
    const photo = new Photo(g, 100 + i);
    photo.compose(0.432);
    assert.equal(photo.cast[0].tint, 1);
    assert.equal(photo.cast[1].age, 0);
    assert.equal(photo.cast[1].accessory, 0);
    assert.equal(photo.cast[2].name, b);
    assert.ok(photo.cast.every((a) => Number.isFinite(a.x + a.z)));
    assert.equal(g.pup.age, 19);
    assert.ok(new Set(photo.cast.map((a) => a.x)).size >= 2);
    g.addTime(1440);
    assert.equal(bonus(g, i), 35);
  }
});
test('Invited dogs run in a game of tag with the household’s only dog. Switching to a different guest clears a half-finished game', () => {
  for (const id of [4, 5, 7]) {
    let g = freshGame();
    assert.ok(!g.begin('play', -2 - id));
    invite(g, id);
    assert.ok(g.begin('play', -2 - id));
    wait(g, () => g.s.task.time > 1.82);
    g = reload(g);
    assert.ok(companion(g).move > 0.01);
    wait(g, () => !g.s.task);
    assert.ok(g.pup.friends[companion(g).name] >= 20);
    assert.deepEqual(g.pup.pack, {});
    assert.equal(g.s.count.play, 1);
    assert.ok(g.begin('play', -2 - id));
    invite(g, 1);
    assert.ok(!g.s.task);
    assert.equal(g.s.count.play, 1);
    assert.ok(!g.begin('play', -3));
    assert.ok(!g.s.town.some((a) => a.watching));
  }
});
test('An invited walker follows the selected character on foot, on a map transfer and through a door', () => {
  const g = freshGame();
  invite(g, 1);
  g.travel(14);
  wait(g, () => g.s.travel < 0 && distance(companion(g), g.active) < 4.2);
  for (let i = 0; i < places.length; i++) {
    g.travel(i, true);
    assert.ok(distance(companion(g), g.active) < 5.42);
    assert.ok(g.nav.walkable(companion(g)));
  }
  g.navigate(pt(-61, 72.6), true);
  assert.ok(g.nav.walkable(companion(g)));
  g.travel(3, true);
  enterRequest(g);
  wait(g, () => g.s.room);
  exitRoom(g);
  assert.ok(distance(companion(g), g.active) < 5.42);
});
test('Unrelated hikes, wrong places, a solo outing, or abandoning an event cannot complete a stop', () => {
  const g = freshGame();
  leg(g, itinerary(g, 0).walk.legs[0]);
  invite(g, 0);
  g.travel(10, true);
  beginOuting(g, 'hike');
  g.mark('expedition');
  g.cancel();
  assert.ok(beginOuting(g, 'event'));
  g.cancel();
  leg(g, itinerary(g, 0).walk.legs[1]);
  assert.equal(itinerary(g, 0).stage, 0);
  invite(g, 1);
  g.begin('train');
  wait(g, () => !g.s.task);
  assert.equal(itinerary(g, 1).stage, 0);
});
test('A rehomed dog earns its own walk and keeps the original adopter', () => {
  const g = freshGame();
  const a = residentDogs(g)[0];
  assert.ok(placeWithNeighbor(g, 0, 1));
  replaceGuest(g, 0);
  const i = g.s.town.length - 1;
  invite(g, i);
  const it = itinerary(g, i);
  assert.equal(it.guest.name, a.name);
  assert.equal(it.guest.owner, 1);
  for (const l of it.walk.legs) leg(g, l);
  assert.equal(g.s.contacts[i].completed, 1);
  endWalk(g);
  const h = reload(g);
  assert.equal(h.s.town[i].owner, 1);
  assert.equal(h.s.town[i].friends[h.s.town[1].name], 100);
});
test('Calling a playmate never resets the run. Ending the walk during tag cancels just that game and clears spectators.', () => {
  const g = freshGame();
  invite(g, 4);
  assert.ok(g.begin('play', -6));
  wait(g, () => g.s.task.time > 1.3);
  const guest = companion(g),
    before = JSON.stringify(guest);
  bringAlong(g, true);
  assert.equal(JSON.stringify(guest), before);
  endWalk(g);
  assert.equal(g.s.task, null);
  assert.equal(g.s.together, undefined);
  assert.ok(![...g.s.family, ...g.s.town].some((a) => a.watching));
  for (let k = 0; k < 540; k++) g.step(1 / 50);
  assert.ok(!g.s.count.play);
  invite(g, 0);
  assert.ok(g.begin('train'));
  endWalk(g);
  wait(g, () => !g.s.task);
  assert.equal(g.s.count.train, 1);
});
