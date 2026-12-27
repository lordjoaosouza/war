import type { ComponentType } from 'preact';
import type { MatchTable } from '../session/match-table.ts';
import type { SheetName } from '../session/player-session.ts';
import { useSession } from '../session/session-context.ts';
import { HandSheet } from './hand/hand-sheet.tsx';
import { ObjectiveSheet } from './objective/objective-sheet.tsx';
import { PlayersSheet } from './players/players-sheet.tsx';
import { RulesSheet } from './rules/rules-sheet.tsx';

interface SheetEntry {
  readonly Content: ComponentType;
  readonly isAvailable: (table: MatchTable) => boolean;
}

const hasSecrets = (table: MatchTable): boolean => table.secrets !== null;
const hasMatch = (table: MatchTable): boolean => table.match !== null;
const always = (): boolean => true;

const SHEETS: Readonly<Record<SheetName, SheetEntry>> = {
  objective: { Content: ObjectiveSheet, isAvailable: hasSecrets },
  hand: { Content: HandSheet, isAvailable: hasSecrets },
  players: { Content: PlayersSheet, isAvailable: hasMatch },
  rules: { Content: RulesSheet, isAvailable: always },
};

export function Sheets() {
  const { sheet, table } = useSession();
  if (!sheet.value) return null;
  const { Content, isAvailable } = SHEETS[sheet.value];
  return isAvailable(table) ? <Content /> : null;
}
