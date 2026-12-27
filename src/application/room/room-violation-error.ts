import type { RoomViolation } from '../contracts/violation.ts';

export class RoomViolationError extends Error {
  readonly violation: RoomViolation;

  constructor(violation: RoomViolation) {
    super(violation.code);
    this.name = 'RoomViolationError';
    this.violation = violation;
  }
}
