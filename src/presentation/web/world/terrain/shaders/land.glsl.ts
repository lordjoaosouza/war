import { glsl } from '../../rendering/glsl.ts';

export const LAND = glsl`
const vec3 LUMINANCE = vec3(0.30, 0.59, 0.11);
const vec3 WATER_TINT = vec3(0.44, 0.60, 0.72);

float distanceToFrontOrigin(vec2 map, vec2 origin, Swell swell) {
  float broadRaggedness = (swell.broadHeight - 0.5) * 26.0;
  float fineRaggedness = (texture2D(uWaves, map * 0.031).z - 0.5) * 16.0;
  return distance(map, origin) + broadRaggedness + fineRaggedness;
}

vec3 paintLand(vec3 color, vec4 paint, float border) {
  float brightness = dot(color, LUMINANCE);
  float snow = smoothstep(0.78, 0.92, min(color.r, min(color.g, color.b)));
  float lake = smoothstep(0.16, 0.30, color.b - color.r);
  vec3 painted = paint.rgb * (0.62 + 0.88 * brightness) + 0.025;
  float nearBorder = exp(-border * 0.20);
  float coverage = mix(uCorePaint, 0.95, nearBorder) * (1.0 - 0.5 * snow) * (1.0 - lake) * paint.a;
  return mix(color, painted, coverage);
}

vec3 highlightLand(vec3 color, vec3 paint, float border, float highlight) {
  color += (paint * 0.5 + 0.32) * highlight * exp(-border * 0.42) * 0.62;
  return color * (1.0 + 0.16 * highlight);
}

vec3 addFrontGlow(vec3 color, vec3 paint, float distanceToOrigin, float radius) {
  float isAdvancing = step(1.0, radius) * step(radius, 400.0);
  float glow = exp(-abs(distanceToOrigin - radius) * 0.34) * isAdvancing;
  return color + (paint * 0.4 + 0.5) * glow * 0.7;
}

vec3 dimLand(vec3 color, float dimming) {
  float gray = dot(color, LUMINANCE);
  vec3 receded = mix(vec3(gray), color, 0.28) * WATER_TINT + vec3(0.0, 0.02, 0.05);
  return mix(color, receded, dimming);
}

vec3 shadeLand(vec3 color, float light, vec2 map, float territory, float border, float strokeWidth, Swell swell) {
  vec4 newPaint = territoryState(territory, PAINT_ROW);
  vec4 oldPaint = territoryState(territory, PREVIOUS_PAINT_ROW);
  vec4 front = territoryState(territory, PAINT_FRONT_ROW);
  vec4 appearance = territoryState(territory, APPEARANCE_ROW);
  float distanceToOrigin = distanceToFrontOrigin(map, front.xy, swell);
  float reached = 1.0 - smoothstep(front.z - 2.5, front.z + 2.5, distanceToOrigin);
  vec4 paint = mix(oldPaint, newPaint, reached);

  color = paintLand(color, paint, border);
  color *= light;
  float borderStroke = 1.0 - smoothstep(strokeWidth * 0.5, strokeWidth * 1.5, border);
  color = mix(color, color * 0.22, borderStroke * 0.88);
  color = highlightLand(color, paint.rgb, border, appearance.x);
  color = addFrontGlow(color, newPaint.rgb, distanceToOrigin, front.z);
  color = mix(color, vec3(1.0), appearance.z * 0.6);
  return dimLand(color, appearance.y);
}
`;
