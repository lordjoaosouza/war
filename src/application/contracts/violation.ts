import type { PlayerId } from '#domain/match/match.ts';
import type { RuleViolation } from '#domain/match/rule-violation.ts';

export type RoomViolation =
  | { readonly code: 'matchAlreadyStarted' }
  | { readonly code: 'nameRequired' }
  | { readonly code: 'nameTaken'; readonly name: string }
  | { readonly code: 'roomFull'; readonly maximum: number }
  | { readonly code: 'colorTaken' }
  | { readonly code: 'seatUnavailable' }
  | { readonly code: 'playerAlreadyBack'; readonly player: PlayerId }
  | { readonly code: 'onlyHostDecides' }
  | { readonly code: 'notEnoughPlayers'; readonly minimum: number }
  | { readonly code: 'noMatchRunning' }
  | { readonly code: 'waitForBoard' };

export type Violation = RuleViolation | RoomViolation;

export type ViolationCode = Violation['code'];

export type ViolationOf<Code extends ViolationCode> = Extract<Violation, { code: Code }>;
