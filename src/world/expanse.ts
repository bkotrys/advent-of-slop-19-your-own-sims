import { windmill, paddock, hay, hotAir, fruitTree, crate, throwing, beehive } from './farmland.ts';
import { hedge, arbour, slide, spring, tower, pillar, ruinWall, archway } from './grounds.ts';
import {
  bandstand,
  beacon,
  mooring,
  boardwalk,
  sailboat,
  parasol,
  palm,
  sandcastle,
  turtleNest,
} from './coast.ts';
import { type Group } from '../sculpt.ts';
import { type Fixture } from '../town.ts';
import { summit, snowPine, trailpost, waterfall, crossing, telescope, stars } from './highlands.ts';
// Reuse benches, street lights and other common props from the town.
export function expanse(g: Group, f: Fixture) {
  switch (f.type) {
    case 'summit':
      summit(g, f.w, f.d);
      break;
    case 'snowPine':
      snowPine(g);
      break;
    case 'signpost':
      trailpost(g);
      break;
    case 'cascade':
      waterfall(g);
      break;
    case 'crossing':
      crossing(g);
      break;
    case 'stream':
      break;
    case 'telescope':
      telescope(g);
      break;
    case 'starmap':
      stars(g);
      break;
    case 'mill':
      windmill(g);
      break;
    case 'paddock':
      paddock(g, Math.max(f.w, f.d));
      break;
    case 'hay':
      hay(g);
      break;
    case 'aerostat':
      hotAir(g);
      break;
    case 'apple':
      fruitTree(g);
      break;
    case 'crate':
      crate(g);
      break;
    case 'diskRack':
      throwing(g);
      break;
    case 'apiary':
      beehive(g);
      break;
    case 'hedge':
      hedge(g, f.w, f.d);
      break;
    case 'arbour':
      arbour(g);
      break;
    case 'slide':
      slide(g);
      break;
    case 'spring':
      spring(g);
      break;
    case 'tower':
      tower(g);
      break;
    case 'pillar':
      pillar(g);
      break;
    case 'ruinWall':
      ruinWall(g);
      break;
    case 'archway':
      archway(g);
      break;
    case 'mooring':
      mooring(g);
      break;
    case 'boardwalk':
      boardwalk(g);
      break;
    case 'sailboat':
      sailboat(g);
      break;
    case 'parasol':
      parasol(g);
      break;
    case 'palm':
      palm(g);
      break;
    case 'sandcastle':
      sandcastle(g);
      break;
    case 'turtleNest':
      turtleNest(g);
      break;
    case 'bandstand':
      bandstand(g);
      break;
    case 'beacon':
      beacon(g);
      break;
    default:
      return false;
  }
  return true;
}
