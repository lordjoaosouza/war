import type { Synthesizer } from '../synthesizer.ts';
import { Ensemble } from './ensemble.ts';
import { barsIn, BEATS_PER_BAR, readMelody, readRhythm } from './notation.ts';
import { isMelodic, writtenIn, type MelodicPart, type Passage, type RhythmicPart } from './score.ts';
import { WarDrums } from './war-drums.ts';

export interface Cue {
  readonly beat: number;
  play(at: number): void;
}

export interface RehearsedPassage {
  readonly beats: number;
  readonly cues: readonly Cue[];
}

export class Orchestra {
  private readonly ensemble: Ensemble;
  private readonly drums: WarDrums;

  constructor(synthesizer: Synthesizer) {
    this.ensemble = new Ensemble(synthesizer);
    this.drums = new WarDrums(synthesizer);
  }

  rehearse({ parts, volume = 1 }: Passage, secondsPerBeat: number): RehearsedPassage {
    const cues = parts.flatMap((part) => {
      const loudness = part.volume * volume;
      return isMelodic(part)
        ? this.rehearseMelody(part, loudness, secondsPerBeat)
        : this.rehearseRhythm(part, loudness, secondsPerBeat);
    });
    return {
      beats: BEATS_PER_BAR * Math.max(...parts.map((part) => barsIn(writtenIn(part)))),
      cues: cues.sort((one, other) => one.beat - other.beat),
    };
  }

  private rehearseMelody({ instrument, melody }: MelodicPart, volume: number, secondsPerBeat: number): Cue[] {
    return readMelody(melody).flatMap(({ beat, beats, hertz }) =>
      hertz.map((pitch) => ({
        beat,
        play: (at: number) => {
          if (instrument === 'timpani') this.drums.timpani(at, pitch, volume);
          else this.ensemble.play(instrument, at, pitch, beats * secondsPerBeat, volume);
        },
      })),
    );
  }

  private rehearseRhythm({ instrument, rhythm }: RhythmicPart, volume: number, secondsPerBeat: number): Cue[] {
    return readRhythm(rhythm).map(({ beat, force, rollBeats }) => ({
      beat,
      play: (at) => {
        if (rollBeats > 0) this.drums.snareRoll(at, rollBeats * secondsPerBeat, force, volume);
        else this.drums[instrument](at, force, volume);
      },
    }));
  }
}
