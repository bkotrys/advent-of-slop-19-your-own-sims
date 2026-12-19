import type { Actor, Life } from '../life.ts';
import { skyAt, indoors, underCover } from '../climate.ts';
import type { Theme } from './score.ts';

export type Ground = 'boards' | 'tiles' | 'path' | 'grass' | 'snow' | 'sand' | 'water' | 'air';
// Both rigs publish the phase of a real step. No audio state belongs in
// the saved actor, nor should a new portrait keep the game alive.
export const footCycle = new WeakMap<Actor, number>();
function groundAt(a: Actor, place: number, room?: number): Ground {
  if (room !== undefined) return room === 3 || room === 5 ? 'tiles' : 'boards';
  if (indoors(a)) return 'boards';
  if (a.pose === 'swim') return 'water';
  const x = Math.abs(a.x),
    z = Math.abs(a.z);
  if (x < 41.16 && z < 41.16 && (Math.abs((x % 26) - 13) < 2 || Math.abs((z % 26) - 13) < 2)) return 'path';
  if (place === 9) return 'snow';
  if (place === 22 || place === 24) return 'sand';
  if (place === 20 || place === 21 || (place === 8 && a.z < 26 && a.z > 23 && a.x > 23 && a.x < 30))
    return 'boards';
  if (place === 10 || place === 19 || place === 23) return 'path';
  return 'grass';
}
export function landscape(g: Life) {
  const { s } = g,
    room = s.room,
    e = s.outing?.kind === 'event' ? s.outing : undefined;
  const place = room?.place ?? e?.place ?? g.here;
  const game = e?.game;
  const flight = s.outing?.kind === 'balloon';
  const swimmer = g.round?.kind === 'swim';
  const athlete = swimmer || g.round?.kind === 'race' || s.task?.act === 'fetch';
  const actor = e?.player ?? room?.pack[s.active] ?? (athlete ? g.pup : g.active);
  const cover =
    s.hobby === 'garden' ? false : s.hobby === 'bake' || !!room || (!flight && !e && underCover(actor));
  const quiet =
    game?.kind === 'echo' ||
    game?.kind === 'concert' ||
    game?.kind === 'beacon' ||
    (room?.working?.kind === 'clinic' && room.working.stage === 'heart');
  const sky = skyAt(s.minutes);
  const night = s.sled
    ? s.sled.route === 2
    : game?.kind === 'stargaze' || game?.kind === 'beacon' || s.task?.act === 'sleep' || sky.day < 0.41;
  const waves = !flight && place >= 20;
  const competition =
    s.sled?.phase === 'ride' ||
    g.round?.kind === 'race' ||
    game?.kind === 'regatta' ||
    game?.kind === 'disc' ||
    game?.kind === 'herd';
  const high = flight || place === 9 || place === 10 || place === 11;
  const theme: Theme = night
    ? 'dusk'
    : competition
      ? 'sport'
      : room?.place === 7
        ? 'cafe'
        : high
          ? 'ridge'
          : waves || place === 8
            ? 'bay'
            : place === 4 || room
              ? 'hearth'
              : 'meadow';
  const ground: Ground =
    flight || game?.kind === 'regatta' ? 'air' : swimmer ? 'water' : groundAt(actor, place, room?.place);
  return {
    actor,
    place,
    ground,
    cover,
    quiet,
    night,
    waves,
    high,
    theme,
    rain: s.sled ? 0 : sky.shower,
    wind: s.sled ? 0.17 + (s.sled.paused ? 0 : s.sled.speed) * 0.079 : sky.wind,
    cafe: room?.place === 7,
    brook: !flight && (place === 10 || place === 8 || swimmer),
    engine: game?.kind === 'regatta' && game.step === 'ride' ? game.speed : 0,
    silentSteps: g.round?.kind === 'race' && g.round.jump > 0.08,
  };
}
export type Landscape = ReturnType<typeof landscape>;
