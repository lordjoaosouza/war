export interface BattleTiming {
  readonly aimMs: number;
  readonly rollMs: number;
  readonly alignMs: number;
  readonly comparePairMs: number;
  readonly aftermathMs: number;
}

const FIRST_BATTLE: BattleTiming = {
  aimMs: 1000,
  rollMs: 1500,
  alignMs: 420,
  comparePairMs: 340,
  aftermathMs: 420,
};

const REPEATED_BATTLE: BattleTiming = {
  aimMs: 160,
  rollMs: 1150,
  alignMs: 340,
  comparePairMs: 290,
  aftermathMs: 300,
};

export const battleTiming = (sameRouteAsBefore: boolean): BattleTiming =>
  sameRouteAsBefore ? REPEATED_BATTLE : FIRST_BATTLE;

export const SCENE_TIMING = {
  occupationMs: 1500,
  movementMs: 1000,
  tradeMs: 2600,
  turnMs: 1700,
  eliminationMs: 3200,
  continentMs: 1900,
  rollOffMs: 3600,
  tieBreakMs: 2200,
  dealPerCardMs: 110,
  objectivesMs: 2400,
} as const;

export const CEREMONY_DURATION_MS = 60_000;
