import { spawn, type ChildProcess } from 'node:child_process';
import type { Tunnel, TunnelConnection, TunnelObserver, TunnelObstacle } from '#application/ports/tunnel.ts';
import { readClientState } from './client-state.ts';
import { CommandOutput } from './command-output.ts';
import { describeFailure } from './describe-failure.ts';
import { findFreeFunnelPort, readServeConfig } from './serve-config.ts';

class FunnelProcess implements TunnelConnection {
  private readonly process: ChildProcess;
  private readonly observer: TunnelObserver;
  private hasClosed = false;

  constructor(process: ChildProcess, observer: TunnelObserver) {
    this.process = process;
    this.observer = observer;
    const output = new CommandOutput(process, (link) => observer.onAuthorizationNeeded(link));
    process.on('error', (error) => this.reportClosing(error.message));
    process.on('exit', () => this.reportClosing(output.text));
  }

  get isRunning(): boolean {
    return this.process.exitCode === null && this.process.signalCode === null;
  }

  close(): void {
    this.hasClosed = true;
    this.process.kill('SIGINT');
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
