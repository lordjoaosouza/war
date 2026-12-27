import { glsl } from '../../rendering/glsl.ts';

export const SIGN_VERTEX = glsl`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const SIGN_FRAGMENT = glsl`
uniform sampler2D uLettering;
uniform vec3 uLetterColor, uHaloColor;
uniform float uOpacity, uVisibility;
varying vec2 vUv;

void main() {
  vec2 lettering = texture2D(uLettering, vUv).rg;
  float letter = lettering.r;
  float halo = lettering.g * 0.74;
  gl_FragColor = vec4(mix(uHaloColor, uLetterColor, letter), max(letter, halo) * uOpacity * uVisibility);
}
`;
