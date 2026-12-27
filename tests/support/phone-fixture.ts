import { signal } from '@preact/signals';
import type { SelfView } from '#application/contracts/room-view.ts';
import { matchView } from '#application/views/match-view.ts';
import { secretView } from '#application/views/secret-view.ts';
import type { Match, PlayerId } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { LiveScene } from '#presentation/web/player/session/live-scene.ts';
import { MatchTable } from '#presentation/web/player/session/match-table.ts';
import { MoveSelection } from '#presentation/web/player/session/move-selection.ts';
import { PlacementDraft } from '#presentation/web/player/session/placement-draft.ts';
import type { PlayerSnapshot } from '#presentation/web/player/session/player-snapshot.ts';
import { TurnControls } from '#presentation/web/player/session/turn-controls.ts';
import { andre, playerOf } from './match-scenario.ts';

const everyoneIsHere = { isPresent: () => true };

export function snapshotFor(match: Match, player: PlayerId = andre): PlayerSnapshot {
  const self: SelfView = {
    player,
    isHost: false,
    hasNextSeat: false,
    secrets: secretView(match, playerOf(match, player)),
  };
  return {
    room: { stage: 'match', id: 'room', seats: [], match: matchView(match, everyoneIsHere), absence: null },
    self,
    invite: null,
  };
}

export class PhoneFixture {
  readonly orders: Order[] = [];
  readonly scene = new LiveScene();
  readonly draft = new PlacementDraft(async (order) => {
    this.orders.push(order);
    return true;
  });
  readonly table: MatchTable;
  readonly selection: MoveSelection;
  readonly controls: TurnControls;
  private readonly snapshot = signal<PlayerSnapshot | null>(null);

  constructor(match: Match) {
    const { snapshot, scene, draft } = this;
    this.table = new MatchTable({ snapshot, scene, draft });
    this.selection = new MoveSelection(this.table, scene);
    this.controls = new TurnControls({ table: this.table, scene, selection: this.selection, draft });
    this.show(match);
  }

  show(match: Match): void {
    const previous = this.table.match;
    this.snapshot.value = snapshotFor(match);
    this.draft.settle();
    this.controls.reconcile(previous);
  }
}
