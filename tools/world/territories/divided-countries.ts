import type { TerritoryId } from '#domain/board/territories.ts';
import type { Degrees } from '../geography/units.ts';

type CountryDivision = (longitude: Degrees, latitude: Degrees) => readonly TerritoryId[];

const NOBODY: readonly TerritoryId[] = [];

const divideUnitedStates: CountryDivision = (longitude, latitude) => {
  const isHawaiiOrWesternAleutians = longitude > 0 || latitude < 23;
  if (isHawaiiOrWesternAleutians) return NOBODY;
  const isAlaska = longitude < -129 || latitude > 50;
  return isAlaska ? ['alaska'] : ['california', 'newYork'];
};

const divideCanada: CountryDivision = (longitude, latitude) => {
  const isNorthernEllesmere = latitude > 79.4 || (latitude > 77 && longitude > -80);
  return isNorthernEllesmere ? NOBODY : ['mackenzie', 'vancouver', 'ottawa', 'labrador'];
};

const divideFrance: CountryDivision = (longitude) => {
  const isFrenchGuiana = longitude < -30;
  return isFrenchGuiana ? ['venezuela'] : ['france'];
};

const divideTurkey: CountryDivision = (longitude, latitude) => {
  const isEuropeanSide = longitude < 28.95 && latitude > 40.35;
  return isEuropeanSide ? ['poland'] : ['middleEast'];
};

const divideRussia: CountryDivision = (_, latitude) => {
  const isHighArcticArchipelago = latitude > 77.8;
  return isHighArcticArchipelago ? NOBODY : ['moscow', 'omsk', 'dudinka', 'siberia', 'chita', 'vladivostok'];
};

const divideKazakhstan: CountryDivision = () => ['aral', 'omsk'];

const divideMalaysia: CountryDivision = (longitude) => {
  const isMalayPeninsula = longitude < 105;
  return isMalayPeninsula ? ['vietnam'] : ['borneo'];
};

const divideIndonesia: CountryDivision = (longitude, latitude) => {
  const isWesternNewGuinea = longitude > 129.6;
  if (isWesternNewGuinea) return ['newGuinea'];
  const isSumatraOrJava = latitude < -5.7 || longitude < 107;
  return isSumatraOrJava ? ['sumatra'] : ['borneo'];
};

const divideArgentina: CountryDivision = (longitude, latitude) => {
  const andeanStripEdge = -70.4 + Math.max(0, -latitude - 38) * 0.02;
  const isLentToChile = latitude < -24 && longitude < andeanStripEdge;
  return isLentToChile ? ['peru'] : ['argentina'];
};

const divideNorway: CountryDivision = (_, latitude) => {
  const isSvalbard = latitude > 72;
  return isSvalbard ? NOBODY : ['sweden'];
};

export const DIVIDED_COUNTRIES: Readonly<Record<string, CountryDivision>> = {
  'United States of America': divideUnitedStates,
  Canada: divideCanada,
  France: divideFrance,
  Turkey: divideTurkey,
  Russia: divideRussia,
  Kazakhstan: divideKazakhstan,
  Malaysia: divideMalaysia,
  Indonesia: divideIndonesia,
  Argentina: divideArgentina,
  Norway: divideNorway,
};
