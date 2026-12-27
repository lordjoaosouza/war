import type { Attendance } from '#application/views/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';

export const everyoneIsHere: Attendance = { isPresent: () => true, isComputer: () => false };

export const withComputers = (...computers: readonly PlayerId[]): Attendance => ({
  ...everyoneIsHere,
  isComputer: (player) => computers.includes(player),
});
