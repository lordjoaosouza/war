import { glsl } from '../../rendering/glsl.ts';

export const TERRITORY_LOOKUP = glsl`
const float BORDER_DISTANCE_RANGE = 20.0;
const float DISTANCE_WITHOUT_VOTING = 1.9;

float decodeTerritory(float channel) {
  return floor(channel * 255.0 + 0.5);
}

float borderDistanceAt(vec2 place) {
  return texture2D(uBorderDistance, place).r * BORDER_DISTANCE_RANGE;
}

float territoryAt(vec2 place) {
  return decodeTerritory(texture2D(uTerritoryIndex, place).r);
}

float territoryOfTexel(ivec2 texel, ivec2 size) {
  return decodeTerritory(texelFetch(uTerritoryIndex, clamp(texel, ivec2(0), size - 1), 0).r);
}

vec4 cubicWeights(float f) {
  float g = 1.0 - f;
  return vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0;
}

void castVote(inout vec3 candidates, inout vec3 votes, float territory, float weight) {
  if (candidates.x < 0.0 || territory == candidates.x) {
    candidates.x = territory;
    votes.x += weight;
  } else if (candidates.y < 0.0 || territory == candidates.y) {
    candidates.y = territory;
    votes.y += weight;
  } else if (candidates.z < 0.0 || territory == candidates.z) {
    candidates.z = territory;
    votes.z += weight;
  }
}

vec2 electTerritoryAndBorder(vec2 place, float border) {
  ivec2 size = textureSize(uTerritoryIndex, 0);
  vec2 point = place * vec2(size) - 0.5;
  ivec2 corner = ivec2(floor(point));
  if (border > DISTANCE_WITHOUT_VOTING) return vec2(territoryOfTexel(ivec2(point + 0.5), size), border);
  vec4 across = cubicWeights(point.x - float(corner.x));
  vec4 down = cubicWeights(point.y - float(corner.y));
  vec3 candidates = vec3(-1.0);
  vec3 votes = vec3(0.0);
  for (int row = 0; row < 4; row++)
    for (int column = 0; column < 4; column++) {
      float territory = territoryOfTexel(corner + ivec2(column - 1, row - 1), size);
      float weight = across[column] * down[row];
      castVote(candidates, votes, territory, weight);
    }
  if (votes.y > votes.x) {
    candidates.xy = candidates.yx;
    votes.xy = votes.yx;
  }
  if (votes.z > votes.x) {
    candidates.xz = candidates.zx;
    votes.xz = votes.zx;
  }
  float majority = votes.x - max(votes.y, votes.z);
  float mapUnitsPerTexel = FRAME_SIZE.x / float(size.x);
  float smoothedBorder = majority * mapUnitsPerTexel / 1.2;
  return vec2(candidates.x, mix(smoothedBorder, max(border, mapUnitsPerTexel), smoothstep(0.62, 0.96, majority)));
}
`;
