import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Life, fresh } from '../src/life.ts';
import { FamilyBook, homes } from '../src/families.ts';
import { beginOuting } from '../src/outings/play.ts';
import { eventKey } from '../src/activities/play.ts';

const play = (name, i = 0) => new Life(fresh(name, i % 4, i % 6, [{ name: 'Dog ' + i, breed: i % 8 }]));
function memory() {
  const data = new Map();
  return {
    data,
    read: (k) => data.get(k) ?? null,
    write(k, v) {
      data.set(k, v);
      return true;
    },
  };
}
test('An existing game stays in the first home, each new household uses its own key, and Continue resumes the last one played', () => {
  const store = memory();
  const old = play('Ola');
  old.travel(9, true);
  store.write('save', JSON.stringify(old.s));
  let book = new FamilyBook(store);
  assert.equal(book.last().game.human.name, 'Ola');
  assert.equal(book.last().game.here, 9);
  assert.equal(book.slot(1).game, null);
  for (const id of [1, 2]) {
    const slot = book.slot(id),
      family = play('Family ' + id, id);
    book.begin(slot, family);
    family.s.cash += 135;
    book.save(family);
  }
  assert.equal(store.read('save'), JSON.stringify(old.s));
  book = new FamilyBook(store);
  assert.equal(book.last().id, 2);
  assert.equal(book.slot(1).game.s.cash, 345);
  assert.throws(() => book.slot(-1), RangeError);
  const first = book.slot(0);
  book.begin(first, first.game);
  assert.equal(new FamilyBook(store).last().id, 0);
});
test('Previous session can be swapped with a replacement or restored when the current save cannot be parsed', () => {
  const store = memory(),
    book = new FamilyBook(store);
  book.begin(book.last(), play('First'));
  book.begin(book.last(), play('Second'));
  let h = book.last();
  assert.equal(h.backup.human.name, 'First');
  book.begin(h, h.backup);
  h = book.last();
  assert.equal(h.game.human.name, 'First');
  assert.equal(h.backup.human.name, 'Second');
  store.write('save', '{"broken');
  h = new FamilyBook(store).last();
  assert.ok(h.recovered);
  assert.equal(h.game.human.name, 'Second');
  book.begin(h, h.game);
  assert.equal(book.last().game.human.name, 'Second');
  assert.equal(JSON.parse(store.read('save.previous')).family[0].name, 'Second');
});
test('A shelf full of albums and a sandcastle in mid-build can be resumed independently', () => {
  const store = memory();
  for (const id of homes) {
    const b = new FamilyBook(store),
      g = play('Home ' + id, id);
    g.s.album = {};
    for (let i = 0; i < 6; i++)
      g.s.album[i] = {
        dog: g.pup.name,
        place: 18,
        stars: 3,
        day: 1,
        data: 'data:image/webp;base64,' + 'a'.repeat(52000),
      };
    g.travel(22, true);
    beginOuting(g, 'event');
    eventKey(g, String(id + 1));
    eventKey(g, ' ');
    b.begin(b.slot(id), g);
    const second = b.slot(id);
    b.begin(second, second.game);
    eventKey(second.game, 'c');
    b.save(second.game);
  }
  assert.ok([...store.data.values()].reduce((a, v) => a + v.length * 2, 0) < 5 * 1024 * 1024);
  for (const id of homes) {
    const r = new FamilyBook(store).slot(id);
    assert.equal(r.game.s.outing.game.work.theme, 1);
    assert.equal(r.backup.s.outing.game.work.theme, 0);
    assert.equal(r.game.s.outing.game.work.tiles[0], id + 1);
    assert.equal(r.game.s.album[0].dog, 'Dog ' + id);
  }
});
test('Saving in a stale tab uses an empty home instead of writing over an active tab', () => {
  const store = memory(),
    a = new FamilyBook(store),
    b = new FamilyBook(store);
  const first = play('Kasia');
  a.begin(a.last(), first);
  const old = b.last();
  b.begin(old, old.game);
  first.s.cash = 456;
  assert.equal(a.save(first), 'saved');
  old.game.s.cash = 311;
  assert.equal(b.save(old.game), 'moved');
  assert.equal(b.current, 1);
  first.s.cash++;
  a.save(first);
  assert.equal(b.slot(0).game.s.cash, 457);
  assert.equal(a.slot(1).game.s.cash, 311);
});
test('With no free home a conflict remains playable in this tab, even after returning to the menu', () => {
  const store = memory(),
    a = new FamilyBook(store),
    b = new FamilyBook(store);
  for (const id of homes) a.begin(a.slot(id), play('A' + id, id));
  const h = b.last();
  const newest = play('Brand new', 3);
  a.begin(a.last(), newest);
  assert.equal(b.begin(h, h.game), 'conflict');
  assert.equal(b.last().game.human.name, 'A2');
  assert.equal(a.last().game.human.name, 'Brand new');
  const temp = b.last();
  b.begin(temp, temp.game);
  assert.equal(b.save(temp.game), 'conflict');
  assert.equal(a.last().game.human.name, 'Brand new');
});
test('An unavailable store will not erase the only valid family when a replacement backup fails', () => {
  const store = memory();
  store.write('save', JSON.stringify(play('Already saved').s));
  store.write = () => false;
  const b = new FamilyBook(store);
  assert.equal(b.begin(b.last(), play('New game')), 'temporary');
  assert.equal(b.last().game.human.name, 'New game');
  store.write = (k, v) => {
    store.data.set(k, v);
    return true;
  };
  const h = b.last();
  b.begin(h, h.game);
  assert.equal(new FamilyBook(store).last().game.human.name, 'Already saved');
});
