import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sourceFiles, type SourceFile } from './support/source-tree.ts';

const ALLOWED_DEPENDENCIES: Readonly<Record<string, readonly string[]>> = {
  domain: [],
  application: ['domain'],
  infrastructure: ['domain', 'application'],
  presentation: ['domain', 'application'],
  main: ['domain', 'application', 'infrastructure', 'presentation'],
};

const PURE_LAYERS = ['domain', 'application'];
const COMMENT = /(^|[\s;,(){}>])\/\/|\/\*|<!-{2}/m;

const layerOf = (path: string): string | undefined => /^src\/([^/]+)\//.exec(path)?.[1];

const productionFiles = sourceFiles.filter(({ path }) => layerOf(path));

const problemsIn = (files: readonly SourceFile[], find: (file: SourceFile) => readonly string[]): string[] =>
  files.flatMap((file) => find(file).map((problem) => `${file.path}: ${problem}`));

function findCycle(files: readonly SourceFile[]): string[] {
  const dependencies = new Map(
    files.map(({ path, imports }) => [
      path,
      imports.flatMap((imported) => (imported.path && !imported.isTypeOnly ? [imported.path] : [])),
    ]),
  );
  const settled = new Set<string>();
  const visit = (path: string, trail: readonly string[]): string[] => {
    if (trail.includes(path)) return [...trail.slice(trail.indexOf(path)), path];
    if (settled.has(path)) return [];
    for (const dependency of dependencies.get(path) ?? []) {
      const cycle = visit(dependency, [...trail, path]);
      if (cycle.length) return cycle;
    }
    settled.add(path);
    return [];
  };
  for (const { path } of files) {
    const cycle = visit(path, []);
    if (cycle.length) return cycle;
  }
  return [];
}

test('dependencies only point inwards', () => {
  const problems = problemsIn(productionFiles, ({ path, imports }) => {
    const layer = layerOf(path)!;
    return imports
      .map((imported) => imported.path && layerOf(imported.path))
      .filter((target) => target && target !== layer && !ALLOWED_DEPENDENCIES[layer].includes(target))
      .map((target) => `${layer} depends on ${target}`);
  });
  assert.deepEqual(problems, []);
});

test('the rules and the use cases depend on no package and no platform', () => {
  const pureFiles = productionFiles.filter(({ path }) => PURE_LAYERS.includes(layerOf(path)!));
  const problems = problemsIn(pureFiles, ({ imports }) =>
    imports.filter((imported) => imported.path === null).map(({ specifier }) => `imports ${specifier}`),
  );
  assert.deepEqual(problems, []);
});

test('layers are crossed by their subpath, and relative imports stay inside', () => {
  const problems = problemsIn(productionFiles, ({ path, imports }) =>
    imports
      .filter((imported) => imported.path !== null)
      .filter((imported) => imported.specifier.startsWith('#') === (layerOf(imported.path!) === layerOf(path)))
      .map(({ specifier }) => `imports ${specifier}`),
  );
  assert.deepEqual(problems, []);
});

test('modules never depend on each other in circles', () => {
  assert.deepEqual(findCycle(productionFiles), []);
});

test('the code speaks for itself: there are no comments', () => {
  const problems = problemsIn(sourceFiles, ({ text }) =>
    text.split('\n').flatMap((line, i) => (COMMENT.test(line) ? [`line ${i + 1}: ${line.trim()}`] : [])),
  );
  assert.deepEqual(problems, []);
});
