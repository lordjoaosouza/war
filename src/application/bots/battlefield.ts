import { neighborsOf } from '#domain/board/adjacency.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import { TERRITORY_IDS, continentOf, type TerritoryId } from '#domain/board/territories.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { MatchView, ObjectiveView, SecretView } from '../contracts/match-view.ts';

export type Chance = () => number;

const CHANCE_WEIGHT = 1.5;
const TARGET_CONTINENT_WEIGHT = 4;
const TARGET_PLAYER_WEIGHT = 6;

const continentsWantedBy = ({ progress }: ObjectiveView): ContinentId[] =>
  progress.flatMap((item) => (item.kind === 'continent' ? [item.continent] : []));

const playersTargetedBy = ({ progress }: ObjectiveView): PlayerId[] =>
  progress.flatMap((item) => (item.kind === 'elimination' ? [item.player] : []));

export class Battlefield {
  readonly match: MatchView;
  readonly secrets: SecretView;
  readonly chance: Chance;
  private readonly self: PlayerId;
  private readonly targetContinents: readonly ContinentId[];
  private readonly targetPlayers: readonly PlayerId[];

  constructor(match: MatchView, self: PlayerId, secrets: SecretView, chance: Chance) {
    this.match = match;
    this.self = self;
    this.secrets = secrets;
    this.chance = chance;
    this.targetContinents = continentsWantedBy(secrets.objective);
    this.targetPlayers = playersTargetedBy(secrets.objective);
  }

  get ownTerritories(): TerritoryId[] {
    return TERRITORY_IDS.filter((territory) => this.isOwn(territory));
  }

  isOwn(territory: TerritoryId): boolean {
    return this.match.board[territory].owner === this.self;
  }

  armiesOn(territory: TerritoryId): number {
    return this.match.board[territory].armies;
  }

  enemiesAround(territory: TerritoryId): TerritoryId[] {
    return neighborsOf(territory).filter((neighbor) => !this.isOwn(neighbor));
  }

  alliesAround(territory: TerritoryId): TerritoryId[] {
    return neighborsOf(territory).filter((neighbor) => this.isOwn(neighbor));
  }

  interestIn(territory: TerritoryId): number {
    const whim = this.chance() * CHANCE_WEIGHT;
    const continentPull = this.targetContinents.includes(continentOf(territory)) ? TARGET_CONTINENT_WEIGHT : 0;
    const ownerPull = this.targetPlayers.includes(this.match.board[territory].owner) ? TARGET_PLAYER_WEIGHT : 0;
    return whim + continentPull + ownerPull;
  }
}
