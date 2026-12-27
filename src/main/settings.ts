import { fileURLToPath } from 'node:url';

export const DEFAULT_PORT = 4200;

export const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));

export interface GameServerSettings {
  readonly port: number;
  readonly screensDirectory: string;
  readonly roomFile: string;
  readonly publicAddress: string | null;
  readonly startsFresh: boolean;
}

export const readServerSettings = (
  environment: NodeJS.ProcessEnv,
  commandLine: readonly string[],
): GameServerSettings => ({
  port: Number(environment.PORT ?? DEFAULT_PORT),
  screensDirectory: `${PROJECT_ROOT}dist`,
  roomFile: environment.WAR_DATA_FILE ?? `${PROJECT_ROOT}data/room.json`,
  publicAddress: environment.WAR_PUBLIC_URL ?? null,
  startsFresh: commandLine.includes('--new'),
});
