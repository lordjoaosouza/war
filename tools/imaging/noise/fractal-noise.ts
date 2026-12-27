import { clamp } from '../interpolation.ts';
import { gradientNoise } from './gradient-noise.ts';

type OctaveSampler = (x: number, y: number, octave: number) => number;

const OCTAVE_GAIN = 0.5;
const OCTAVE_COSINE = 1.62;
const OCTAVE_SINE = 1.18;
const FRACTAL_SEED_STEP = 17;
const RIDGED_SEED_STEP = 31;
const RIDGE_SHARPNESS = 1.6;

const turnedToNextOctave = (x: number, y: number): [x: number, y: number] => [
  x * OCTAVE_COSINE + y * OCTAVE_SINE,
  y * OCTAVE_COSINE - x * OCTAVE_SINE,
];

function averageOctaves(x: number, y: number, octaves: number, sample: OctaveSampler): number {
  let [octaveX, octaveY] = [x, y];
  let amplitude = 1;
  let sum = 0;
  let totalAmplitude = 0;
  for (let octave = 0; octave < octaves; octave++) {
    sum += sample(octaveX, octaveY, octave) * amplitude;
    totalAmplitude += amplitude;
    amplitude *= OCTAVE_GAIN;
    [octaveX, octaveY] = turnedToNextOctave(octaveX, octaveY);
  }
  return sum / totalAmplitude;
}

export const fractalNoise = (x: number, y: number, seed: number, octaves: number): number =>
  averageOctaves(x, y, octaves, (octaveX, octaveY, octave) =>
    gradientNoise(octaveX, octaveY, seed + octave * FRACTAL_SEED_STEP),
  );

export function ridgedNoise(x: number, y: number, seed: number, octaves: number): number {
  let weight = 1;
  return averageOctaves(x, y, octaves, (octaveX, octaveY, octave) => {
    const noise = gradientNoise(octaveX, octaveY, seed + octave * RIDGED_SEED_STEP);
    const crest = clamp(1 - Math.abs(noise) * RIDGE_SHARPNESS, 0, 1);
    const ridge = crest * (crest * weight);
    weight = clamp(ridge * 2, 0, 1);
    return ridge;
  });
}
