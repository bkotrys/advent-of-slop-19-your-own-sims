import { expanse } from './world/expanse.ts';
import { fountain, pierSign } from './world/fountain.ts';
import { fallenTree, campsite } from './world/outpost.ts';
import { allotment, bench, mailbox, streetLamp, fence } from './world/yard.ts';
import { dishes, tub } from './world/petcare.ts';
import { kitchen } from './world/worktop.ts';
import { pot, desk, coffeeTable, shelf, floorLamp } from './world/housewares.ts';
import { backWall, sideWall, parquet } from './world/cottage.ts';
import { seat, dogBed, carpet } from './world/upholstery.ts';
import { bistro, stall, doghouse } from './world/plaza.ts';
import { landmark } from './world/buildings.ts';
import { shore, pier } from './world/shore.ts';
import { growTree } from './world/trees.ts';
import { part, group, shadow, type Group } from './sculpt.ts';
import { fixtures, shirt, decor, type Decor } from './town.ts';
const cream = 0xfff1cb,
  ochre = 0xffb33e,
  wood = 0xb5683d,
  pine = 0x346450,
  white = 0xfff9ec,
  brick = 0xd65343;
const sides = [-1, 1],
  half = Math.PI / 2;
function kit(g: Group) {
  const block = (
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    rx = 0,
  ) => part(g, 'soft', c, x, y, z, w, h, d, rx, 0, r);
  const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) =>
    part(g, 'box', c, x, y, z, w, h, d, 0, 0, r);
  const ball = (c: number, x: number, y: number, z: number, w: number, h = w, d = w, r = 0) =>
    part(g, 'ball', c, x, y, z, w, h, d, 0, 0, r);
  const disc = (c: number, x: number, y: number, z: number, w: number, h: number, d = w) =>
    part(g, 'cylinder', c, x, y, z, w, h, d);
  return { block, box, ball, disc };
}
export function furniture(type: string, g: Group, accent?: number, place = 4) {
  const { box, disc, ball } = kit(g);
  const c = accent || 0x47a997;
  switch (type) {
    case 'back':
      backWall(g);
      break;
    case 'side':
      sideWall(g);
      break;
    case 'shelf':
      shelf(g);
      break;
    case 'desk':
      desk(g);
      break;
    case 'table':
      coffeeTable(g);
      break;
    case 'kitchen':
      kitchen(g);
      break;
    case 'sofa':
    case 'chair':
      seat(g, type === 'sofa', accent);
      break;
    case 'rug':
      carpet(g, accent);
      break;
    case 'tub':
      tub(g);
      break;
    case 'lamp':
      floorLamp(g, accent);
      break;
    case 'cushion':
      dogBed(g, accent);
      break;
    case 'bowl':
      dishes(g);
      break;
    case 'plant':
    case 'flower':
      pot(g, 0, 0, 0, type === 'plant' ? 1.18 : 0.851, type === 'flower', accent);
      break;
    case 'ball':
      ball(c, 0, 0.268, 0, 0.54);
      part(g, 'ring', white, 0, 0.268, 0, 0.557, 0.557, 0.69, 1.16);
      break;
    case 'kennel':
    case 'kennelyard':
      doghouse(g, place, accent);
      break;
    case 'cafeTable':
      bistro(g);
      break;
    case 'building':
      landmark(g, place);
      break;
    case 'mail':
      mailbox(g);
      break;
    case 'garden':
      allotment(g);
      break;
    case 'bench':
      bench(g);
      break;
    case 'fence':
      fence(g, place);
      break;
    case 'lantern':
      streetLamp(g);
      break;
    case 'tree':
    case 'pine':
      growTree(g, type === 'pine', place);
      break;
    case 'pond':
      shore(g);
      break;
    case 'dock':
      pier(g);
      break;
    case 'pierSign':
      pierSign(g);
      break;
    case 'fountain':
      fountain(g);
      break;
    case 'tunnel':
      for (let i = -4; i <= 4; i++)
        part(g, 'ring', i % 2 ? 0x277bbc : ochre, i * 0.316, 0.812, 0, 1.81, 1.812, 2.86, 0, half);
      break;
    case 'hurdle':
      for (const s of sides) {
        disc(0x2777bd, 0, 0.513, 1.3 * s, 0.146, 1.018);
        disc(cream, 0, 0.12, 1.3 * s, 0.54, 0.225);
        ball(brick, 0, 1.029, 1.3 * s, 0.233);
      }
      for (let k = 0; k < 9; k++)
        box(k % 2 === 0 ? brick : cream, 0, 0.621, (k - 4) * 0.288, 0.131, 0.137, 0.29);
      break;
    case 'finish':
      for (const s of sides) {
        disc(wood, 0, 1.773, 1.795 * s, 0.19, 3.554);
        ball(ochre, 0, 3.564, 1.795 * s, 0.303);
      }
      for (let j = 0; j < 27; j++)
        box(
          j % 2 ? cream : pine,
          0,
          2.58 + 0.237 * Math.floor(j / 9),
          ((j % 9) - 4) * 0.395,
          0.183,
          0.24,
          0.397,
        );
      break;
    case 'stand':
      stall(g);
      break;
    case 'tent':
      campsite(g);
      break;
    case 'log':
      fallenTree(g);
      break;
  }
}
export function lot(i: number) {
  const root = group();
  const { box } = kit(root);
  for (const f of fixtures.filter((f) => f.place === i)) {
    const h = group(root, f.x, 0.016, f.z, f.angle);
    h.userData.fixture = f;
    if (i < 9 || !expanse(h, f)) furniture(f.type, h, undefined, i);
    if (f.w && f.type !== 'pond' && f.type !== 'stream' && f.type !== 'cascade')
      shadow(h, 0, 0, f.w * 1.648, f.d * 1.63, 0.058);
  }
  if (i === 4) {
    for (const s of sides)
      for (let q = 0; q < 7; q++) box(0xe4c094, s * (4.08 + 0.815 * q), 0.026, -8.6, 0.674, 0.056, 0.473);
  }
  return root;
}
export function interior(floor: number, pieces: Decor[]) {
  const g = group();
  parquet(g, floor);
  for (const p of pieces) {
    const f = group(g, p.x, 0.066, p.z, p.rot * half);
    const type = decor[p.kind]!.type;
    f.userData.fixture = {
      x: p.x,
      z: p.z,
      w: 0,
      d: 0,
      angle: p.rot * half,
      place: 4,
      type: type === 'kennel' ? 'kennelyard' : type,
    };
    furniture(type, f, shirt[p.tint]);
    shadow(f, 0, 0, 1.908, 1.844);
  }
  return g;
}
