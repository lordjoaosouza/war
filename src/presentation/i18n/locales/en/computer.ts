import type { ComputerLevel } from '#application/computer/computer-level.ts';
import type { ComputerMessages } from '../../messages/computer-messages.ts';

const LEVEL_NAMES: Readonly<Record<ComputerLevel, string>> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

const LEVEL_DESCRIPTIONS: Readonly<Record<ComputerLevel, string>> = {
  easy: 'Attacks little and neglects its borders.',
  medium: 'Guards its borders and picks its battles.',
  hard: 'Weighs the odds and chases its objective.',
};

export const computer: ComputerMessages = {
  remark: 'computer',
  title: 'Play against the computer',
  inTheMatch: 'Computers in the match',
  addOne: 'Add a computer',
  removeOne: 'Remove a computer',
  level: 'Level of the computer',
  levelName: (level) => LEVEL_NAMES[level],
  describeLevel: (level) => LEVEL_DESCRIPTIONS[level],
  playsAt: (level) => `The computer plays at the ${LEVEL_NAMES[level].toLowerCase()} level.`,
};
