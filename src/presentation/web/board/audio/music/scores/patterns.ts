export const perChord = (chords: readonly string[], pattern: (chord: string) => string): string =>
  chords.map(pattern).join(' | ');

export const held = (chord: string): string => `${chord}:4`;

export const marching = (chord: string): string => `${chord}:1 -:.5 ${chord}:.5 ${chord}:1 ${chord}:1`;

export const closing = (approach: string, suspension: string, dominant: string): string =>
  `${approach}:1 -:.5 ${dominant}:.5 ${suspension}:1 ${dominant}:1`;

export const galloping = (pair: string): string => {
  const [low, high] = pair.split(' ');
  return Array.from({ length: 4 }, () => `${low}:.5 ${high}:.25 ${high}:.25`).join(' ');
};

export const striding = (pair: string): string => {
  const [low, high] = pair.split(' ');
  return `${low}:1 ${high}:1 ${low}:1 ${high}:1`;
};
