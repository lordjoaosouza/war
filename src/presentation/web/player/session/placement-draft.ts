import { signal } from '@preact/signals';
import type { ArmiesByTerritory } from '#application/contracts/match-view.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Order } from '#domain/match/orders/order.ts';

const GROUPING_MS = 420;

export type GiveOrder = (order: Order) => Promise<boolean>;

const orderFor = (territory: TerritoryId, armies: number): Order =>
  armies > 0 ? { type: 'placeArmies', territory, armies } : { type: 'withdrawArmies', territory, armies: -armies };

export class PlacementDraft {
  readonly changes = signal<ArmiesByTerritory>({});
  private readonly giveOrder: GiveOrder;
  private readonly unsent = new Map<TerritoryId, number>();
  private accepted: (readonly [TerritoryId, number])[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(giveOrder: GiveOrder) {
    this.giveOrder = giveOrder;
  }

  armiesOn(territory: TerritoryId): number {
    return this.changes.value[territory] ?? 0;
  }

  add(territory: TerritoryId, armies: number): void {
    this.change(territory, armies);
    this.unsent.set(territory, (this.unsent.get(territory) ?? 0) + armies);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.send(), GROUPING_MS);
  }

  send(): void {
    clearTimeout(this.timer);
    for (const [territory, armies] of this.unsent) if (armies) void this.submit(territory, armies);
    this.unsent.clear();
  }

  settle(): void {
    for (const [territory, armies] of this.accepted) this.change(territory, -armies);
    this.accepted = [];
  }

  clear(): void {
    this.changes.value = {};
  }

  reset(): void {
    clearTimeout(this.timer);
    this.unsent.clear();
    this.accepted = [];
    this.clear();
  }

  private async submit(territory: TerritoryId, armies: number): Promise<void> {
    const isAccepted = await this.giveOrder(orderFor(territory, armies));
    if (isAccepted) this.accepted.push([territory, armies]);
    else this.change(territory, -armies);
  }

  private change(territory: TerritoryId, armies: number): void {
    const { [territory]: current = 0, ...others } = this.changes.value;
    const total = current + armies;
    this.changes.value = total ? { ...others, [territory]: total } : others;
  }
}
