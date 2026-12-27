import { currentPlayer } from '#domain/match/match-queries.ts';
import type { Match, PlayerId } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import type { ComputerLevel } from '../../computer/computer-level.ts';
import { ComputerPlayer } from '../../computer/computer-player.ts';
import { TEMPERAMENTS } from '../../computer/temperament.ts';
import type { PacedEvents } from '../../contracts/paced-events.ts';
import { totalDuration } from '../../pacing/scene-duration.ts';
import { matchView, type Attendance } from '../../views/match-view.ts';
import { secretView } from '../../views/secret-view.ts';
import type { RoomServices } from './stage-context.ts';

const SHORTEST_PAUSE_MS = 200;
const PAUSE_VARIATION_MS = 200;
const TIMER_TOLERANCE_MS = 50;
const CHANCE_RESOLUTION = 1_000_000;

export class ComputerTurns {
  private readonly services: RoomServices;
  private readonly level: ComputerLevel;
  private readonly players = new Map<PlayerId, ComputerPlayer>();
  private scenesEndAt = 0;
  private readyAt = 0;

  constructor(services: RoomServices, level: ComputerLevel) {
    this.services = services;
    this.level = level;
  }

  get remainingMs(): number {
    return Math.max(0, this.readyAt - this.services.clock.now());
  }

  get isReady(): boolean {
    return this.remainingMs <= TIMER_TOLERANCE_MS;
  }

  watch(scenes: PacedEvents): void {
    const { clock, random } = this.services;
    this.scenesEndAt = Math.max(clock.now(), this.scenesEndAt) + totalDuration(scenes);
    this.readyAt = this.scenesEndAt + SHORTEST_PAUSE_MS + random(PAUSE_VARIATION_MS);
  }

  chooseOrder(match: Match, attendance: Attendance): Order {
    const player = currentPlayer(match);
    return this.playerFor(player.id).chooseOrder(
      matchView(match, attendance),
      player.id,
      secretView(match, player),
    );
  }

  private playerFor(id: PlayerId): ComputerPlayer {
    const known = this.players.get(id);
    if (known) return known;
    const { random } = this.services;
    const chance = (): number => random(CHANCE_RESOLUTION) / CHANCE_RESOLUTION;
    const player = new ComputerPlayer(TEMPERAMENTS[this.level], chance);
    this.players.set(id, player);
    return player;
  }
}
