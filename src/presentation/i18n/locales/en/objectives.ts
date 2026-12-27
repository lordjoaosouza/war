import { EMPIRE } from '#domain/objectives/objective-catalog.ts';
import type { ContinentsObjectiveId } from '#domain/objectives/objective.ts';
import type { ObjectivePhrases } from '../../messages/objective-phrases.ts';
import { list, possessive } from './grammar.ts';
import { armies, colorInSentence, continent, territories } from './world.ts';

const CONTINENT_TITLES: Readonly<Record<ContinentsObjectiveId, string>> = {
  'asia-southAmerica': 'From the Andes to the Himalayas',
  'asia-africa': 'Spice Route',
  'northAmerica-africa': 'Atlantic Crossing',
  'northAmerica-oceania': 'Rule of the Pacific',
  'europe-oceania-another': 'Antipodes',
  'europe-southAmerica-another': 'Age of Discovery',
};

const NEW_ORDER = `The order is now to conquer ${territories(EMPIRE.territories)}.`;

export const objectives: ObjectivePhrases = {
  titles: {
    continents: ({ id }) => CONTINENT_TITLES[id],
    territories: () => 'Empire Without Borders',
    garrisons: () => 'Double Garrison',
    elimination: () => 'Settling the Score',
  },
  descriptions: {
    continents: ({ continents, plusAnother }) => {
      const wanted = continents.map(continent);
      return `Conquer all of ${list(plusAnother ? [...wanted, 'one more continent of your choice'] : wanted)}.`;
    },
    territories: (objective) => `Conquer ${territories(objective.territories)}, wherever you like.`,
    garrisons: (objective) =>
      `Hold ${territories(objective.territories)} with at least ${armies(objective.armiesEach)} in each.`,
    elimination: ({ color }, target) =>
      `Wipe ${target ? possessive(target) : 'the'} ${colorInSentence(color)} army off the map.`,
  },
  replacements: {
    ownColor: () => `That army is your own. ${NEW_ORDER}`,
    colorNotPlaying: () => `That color is not playing. ${NEW_ORDER}`,
    eliminatedByAnother: ({ by }, nameOf) =>
      `${by === null ? 'Another player' : nameOf(by)} eliminated the target first. ${NEW_ORDER}`,
  },
  progress: {
    continent: (progress) =>
      progress.ofChoice ? `One more: ${continent(progress.continent)}` : continent(progress.continent),
    territories: () => 'Territories',
    garrisons: ({ armiesEach }) => `With ${armiesEach} or more armies`,
    elimination: ({ player }, nameOf) => `Territories left to ${nameOf(player)}`,
  },
  tally: (current, target) => `${current} of ${target}`,
};
