import type { ArmyColor } from '#domain/army/army-color.ts';

export interface ArmyPaint {
  readonly paint: string;
  readonly ink: string;
}

const LIGHT_INK = '#FFFFFF';
const DARK_INK = '#061826';

export const ARMY_PALETTE: Readonly<Record<ArmyColor, ArmyPaint>> = {
  red: { paint: '#C9281C', ink: LIGHT_INK },
  yellow: { paint: '#FFCB2E', ink: DARK_INK },
  green: { paint: '#2FA35A', ink: DARK_INK },
  blue: { paint: '#1C4FCB', ink: LIGHT_INK },
  pink: { paint: '#C25BB0', ink: DARK_INK },
  black: { paint: '#2A2B31', ink: LIGHT_INK },
};

export const armyStyle = (color: ArmyColor | null): Record<string, string> =>
  color ? { '--paint': ARMY_PALETTE[color].paint, '--ink': ARMY_PALETTE[color].ink } : {};
