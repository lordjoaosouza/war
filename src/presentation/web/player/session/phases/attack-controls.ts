import { neighborsOf } from '#domain/board/adjacency.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { MatchTable } from '../match-table.ts';
import type { MoveSelection } from '../move-selection.ts';
import type { PhaseControls } from './phase-controls.ts';

export class AttackControls implements PhaseControls {
  private readonly table: MatchTable;
  private readonly selection: MoveSelection;

  constructor(table: MatchTable, selection: MoveSelection) {
    this.table = table;
    this.selection = selection;
  }

  selectable(): readonly TerritoryId[] {
    const origin = this.selection.origin.value;
    if (origin) return this.table.targetsOf(origin);
    return this.table.ownTerritories.filter((territory) => this.canAttackFrom(territory));
  }

  tap(territory: TerritoryId): void {
    if (this.table.isOwn(territory)) this.tapOwn(territory);
    else this.tapEnemy(territory);
  }

  reconcile(): void {
    const { origin, target } = this.selection;
    if (origin.value && !this.canAttackFrom(origin.value)) this.selection.clear();
    else if (target.value && this.table.isOwn(target.value)) target.value = null;
    this.selection.limitDice();
  }

  private tapOwn(territory: TerritoryId): void {
    if (territory === this.selection.origin.value) return this.selection.chooseOrigin(null);
    const targets = this.table.targetsOf(territory);
    if (!targets.length) return;
    this.selection.chooseOrigin(territory);
    if (targets.length === 1) this.selection.chooseTarget(targets[0]);
  }

  private tapEnemy(enemy: TerritoryId): void {
    const origin = this.selection.origin.value;
    if (!origin || !this.table.targetsOf(origin).includes(enemy)) {
      const strongest = this.strongestAttackerOf(enemy);
      if (!strongest) return;
      this.selection.chooseOrigin(strongest);
    }
    this.selection.chooseTarget(enemy);
  }

  private strongestAttackerOf(enemy: TerritoryId): TerritoryId | undefined {
    return neighborsOf(enemy)
      .filter((territory) => this.canAttackFrom(territory))
      .sort((a, b) => this.table.armiesOn(b) - this.table.armiesOn(a))[0];
  }

  private canAttackFrom(territory: TerritoryId): boolean {
    return this.table.targetsOf(territory).length > 0;
  }
}
