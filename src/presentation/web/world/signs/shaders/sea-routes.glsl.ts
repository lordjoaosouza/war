import { glsl } from '../../rendering/glsl.ts';
import { MAP_SPACE } from '../../rendering/map-space.glsl.ts';

export const SEA_ROUTES_VERTEX = glsl`
${MAP_SPACE}
varying vec2 vUv;

void main() {
  vUv = textureFromMap(mapFromScene(position.xz));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const SEA_ROUTES_FRAGMENT = glsl`
uniform sampler2D uTerritoryIndex;
uniform vec3 uColor;
uniform float uVisibility;
varying vec2 vUv;

void main() {
  bool isOverLand = texture2D(uTerritoryIndex, vUv).r > 0.001;
  if (isOverLand) discard;
  gl_FragColor = vec4(uColor, 0.72 * uVisibility);
}
`;
