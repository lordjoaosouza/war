import { Group, type Texture } from 'three';
import { SEA_ROUTES } from '#domain/board/connections.ts';
import { CONTINENT_BONUS, CONTINENT_IDS, type ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { MAP_WIDTH, type MapPoint } from '../geometry/world-geometry.ts';
import type { MapLabels } from '../map-labels.ts';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { toScenePoint } from '../scene-space.ts';
import { BERING_CROSSING_Y } from './sea-route-shapes.ts';
import { createSeaRoutes } from './sea-routes.ts';
import type { SignLine } from './sign-texture.ts';
import { Sign, type SignStyle, type SignVisibility } from './sign.ts';

interface SeaSignPlan {
  readonly position: MapPoint;
  readonly style: SignStyle;
  readonly write: (labels: MapLabels) => readonly SignLine[];
}

const HEIGHT_ABOVE_SEA = 0.05;

const CONTINENT_POSITIONS: Readonly<Record<ContinentId, MapPoint>> = {
  northAmerica: [58, 146],
  southAmerica: [392, 396],
  europe: [352, 118],
  africa: [424, 326],
  asia: [938, 120],
  oceania: [768, 378],
};
const ROUTE_SIGN_Y = BERING_CROSSING_Y - 9.5;
const LEFT_EDGE_POSITION: MapPoint = [4, ROUTE_SIGN_Y];
const RIGHT_EDGE_POSITION: MapPoint = [MAP_WIDTH - 2, ROUTE_SIGN_Y];

const SEA_SIGN_LOOK = { letterColor: '#E9FAF7', haloColor: '#06253B', drawOrder: DRAW_ORDER.seaSigns };
const CONTINENT_STYLE: SignStyle = { ...SEA_SIGN_LOOK, letterSize: 9.4, opacity: 0.92 };
const ROUTE_STYLE: SignStyle = { ...SEA_SIGN_LOOK, letterSize: 6.4, opacity: 0.85 };

const planContinentSign = (id: ContinentId): SeaSignPlan => ({
  position: CONTINENT_POSITIONS[id],
  style: CONTINENT_STYLE,
  write: (labels) => [
    ...labels.continent(id).map((text) => ({ text, weight: 650 })),
    { text: `+${CONTINENT_BONUS[id]}`, scale: 1.65, weight: 850 },
  ],
});

const planRouteSign = (destination: TerritoryId, position: MapPoint): SeaSignPlan => ({
  position,
  style: ROUTE_STYLE,
  write: (labels) => [{ text: labels.routeTo(destination), weight: 600 }],
});

const SIGN_PLANS: readonly SeaSignPlan[] = [
  ...CONTINENT_IDS.map(planContinentSign),
  ...SEA_ROUTES.filter(({ wrapsAroundTheMap }) => wrapsAroundTheMap).flatMap(({ from, to }) => [
    planRouteSign(to, LEFT_EDGE_POSITION),
    planRouteSign(from, RIGHT_EDGE_POSITION),
  ]),
];

function createSeaSign({ position, style, write }: SeaSignPlan, labels: MapLabels, visibility: SignVisibility): Sign {
  const sign = new Sign(write(labels), style, visibility);
  sign.mesh.position.copy(toScenePoint(position, HEIGHT_ABOVE_SEA));
  return sign;
}

export class SeaSigns {
  readonly group = new Group();
  private readonly signs: readonly Sign[];

  constructor(territoryIndex: Texture, labels: MapLabels, visibility: SignVisibility) {
    this.signs = SIGN_PLANS.map((plan) => createSeaSign(plan, labels, visibility));
    this.group.add(createSeaRoutes(territoryIndex, visibility), ...this.signs.map(({ mesh }) => mesh));
  }

  relabel(labels: MapLabels): void {
    this.signs.forEach((sign, index) => sign.rewrite(SIGN_PLANS[index].write(labels)));
  }
}
