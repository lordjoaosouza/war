import {
  AmbientLight,
  DirectionalLight,
  Group,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TrayCamera } from './tray-camera.ts';

const HIGHEST_PIXEL_RATIO = 2;
const ENVIRONMENT_BLUR = 0.04;
const ENVIRONMENT_INTENSITY = 0.3;
const SHADOW_MAP_SIDE = 2048;
const SHADOW_REACH = { left: -18, right: 18, top: 10, bottom: -10, near: 1, far: 45 };

function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearAlpha(0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  return renderer;
}

function createSun(): DirectionalLight {
  const sun = new DirectionalLight('#FFF3DF', 2.4);
  sun.position.set(-7, 18, -7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP_SIDE, SHADOW_MAP_SIDE);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, SHADOW_REACH);
  return sun;
}

function createShadowOnlyFloor(): Mesh {
  const floor = new Mesh(new PlaneGeometry(96, 72), new ShadowMaterial({ color: '#02101c', opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}

export class TrayStage {
  readonly dice = new Group();
  readonly camera = new TrayCamera();
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private halfDepth = 4;
  private fittedSize = '';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = createRenderer(canvas);
    const generator = new PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(new RoomEnvironment(), ENVIRONMENT_BLUR).texture;
    this.scene.environmentIntensity = ENVIRONMENT_INTENSITY;
    generator.dispose();
    this.scene.add(new AmbientLight('#ffffff', 0.35), createSun(), createShadowOnlyFloor(), this.dice);
  }

  prepare(halfDepth: number): void {
    this.halfDepth = halfDepth;
    this.fittedSize = '';
    this.fitToCanvas();
  }

  fitToCanvas(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    const size = `${width}x${height}`;
    if (size === this.fittedSize) return;
    this.fittedSize = size;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, HIGHEST_PIXEL_RATIO));
    this.renderer.setSize(width, height, false);
    this.camera.frame(this.halfDepth, width / height);
  }

  render(): void {
    this.renderer.render(this.scene, this.camera.lens);
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
