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

interface StatusReport {
  readonly error: Error | null;
  readonly output: string;
}

const askStatus = (): Promise<StatusReport> =>
  new Promise((resolve) => {
    const options = { timeout: TIMEOUT_MS, maxBuffer: LARGEST_STATUS_BYTES };
    execFile('tailscale', ['status', '--json'], options, (error, output) => resolve({ error, output }));
  });

export async function readClientState(): Promise<ClientState> {
  const { error, output } = await askStatus();
  if (isCommandMissing(error)) return 'notInstalled';
  return isRunning(output) ? 'running' : 'disconnected';
}

export const isDaemonAnswering = async (): Promise<boolean> => (await askStatus()).error === null;
