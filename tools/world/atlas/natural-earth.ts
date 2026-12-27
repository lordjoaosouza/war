import { createRequire } from 'node:module';
import type { Feature, GeometryObject, Position } from 'geojson';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { LonLat } from '../geography/units.ts';

export type LonLatRing = readonly LonLat[];
export type LonLatPolygon = readonly LonLatRing[];

export interface Country {
  readonly name: string;
  readonly polygons: readonly LonLatPolygon[];
}

interface FeatureProperties {
  readonly name: string;
}

const loadPackageFile = createRequire(import.meta.url);

function readFeatures(file: string, layer: string): Feature<GeometryObject, FeatureProperties>[] {
  const topology: Topology = loadPackageFile(`world-atlas/${file}.json`);
  return feature(topology, topology.objects[layer] as GeometryCollection<FeatureProperties>).features;
}

const toPolygon = (rings: readonly Position[][]): LonLatPolygon =>
  rings.map((ring) => ring.map(([longitude, latitude]): LonLat => [longitude, latitude]));

function polygonsOf({ geometry }: Feature<GeometryObject>): LonLatPolygon[] {
  if (geometry.type === 'Polygon') return [toPolygon(geometry.coordinates)];
  return geometry.type === 'MultiPolygon' ? geometry.coordinates.map(toPolygon) : [];
}

export const readLand = (): LonLatPolygon[] => readFeatures('land-10m', 'land').flatMap(polygonsOf);

export const readCountries = (): Country[] =>
  readFeatures('countries-10m', 'countries').map((country) => ({
    name: country.properties.name,
    polygons: polygonsOf(country),
  }));
