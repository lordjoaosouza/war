import { times } from '../notation.ts';
import type { Score } from '../score.ts';
import { closing, galloping, marching, perChord } from './patterns.ts';

const THEME =
  'D4:1.5 A3:.5 D4:1 F4:1 | E4:1.5 D4:.5 C4:2 | Bb3:1.5 D4:.5 F4:1 Bb4:1 | A4:3 A4:.5 A4:.5 | ' +
  'D5:1.5 C5:.5 A4:1 F4:1 | C5:1.5 Bb4:.5 G4:1 E4:1 | F4:1 E4:1 D4:1 C#4:1 | D4:3 A4:.5 A4:.5';
const CHORDS = [
  ...['D3+F3+A3', 'C3+E3+G3', 'Bb2+D3+F3', 'A2+C#3+E3', 'D3+F3+A3', 'C3+E3+G3'].map(marching),
  closing('A2+D3+F3', 'A2+D3+E3', 'A2+C#3+E3'),
  marching('D3+F3+A3'),
].join(' | ');
const BASS = ['D2 D3', 'C2 C3', 'Bb1 Bb2', 'A1 A2', 'D2 D3', 'C2 C3', 'A1 A2', 'D2 D3'];

const CADENCE = 'X.xxX.x.X.xxX.xx';
const FILL = 'X.xxX.x.~~~~~~~~';
const CRASH = 'X...............';
const SILENCE = '................';

export const advance: Score = {
  beatsPerMinute: 112,
  repeatsFrom: 1,
  passages: [
    {
      parts: [
        { instrument: 'snare', volume: 0.16, rhythm: 'o.o.x.x.~~~~~~~~' },
        { instrument: 'timpani', volume: 0.16, melody: 'D2:1 A2:1 D2:.5 D2:.5 A2:.5 A2:.5' },
        { instrument: 'trumpets', volume: 0.075, melody: '-:2 A4:.5 A4:.25 A4:.25 A4:1' },
      ],
    },
    {
      parts: [
        { instrument: 'trumpets', volume: 0.09, melody: THEME },
        { instrument: 'trombones', volume: 0.052, melody: CHORDS },
        { instrument: 'cellos', volume: 0.095, melody: perChord(BASS, galloping) },
        { instrument: 'snare', volume: 0.14, rhythm: times(2, CADENCE, CADENCE, CADENCE, FILL) },
        { instrument: 'bassDrum', volume: 0.3, rhythm: times(8, 'X.......x.......') },
        { instrument: 'timpani', volume: 0.12, melody: times(4, 'D2:1 -:1 A2:1 -:1', 'D2:1 -:1 A2:.5 A2:.5 D2:1') },
        { instrument: 'cymbals', volume: 0.06, rhythm: times(2, CRASH, SILENCE, SILENCE, SILENCE) },
      ],
    },
  ],
};
