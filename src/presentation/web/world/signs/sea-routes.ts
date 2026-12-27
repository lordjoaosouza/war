import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, ShaderMaterial, type Texture } from 'three';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { toSceneX, toSceneZ } from '../scene-space.ts';
import { seaRouteShapes, type FlatShape } from './sea-route-shapes.ts';
import { SEA_ROUTES_FRAGMENT, SEA_ROUTES_VERTEX } from './shaders/sea-routes.glsl.ts';
import type { SignVisibility } from './sign.ts';

const HEIGHT_ABOVE_SEA = 0.06;
const ROUTE_COLOR = '#DFF6F3';

function createFlatGeometry(shapes: readonly FlatShape[]): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (const shape of shapes) {
    const first = positions.length / 3;
    for (const [x, y] of shape) positions.push(toSceneX(x), HEIGHT_ABOVE_SEA, toSceneZ(y));
    for (let i = 2; i < shape.length; i++) indices.push(first, first + i - 1, first + i);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(indices);
  return geometry;
}

export function createSeaRoutes(territoryIndex: Texture, visibility: SignVisibility): Mesh {
  const material = new ShaderMaterial({
    uniforms: {
      uTerritoryIndex: { value: territoryIndex },
      uVisibility: visibility,
      uColor: { value: new Color(ROUTE_COLOR).convertLinearToSRGB() },
    },
    vertexShader: SEA_ROUTES_VERTEX,
    fragmentShader: SEA_ROUTES_FRAGMENT,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
    toneMapped: false,
  });
  const routes = new Mesh(createFlatGeometry(seaRouteShapes()), material);
  routes.renderOrder = DRAW_ORDER.seaSigns;
  return routes;
}
