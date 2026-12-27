import { glsl } from '../../rendering/glsl.ts';

export const HORIZON = glsl`
float cloudDensity(vec2 scene) {
  return texture2D(uWaves, scene * 0.0090 + uTime * vec2(0.00050, 0.00016)).a * 0.56
    + texture2D(uWaves, ROTATION_35 * scene * 0.0230 + uTime * vec2(0.00080, -0.00030)).a * 0.29
    + texture2D(uWaves, ROTATION_285 * scene * 0.0710 - uTime * vec2(0.00110, 0.00050)).a * 0.15;
}

vec3 coverWithClouds(vec3 color, vec2 scene, float distanceBeyondMap) {
  float density = cloudDensity(scene);
  float threshold = mix(0.86, 0.48, smoothstep(0.0, 26.0, distanceBeyondMap));
  float cover = smoothstep(threshold, threshold + 0.18, density);
  #ifdef LIGHTWEIGHT
    return mix(color, vec3(0.62, 0.75, 0.83), cover * 0.42);
  #else
    float sunlit = clamp(0.5 + (density - cloudDensity(scene + vec2(-1.5, -1.3))) * 5.0, 0.0, 1.0);
    float shadowOnWater = smoothstep(threshold, threshold + 0.2, cloudDensity(scene + vec2(-2.6, -2.3)));
    color *= 1.0 - 0.42 * shadowOnWater;
    return mix(color, mix(vec3(0.40, 0.55, 0.67), vec3(0.87, 0.94, 0.96), sunlit), cover * 0.84);
  #endif
}

vec3 sinkIntoAbyss(vec3 color, vec2 scene) {
  float distanceBeyondMap = length(scene * vec2(0.78, 1.18)) - 46.0;
  return mix(color, uAbyss, smoothstep(0.0, 1.0, distanceBeyondMap / 48.0));
}
`;
