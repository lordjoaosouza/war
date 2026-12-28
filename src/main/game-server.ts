import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { InviteWatch } from '#application/hosting/invite-watch.ts';
import type { RoomRepository } from '#application/ports/room-repository.ts';
import { Room } from '#application/room/room.ts';
import { GameRequestHandler } from '#infrastructure/http/game-request-handler.ts';
import { StaticSite } from '#infrastructure/http/static-site.ts';
import { FileRoomRepository } from '#infrastructure/persistence/file-room-repository.ts';
import { secureIdentities } from '#infrastructure/system/secure-identities.ts';
import { secureRandom } from '#infrastructure/system/secure-random.ts';
import { systemClock } from '#infrastructure/system/system-clock.ts';
import { systemScheduler } from '#infrastructure/system/system-scheduler.ts';
import { RoomGateway } from '#infrastructure/websocket/room-gateway.ts';
import { linkPreview } from '#presentation/sharing/link-preview.ts';
import { inviteServiceFor } from './invite-service.ts';
import type { GameServerSettings } from './settings.ts';

const REVIEW_INTERVAL_MS = 1000;
const INVITE_CHECK_INTERVAL_MS = 15_000;
const CLOSING_GRACE_MS = 300;

export interface GameServer {
  readonly address: string;
  readonly port: number;
  readonly room: Room;
  readonly invites: InviteWatch;
  close(): Promise<void>;
}

const services = {
  clock: systemClock,
  scheduler: systemScheduler,
  random: secureRandom,
  identities: secureIdentities,
};

const startingFresh = (repository: RoomRepository): RoomRepository => ({
  load: () => null,
  save: (snapshot) => repository.save(snapshot),
});

function reviewRoom(room: Room): void {
  try {
    room.review();
  } catch (error) {
    console.error('Could not review the room:', error);
  }
}

const portOf = (server: Server): number => (server.address() as AddressInfo).port;

const listen = (server: Server, { port, host }: GameServerSettings): Promise<void> =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });

const closeGracefully = (server: Server, gateway: RoomGateway): Promise<void> =>
  new Promise((resolve) => {
    gateway.close();
    server.close(() => resolve());
    systemScheduler.after(CLOSING_GRACE_MS, () => {
      gateway.terminate();
      server.closeAllConnections();
    });
  });

export async function startGameServer(settings: GameServerSettings): Promise<GameServer> {
  const site = new StaticSite(settings.screensDirectory);
  const repository = new FileRoomRepository(settings.roomFile);
  const room = new Room(services, settings.startsFresh ? startingFresh(repository) : repository);
  const requests = new GameRequestHandler({
    site,
    inviteAddress: () => room.invite.address,
    previewTags: (path, origin) => linkPreview(path, settings.publicAddress ?? origin),
  });
  const server = createServer(requests.listener);
  await listen(server, settings);
  const port = portOf(server);
  const { invites, onVisit } = inviteServiceFor(settings, port, room);
  const gateway = new RoomGateway({ room, clock: systemClock, edition: site.edition, onVisit });
  gateway.attachTo(server);
  await invites.check();
  const timers = [
    setInterval(() => reviewRoom(room), REVIEW_INTERVAL_MS),
    setInterval(() => void invites.check(), INVITE_CHECK_INTERVAL_MS),
  ];
  return {
    address: `http://localhost:${port}`,
    port,
    room,
    invites,
    async close() {
      timers.forEach(clearInterval);
      repository.save(room.snapshot());
      repository.flush();
      await closeGracefully(server, gateway);
    },
  };
}
