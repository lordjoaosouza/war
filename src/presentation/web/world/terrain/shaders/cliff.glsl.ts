import { glsl } from '../../rendering/glsl.ts';
import { TERRITORY_STATE } from './territory-state.glsl.ts';

export const CLIFF_VERTEX = glsl`
attribute float isTop;
attribute vec2 facing;
attribute float outlineDistance;
uniform float uRaise;
varying float vDepth;
varying float vHeight;
varying vec2 vFacing;
varying float vOutlineDistance;

const float FOOT_BELOW_GROUND = 0.12;
const float RIM_ABOVE_BLOCK = 0.004;

void main() {
  vDepth = (1.0 - isTop) * (uRaise + FOOT_BELOW_GROUND);
  vHeight = uRaise;
  vFacing = facing;
  vOutlineDistance = outlineDistance;
  float lift = isTop > 0.5 ? uRaise + RIM_ABOVE_BLOCK : -FOOT_BELOW_GROUND;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y + lift, position.z, 1.0);
}
`;

export const CLIFF_FRAGMENT = glsl`
precision highp float;
uniform sampler2D uWaves, uTerritoryState;
uniform float uTarget;
varying float vDepth;
varying float vHeight;
varying vec2 vFacing;
varying float vOutlineDistance;
${TERRITORY_STATE}

const vec3 DARK_ROCK = vec3(0.15, 0.18, 0.21);
const vec3 LIGHT_ROCK = vec3(0.56, 0.57, 0.56);
const vec3 UNCLAIMED_LAND = vec3(0.30, 0.36, 0.24);

float rockAt(float along, float depth) {
  float cracks = texture2D(uWaves, vec2(along * 0.115, depth * 0.10)).a;
  float chips = texture2D(uWaves, vec2(along * 0.43, depth * 0.55)).a;
  return clamp((cracks - 0.5) * 1.7 + (chips - 0.5) * 1.3 + 0.5, 0.0, 1.0);
}

float lightOn(vec2 wall) {
  float fromFront = max(0.0, dot(wall, normalize(vec2(0.35, 1.0))));
  float fromBehind = max(0.0, dot(wall, normalize(vec2(-0.7, -0.6))));
  return 0.52 + 0.34 * fromFront + 0.42 * fromBehind;
}

void main() {
  vec4 owner = territoryState(uTarget, PAINT_ROW);
  vec3 tint = mix(UNCLAIMED_LAND, owner.rgb, owner.a);
  float rock = rockAt(vOutlineDistance, vDepth);
  vec3 color = mix(DARK_ROCK, LIGHT_ROCK, rock);
  color = mix(color, tint * (0.30 + 0.75 * rock), 0.42);
  color *= lightOn(vFacing) * 1.3 * mix(1.0, 0.46, smoothstep(0.05, max(0.4, vHeight), vDepth));
  vec3 rim = mix(tint, vec3(1.0), 0.16);
  gl_FragColor = vec4(mix(rim, color, smoothstep(0.055, 0.095, vDepth)), 1.0);
}
`;
