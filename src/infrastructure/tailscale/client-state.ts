import { execFile } from 'node:child_process';

const TIMEOUT_MS = 8000;
const LARGEST_STATUS_BYTES = 32 * 1024 * 1024;

export type ClientState = 'running' | 'disconnected' | 'notInstalled';

function isRunning(status: string): boolean {
  try {
    return (JSON.parse(status) as { BackendState?: string }).BackendState === 'Running';
  } catch {
    return false;
  }
}

const isCommandMissing = (error: Error | null): boolean =>
  (error as NodeJS.ErrnoException | null)?.code === 'ENOENT';

export const readClientState = (): Promise<ClientState> =>
  new Promise((resolve) => {
    const options = { timeout: TIMEOUT_MS, maxBuffer: LARGEST_STATUS_BYTES };
    execFile('tailscale', ['status', '--json'], options, (error, output) => {
      if (isCommandMissing(error)) return resolve('notInstalled');
      resolve(isRunning(output) ? 'running' : 'disconnected');
    });
  });
