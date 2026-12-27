import type { TerritoryId } from '#domain/board/territories.ts';
import type { Framing, WorldScene } from '../../world/world-scene.ts';
import type { SoundBoard } from '../audio/sound-board.ts';
import type { BackgroundTasks } from './background-tasks.ts';

const SWEEP_MS = 900;
const LOBBY_FLIGHT_MS = 2200;
const CEREMONY_FLIGHT_MS = 2600;
const LONGEST_WIND_SECONDS = 0.8;

export interface CameraOperatorOptions {
  readonly world: WorldScene;
  readonly sounds: SoundBoard;
  readonly movements: BackgroundTasks;
}

export class CameraOperator {
  private readonly world: WorldScene;
  private readonly sounds: SoundBoard;
  private readonly movements: BackgroundTasks;
  private shot = '';

  constructor({ world, sounds, movements }: CameraOperatorOptions) {
    this.world = world;
    this.sounds = sounds;
    this.movements = movements;
  }

  showWorld(durationMs = SWEEP_MS): void {
    this.sweepTo('world', this.world.frameWorld(), durationMs);
  }

  showBattle(from: TerritoryId, to: TerritoryId): void {
    this.sweepTo(`${from}>${to}`, this.world.frameTerritories([from, to]), SWEEP_MS);
  }

  showLobby(isInstant: boolean): void {
    this.moveTo('lobby', this.world.frameLobby(), isInstant ? 0 : LOBBY_FLIGHT_MS);
  }

  showCeremony(center: TerritoryId, isInstant: boolean): void {
    this.moveTo('ceremony', this.world.frameCeremony(center), isInstant ? 0 : CEREMONY_FLIGHT_MS);
  }

  cutToWorld(): void {
    this.moveTo('world', this.world.frameWorld(), 0);
  }

  private sweepTo(shot: string, framing: Framing, durationMs: number): void {
    if (this.shot === shot) return;
    this.sounds.wind(Math.min(LONGEST_WIND_SECONDS, durationMs / 1000));
    this.moveTo(shot, framing, durationMs);
  }

  private moveTo(shot: string, framing: Framing, durationMs: number): void {
    this.shot = shot;
    if (durationMs > 0) this.movements.track(this.world.flyTo(framing, durationMs));
    else this.world.jumpTo(framing);
  }
}
