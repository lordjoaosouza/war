import type { Tunnel, TunnelConnection, TunnelObserver, TunnelObstacle } from '#application/ports/tunnel.ts';
import type { OwnTailscale } from './own-tailscale.ts';

export interface SelfContainedTunnelOptions {
  readonly tailscale: OwnTailscale;
  readonly tunnel: Tunnel;
  readonly onLoginNeeded: (link: string) => void;
}

export class SelfContainedTunnel implements Tunnel {
  private readonly tailscale: OwnTailscale;
  private readonly tunnel: Tunnel;
  private readonly onLoginNeeded: (link: string) => void;

  constructor({ tailscale, tunnel, onLoginNeeded }: SelfContainedTunnelOptions) {
    this.tailscale = tailscale;
    this.tunnel = tunnel;
    this.onLoginNeeded = onLoginNeeded;
  }

  async findObstacle(): Promise<TunnelObstacle | null> {
    await this.tailscale.start();
    const isLoggedIn = await this.tailscale.logIn(this.onLoginNeeded);
    return isLoggedIn ? this.tunnel.findObstacle() : 'loginFailed';
  }

  open(observer: TunnelObserver): TunnelConnection {
    return this.tunnel.open(observer);
  }
}
