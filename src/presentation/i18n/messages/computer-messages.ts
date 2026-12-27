import type { ComputerLevel } from '#application/computer/computer-level.ts';

export interface ComputerMessages {
  readonly remark: string;
  readonly title: string;
  readonly inTheMatch: string;
  readonly addOne: string;
  readonly removeOne: string;
  readonly level: string;
  levelName(level: ComputerLevel): string;
  describeLevel(level: ComputerLevel): string;
  playsAt(level: ComputerLevel): string;
}
