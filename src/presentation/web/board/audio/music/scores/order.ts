import type { Score } from '../score.ts';

const strike = (chord: string): string => `${chord}:.5 ${chord}:.25 ${chord}:.25 ${chord}:3`;

export const order: Score = {
  beatsPerMinute: 112,
  passages: [
    {
      parts: [
        { instrument: 'trumpets', volume: 0.09, melody: strike('A4+D5') },
        { instrument: 'trombones', volume: 0.07, melody: strike('D3+F3+A3') },
        { instrument: 'horns', volume: 0.08, melody: strike('D4+F4') },
        { instrument: 'timpani', volume: 0.18, melody: strike('D2') },
        { instrument: 'snare', volume: 0.2, rhythm: 'X.xxX...........' },
        { instrument: 'bassDrum', volume: 0.4, rhythm: 'X...X...........' },
        { instrument: 'cymbals', volume: 0.09, rhythm: 'x...X...........' },
      ],
    },
  ],
};
