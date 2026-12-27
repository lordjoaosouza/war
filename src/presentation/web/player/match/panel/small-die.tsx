import { ARMY_COLORS, type ArmyColor } from '#domain/army/army-color.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { playerMap } from '../../map/player-map-store.ts';
import './small-die.css';

export type DieState =
  | { readonly kind: 'ready' }
  | { readonly kind: 'rolling' }
  | { readonly kind: 'landed'; readonly value: number; readonly isLost: boolean };

export interface SmallDieProps {
  readonly color: ArmyColor;
  readonly state: DieState;
}

const BLANK_COLUMN = 6;

const PIPS_BY_VALUE: Readonly<Record<number, readonly number[]>> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function describe(state: DieState): string {
  const { dieToRoll, dieRolling } = messages.value.turn.battle;
  if (state.kind === 'landed') return String(state.value);
  return state.kind === 'ready' ? dieToRoll : dieRolling;
}

const stateClasses = (state: DieState): string =>
  classNames(state.kind, state.kind === 'landed' && state.isLost && 'lost');

function DiePortrait({ color, state, sheet }: SmallDieProps & { readonly sheet: string }) {
  const place = {
    '--portraits': sheet,
    '--row': ARMY_COLORS.indexOf(color),
    '--column': state.kind === 'landed' ? state.value - 1 : BLANK_COLUMN,
  };
  return (
    <span class={`small-die portrait ${stateClasses(state)}`} style={place} role="img" aria-label={describe(state)} />
  );
}

function DrawnDie({ color, state }: SmallDieProps) {
  return (
    <span class={`small-die ${stateClasses(state)}`} style={armyStyle(color)} role="img" aria-label={describe(state)}>
      {state.kind === 'landed' && (
        <svg viewBox="0 0 30 30" aria-hidden="true">
          {PIPS_BY_VALUE[state.value].map((pip) => (
            <circle key={pip} cx={7 + (pip % 3) * 8} cy={7 + Math.floor(pip / 3) * 8} r="2.9" fill="currentColor" />
          ))}
        </svg>
      )}
    </span>
  );
}

export function SmallDie(props: SmallDieProps) {
  const sheet = playerMap.value?.dicePortraits;
  return sheet ? <DiePortrait {...props} sheet={sheet} /> : <DrawnDie {...props} />;
}
