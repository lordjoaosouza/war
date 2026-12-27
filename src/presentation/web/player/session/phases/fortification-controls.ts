import type { TerritoryId } from '#domain/board/territories.ts';
import type { MatchTable } from '../match-table.ts';
import type { MoveSelection } from '../move-selection.ts';
import type { PhaseControls } from './phase-controls.ts';

export class FortificationControls implements PhaseControls {
  private readonly table: MatchTable;
  private readonly selection: MoveSelection;

  constructor(table: MatchTable, selection: MoveSelection) {
    this.table = table;
    this.selection = selection;
  }

  selectable(): readonly TerritoryId[] {
    const origin = this.selection.origin.value;
    if (origin) return this.table.destinationsOf(origin);
    return this.table.ownTerritories.filter((territory) => this.canMoveFrom(territory));
  }

  tap(territory: TerritoryId): void {
    if (!this.table.isOwn(territory)) return;
    const origin = this.selection.origin.value;
    if (territory === origin) this.selection.chooseOrigin(null);
    else if (origin && this.table.destinationsOf(origin).includes(territory)) this.selection.chooseTarget(territory);
    else if (this.canMoveFrom(territory)) this.selection.chooseOrigin(territory);
  }

  reconcile(): void {
    const origin = this.selection.origin.value;
    if (!origin) return;
    if (this.canMoveFrom(origin)) this.selection.limitArmies();
    else this.selection.clear();
  }

  private canMoveFrom(territory: TerritoryId): boolean {
    return this.table.destinationsOf(territory).length > 0;
  }
}
