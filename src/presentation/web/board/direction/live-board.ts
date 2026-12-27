import type { MatchView, PlayerView } from '#application/contracts/match-view.ts';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { DescribePerson } from '../../../i18n/messages/person.ts';
import type { BoardView } from '../view/board-view.ts';

interface LiveHolding {
  readonly owner: PlayerId | null;
  readonly armies: number;
}

type LiveHoldings = Record<TerritoryId, LiveHolding>;

const VACANT: LiveHolding = { owner: null, armies: 0 };

const vacantHoldings = (): LiveHoldings =>
  Object.fromEntries(TERRITORY_IDS.map((id) => [id, VACANT])) as LiveHoldings;

export class LiveBoard {
  private readonly view: BoardView;
  private holdings = vacantHoldings();

  constructor(view: BoardView) {
    this.view = view;
  }

  player(id: PlayerId): PlayerView {
    return this.view.players.value.find((player) => player.id === id)!;
  }

  peopleNow(): DescribePerson {
    const names = new Map(this.view.players.value.map(({ id, name }) => [id, name]));
    return (id) => ({ name: names.get(id)!, isReader: false });
  }

  armiesOn(territory: TerritoryId): number {
    return this.holdings[territory].armies;
  }

  ownerColorOf(territory: TerritoryId): ArmyColor | null {
    const { owner } = this.holdings[territory];
    return owner === null ? null : this.player(owner).color;
  }

  territoriesOf(player: PlayerId): TerritoryId[] {
    return TERRITORY_IDS.filter((id) => this.holdings[id].owner === player);
  }

  change(territory: TerritoryId, armies: number): void {
    const { owner, armies: standing } = this.holdings[territory];
    this.take(territory, owner, standing + armies);
  }

  take(territory: TerritoryId, owner: PlayerId | null, armies: number): void {
    this.holdings[territory] = { owner, armies };
    this.recount();
  }

  vacate(territory: TerritoryId): void {
    this.take(territory, null, 0);
  }

  vacateAll(): void {
    this.holdings = vacantHoldings();
    this.view.players.value = [];
  }

  follow({ board, players }: MatchView): void {
    for (const id of TERRITORY_IDS) {
      const { owner, armies } = board[id];
      this.holdings[id] = armies > 0 ? { owner, armies } : VACANT;
    }
    this.view.players.value = players;
  }

  updatePlayer(id: PlayerId, update: (player: PlayerView) => Partial<PlayerView>): void {
    this.view.players.value = this.view.players.value.map((player) =>
      player.id === id ? { ...player, ...update(player) } : player,
    );
  }

  changeHand(id: PlayerId, cards: number): void {
    this.updatePlayer(id, (player) => ({ cards: Math.max(0, player.cards + cards) }));
  }

  private recount(): void {
    this.view.players.value = this.view.players.value.map((player) => {
      const held = this.territoriesOf(player.id);
      const armies = held.reduce((sum, territory) => sum + this.armiesOn(territory), 0);
      return { ...player, territories: held.length, armies };
    });
  }
}
