import type { ComponentChildren } from 'preact';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { armyStyle } from '../theme/army-palette.ts';
import { classNames } from './class-names.ts';
import './token.css';

export interface TokenProps {
  readonly color: ArmyColor;
  readonly isFaded?: boolean;
  readonly children?: ComponentChildren;
}

export function Token({ color, isFaded = false, children }: TokenProps) {
  return (
    <span class={classNames('token', isFaded && 'faded')} style={armyStyle(color)}>
      {children}
    </span>
  );
}
