import { glsl } from '../../rendering/glsl.ts';

export const SEA = glsl`
const vec3 SUN_DIRECTION = vec3(-0.56, 0.62, -0.50);
const vec3 SUN_GLINT = vec3(0.50, 0.74, 0.84);
const vec3 BREAKER = vec3(0.75, 0.93, 0.92);
const vec3 FOAM = vec3(0.80, 0.95, 0.94);
const vec3 COAST_INK = vec3(0.03, 0.11, 0.17);

float sunReflection(vec3 scene, vec2 slope) {
  vec3 normal = normalize(vec3(-slope.x * 0.62, 1.0, -slope.y * 0.62));
  vec3 towardsEye = normalize(cameraPosition - scene);
  vec3 halfway = normalize(normalize(SUN_DIRECTION) + towardsEye);
  return max(dot(normal, halfway), 0.0);
}

vec3 addSunGlint(vec3 color, vec3 scene, float reflection) {
  float glint = pow(reflection, 20.0) * 0.075 + pow(reflection, 170.0) * 0.21;
  float windPatch = smoothstep(0.40, 0.74, texture2D(uWaves, ROTATION_112 * scene.xz * 0.0170 + uTime * 0.0011).a);
  return color + SUN_GLINT * glint * (0.25 + 0.75 * windPatch);
}

vec3 addSurf(vec3 color, float border, Swell swell) {
  float beach = 1.0 - smoothstep(0.9, 4.8, border);
  float crest = sin(border * 2.5 + uTime * 0.85 + (swell.broadHeight + swell.mediumHeight) * 7.0);
  color += BREAKER * smoothstep(0.70, 1.0, crest) * beach * 0.24;
  return mix(color, FOAM, (1.0 - smoothstep(0.55, 1.35, border)) * 0.60);
}

vec3 shadeSea(vec3 color, float light, vec3 scene, float border, float strokeWidth, Swell swell) {
  color *= mix(1.0, light, 0.92);
  float reflection = sunReflection(scene, swell.slope);
  color *= 1.0 + (swell.slope.x + swell.slope.y) * 0.13;
  color = addSunGlint(color, scene, reflection);
  color = addSurf(color, border, swell);
  float coastStroke = 1.0 - smoothstep(strokeWidth * 0.25, strokeWidth * 0.95, border);
  return mix(color, COAST_INK, coastStroke * 0.78);
}
`;
