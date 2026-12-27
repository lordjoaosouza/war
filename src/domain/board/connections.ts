import type { TerritoryId } from './territories.ts';

export type LandBorder = readonly [TerritoryId, TerritoryId];

export interface SeaRoute {
  readonly from: TerritoryId;
  readonly to: TerritoryId;
  readonly wrapsAroundTheMap?: true;
}

const AMERICAN_BORDERS: readonly LandBorder[] = [
  ['alaska', 'mackenzie'],
  ['alaska', 'vancouver'],
  ['mackenzie', 'vancouver'],
  ['mackenzie', 'ottawa'],
  ['vancouver', 'ottawa'],
  ['vancouver', 'california'],
  ['ottawa', 'labrador'],
  ['ottawa', 'california'],
  ['ottawa', 'newYork'],
  ['labrador', 'newYork'],
  ['california', 'newYork'],
  ['california', 'mexico'],
  ['newYork', 'mexico'],
  ['mexico', 'venezuela'],
  ['venezuela', 'peru'],
  ['venezuela', 'brazil'],
  ['peru', 'brazil'],
  ['peru', 'argentina'],
  ['brazil', 'argentina'],
];

const EUROPEAN_BORDERS: readonly LandBorder[] = [
  ['france', 'germany'],
  ['france', 'poland'],
  ['germany', 'poland'],
  ['poland', 'moscow'],
  ['sweden', 'moscow'],
  ['moscow', 'omsk'],
  ['moscow', 'aral'],
  ['moscow', 'middleEast'],
];

const AFRICAN_BORDERS: readonly LandBorder[] = [
  ['algeria', 'egypt'],
  ['algeria', 'sudan'],
  ['algeria', 'congo'],
  ['egypt', 'sudan'],
  ['egypt', 'middleEast'],
  ['sudan', 'congo'],
  ['sudan', 'southAfrica'],
  ['congo', 'southAfrica'],
];

const ASIAN_BORDERS: readonly LandBorder[] = [
  ['middleEast', 'aral'],
  ['middleEast', 'india'],
  ['aral', 'omsk'],
  ['aral', 'china'],
  ['aral', 'india'],
  ['omsk', 'dudinka'],
  ['omsk', 'mongolia'],
  ['omsk', 'china'],
  ['dudinka', 'siberia'],
  ['dudinka', 'chita'],
  ['dudinka', 'mongolia'],
  ['siberia', 'chita'],
  ['siberia', 'vladivostok'],
  ['chita', 'vladivostok'],
  ['chita', 'china'],
  ['chita', 'mongolia'],
  ['vladivostok', 'china'],
  ['mongolia', 'china'],
  ['china', 'india'],
  ['china', 'vietnam'],
  ['india', 'vietnam'],
];

export const LAND_BORDERS: readonly LandBorder[] = [
  ...AMERICAN_BORDERS,
  ...EUROPEAN_BORDERS,
  ...AFRICAN_BORDERS,
  ...ASIAN_BORDERS,
];

export const SEA_ROUTES: readonly SeaRoute[] = [
  { from: 'alaska', to: 'vladivostok', wrapsAroundTheMap: true },
  { from: 'mackenzie', to: 'greenland' },
  { from: 'labrador', to: 'greenland' },
  { from: 'greenland', to: 'iceland' },
  { from: 'iceland', to: 'england' },
  { from: 'england', to: 'sweden' },
  { from: 'england', to: 'germany' },
  { from: 'england', to: 'france' },
  { from: 'brazil', to: 'algeria' },
  { from: 'france', to: 'algeria' },
  { from: 'france', to: 'egypt' },
  { from: 'poland', to: 'egypt' },
  { from: 'poland', to: 'middleEast' },
  { from: 'sudan', to: 'madagascar' },
  { from: 'southAfrica', to: 'madagascar' },
  { from: 'china', to: 'japan' },
  { from: 'vladivostok', to: 'japan' },
  { from: 'india', to: 'sumatra' },
  { from: 'vietnam', to: 'borneo' },
  { from: 'sumatra', to: 'australia' },
  { from: 'borneo', to: 'australia' },
  { from: 'borneo', to: 'newGuinea' },
  { from: 'newGuinea', to: 'australia' },
];
