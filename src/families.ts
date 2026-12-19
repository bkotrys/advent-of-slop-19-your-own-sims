import { type Life, restore } from './life.ts';

export const homes = [0, 1, 2] as const;
export type Store = { read: (key: string) => string | null; write: (key: string, value: string) => boolean };
export type SaveStatus = 'saved' | 'moved' | 'temporary' | 'conflict';
export type FamilySlot = {
  id: number;
  raw: string | null;
  previous: string | null;
  game: Life | null;
  backup: Life | null;
  recovered: boolean;
  temporary: boolean;
};
// Home one keeps the original key, so existing families need no migration.
const key = (id: number) => (id === 0 ? 'save' : 'save.' + (id + 1));
const copy = (id: number) => key(id) + '.previous';
function load(raw: string | null) {
  const g = restore(raw);
  if (!g) return null;
  const s = g.s;
  if (
    s.family.length > 5 ||
    !Number.isFinite(s.cash) ||
    !Array.isArray(s.visited) ||
    !s.count ||
    !s.family.every(
      (a, k) =>
        a &&
        typeof a.name === 'string' &&
        Number.isInteger(a.portrait) &&
        (k === 0 ? a.portrait >= 8 && a.portrait < 12 : a.portrait >= 0 && a.portrait < 8) &&
        Number.isFinite(a.x) &&
        Number.isFinite(a.z) &&
        Array.isArray(a.path),
    )
  )
    return null;
  return g;
}
export class FamilyBook {
  private store: Store;
  private buffer = new Map<number, string>();
  private expected: string | null = null;
  private protection = new Map<number, 'temporary' | 'conflict'>();
  private active = -1;
  private conflict = false;
  private reserve = false;
  constructor(store: Store) {
    this.store = store;
  }
  get current() {
    return this.active;
  }
  slot(id: number): FamilySlot {
    if (!homes.some((i) => i === id)) throw new RangeError('Bad household index');
    const raw = this.buffer.get(id) ?? this.store.read(key(id));
    const previous = this.store.read(copy(id));
    const game = load(raw);
    const other = previous === raw ? null : load(previous);
    return {
      id,
      raw,
      previous,
      game: game ?? other,
      backup: game ? other : null,
      recovered: !game && !!other,
      temporary: this.buffer.has(id),
    };
  }
  last() {
    const selected = this.active >= 0 ? this.active : Number(this.store.read('house'));
    const id = homes.find((i) => i === selected) ?? 0;
    const focused = this.slot(id);
    if (focused.game) return focused;
    return (
      homes
        .filter((i) => i !== id)
        .map((i) => this.slot(i))
        .find((v) => v.game) ?? focused
    );
  }
  // Only replace the autosave after the renderer successfully starts. A full
  // browser store can't erase a family's only good copy during a replacement.
  begin(slot: FamilySlot, g: Life): SaveStatus {
    const { id, raw } = slot;
    this.active = id;
    this.conflict = false;
    this.reserve = false;
    this.expected = this.store.read(key(id));
    if (this.protection.get(id) === 'temporary') this.reserve = true;
    if (this.protection.get(id) === 'conflict') this.conflict = true;
    if (!slot.temporary && raw !== this.expected) return this.fork(g);
    if (slot.game && raw && !slot.recovered && !slot.temporary) {
      const backup = this.store.write(copy(id), raw);
      // Resuming alone need not rewrite a migrated save or claim changes
      // made in a second tab before the first simulation tick.
      if (g === slot.game) {
        this.store.write('house', String(id));
        return 'saved';
      }
      if (!backup) {
        this.reserve = true;
        this.protection.set(id, 'temporary');
      }
    }
    return this.save(g);
  }
  private fork(g: Life) {
    const free = homes.find(
      (i) =>
        i !== this.active && !this.buffer.has(i) && !this.store.read(key(i)) && !this.store.read(copy(i)),
    );
    if (free !== undefined) {
      this.active = free;
      this.expected = null;
      this.reserve = false;
      return this.save(g) === 'saved' ? ('moved' as const) : ('temporary' as const);
    }
    // A second tab already saved this family and there is no empty home.
    // Keep the running game in this tab, never write over the newer copy.
    this.conflict = true;
    this.protection.set(this.active, 'conflict');
    this.buffer.set(this.active, JSON.stringify(g.s));
    return 'conflict' as const;
  }
  save(g: Life): SaveStatus {
    const id = this.active;
    if (id < 0) throw new Error('No household selected');
    const data = JSON.stringify(g.s);
    if (this.conflict) {
      this.buffer.set(id, data);
      return 'conflict';
    }
    if (this.expected !== this.store.read(key(id))) return this.fork(g);
    if (!this.reserve && this.store.write(key(id), data)) {
      this.expected = data;
      this.buffer.delete(id);
      if (this.store.read('house') !== String(id)) this.store.write('house', String(id));
      return 'saved';
    }
    this.buffer.set(id, data);
    return 'temporary';
  }
}
