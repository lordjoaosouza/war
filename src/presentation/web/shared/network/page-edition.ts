import { STORAGE_KEYS, tabStorage } from '../storage/browser-storage.ts';

const ENTRY_SCRIPT = /\/assets\/index-[\w-]+\.js$/;

const entryScript = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '';
const loadedEdition = ENTRY_SCRIPT.exec(entryScript)?.[0] ?? null;

const isOutdated = (latest: string): boolean => loadedEdition !== null && loadedEdition !== latest;

const isFirstReloadFor = (edition: string): boolean =>
  tabStorage.read(STORAGE_KEYS.reloadedEdition) !== edition &&
  tabStorage.write(STORAGE_KEYS.reloadedEdition, edition);

export const shouldReloadFor = (latest: string): boolean => isOutdated(latest) && isFirstReloadFor(latest);
