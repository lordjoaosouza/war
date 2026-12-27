import { Color, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer, type Camera } from 'three';
import { FIELD_OF_VIEW_DEGREES } from '../camera/lens.ts';
import { Viewport } from '../camera/viewport.ts';
import { ABYSS_COLOR } from './abyss-color.ts';
import { createDrawingSurface } from './drawing-surface.ts';
import { illuminate } from './lighting.ts';
import { RenderQuality } from './render-quality.ts';

const INITIAL_ASPECT = 16 / 9;
const NEAREST_VISIBLE = 1;
const FARTHEST_VISIBLE = 700;

const PORTRAIT_ENVIRONMENT_INTENSITY = 0.6;
const RELEASED_BUFFER_SIDE = 8;

function createRenderer(canvas: HTMLCanvasElement, lightweight: boolean): WebGLRenderer {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: lightweight,
    powerPreference: lightweight ? 'default' : 'high-performance',
  });
  renderer.toneMapping = NeutralToneMapping;
  return renderer;
}

export class WorldStage {
  readonly renderer: WebGLRenderer;
  readonly viewport: Viewport;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW_DEGREES, INITIAL_ASPECT, NEAREST_VISIBLE, FARTHEST_VISIBLE);
  readonly quality: RenderQuality;

  constructor(canvas: HTMLCanvasElement, lightweight: boolean) {
    this.renderer = createRenderer(canvas, lightweight);
    this.viewport = new Viewport(canvas);
    this.quality = new RenderQuality(this.renderer, lightweight);
    this.scene.background = new Color(ABYSS_COLOR);
    illuminate(this.scene, this.renderer);
  }

  fitToCanvas(): boolean {
    const { width, height, freeWidth, freeHeight, coveredTop } = this.viewport;
    if (!width || !height) return false;
    this.quality.restore();
    this.renderer.setSize(width, height, false);
    this.camera.setViewOffset(freeWidth, freeHeight, 0, -coveredTop, width, height);
    return true;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  portrait(scene: Scene, camera: Camera, width: number, height: number): HTMLCanvasElement {
    const { renderer } = this;
    scene.environment = this.scene.environment;
    scene.environmentIntensity = PORTRAIT_ENVIRONMENT_INTENSITY;
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    const { canvas, context } = createDrawingSurface(width, height);
    context.drawImage(renderer.domElement, 0, 0);
    renderer.setSize(RELEASED_BUFFER_SIDE, RELEASED_BUFFER_SIDE, false);
    return canvas;
  }
}
