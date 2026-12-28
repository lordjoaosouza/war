import { SafeStorage } from './safe-storage.ts';

export const deviceStorage = new SafeStorage(() => localStorage);

export const tabStorage = new SafeStorage(() => sessionStorage);

export const STORAGE_KEYS = {
  sessionToken: 'war.token',
  locale: 'war.locale',
  playerName: 'war.name',
  armyColor: 'war.color',
  soundMuted: 'war.sound-off',
  reloadedEdition: 'war.edition',
} as const;
