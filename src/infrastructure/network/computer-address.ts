import { createSocket } from 'node:dgram';
import { networkInterfaces } from 'node:os';
import { chooseAddress, type NetworkCard } from './choose-address.ts';
import { isVirtualMachine, isWiredToAnotherSystem } from './isolation.ts';

const DISTANT_ADDRESS = '192.0.2.1';
const DISCARD_PORT = 9;

const findOutgoingAddress = (): Promise<string | null> =>
  new Promise((resolve) => {
    const socket = createSocket('udp4');
    const finish = (address: string | null): void => {
      socket.close();
      resolve(address);
    };
    socket.once('error', () => finish(null));
    socket.once('connect', () => finish(socket.address().address));
    socket.connect(DISCARD_PORT, DISTANT_ADDRESS);
  });

const readCards = (): NetworkCard[] =>
  Object.entries(networkInterfaces()).flatMap(([name, addresses = []]) =>
    addresses
      .filter(({ family, internal }) => family === 'IPv4' && !internal)
      .map(({ address }) => ({ name, address })),
  );

export async function findComputerAddress(): Promise<string | null> {
  if (isVirtualMachine()) return null;
  const cards = readCards().filter(({ name }) => !isWiredToAnotherSystem(name));
  return chooseAddress(cards, await findOutgoingAddress());
}
