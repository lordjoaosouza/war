import type { ReadonlySignal } from '@preact/signals';
import type { MatchView, PlayerView, SecretView } from '#application/contracts/match-view.ts';
import { neighborsOf } from '#domain/board/adjacency.ts';
import { continentOf, TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import { HAND_LIMIT } from '#domain/cards/trade-value.ts';
import type { PlayerId, ReinforcementPool } from '#domain/match/match.ts';
import {
  armiesReservedFor,
  drawFromPool,
  emptyPool,
  totalArmies,
} from '#domain/match/reinforcement/reinforcement-pool.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import type { DescribePerson, NameOf } from '../../../i18n/messages/person.ts';
import type { LiveScene } from './live-scene.ts';
import type { PlacementDraft } from './placement-draft.ts';
import type { PlayerSnapshot } from './player-snapshot.ts';

export interface MatchTableSources {
  readonly snapshot: ReadonlySignal<PlayerSnapshot | null>;
  readonly scene: LiveScene;
  readonly draft: PlacementDraft;
}

export class MatchTable {
  private readonly sources: MatchTableSources;

  constructor(sources: MatchTableSources) {
    this.sources = sources;
  }

  get match(): MatchView | null {
    const room = this.sources.snapshot.value?.room;
    return !room || room.stage === 'lobby' ? null : room.match;
  }

  get secrets(): SecretView | null {
    return this.sources.snapshot.value?.self.secrets ?? null;
  }

  get self(): PlayerView | null {
    return this.findPlayer(this.selfId);
  }

  get peopleInPlay(): PlayerView[] {
    const players = this.match?.players ?? [];
    return players.filter(({ isComputer, eliminated, deserted }) => !isComputer && !eliminated && !deserted);
  }

  get isOwnTurn(): boolean {
    const { match, secrets } = this;
    if (!match || !secrets || this.sources.scene.opening.value) return false;
    return match.currentPlayer === this.selfId && match.phase !== 'finished';
  }

  get mustTrade(): boolean {
    return (this.secrets?.hand.length ?? 0) >= HAND_LIMIT;
  }

  get pool(): ReinforcementPool {
    const { free, byContinent } = this.match?.pool ?? emptyPool();
    const pool: ReinforcementPool = { free, byContinent: { ...byContinent } };
    for (const [territory, armies] of Object.entries(this.sources.draft.changes.value) as [TerritoryId, number][]) {
      if (armies > 0) drawFromPool(pool, continentOf(territory), armies);
      else pool.free -= armies;
    }
    return pool;
  }

  get armiesToPlace(): number {
    return totalArmies(this.pool);
  }

  get ownTerritories(): TerritoryId[] {
    return this.match ? TERRITORY_IDS.filter((territory) => this.isOwn(territory)) : [];
  }

  readonly nameOf: NameOf = (id) => this.findPlayer(id)?.name ?? '?';

  readonly describe: DescribePerson = (id) => ({ name: this.nameOf(id), isReader: id === this.selfId });

  playerOf(id: PlayerId): PlayerView {
    return this.findPlayer(id)!;
  }

  ownerOf(territory: TerritoryId): PlayerView {
    return this.playerOf(this.match!.board[territory].owner);
  }

  isOwn(territory: TerritoryId): boolean {
    return this.match?.board[territory].owner === this.selfId;
  }

  armiesOn(territory: TerritoryId): number {
    return (this.match?.board[territory].armies ?? 0) + this.sources.draft.armiesOn(territory);
  }

  placedOn(territory: TerritoryId): number {
    return (this.secrets?.placedThisTurn[territory] ?? 0) + this.sources.draft.armiesOn(territory);
  }

  roomFor(territory: TerritoryId): number {
    const { pool } = this;
    return Math.max(0, pool.free + armiesReservedFor(pool, continentOf(territory)));
  }

  movableFrom(territory: TerritoryId): number {
    return this.secrets?.movable[territory] ?? 0;
  }

  targetsOf(territory: TerritoryId): TerritoryId[] {
    if (!this.isOwn(territory) || this.armiesOn(territory) <= GUARD_ARMIES) return [];
    return neighborsOf(territory).filter((neighbor) => !this.isOwn(neighbor));
  }

  destinationsOf(territory: TerritoryId): TerritoryId[] {
    if (!this.movableFrom(territory)) return [];
    return neighborsOf(territory).filter((neighbor) => this.isOwn(neighbor));
  }

  private get selfId(): PlayerId | null {
    return this.sources.snapshot.value?.self.player ?? null;
  }

  private findPlayer(id: PlayerId | null): PlayerView | null {
    return this.match?.players.find((player) => player.id === id) ?? null;
  }
}
