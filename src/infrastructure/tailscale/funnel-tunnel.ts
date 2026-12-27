import { spawn, type ChildProcess } from 'node:child_process';
import type { Tunnel, TunnelConnection, TunnelObserver, TunnelObstacle } from '#application/ports/tunnel.ts';
import { readClientState } from './client-state.ts';
import { describeFailure } from './describe-failure.ts';
import { findFreeFunnelPort, readServeConfig } from './serve-config.ts';

const AUTHORIZATION_LINK = /https:\/\/login\.tailscale\.com\/\S+/;

class FunnelProcess implements TunnelConnection {
  private readonly process: ChildProcess;
  private readonly observer: TunnelObserver;
  private output = '';
  private hasAnnouncedLink = false;
  private hasClosed = false;

  constructor(process: ChildProcess, observer: TunnelObserver) {
    this.process = process;
    this.observer = observer;
    process.stdout?.on('data', (chunk) => this.read(String(chunk)));
    process.stderr?.on('data', (chunk) => this.read(String(chunk)));
    process.on('error', (error) => this.reportClosing(error.message));
    process.on('exit', () => this.reportClosing(this.output.trim()));
  }

  get isRunning(): boolean {
    return this.process.exitCode === null && this.process.signalCode === null;
  }

  close(): void {
    this.hasClosed = true;
    this.process.kill('SIGINT');
  }

  private read(chunk: string): void {
    this.output += chunk;
    const link = AUTHORIZATION_LINK.exec(this.output)?.[0];
    if (!link || this.hasAnnouncedLink) return;
    this.hasAnnouncedLink = true;
    this.observer.onAuthorizationNeeded(link);
  }

  private reportClosing(reason: string): void {
    if (this.hasClosed) return;
    this.hasClosed = true;
    this.observer.onClosed(describeFailure(reason));
  }
}

export class FunnelTunnel implements Tunnel {
  private readonly localPort: number;
  private publicPort: number | null = null;

  constructor(localPort: number) {
    this.localPort = localPort;
  }

  async findObstacle(): Promise<TunnelObstacle | null> {
    const state = await readClientState();
    if (state !== 'running') return state;
    this.publicPort = findFreeFunnelPort(await readServeConfig());
    return this.publicPort === null ? 'noFreePort' : null;
  }

  open(observer: TunnelObserver): TunnelConnection {
    const target = `http://127.0.0.1:${this.localPort}`;
    const process = spawn('tailscale', ['funnel', `--https=${this.publicPort}`, target], {
      stdio: ['inherit', 'pipe', 'pipe'],
    });
    return new FunnelProcess(process, observer);
  }
}
