import { effect } from '@preact/signals';
import { GameSounds, type BattleSide } from './game-sounds.ts';
import { MasterOutput } from './master-output.ts';
import { Soundtrack } from './music/soundtrack.ts';
import { Percussion } from './percussion.ts';
import { SoundSwitch } from './sound-switch.ts';
import { Synthesizer } from './synthesizer.ts';

const SCHEDULING_MARGIN_SECONDS = 0.005;

export class SoundBoard {
  readonly music: Soundtrack;
  readonly switch: SoundSwitch;
  isSuspended = false;
  private readonly context: AudioContext;
  private readonly sounds: GameSounds;

  constructor(context = new AudioContext()) {
    this.context = context;
    this.switch = new SoundSwitch(context);
    const output = new MasterOutput(context);
    const synthesizer = new Synthesizer(context, output.input);
    this.sounds = new GameSounds(synthesizer, new Percussion(synthesizer));
    this.music = new Soundtrack(synthesizer);
    effect(() => output.mute(this.switch.isMuted.value));
  }

  dieHit(strength: number): void {
    this.play((sounds, at) => sounds.dieHit(at, strength));
  }

  tokenLanded(): void {
    this.play((sounds, at) => sounds.tokenLanded(at));
  }

  whoosh(volume?: number): void {
    this.play((sounds, at) => sounds.whoosh(at, volume));
  }

  wind(durationSeconds?: number): void {
    this.play((sounds, at) => sounds.wind(at, durationSeconds));
  }

  pairLost(side: BattleSide): void {
    this.play((sounds, at) => sounds.pairLost(at, side));
  }

  turnStarted(): void {
    this.play((sounds, at) => sounds.turnStarted(at));
  }

  playerJoined(): void {
    this.play((sounds, at) => sounds.playerJoined(at));
  }

  territoryConquered(): void {
    this.play((sounds, at) => sounds.territoryConquered(at));
  }

  defenseHeld(): void {
    this.play((sounds, at) => sounds.defenseHeld(at));
  }

  continentChanged(isConquered: boolean): void {
    this.play((sounds, at) => (isConquered ? sounds.continentWon(at) : sounds.continentLost(at)));
  }

  playerEliminated(): void {
    this.play((sounds, at) => sounds.playerEliminated(at));
  }

  cardTraded(index: number): void {
    this.play((sounds, at) => sounds.cardTraded(at, index));
  }

  private get canPlay(): boolean {
    return !this.isSuspended && this.context.state === 'running';
  }

  private play(sound: (sounds: GameSounds, at: number) => void): void {
    if (this.canPlay) sound(this.sounds, this.context.currentTime + SCHEDULING_MARGIN_SECONDS);
  }
}
