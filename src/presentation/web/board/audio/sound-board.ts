import { signal, type Signal } from '@preact/signals';
import { STORAGE_KEYS, deviceStorage } from '../../shared/storage/browser-storage.ts';
import { unlockOnGesture } from './audio-unlocking.ts';
import { GameSounds, type BattleSide } from './game-sounds.ts';
import { MasterOutput } from './master-output.ts';
import { Percussion } from './percussion.ts';
import { Synthesizer } from './synthesizer.ts';
import { VictoryMusic } from './victory-music.ts';

const SCHEDULING_MARGIN_SECONDS = 0.005;

export class SoundBoard {
  readonly isOn: Signal<boolean> = signal(false);
  readonly isMuted: Signal<boolean> = signal(deviceStorage.read(STORAGE_KEYS.soundMuted) === '1');
  isSuspended = false;
  private readonly context: BaseAudioContext;
  private readonly output: MasterOutput;
  private readonly sounds: GameSounds;
  private readonly victoryMusic: VictoryMusic;

  constructor(context: BaseAudioContext = new AudioContext()) {
    this.context = context;
    this.output = new MasterOutput(context, this.isMuted.value);
    const synthesizer = new Synthesizer(context, this.output.input);
    this.sounds = new GameSounds(synthesizer, new Percussion(synthesizer));
    this.victoryMusic = new VictoryMusic(synthesizer);
    if (context instanceof AudioContext) unlockOnGesture(context, this.isOn);
  }

  toggleMute(): void {
    const isMuted = !this.isMuted.value;
    this.isMuted.value = isMuted;
    deviceStorage.write(STORAGE_KEYS.soundMuted, isMuted ? '1' : '0');
    this.output.mute(isMuted);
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

  startVictoryMusic(): void {
    if (this.canPlay) this.victoryMusic.start();
    else this.victoryMusic.stop();
  }

  stopVictoryMusic(): void {
    this.victoryMusic.stop();
  }

  private get canPlay(): boolean {
    return !this.isSuspended && this.context.state === 'running';
  }

  private play(sound: (sounds: GameSounds, at: number) => void): void {
    if (this.canPlay) sound(this.sounds, this.context.currentTime + SCHEDULING_MARGIN_SECONDS);
  }
}
