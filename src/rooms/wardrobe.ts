import { type Life, type State } from '../life.ts';
import { pt, say } from '../atlas.ts';
import { shirt } from '../town.ts';
import { gifts, trail } from '../trail.ts';
import { syncPack, type Wardrobe } from './inside.ts';
import { readyCrew, rememberPositions, standDown, banner } from './service.ts';

export const styleNames = [
  ...gifts,
  say('Czapka z daszkiem', 'Baseball cap'),
  say('Okulary słoneczne', 'Sunglasses'),
  say('Czapka z pomponem', 'Pompom hat'),
  say('Kapelusz żeglarza', 'Sailor hat'),
  say('Okulary pilota', 'Pilot goggles'),
  say('Czapka kucharska', 'Chef’s hat'),
];
export const rack = [0, 4, 5, 6, 7, 8, 1, 2, 3];
export const fees = [0, 0, 0, 0, 25, 32, 28, 30, 44];
export const onMat = pt(4.217, -1.838);
export const yaw = -0.873;
export const closet = (s: State, k: number) =>
  k === 0 || !!s.wardrobe?.includes(k) || trail.slice(0, s.chapter).some((ch) => ch.prize === k);
export function locked(g: Life, c: Wardrobe) {
  return c.accessory > 0 && c.accessory < gifts.length && !closet(g.s, c.accessory);
}
export function price(g: Life, c: Wardrobe) {
  const a = g.s.family[c.dog]!;
  return (a.tint !== c.tint && c.tint !== 0 ? 15 : 0) + (closet(g.s, c.accessory) ? 0 : fees[c.accessory]!);
}
export function changed(g: Life, c: Wardrobe) {
  const a = g.s.family[c.dog]!;
  return a.tint !== c.tint || a.neckwear !== c.neckwear || a.accessory !== c.accessory;
}
export function beginFit(g: Life) {
  const r = g.s.room;
  if (!r || r.place !== 5 || r.working) return false;
  const dog = g.s.buddy;
  readyCrew(g, dog);
  rememberPositions(g);
  const p = r.pack[dog]!;
  p.x = onMat.x;
  p.z = onMat.z;
  p.yaw = yaw;
  p.pose = 'vet';
  r.working = {
    kind: 'fit',
    tint: p.tint,
    accessory: p.accessory,
    neckwear: p.neckwear ?? 0,
    show: 0,
    dog,
    pose: 0,
  };
  return true;
}
export function tryOn(g: Life, key: string, i: number) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'fit') return;
  const a = r.pack[c.dog]!;
  if (key === 'fabric' && i >= 0 && i <= shirt.length) c.tint = i;
  if (key === 'wrap') c.neckwear = i ? 1 : 0;
  if (key === 'look') {
    const available = closet(g.s, 9) ? [...rack, 9] : rack;
    c.accessory = available[(available.indexOf(c.accessory) + i + available.length) % available.length]!;
  }
  if (key === 'twirl') c.show += i;
  if (key === 'fitPose') {
    c.pose = (c.pose + 1) % 3;
    a.pose = c.pose ? 'train' : 'vet';
    if (c.pose) a.trick = c.pose - 1;
    else delete a.trick;
  }
  if (key === 'original') {
    c.show = 0;
    c.pose = 0;
    a.pose = 'vet';
    delete a.trick;
    const pet = g.s.family[c.dog]!;
    c.tint = pet.tint;
    c.accessory = pet.accessory;
    c.neckwear = pet.neckwear ?? 0;
  }
  delete r.last;
  a.yaw = yaw + c.show;
  syncPack(g);
}
export function checkout(g: Life) {
  const r = g.s.room!,
    c = r.working;
  if (c?.kind !== 'fit' || locked(g, c)) return false;
  if (!changed(g, c)) {
    standDown(g);
    return true;
  }
  const cost = price(g, c);
  if (g.s.cash < cost) {
    const diff = cost - g.s.cash;
    banner(
      r,
      say(`Brakuje ${diff} monet. Pomóż przy paczkach.`, `${diff} more coins needed. Try packing orders.`),
      false,
    );
    return false;
  }
  g.s.cash -= cost;
  const a = g.s.family[c.dog]!;
  if (!closet(g.s, c.accessory)) (g.s.wardrobe ??= []).push(c.accessory);
  a.tint = c.tint;
  a.accessory = c.accessory;
  a.neckwear = c.neckwear;
  standDown(g);
  const text = say(`Nowy strój · ${a.name}`, `New outfit · ${a.name}`);
  banner(r, text);
  g.emit(text, 'happy', c.dog, 'shirt');
  return true;
}
