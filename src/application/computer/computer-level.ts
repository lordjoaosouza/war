export const COMPUTER_LEVELS = ['easy', 'medium', 'hard'] as const;

export type ComputerLevel = (typeof COMPUTER_LEVELS)[number];

export const DEFAULT_COMPUTER_LEVEL: ComputerLevel = 'medium';

export const isComputerLevel = (value: unknown): value is ComputerLevel =>
  COMPUTER_LEVELS.includes(value as ComputerLevel);
