import { falling, lerp, rising } from '../../../imaging/interpolation.ts';
import type { Celsius, Degrees } from '../../geography/units.ts';

export interface WeatherConditions {
  readonly latitude: Degrees;
  readonly height: number;
  readonly variation: number;
}

const EQUATOR_TEMPERATURE: Celsius = 27.5;
const COOLING_PER_SQUARED_DEGREE = 0.0072;
const COOLING_PER_KILOMETER: Celsius = 6;
const EQUATORIAL_MOISTURE = 0.42;
const DESERT_BELT_MOISTURE = -0.06;
const DRY_THRESHOLD = 0.2;
const FLOODPLAIN_MOISTURE = 0.45;
const SUBTROPICS: Degrees = 32;

const desertBelt = rising(14, 24);
const westerlies = rising(30, 42);
const polarAir = rising(62, 70);
const rainCatching = rising(0.12, 0.4);
const alpineCold = falling(-7, -1.5);
const alpineHeight = rising(0.2, 0.34);
const permanentIce = rising(0.4, 0.66);

const altitudeInKilometers = (height: number): number => Math.pow(height * 1.14, 1.4) * 8.6;

const moistureOfLatitude = (fromEquator: Degrees): number =>
  lerp(EQUATORIAL_MOISTURE, DESERT_BELT_MOISTURE, desertBelt(fromEquator)) +
  0.36 * westerlies(fromEquator) -
  0.2 * polarAir(fromEquator);

export const temperatureAt = ({ latitude, height, variation }: WeatherConditions, warming: Celsius): Celsius =>
  EQUATOR_TEMPERATURE -
  COOLING_PER_SQUARED_DEGREE * latitude * latitude +
  warming -
  altitudeInKilometers(height) * COOLING_PER_KILOMETER +
  variation * 2.4;

export function moistureAt(conditions: WeatherConditions, zoneMoisture: number, floodplain: number): number {
  const fromEquator = Math.abs(conditions.latitude);
  const moisture =
    moistureOfLatitude(fromEquator) +
    zoneMoisture +
    conditions.variation * 0.36 +
    0.5 * rainCatching(conditions.height) * (fromEquator < SUBTROPICS ? 0.5 : 0.25);
  return moisture < DRY_THRESHOLD ? lerp(moisture, FLOODPLAIN_MOISTURE, floodplain * 0.85) : moisture;
}

export function snowAt(
  { height, variation }: WeatherConditions,
  feltTemperature: Celsius,
  iceCap: number,
): number {
  const alpineSnow = alpineCold(feltTemperature) * alpineHeight(height);
  return Math.max(alpineSnow, permanentIce(iceCap + variation * 0.24));
}
