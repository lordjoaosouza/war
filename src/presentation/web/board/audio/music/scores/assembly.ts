import { times } from '../notation.ts';
import type { Score } from '../score.ts';
import { galloping, held, perChord } from './patterns.ts';

const DISTANT_DRUMS = times(2, 'X..oX.o.X..oX.oo', 'X..oX.o.X.oo~~~~');
const HEARTBEAT = 'x.......x.......';

const LOW_THEME =
  'D3:1.5 A2:.5 D3:1 F3:1 | E3:1.5 D3:.5 C3:2 | Bb2:1.5 D3:.5 F3:1 Bb3:1 | A3:3 -:1 | ' +
  'A3:1.5 G3:.5 F3:1 D3:1 | G3:1.5 F3:.5 E3:1 C3:1 | F3:1 E3:1 D3:1 C#3:1 | D3:3 -:1';
const THEME_BASS = ['D2 D3', 'C2 C3', 'Bb1 Bb2', 'A1 A2', 'D2 D3', 'C2 C3', 'A1 A2', 'D2 D3'];

const CHORALE = [
  'D3+F3+A3',
  'Bb2+D3+F3',
  'F2+C3+A3',
  'C3+E3+G3',
  'G2+D3+Bb3',
  'D3+F3+A3',
  'A2+E3+A3',
  'A2+C#3+E3',
];
const CHORALE_BASS = ['D2 D3', 'Bb1 Bb2', 'F2 F3', 'C2 C3', 'G2 G3', 'D2 D3', 'A1 A2', 'A1 A2'];
const DISTANT_CALLS =
  '-:4 | -:2 F4:.5 F4:.25 F4:.25 Bb4:1 | -:4 | -:2 G4:.5 G4:.25 G4:.25 C5:1 | ' +
  '-:4 | -:2 A4:.5 A4:.25 A4:.25 D5:1 | -:4 | -:2 E4:.5 E4:.25 E4:.25 A4:1';

export const assembly: Score = {
  beatsPerMinute: 88,
  repeatsFrom: 0,
  passages: [
    {
      parts: [
        { instrument: 'snare', volume: 0.135, rhythm: DISTANT_DRUMS },
        { instrument: 'bassDrum', volume: 0.27, rhythm: times(4, HEARTBEAT) },
        { instrument: 'timpani', volume: 0.112, melody: times(2, 'D2:2 -:2', '-:2 A2:1 D2:1') },
        { instrument: 'strings', volume: 0.024, melody: times(4, 'D3+A3:4') },
      ],
    },
    {
      parts: [
        { instrument: 'horns', volume: 0.09, melody: LOW_THEME },
        { instrument: 'cellos', volume: 0.068, melody: perChord(THEME_BASS, galloping) },
        { instrument: 'snare', volume: 0.075, rhythm: times(2, DISTANT_DRUMS) },
        { instrument: 'bassDrum', volume: 0.225, rhythm: times(8, HEARTBEAT) },
        { instrument: 'timpani', volume: 0.09, melody: times(4, 'D2:2 -:2', '-:2 A2:1 A2:1') },
      ],
    },
    {
      parts: [
        { instrument: 'strings', volume: 0.027, melody: perChord(CHORALE, held) },
        { instrument: 'trumpets', volume: 0.03, melody: DISTANT_CALLS },
        { instrument: 'cellos', volume: 0.06, melody: perChord(CHORALE_BASS, galloping) },
        { instrument: 'snare', volume: 0.068, rhythm: times(2, DISTANT_DRUMS) },
        { instrument: 'bassDrum', volume: 0.21, rhythm: times(8, HEARTBEAT) },
      ],
    },
  ],
};
