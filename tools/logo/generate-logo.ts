import { join } from 'node:path';
import { encodePng } from '../imaging/png/encode-png.ts';
import { AssetWriter } from '../output/asset-writer.ts';
import type { Report } from '../output/report.ts';
import { drawSquareIcon } from './icon/icon-bitmap.ts';
import { drawIconSvg } from './icon/icon-svg.ts';
import { logoModule } from './logo-module.ts';
import { WORDMARK } from './wordmark.ts';

export interface LogoGeneration {
  readonly outputRoot: string;
  readonly report: Report;
}

const COMPONENTS_FOLDER = 'src/presentation/web/shared/ui';
const PUBLIC_FOLDER = 'src/presentation/web/public';

const ICON_SIZES: Readonly<Record<string, number>> = {
  'icon-512.png': 512,
  'icon-192.png': 192,
  'icon-apple.png': 180,
  'icon-64.png': 64,
};

export function generateLogo({ outputRoot, report }: LogoGeneration): void {
  const components = new AssetWriter(join(outputRoot, COMPONENTS_FOLDER), report);
  const publicFiles = new AssetWriter(join(outputRoot, PUBLIC_FOLDER), report);
  components.write('logo.generated.ts', logoModule(WORDMARK));
  publicFiles.write('icon.svg', drawIconSvg());
  for (const [name, size] of Object.entries(ICON_SIZES)) publicFiles.write(name, encodePng(drawSquareIcon(size)));
}
