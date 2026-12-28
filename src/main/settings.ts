import { fileURLToPath } from 'node:url';
import type { CommandOption } from './command-options.ts';

export const DEFAULT_PORT = 4200;

export const PROJECT_ROOT = fileURLToPath(new URL('../..', import.meta.url));

export type Access = 'local' | 'tailscale';

export interface GameServerSettings {
  readonly access: Access;
  readonly host: string;
  readonly port: number;
  readonly screensDirectory: string;
  readonly roomFile: string;
  readonly publicAddress: string | null;
  readonly startsFresh: boolean;
}

export interface GameSettings extends GameServerSettings {
  readonly ownTailscaleDirectory: string | null;
}

const LISTENING_HOSTS: Readonly<Record<Access, string>> = { local: '0.0.0.0', tailscale: '127.0.0.1' };

export function readSettings(environment: NodeJS.ProcessEnv, options: ReadonlySet<CommandOption>): GameSettings {
  const access: Access = options.has('tailscale') ? 'tailscale' : 'local';
  return {
    access,
    host: environment.WAR_HOST ?? LISTENING_HOSTS[access],
    port: Number(environment.PORT ?? DEFAULT_PORT),
    screensDirectory: `${PROJECT_ROOT}dist`,
    roomFile: environment.WAR_DATA_FILE ?? `${PROJECT_ROOT}data/room.json`,
    publicAddress: environment.WAR_PUBLIC_URL ?? null,
    startsFresh: options.has('new'),
    ownTailscaleDirectory: environment.WAR_TAILSCALE_DIRECTORY ?? null,
  };
}
