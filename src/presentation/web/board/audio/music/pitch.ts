const PITCH_PATTERN = /^([A-G])([#b]?)(\d)$/;
const SEMITONES_FROM_C: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS: Readonly<Record<string, number>> = { '': 0, '#': 1, b: -1 };

const SEMITONES_PER_OCTAVE = 12;
const CONCERT_PITCH_HZ = 440;
const CONCERT_PITCH_SEMITONES = 4 * SEMITONES_PER_OCTAVE + SEMITONES_FROM_C.A;

export function hertzOf(pitch: string): number {
  const match = PITCH_PATTERN.exec(pitch);
  if (!match) throw new Error(`Unknown pitch: ${pitch}`);
  const [, letter, accidental, octave] = match;
  const semitones = Number(octave) * SEMITONES_PER_OCTAVE + SEMITONES_FROM_C[letter] + ACCIDENTALS[accidental];
  return CONCERT_PITCH_HZ * 2 ** ((semitones - CONCERT_PITCH_SEMITONES) / SEMITONES_PER_OCTAVE);
}
