import type { ComputerLevel } from '#application/computer/computer-level.ts';
import type { ComputerMessages } from '../../messages/computer-messages.ts';

const LEVEL_NAMES: Readonly<Record<ComputerLevel, string>> = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

const LEVEL_DESCRIPTIONS: Readonly<Record<ComputerLevel, string>> = {
  easy: 'Ataca pouco e descuida das fronteiras.',
  medium: 'Cuida das fronteiras e escolhe as batalhas.',
  hard: 'Calcula cada batalha e vai atrás do objetivo.',
};

export const computer: ComputerMessages = {
  remark: 'computador',
  title: 'Jogar com o computador',
  inTheMatch: 'Computadores na partida',
  addOne: 'Pôr mais um computador',
  removeOne: 'Tirar um computador',
  level: 'Nível do computador',
  levelName: (level) => LEVEL_NAMES[level],
  describeLevel: (level) => LEVEL_DESCRIPTIONS[level],
  playsAt: (level) => `O computador joga no nível ${LEVEL_NAMES[level].toLowerCase()}.`,
};
