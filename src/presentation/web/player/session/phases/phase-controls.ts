import type { TerritoryId } from '#domain/board/territories.ts';

export interface PhaseControls {
  selectable(): readonly TerritoryId[];
  tap(territory: TerritoryId): void;
  reconcile(): void;
}

export const IDLE_CONTROLS: PhaseControls = {
  selectable: () => [],
  tap: () => {},
  reconcile: () => {},
};
