import { batch, signal } from '@preact/signals';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import type { StateMessage } from '#application/contracts/server-message.ts';
import { orderHoldTime } from '#application/pacing/scene-duration.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { ServerConnection } from '../../shared/network/server-connection.ts';
import { EventPlayback } from './event-playback.ts';
import { LiveScene } from './live-scene.ts';
import { MatchTable } from './match-table.ts';
import { MoveSelection } from './move-selection.ts';
import { NewsFeed } from './news-feed.ts';
import { OrderLock } from './order-lock.ts';
import { PlacementDraft } from './placement-draft.ts';
import { keepMatchOnScreen, snapshotOf, type PlayerSnapshot } from './player-snapshot.ts';
import { TurnControls } from './turn-controls.ts';

export type SheetName = 'objective' | 'hand' | 'players' | 'rules';

const startsAnotherRoom = (previous: PlayerSnapshot | null, { room }: PlayerSnapshot): boolean =>
  previous?.room.id !== room.id || (room.stage === 'lobby' && previous.room.stage !== 'lobby');

const startsMatch = (previous: PlayerSnapshot | null, { room, self }: PlayerSnapshot): boolean =>
  previous?.room.stage === 'lobby' && room.stage === 'match' && self.secrets !== null;

export class PlayerSession {
  readonly snapshot = signal<PlayerSnapshot | null>(null);
  readonly sheet = signal<SheetName | null>(null);
  readonly scene = new LiveScene();
  readonly news = new NewsFeed();
  readonly lock = new OrderLock();
  readonly table: MatchTable;
  readonly selection: MoveSelection;
  readonly controls: TurnControls;
  readonly connection: ServerConnection;
  private readonly draft: PlacementDraft;
  private readonly playback: EventPlayback;

  constructor() {
    const { snapshot, scene } = this;
    this.draft = new PlacementDraft((order) => this.connection.order(order));
    this.table = new MatchTable({ snapshot, scene, draft: this.draft });
    this.selection = new MoveSelection(this.table, scene);
    this.controls = new TurnControls({ table: this.table, scene, selection: this.selection, draft: this.draft });
    this.playback = new EventPlayback({
      scene,
      report: (event, next) => this.report(event, next),
      show: (next) => this.show(next),
      keepMatchOnScreen: (next) => this.show(keepMatchOnScreen(next, snapshot.value)),
      isCeremonyOnScreen: () => snapshot.value?.room.stage === 'ceremony',
    });
    this.connection = new ServerConnection('player', (message, isResumption) => this.receive(message, isResumption));
  }

  order(order: Order): Promise<boolean> {
    this.draft.send();
    return this.connection.order(order);
  }

  async attack(): Promise<void> {
    const from = this.selection.origin.value;
    const to = this.selection.target.value;
    if (!from || !to || this.lock.isClosed.value) return;
    this.lock.close();
    const isAccepted = await this.order({ type: 'attack', from, to, dice: this.selection.dice.value });
    if (!isAccepted) this.lock.reopenUnlessHeld();
  }

  openSheet(name: SheetName): void {
    this.sheet.value = name;
  }

  closeSheet(): void {
    this.sheet.value = null;
  }

  dispose(): void {
    this.playback.cut();
    this.lock.release();
    this.draft.reset();
    this.connection.close();
  }

  private receive(message: StateMessage, isResumption: boolean): void {
    if (isResumption) return this.resume(message);
    this.lock.holdFor(orderHoldTime(message.events));
    this.playback.enqueue(message);
  }

  private resume(message: StateMessage): void {
    batch(() => {
      this.playback.cut();
      this.lock.release();
      this.draft.reset();
      this.show(snapshotOf(message));
    });
  }

  private show(next: PlayerSnapshot): void {
    batch(() => {
      const previousMatch = this.table.match;
      const previous = this.snapshot.value;
      this.snapshot.value = next;
      this.draft.settle();
      if (startsAnotherRoom(previous, next)) this.leaveRoomBehind();
      if (startsMatch(previous, next)) this.openSheet('objective');
      if (next.room.stage === 'ceremony') this.closeSheet();
      this.controls.reconcile(previousMatch);
    });
  }

  private leaveRoomBehind(): void {
    this.news.clear();
    this.scene.forgetBattle();
    this.closeSheet();
  }

  private report(event: RoomEvent, { room, self }: PlayerSnapshot): void {
    const players = room.stage === 'lobby' ? [] : room.match.players;
    const find = (id: string) => players.find((player) => player.id === id);
    const describe = (id: string) => ({ name: find(id)?.name ?? '?', isReader: id === self.player });
    const color = 'player' in event ? (find(event.player)?.color ?? null) : null;
    this.news.report(event, describe, color);
  }
}
