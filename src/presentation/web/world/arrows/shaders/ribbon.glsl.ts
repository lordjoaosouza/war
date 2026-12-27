import { glsl } from '../../rendering/glsl.ts';

const RIBBON_COORDINATES = glsl`
uniform float uOpacity, uRevealed;
varying float vTraveled;
varying float vAcross;
varying float vHalfWidth;

float fadeIn() {
  return smoothstep(0.0, 1.5, vTraveled);
}
`;

export const RIBBON_VERTEX = glsl`
attribute vec3 strip;
varying float vTraveled;
varying float vAcross;
varying float vHalfWidth;

void main() {
  vTraveled = strip.x;
  vAcross = strip.y;
  vHalfWidth = strip.z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const RIBBON_FACE_FRAGMENT = glsl`
precision highp float;
uniform vec3 uPaint, uEdge;
uniform float uTime;
${RIBBON_COORDINATES}

void main() {
  if (vTraveled > uRevealed) discard;
  float distanceFromCenter = abs(vAcross);
  float distanceToEdge = (1.0 - distanceFromCenter) * vHalfWidth;
  float current = fract((vTraveled + distanceFromCenter * vHalfWidth * 0.95) * 0.42 - uTime * 0.95);
  float chevron = smoothstep(0.0, 0.05, current) * (1.0 - smoothstep(0.34, 0.40, current));
  vec3 color = uPaint * (0.90 + 0.16 * (1.0 - distanceFromCenter));
  color = mix(color, color * 1.12 + 0.17, chevron * 0.75);
  color = mix(color, uEdge, 1.0 - smoothstep(0.075, 0.125, distanceToEdge));
  gl_FragColor = vec4(color, uOpacity * fadeIn());
}
`;

export const RIBBON_SIDE_FRAGMENT = glsl`
precision highp float;
uniform vec3 uPaint;
${RIBBON_COORDINATES}

void main() {
  if (vTraveled > uRevealed) discard;
  gl_FragColor = vec4(uPaint * mix(0.52, 0.26, vAcross), uOpacity * fadeIn());
}
`;

export const RIBBON_SHADOW_FRAGMENT = glsl`
precision highp float;
${RIBBON_COORDINATES}

void main() {
  if (vTraveled > uRevealed) discard;
  float softness = smoothstep(0.0, 0.95, (1.0 - abs(vAcross)) * vHalfWidth);
  gl_FragColor = vec4(0.008, 0.045, 0.085, 0.34 * softness * uOpacity * fadeIn());
}
`;
