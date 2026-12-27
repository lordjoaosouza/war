export const ARMY_COLORS = ['red', 'yellow', 'green', 'blue', 'pink', 'black'] as const;

export type ArmyColor = (typeof ARMY_COLORS)[number];

export const isArmyColor = (value: unknown): value is ArmyColor => ARMY_COLORS.includes(value as ArmyColor);
