import type { SeatView } from '#application/contracts/room-view.ts';

export const hostOf = (seats: readonly SeatView[]): SeatView | undefined => seats.find(({ isHost }) => isHost);

export const peopleIn = (seats: readonly SeatView[]): SeatView[] => seats.filter(({ isComputer }) => !isComputer);

export const computersIn = (seats: readonly SeatView[]): SeatView[] => seats.filter(({ isComputer }) => isComputer);
