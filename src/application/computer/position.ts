import { TERRITORY_IDS } from '#domain/board/territories.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { MatchView, SecretView } from '../contracts/match-view.ts';
import { BORDERS, SPOTS, type Spot } from './board-map.ts';

interface PositionState {
  readonly self: PlayerId;
  readonly owners: readonly PlayerId[];
  readonly armies: readonly number[];
  readonly hasConquered: boolean;
}

export class Position implements PositionState {
  readonly self: PlayerId;
  readonly owners: readonly PlayerId[];
  readonly armies: readonly number[];
  readonly hasConquered: boolean;

  private constructor({ self, owners, armies, hasConquered }: PositionState) {
    this.self = self;
    this.owners = owners;
    this.armies = armies;
    this.hasConquered = hasConquered;
  }

  static seenBy(self: PlayerId, { board }: MatchView, { conqueredThisTurn }: SecretView): Position {
    return new Position({
      self,
      owners: TERRITORY_IDS.map((territory) => board[territory].owner),
      armies: TERRITORY_IDS.map((territory) => board[territory].armies),
      hasConquered: conqueredThisTurn,
    });
  }

  get ownSpots(): Spot[] {
    return SPOTS.filter((spot) => this.isOwn(spot));
  }

  isOwn(spot: Spot): boolean {
    return this.owners[spot] === this.self;
  }

  alliesAround(spot: Spot): Spot[] {
    return BORDERS[spot].filter((neighbor) => this.isOwn(neighbor));
  }

  enemiesAround(spot: Spot): Spot[] {
    return BORDERS[spot].filter((neighbor) => !this.isOwn(neighbor));
  }

  reinforce(spot: Spot, armies: number): Position {
    return this.withArmies([[spot, this.armies[spot] + armies]]);
  }

  move(from: Spot, to: Spot, armies: number): Position {
    return this.withArmies([
      [from, this.armies[from] - armies],
      [to, this.armies[to] + armies],
    ]);
  }

  conquer(to: Spot): Position {
    return new Position({ ...this, owners: this.owners.with(to, this.self), hasConquered: true });
  }

  withArmies(changes: readonly (readonly [Spot, number])[]): Position {
    const armies = [...this.armies];
    for (const [spot, count] of changes) armies[spot] = count;
    return new Position({ ...this, armies });
  }
}
