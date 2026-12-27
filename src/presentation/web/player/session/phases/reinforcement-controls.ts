import type { TerritoryId } from '#domain/board/territories.ts';
import type { MatchTable } from '../match-table.ts';
import type { MoveSelection } from '../move-selection.ts';
import type { PlacementDraft } from '../placement-draft.ts';
import type { PhaseControls } from './phase-controls.ts';

export class ReinforcementControls implements PhaseControls {
  private readonly table: MatchTable;
  private readonly selection: MoveSelection;
  private readonly draft: PlacementDraft;

  constructor(table: MatchTable, selection: MoveSelection, draft: PlacementDraft) {
    this.table = table;
    this.selection = selection;
    this.draft = draft;
  }

  selectable(): readonly TerritoryId[] {
    const { table } = this;
    if (table.mustTrade) return [];
    return table.ownTerritories.filter((territory) => table.roomFor(territory) > 0 || table.placedOn(territory) > 0);
  }

  tap(territory: TerritoryId): void {
    if (!this.table.isOwn(territory) || this.table.mustTrade) return;
    this.selection.origin.value = territory;
    this.place(territory, 1);
  }

  reconcile(): void {}

  place(territory: TerritoryId, armies: number): void {
    const change =
      armies > 0
        ? Math.min(armies, this.table.roomFor(territory))
        : Math.max(armies, -this.table.placedOn(territory));
    if (change) this.draft.add(territory, change);
  }
}
