import { messages, onLanguageChange } from '../shared/i18n/i18n.ts';
import type { Disposable } from '../shared/ui/use-async-resource.ts';

export async function openWorldBackdrop(canvas: HTMLCanvasElement): Promise<Disposable> {
  const [{ WorldScene }, { loadWorldAssets }] = await Promise.all([
    import('../world/world-scene.ts'),
    import('../world/loading/load-world-assets.ts'),
  ]);
  const assets = await loadWorldAssets(false);
  const scene = new WorldScene(canvas, assets, { labels: messages.value.world.mapLabels });
  scene.jumpTo(scene.frameEntry());
  const stopRelabeling = onLanguageChange(({ world }) => scene.relabel(world.mapLabels));
  return {
    dispose() {
      stopRelabeling();
      scene.dispose();
    },
  };
}
