import { GamePublisher } from '#application/hosting/game-publisher.ts';
import type { PublishingReporter } from '#application/hosting/publishing-reporter.ts';
import { systemScheduler } from '#infrastructure/system/system-scheduler.ts';
import { FunnelTunnel } from '#infrastructure/tailscale/funnel-tunnel.ts';
import { OwnTailscale } from '#infrastructure/tailscale/own-tailscale.ts';
import { SelfContainedTunnel } from '#infrastructure/tailscale/self-contained-tunnel.ts';
import type { GameServer } from './game-server.ts';
import type { Access, GameSettings } from './settings.ts';

export interface Door {
  open(): Promise<void>;
  close(): void;
}

export interface DoorOptions {
  readonly settings: GameSettings;
  readonly server: GameServer;
  readonly reporter: PublishingReporter;
}

const networkDoor = ({ server, reporter }: DoorOptions): Door => ({
  open: async () => reporter.opened(server.room.invite),
  close: () => undefined,
});

function tailscaleDoor({ settings, server, reporter }: DoorOptions): Door {
  const { ownTailscaleDirectory } = settings;
  const tailscale = ownTailscaleDirectory ? new OwnTailscale(ownTailscaleDirectory) : null;
  const funnel = new FunnelTunnel(server.port);
  const publisher = new GamePublisher({
    tunnel: tailscale
      ? new SelfContainedTunnel({ tailscale, tunnel: funnel, onLoginNeeded: (link) => reporter.loginNeeded(link) })
      : funnel,
    invites: server.invites,
    scheduler: systemScheduler,
    reporter,
  });
  return {
    open: () => publisher.publish(),
    close() {
      publisher.stop();
      tailscale?.stop();
    },
  };
}

const DOORS: Readonly<Record<Access, (options: DoorOptions) => Door>> = {
  local: networkDoor,
  tailscale: tailscaleDoor,
};

export const doorFor = (options: DoorOptions): Door => DOORS[options.settings.access](options);
