import { battleNarrator } from '../../messages/battle-phrases.ts';
import type { NarrationPhrases } from '../../messages/narration-phrases.ts';
import { object, subject } from './grammar.ts';
import { armies, placed, theContinent, theTerritory } from './world.ts';

const narrateBattle = battleNarrator({
  conquered: (attacker, territory, defender) =>
    `${subject(attacker)} toma ${theTerritory(territory)} de ${object(defender)}`,
  held: (defender, territory) => `${subject(defender)} segura ${theTerritory(territory)} sem perder ninguém`,
  struck: (attacker, territory, defender, armiesLost) =>
    `${subject(attacker)} ataca ${theTerritory(territory)} e ${object(defender)} perde ${armies(armiesLost)}`,
  bothLost: (attackLosses, defenseLosses) =>
    `Os dois lados perdem: ${attackLosses} no ataque, ${defenseLosses} na defesa`,
});

export const narration: NarrationPhrases = {
  turnStarted({ player }, describe) {
    const { name, isReader } = describe(player);
    return isReader ? 'Sua vez' : `Vez de ${name}`;
  },
  armiesPlaced: (event, describe) =>
    `${subject(describe(event.player))} põe ${armies(event.armies)} ${placed('em', event.territory)}`,
  armiesWithdrawn: (event, describe) =>
    `${subject(describe(event.player))} tira ${armies(event.armies)} ${placed('de', event.territory)}`,
  cardsTraded: (event, describe) => `${subject(describe(event.player))} troca três cartas por ${armies(event.armies)}`,
  battleFought: narrateBattle,
  territoryOccupied: (event, describe) =>
    `${subject(describe(event.player))} entra com ${armies(event.armies)} ${placed('em', event.to)}`,
  armiesMoved(event, describe) {
    const route = `${placed('de', event.from)} ${placed('a', event.to)}`;
    return `${subject(describe(event.player))} leva ${armies(event.armies)} ${route}`;
  },
  movementUndone: (event, describe) =>
    `${subject(describe(event.player))} volta atrás: ${armies(event.armies)} de volta ${placed('a', event.to)}`,
  continentConquered: (event, describe) => `${subject(describe(event.player))} domina ${theContinent(event.continent)}`,
  continentLost: (event, describe) => `${subject(describe(event.player))} perde ${theContinent(event.continent)}`,
  playerEliminated(event, describe) {
    const eliminated = describe(event.player);
    const verb = eliminated.isReader ? 'saiu' : 'fora';
    return `${subject(eliminated)} ${verb} do mapa: obra de ${object(describe(event.by))}`;
  },
  cardDrawn: ({ player }, describe) =>
    `${subject(describe(player))} conquistou território nesta vez e ganha uma carta`,
  playerDeserted: ({ player }, describe) =>
    `${subject(describe(player))} saiu da partida. Seus exércitos ficam no mapa, só na defesa`,
  playerReturned: ({ player }, describe) => `${subject(describe(player))} voltou por outro aparelho`,
};
