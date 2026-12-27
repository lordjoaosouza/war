export const CONTINENT_IDS = ['northAmerica', 'southAmerica', 'europe', 'africa', 'asia', 'oceania'] as const;

export type ContinentId = (typeof CONTINENT_IDS)[number];

export const CONTINENT_BONUS: Readonly<Record<ContinentId, number>> = {
  northAmerica: 5,
  southAmerica: 2,
  europe: 5,
  africa: 3,
  asia: 7,
  oceania: 2,
};
