import { times } from '../notation.ts';
import type { Passage, Score } from '../score.ts';
import { galloping, held, marching, perChord, striding } from './patterns.ts';

const THEME =
  'D4:1.5 A3:.5 D4:1 F#4:1 | E4:1.5 F#4:.5 A4:2 | B4:1.5 A4:.5 G4:1 B4:1 | A4:3 A4:.5 A4:.5 | ' +
  'D5:1.5 C#5:.5 B4:1 G4:1 | A4:1.5 G4:.5 F#4:1 D4:1 | G4:1 F#4:1 E4:1 A4:1 | D5:3 -:1';
const THEME_BELOW =
  'A3:1.5 F#3:.5 A3:1 D4:1 | C#4:1.5 D4:.5 E4:2 | G4:1.5 F#4:.5 D4:1 G4:1 | F#4:3 F#4:.5 F#4:.5 | ' +
  'B4:1.5 A4:.5 G4:1 D4:1 | F#4:1.5 E4:.5 D4:1 A3:1 | E4:1 D4:1 B3:1 C#4:1 | F#4:3 -:1';
const THEME_CHORDS = [
  'D3+F#3+A3',
  'A2+C#3+E3',
  'G2+B2+D3',
  'D3+F#3+A3',
  'G2+B2+D3',
  'D3+F#3+A3',
  'A2+C#3+E3',
  'D3+F#3+A3',
];
const THEME_BASS = ['D2 A2', 'A1 E2', 'G2 D2', 'D2 A2', 'G2 D2', 'D2 A2', 'E2 A1', 'D2 A2'];

const HYMN =
  'B4:2 A4:1 G4:1 | F#4:1.5 G4:.5 A4:2 | G4:2 F#4:1 E4:1 | D4:3 -:1 | ' +
  'E4:1 F#4:1 G4:1 B4:1 | A4:1.5 B4:.5 A4:1 F#4:1 | E4:1 F#4:1 G4:1 E4:1 | A4:3 -:1';
const HYMN_CHORDS = [
  'G3+B3+D4',
  'F#3+A3+D4',
  'E3+G3+B3',
  'F#3+B3+D4',
  'E3+G3+B3',
  'F#3+A3+D4',
  'E3+G3+B3',
  'E3+A3+C#4',
];
const HYMN_BASS = ['G2 G3', 'D2 D3', 'E2 E3', 'B1 B2', 'E2 E3', 'D2 D3', 'E2 E3', 'A1 A2'];

const CADENCE = 'X.xxX.x.X.xxX.xx';
const FILL = 'X.xxX.x.~~~~~~~~';
const LIGHT_CADENCE = 'x..ox.o.x..ox.oo';
const CRASH = 'X...............';
const SILENCE = '................';

const call: Passage = {
  parts: [
    { instrument: 'snare', volume: 0.18, rhythm: 'o.o.x.x.~~~~~~~~' },
    { instrument: 'timpani', volume: 0.15, melody: 'A2:.5 A2:.5 A2:.5 A2:.5 A2:.25 A2:.25 A2:.25 A2:.25 A2:.5 A2:.5' },
    { instrument: 'trumpets', volume: 0.085, melody: '-:2 A4:.75 A4:.25 A4:.5 A4:.5' },
    { instrument: 'horns', volume: 0.06, melody: '-:2 E4:.75 E4:.25 E4:.5 E4:.5' },
  ],
};

const theme = (volume: number): Passage => ({
  volume,
  parts: [
    { instrument: 'trumpets', volume: 0.095, melody: THEME },
    { instrument: 'horns', volume: 0.062, melody: THEME_BELOW },
    { instrument: 'trombones', volume: 0.042, melody: perChord(THEME_CHORDS, marching) },
    { instrument: 'cellos', volume: 0.12, melody: perChord(THEME_BASS, striding) },
    { instrument: 'snare', volume: 0.17, rhythm: times(2, CADENCE, CADENCE, CADENCE, FILL) },
    { instrument: 'bassDrum', volume: 0.3, rhythm: times(8, 'X.......x.......') },
    { instrument: 'timpani', volume: 0.12, melody: times(4, 'D2:2 A2:2', 'D2:2 A2:1 D2:1') },
    { instrument: 'cymbals', volume: 0.07, rhythm: times(2, CRASH, SILENCE, SILENCE, SILENCE) },
  ],
});

const hymn = (volume: number): Passage => ({
  volume,
  parts: [
    { instrument: 'horns', volume: 0.11, melody: HYMN },
    { instrument: 'strings', volume: 0.03, melody: perChord(HYMN_CHORDS, held) },
    { instrument: 'cellos', volume: 0.07, melody: perChord(HYMN_BASS, galloping) },
    { instrument: 'snare', volume: 0.13, rhythm: times(2, LIGHT_CADENCE, LIGHT_CADENCE, LIGHT_CADENCE, FILL) },
    { instrument: 'bassDrum', volume: 0.25, rhythm: times(8, 'x.......x.......') },
  ],
});

const LOUD = 1;
const BEHIND_THE_CONVERSATION = 0.45;

export const triumph: Score = {
  beatsPerMinute: 116,
  repeatsFrom: 3,
  passages: [
    call,
    theme(LOUD),
    hymn(LOUD),
    theme(BEHIND_THE_CONVERSATION),
    hymn(BEHIND_THE_CONVERSATION),
  ],
};
