import { EMPIRE } from '#domain/objectives/objective-catalog.ts';
import type { ContinentsObjectiveId } from '#domain/objectives/objective.ts';
import type { ObjectivePhrases } from '../../messages/objective-phrases.ts';
import { list } from './grammar.ts';
import { armies, colorInSentence, continent, territories, theContinent } from './world.ts';

const CONTINENT_TITLES: Readonly<Record<ContinentsObjectiveId, string>> = {
  'asia-southAmerica': 'Dos Andes ao Himalaia',
  'asia-africa': 'Rota das Especiarias',
  'northAmerica-africa': 'Travessia do Atlântico',
  'northAmerica-oceania': 'Domínio do Pacífico',
  'europe-oceania-another': 'Antípodas',
  'europe-southAmerica-another': 'Grandes Navegações',
};

const NEW_ORDER = `A ordem passou a ser dominar ${territories(EMPIRE.territories)}.`;

export const objectives: ObjectivePhrases = {
  titles: {
    continents: ({ id }) => CONTINENT_TITLES[id],
    territories: () => 'Império sem Fronteiras',
    garrisons: () => 'Guarnição Dobrada',
    elimination: () => 'Acerto de Contas',
  },
  descriptions: {
    continents: ({ continents, plusAnother }) => {
      const wanted = continents.map(theContinent);
      return `Domine por inteiro ${list(plusAnother ? [...wanted, 'mais um continente à sua escolha'] : wanted)}.`;
    },
    territories: (objective) => `Domine ${territories(objective.territories)}, onde você quiser.`,
    garrisons: (objective) =>
      `Domine ${territories(objective.territories)} com pelo menos ${armies(objective.armiesEach)} em cada um.`,
    elimination: ({ color }, target) =>
      `Elimine do mapa todo o exército ${colorInSentence(color)}${target ? `, de ${target}` : ''}.`,
  },
  replacements: {
    ownColor: () => `Esse exército é o seu. ${NEW_ORDER}`,
    colorNotPlaying: () => `Essa cor não joga. ${NEW_ORDER}`,
    eliminatedByAnother: ({ by }, nameOf) =>
      `${by === null ? 'Outro jogador' : nameOf(by)} eliminou o alvo antes. ${NEW_ORDER}`,
  },
  progress: {
    continent: (progress) =>
      progress.ofChoice ? `Mais um: ${continent(progress.continent)}` : continent(progress.continent),
    territories: () => 'Territórios',
    garrisons: ({ armiesEach }) => `Com ${armiesEach} ou mais exércitos`,
    elimination: ({ player }, nameOf) => `Territórios que restam a ${nameOf(player)}`,
  },
  tally: (current, target) => `${current} de ${target}`,
};
