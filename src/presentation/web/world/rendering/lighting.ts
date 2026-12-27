import { AmbientLight, DirectionalLight, PMREMGenerator, type Scene, type WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ENVIRONMENT_BLUR = 0.04;
const ENVIRONMENT_INTENSITY = 0.55;

function createDirectionalLight(color: string, intensity: number, x: number, y: number, z: number): DirectionalLight {
  const light = new DirectionalLight(color, intensity);
  light.position.set(x, y, z);
  return light;
}

export function illuminate(scene: Scene, renderer: WebGLRenderer): void {
  const generator = new PMREMGenerator(renderer);
  scene.environment = generator.fromScene(new RoomEnvironment(), ENVIRONMENT_BLUR).texture;
  scene.environmentIntensity = ENVIRONMENT_INTENSITY;
  generator.dispose();
  scene.add(
    new AmbientLight('#DDEBF5', 0.55),
    createDirectionalLight('#FFF3DF', 2.5, -42, 70, -30),
    createDirectionalLight('#CFE6F2', 0.9, 14, 40, 60),
  );
}
