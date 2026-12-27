import { readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SOURCE_DIRECTORIES = ['src', 'tests', 'tools'];
const SCRIPT_EXTENSIONS: ReadonlySet<string> = new Set(['.ts', '.tsx']);
const TEXT_EXTENSIONS: ReadonlySet<string> = new Set([...SCRIPT_EXTENSIONS, '.css', '.html']);
const IMPORT_STATEMENT = /^\s*(?:import|export)\s+(type\s+)?(?:[^'"`;]*?\s+from\s+)?'([^']+)'/gm;
const DYNAMIC_IMPORT = /\bimport\('([^']+)'\)/g;

export interface ImportedModule {
  readonly specifier: string;
  readonly isTypeOnly: boolean;
  readonly path: string | null;
}

export interface SourceFile {
  readonly path: string;
  readonly text: string;
  readonly imports: readonly ImportedModule[];
}

function locate(specifier: string, importer: string): string | null {
  if (specifier.startsWith('#')) return `src/${specifier.slice(1)}`;
  if (specifier.startsWith('.')) return relative(PROJECT_ROOT, resolve(PROJECT_ROOT, dirname(importer), specifier));
  return null;
}

function importsOf(text: string, importer: string): ImportedModule[] {
  const toModule = (specifier: string, isTypeOnly: boolean): ImportedModule => ({
    specifier,
    isTypeOnly,
    path: locate(specifier, importer),
  });
  return [
    ...[...text.matchAll(IMPORT_STATEMENT)].map(([, typeOnly, specifier]) => toModule(specifier, Boolean(typeOnly))),
    ...[...text.matchAll(DYNAMIC_IMPORT)].map(([, specifier]) => toModule(specifier, false)),
  ];
}

function readSourceFile(path: string): SourceFile {
  const text = readFileSync(join(PROJECT_ROOT, path), 'utf8');
  return { path, text, imports: SCRIPT_EXTENSIONS.has(extname(path)) ? importsOf(text, path) : [] };
}

export const sourceFiles: readonly SourceFile[] = SOURCE_DIRECTORIES.flatMap((directory) =>
  readdirSync(join(PROJECT_ROOT, directory), { recursive: true, encoding: 'utf8' })
    .filter((path) => TEXT_EXTENSIONS.has(extname(path)))
    .map((path) => readSourceFile(join(directory, path))),
);
