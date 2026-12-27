import { battleNarrator } from '../../messages/battle-phrases.ts';
import type { NarrationPhrases } from '../../messages/narration-phrases.ts';
import { does, object, possessive, subject, verb } from './grammar.ts';
import { armies, continent, theTerritory } from './world.ts';

const narrateBattle = battleNarrator({
  conquered: (attacker, territory, defender) =>
    `${does(attacker, 'take')} ${theTerritory(territory)} from ${object(defender)}`,
  held: (defender, territory) => `${does(defender, 'hold')} ${theTerritory(territory)} without losing anyone`,
  struck(attacker, territory, defender, armiesLost) {
    const attack = `${does(attacker, 'attack')} ${theTerritory(territory)}`;
    return `${attack} and ${object(defender)} ${verb(defender, 'lose')} ${armies(armiesLost)}`;
  },
  bothLost: (attackLosses, defenseLosses) =>
    `Both sides lose: ${attackLosses} in the attack, ${defenseLosses} in the defense`,
});

export const narration: NarrationPhrases = {
  turnStarted({ player }, describe) {
    const { name, isReader } = describe(player);
    return isReader ? 'Your turn' : `${possessive(name)} turn`;
  },
  armiesPlaced: (event, describe) =>
    `${does(describe(event.player), 'place')} ${armies(event.armies)} in ${theTerritory(event.territory)}`,
  armiesWithdrawn: (event, describe) =>
    `${does(describe(event.player), 'take')} ${armies(event.armies)} back from ${theTerritory(event.territory)}`,
  cardsTraded: (event, describe) => `${does(describe(event.player), 'trade')} three cards for ${armies(event.armies)}`,
  battleFought: narrateBattle,
  territoryOccupied: (event, describe) =>
    `${does(describe(event.player), 'move')} ${armies(event.armies)} into ${theTerritory(event.to)}`,
  armiesMoved(event, describe) {
    const route = `from ${theTerritory(event.from)} to ${theTerritory(event.to)}`;
    return `${does(describe(event.player), 'move')} ${armies(event.armies)} ${route}`;
  },
  movementUndone: (event, describe) =>
    `${does(describe(event.player), 'step')} back: ${armies(event.armies)} back in ${theTerritory(event.to)}`,
  continentConquered: (event, describe) => `${does(describe(event.player), 'conquer')} ${continent(event.continent)}`,
  continentLost: (event, describe) => `${does(describe(event.player), 'lose')} ${continent(event.continent)}`,
  playerEliminated: (event, describe) =>
    `${does(describe(event.player), 'are', 'is')} off the map: the work of ${object(describe(event.by))}`,
  cardDrawn({ player }, describe) {
    const conqueror = describe(player);
    return `${subject(conqueror)} conquered a territory this turn and ${verb(conqueror, 'earn')} a card`;
  },
  playerDeserted({ player }, describe) {
    const deserter = describe(player);
    const armiesLeft = `${verb(deserter, 'Your', 'Their')} armies stay on the map, only defending`;
    return `${subject(deserter)} left the match. ${armiesLeft}`;
  },
  playerReturned: ({ player }, describe) => `${subject(describe(player))} came back on another device`,
};
