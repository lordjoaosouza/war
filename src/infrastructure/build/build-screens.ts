import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCES = [
  'src/domain',
  'src/application',
  'src/presentation/i18n',
  'src/presentation/web',
  'vite.config.ts',
  'package-lock.json',
];

function lastChangeIn(path: string): number {
  const stats = statSync(path, { throwIfNoEntry: false });
  if (!stats) return 0;
  if (!stats.isDirectory()) return stats.mtimeMs;
  return Math.max(0, ...readdirSync(path).map((name) => lastChangeIn(join(path, name))));
}

export function areScreensStale(root: string, output: string): boolean {
  const lastSourceChange = Math.max(...SOURCES.map((source) => lastChangeIn(join(root, source))));
  return lastChangeIn(join(output, 'index.html')) < lastSourceChange;
}

export async function buildScreens(root: string): Promise<void> {
  const { build } = await import('vite');
  await build({ configFile: join(root, 'vite.config.ts'), logLevel: 'error' });
}
