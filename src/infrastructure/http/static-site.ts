import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { StoredFile } from './stored-file.ts';

const ENTRY_PAGE = '/index.html';
const SCREEN_PATHS: ReadonlySet<string> = new Set(['/', '/board', '/play']);
const FINGERPRINTED_DIRECTORY = '/assets/';
const END_OF_HEAD = '</head>';
const ENTRY_SCRIPT = /\/assets\/index-[\w-]+\.js/;

function readFiles(directory: string): Map<string, StoredFile> {
  if (!existsSync(directory)) return new Map();
  const entries = readdirSync(directory, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  return new Map(
    entries.map((entry) => {
      const file = join(entry.parentPath, entry.name);
      const path = `/${relative(directory, file).split(sep).join('/')}`;
      return [path, new StoredFile(entry.name, readFileSync(file), path.startsWith(FINGERPRINTED_DIRECTORY))];
    }),
  );
}

export class StaticSite {
  private readonly files: ReadonlyMap<string, StoredFile>;

  constructor(directory: string) {
    this.files = readFiles(directory);
  }

  get isBuilt(): boolean {
    return this.files.has(ENTRY_PAGE);
  }

  get edition(): string | null {
    return ENTRY_SCRIPT.exec(this.files.get(ENTRY_PAGE)?.text ?? '')?.[0] ?? null;
  }

  isScreen(path: string): boolean {
    return SCREEN_PATHS.has(path);
  }

  screenWith(tags: string): StoredFile | undefined {
    const page = this.files.get(ENTRY_PAGE)?.text.replace(END_OF_HEAD, () => `  ${tags}\n  ${END_OF_HEAD}`);
    return page === undefined ? undefined : new StoredFile(ENTRY_PAGE, Buffer.from(page), false);
  }

  find(path: string): StoredFile | undefined {
    return this.files.get(path);
  }
}
