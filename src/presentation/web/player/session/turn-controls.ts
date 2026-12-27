import type { MatchView } from '#application/contracts/match-view.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Phase } from '#domain/match/match.ts';
import type { LiveScene } from './live-scene.ts';
import type { MatchTable } from './match-table.ts';
import type { MoveSelection } from './move-selection.ts';
import { AttackControls } from './phases/attack-controls.ts';
import { FortificationControls } from './phases/fortification-controls.ts';
import { IDLE_CONTROLS, type PhaseControls } from './phases/phase-controls.ts';
import { ReinforcementControls } from './phases/reinforcement-controls.ts';
import type { PlacementDraft } from './placement-draft.ts';

export interface TurnControlsOptions {
  readonly table: MatchTable;
  readonly scene: LiveScene;
  readonly selection: MoveSelection;
  readonly draft: PlacementDraft;
}

export class TurnControls {
  private readonly table: MatchTable;
  private readonly scene: LiveScene;
  private readonly selection: MoveSelection;
  private readonly draft: PlacementDraft;
  private readonly reinforcement: ReinforcementControls;
  private readonly byPhase: Readonly<Record<Phase, PhaseControls>>;

  constructor({ table, scene, selection, draft }: TurnControlsOptions) {
    this.table = table;
    this.scene = scene;
    this.selection = selection;
    this.draft = draft;
    this.reinforcement = new ReinforcementControls(table, selection, draft);
    this.byPhase = {
      reinforcement: this.reinforcement,
      attack: new AttackControls(table, selection),
      occupation: IDLE_CONTROLS,
      fortification: new FortificationControls(table, selection),
      finished: IDLE_CONTROLS,
    };
  }

  get selectable(): ReadonlySet<TerritoryId> {
    return new Set(this.current.selectable());
  }

  tap(territory: TerritoryId): void {
    if (!this.scene.rollingBattle.value) this.current.tap(territory);
  }

  place(territory: TerritoryId, armies: number): void {
    this.reinforcement.place(territory, armies);
  }

  reconcile(previous: MatchView | null): void {
    const { match, isOwnTurn } = this.table;
    if (!match || !isOwnTurn) {
      this.selection.clear();
      this.draft.clear();
      return;
    }
    const isSamePhase = previous?.phase === match.phase && previous.currentPlayer === match.currentPlayer;
    if (!isSamePhase) this.startPhase(previous, match);
    this.current.reconcile();
  }

  private get current(): PhaseControls {
    const { match, isOwnTurn } = this.table;
    return match && isOwnTurn ? this.byPhase[match.phase] : IDLE_CONTROLS;
  }

  private startPhase(previous: MatchView | null, { phase }: MatchView): void {
    const { origin, target } = this.selection;
    const entered = previous?.phase === 'occupation' && phase === 'attack' ? previous.occupation : null;
    const candidates = entered ? [entered.to, entered.from, origin.value] : [];
    target.value = null;
    origin.value = candidates.find((territory) => territory && this.table.targetsOf(territory).length > 0) ?? null;
  }
}
