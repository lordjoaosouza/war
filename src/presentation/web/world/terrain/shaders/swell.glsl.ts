import { glsl } from '../../rendering/glsl.ts';

export const SWELL = glsl`
const mat2 ROTATION_35 = mat2(0.819, 0.574, -0.574, 0.819);
const mat2 ROTATION_112 = mat2(-0.375, 0.927, -0.927, -0.375);
const mat2 ROTATION_285 = mat2(0.259, -0.966, 0.966, 0.259);

struct Swell {
  vec2 slope;
  float broadHeight;
  float mediumHeight;
};

Swell swellAt(vec2 scene) {
  vec4 broad = texture2D(uWaves, ROTATION_35 * scene * 0.043 + vec2(0.0065, 0.0040) * uTime);
  vec4 medium = texture2D(uWaves, ROTATION_112 * scene * 0.101 + vec2(-0.0110, 0.0075) * uTime);
  vec4 fine = texture2D(uWaves, ROTATION_285 * scene * 0.317 + vec2(0.0180, -0.0230) * uTime);
  vec2 slope = (broad.xy - 0.5) * 0.9 + (medium.xy - 0.5) * 0.8 + (fine.xy - 0.5) * 0.7;
  return Swell(slope, broad.z, medium.z);
}
`;
