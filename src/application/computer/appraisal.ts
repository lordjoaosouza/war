import { forecastBattle } from './battle-forecast.ts';
import { BORDERS, CONTINENT_AREAS, type Spot } from './board-map.ts';
import type { Outlook } from './outlook.ts';
import type { Position } from './position.ts';

const TERRITORY_VALUE = 1.6;
const CONTINENT_VALUE = 2.2;
const CARD_VALUE = 3;
const VICTORY_VALUE = 60;
const SHELTERED_ARMY_VALUE = 0.8;
const INTEREST_WEIGHT = 0.8;
const ARMY_STAKE = 0.3;
const EXPECTED_ENEMY_GROWTH = 1;
const EFFORT_IN_REACH = 4;

function valueOfGoal(position: Position, { goal, ambition, armyValue }: Outlook): number {
  const effort = goal.effortLeft(position, armyValue);
  return ambition * Math.exp(-effort / EFFORT_IN_REACH) + (effort === 0 ? VICTORY_VALUE : 0);
}

function strongestEnemyAround({ armies, owners, self }: Position, spot: Spot): number {
  let strongest = 0;
  for (const neighbor of BORDERS[spot])
    if (owners[neighbor] !== self && armies[neighbor] > strongest) strongest = armies[neighbor];
  return strongest;
}

function valueOfSpot(position: Position, spot: Spot, continentValue: number, outlook: Outlook): number {
  const { armyValue, caution, interest } = outlook;
  const armies = position.armies[spot];
  const strength = armies * armyValue * (1 + interest[spot] * INTEREST_WEIGHT);
  const enemy = strongestEnemyAround(position, spot);
  if (enemy === 0) return TERRITORY_VALUE + strength * SHELTERED_ARMY_VALUE;
  const risk = forecastBattle(enemy + EXPECTED_ENEMY_GROWTH, armies).victory;
  const stake = TERRITORY_VALUE + continentValue + armies * armyValue * ARMY_STAKE;
  return TERRITORY_VALUE + strength - caution * risk * stake;
}

export function appraise(position: Position, outlook: Outlook): number {
  let value = valueOfGoal(position, outlook) + (position.hasConquered ? CARD_VALUE : 0);
  for (const { spots, bonus } of CONTINENT_AREAS) {
    const continentValue = spots.every((spot) => position.isOwn(spot)) ? bonus * CONTINENT_VALUE : 0;
    value += continentValue;
    for (const spot of spots) if (position.isOwn(spot)) value += valueOfSpot(position, spot, continentValue, outlook);
  }
  return value;
}
