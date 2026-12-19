// Notes are semitones relative to middle C. Each chord is voiced with a
// separate bass, a close inner pair and a top note that moves by small steps.
// The six-beat waltzes have a different meter from the strummed pieces.
const chords = {
  C: [-12, 0, 4, 7, 12],
  Am: [-15, 0, 4, 9, 12],
  F: [-19, 0, 5, 9, 12],
  G: [-17, -1, 2, 7, 11],
  Em: [-20, -1, 4, 7, 11],
  Dm: [-22, -3, 2, 5, 9],
  Gsus: [-17, 0, 2, 7, 12],
  F9: [-19, 0, 5, 7, 9],
  C9: [-12, 2, 4, 7, 12],
  Am7: [-15, 0, 4, 7, 12],
  D7: [-22, 0, 2, 6, 9],
} as const;
type Chord = keyof typeof chords;
type Instrument = 'felt' | 'harp' | 'bell' | 'flute' | 'reed' | 'bass' | 'pluck';
type Piece = {
  key: number;
  meter: 6 | 8;
  tick: number;
  swing: number;
  level: number;
  cycle: Chord[];
  picking: string[];
  air: string[];
  solo: Instrument;
  strings: Instrument;
};
const pieces = {
  // Home. Alternating hand in 3/4, with a music box picking up the phrase.
  hearth: {
    key: 0,
    meter: 6,
    tick: 0.363,
    swing: 0,
    level: 0.95,
    cycle: ['C', 'Em', 'F', 'G', 'Am', 'Dm', 'Gsus', 'G', 'C', 'F9', 'Em', 'Am', 'Dm', 'G', 'C9', 'C'],
    picking: ['-123-2', '-231-3', '--23-1', '-12--3'],
    air: ['4--32-', '3---1-', '2-34--', '3-----', '--343-', '2--1--', '2---3-', '1-----'],
    solo: 'bell',
    strings: 'felt',
  },
  meadow: {
    key: 2,
    meter: 8,
    tick: 0.292,
    swing: 0.029,
    level: 0.921,
    cycle: ['C', 'F9', 'C9', 'G', 'Am7', 'Em', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F9', 'Gsus', 'C9', 'C'],
    picking: ['--2-13-2', '-31--2-1', '--1-23--', '-12--3--'],
    air: ['3--4-32-', '3---2---', '--232-1-', '3-------', '--3-434-', '3---12--', '2-3-1--2', '3-------'],
    solo: 'flute',
    strings: 'pluck',
  },
  bay: {
    key: -2,
    meter: 6,
    tick: 0.295,
    swing: 0,
    level: 0.941,
    cycle: ['F', 'C', 'G', 'Am7', 'F9', 'Am', 'G', 'G', 'C', 'Gsus', 'Am7', 'F', 'Dm', 'G', 'C', 'C9'],
    picking: ['-21-31', '--2-13', '-32-21', '-12-3-'],
    air: ['4-324-', '3--2--', '2-3--1', '3-----', '3--4-3', '2-1--2', '3-4-3-', '2-----'],
    solo: 'reed',
    strings: 'harp',
  },
  ridge: {
    key: 4,
    meter: 8,
    tick: 0.416,
    swing: 0,
    level: 0.813,
    cycle: ['Am7', 'F9', 'C9', 'G', 'Am7', 'C', 'Dm', 'G', 'Em', 'F9', 'Am', 'C9', 'F9', 'G', 'Am7', 'Am'],
    picking: ['--13--2-', '----31--', '--3---2-', '--1--2--'],
    air: ['1---3---', '---42---', '2-----3-', '1-------', '---34---', '3-2-----', '1---2-3-', '2-------'],
    solo: 'flute',
    strings: 'bell',
  },
  cafe: {
    key: -3,
    meter: 8,
    tick: 0.278,
    swing: 0.073,
    level: 0.852,
    cycle: ['C9', 'Am7', 'Dm', 'G', 'C', 'D7', 'Gsus', 'G', 'F9', 'G', 'Em', 'Am7', 'Dm', 'G', 'C9', 'G'],
    picking: ['--1--23-', '-23---1-', '---2-31-', '--3--1--'],
    air: ['--2-343-', '2---1-2-', '3--21-2-', '1-------', '3--43-1-', '--2-32--', '4--32--1', '2-------'],
    solo: 'reed',
    strings: 'felt',
  },
  sport: {
    key: 5,
    meter: 8,
    tick: 0.208,
    swing: 0.014,
    level: 1,
    cycle: ['C', 'G', 'Am', 'F', 'C9', 'Dm', 'F', 'G', 'Am', 'F', 'C9', 'G', 'Dm', 'G', 'C9', 'G'],
    picking: ['-12-13-2', '--32-123', '-3-2-1-2', '-12-3-21'],
    air: ['3-3-4-3-', '2--32-1-', '--234-3-', '2-3-1---', '2-3--24-', '3--2-32-', '3-2-1-2-', '3-------'],
    solo: 'pluck',
    strings: 'harp',
  },
  dusk: {
    key: -5,
    meter: 6,
    tick: 0.517,
    swing: 0.008,
    level: 0.713,
    cycle: ['Am7', 'Em', 'F9', 'C', 'Dm', 'Am', 'Gsus', 'G', 'F9', 'C9', 'Em', 'Am', 'F', 'G', 'C9', 'C'],
    picking: ['--2-3-', '-3--1-', '---12-', '--3---'],
    air: ['3-----', '-2-3--', '4--3--', '2-----', '1--2--', '3-----', '2---31', '3-----'],
    solo: 'bell',
    strings: 'harp',
  },
} satisfies Record<string, Piece>;
export type Theme = keyof typeof pieces;
export const themes = Object.keys(pieces) as Theme[];
export type Note = {
  instrument: Instrument;
  pitch: number;
  length: number;
  gain: number;
  pan: number;
  delay: number;
};
export function playTick(theme: Theme, index: number) {
  const piece: Piece = pieces[theme];
  const { key, meter, tick, swing, level, cycle, air, picking, strings, solo } = piece;
  const bar = Math.floor(index / meter);
  const verse = Math.floor(bar / cycle.length) % 4;
  const n = index % meter;
  const harmonies = chords[cycle[bar % cycle.length]!];
  const notes: Note[] = [];
  const add = (
    instrument: Instrument,
    degree: number,
    octave: number,
    beats: number,
    volume: number,
    pan: number,
    delay = 0,
  ) => {
    const pitch = harmonies[degree]! + key + 12 * octave;
    notes.push({ instrument, pitch, length: tick * beats, gain: level * volume, pan, delay });
  };
  const hush = (bar % 16 === 15 && n >= meter / 2) || (verse === 3 && bar % 8 >= 5);
  if (!hush) {
    if (n === 0) add('bass', 0, 0, meter * 0.92, 0.082, 0);
    if (n === meter / 2 && (theme === 'bay' || theme === 'sport' || theme === 'cafe' || verse === 2))
      add('bass', 1, -1, 2.38, 0.053, 0);
    const chord = picking[(bar + verse) % picking.length]![n]!;
    if (chord !== '-' && (verse !== 3 || n % 2 === 0)) {
      add(strings, +chord, 0, 3.8, n === 2 ? 0.058 : 0.041, -0.31);
      if ((theme === 'cafe' && n === 2) || (verse === 2 && n === 1))
        add(strings, (+chord % 3) + 1, 0, 2.93, 0.031, -0.17, 0.019);
    }
    const lead = air[(bar + (verse === 2 ? 4 : 0)) % air.length]![n]!;
    if (lead !== '-' && (verse === 0 ? bar % 8 < 4 : verse === 1 ? bar % 8 >= 2 : verse === 2)) {
      const hold = air[(bar + (verse === 2 ? 4 : 0)) % air.length]!.slice(n + 1).search(/[1-4]/);
      const duration = hold < 0 ? meter - n : hold + 1;
      const voice = verse === 2 ? strings : solo;
      add(
        voice,
        +lead,
        1,
        Math.min(5.36, duration + (voice === 'flute' || voice === 'reed' ? 0.312 : 1.55)),
        voice === 'bell' ? 0.034 : 0.044,
        0.21,
        0.012,
      );
    }
  }
  return { notes, interval: tick + (n % 2 ? -swing : swing) };
}
