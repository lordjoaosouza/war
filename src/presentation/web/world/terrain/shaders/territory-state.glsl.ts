import { glsl } from '../../rendering/glsl.ts';

export const TERRITORY_STATE = glsl`
const vec2 STATE_SIZE = vec2(64.0, 4.0);
const float PAINT_ROW = 0.0;
const float PREVIOUS_PAINT_ROW = 1.0;
const float PAINT_FRONT_ROW = 2.0;
const float APPEARANCE_ROW = 3.0;

vec4 territoryState(float territory, float row) {
  return texture2D(uTerritoryState, (vec2(territory, row) + 0.5) / STATE_SIZE);
}
`;
