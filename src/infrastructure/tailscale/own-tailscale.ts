import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { isDaemonAnswering } from './client-state.ts';
import { CommandOutput } from './command-output.ts';

const NAME_IN_THE_TAILNET = 'war';
const ANSWER_CHECK_INTERVAL_MS = 100;
const MAXIMUM_ANSWER_CHECKS = 100;

export class OwnTailscale {
  private readonly directory: string;
  private daemon: ChildProcess | null = null;

  constructor(directory: string) {
    this.directory = directory;
  }

  async start(): Promise<void> {
    mkdirSync(this.directory, { recursive: true });
    this.daemon = spawn('tailscaled', ['--tun=userspace-networking', `--statedir=${this.directory}`], {
      stdio: 'ignore',
    });
    this.daemon.on('error', (error) => console.error('Could not start Tailscale:', error.message));
    for (let checks = 0; checks < MAXIMUM_ANSWER_CHECKS && !(await isDaemonAnswering()); checks++)
      await wait(ANSWER_CHECK_INTERVAL_MS);
  }

  logIn(onLoginNeeded: (link: string) => void): Promise<boolean> {
    const login = spawn('tailscale', ['up', `--hostname=${NAME_IN_THE_TAILNET}`, '--accept-dns=false'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    new CommandOutput(login, onLoginNeeded);
    return new Promise((resolve) => {
      login.on('error', () => resolve(false));
      login.on('exit', (code) => resolve(code === 0));
    });
  }

  stop(): void {
    this.daemon?.kill();
  }
}
