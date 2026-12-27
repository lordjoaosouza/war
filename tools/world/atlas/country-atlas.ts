import type { Degrees } from '../geography/units.ts';
import { LonLatRaster } from './lon-lat-raster.ts';
import { readCountries } from './natural-earth.ts';

export class CountryAtlas {
  private readonly raster = new LonLatRaster();
  private readonly names: (string | undefined)[] = [undefined];

  constructor(relevantCountries: readonly string[]) {
    for (const { name, polygons } of readCountries()) {
      if (!relevantCountries.includes(name)) continue;
      this.names.push(name);
      this.raster.fill(polygons, this.names.length - 1);
    }
    const missing = relevantCountries.filter((name) => !this.names.includes(name));
    if (missing.length > 0) throw new Error(`Countries missing from Natural Earth: ${missing.join(', ')}`);
  }

  countryAt(longitude: Degrees, latitude: Degrees): string | undefined {
    return this.names[this.raster.valueAt(longitude, latitude)];
  }
}
