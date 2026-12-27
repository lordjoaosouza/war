const VIBRATIONS = {
  yourTurn: [140, 70, 140],
  armyLost: 45,
  territoryLost: [90, 50, 90],
  territoryTaken: [35, 35, 35, 35, 110],
} as const satisfies Record<string, number | readonly number[]>;

export function vibrate(vibration: keyof typeof VIBRATIONS): void {
  const pattern = VIBRATIONS[vibration];
  navigator.vibrate?.(typeof pattern === 'number' ? pattern : [...pattern]);
}
