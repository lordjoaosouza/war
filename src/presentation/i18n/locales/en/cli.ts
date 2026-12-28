import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';
import type { CliMessages } from '../../messages/cli-messages.ts';

const lines = (...text: string[]): string => text.join('\n');

const ONLY_THIS_COMPUTER = 'Meanwhile, only this computer can open the game. To play on the same Wi-Fi, run it without --tailscale.';

const OBSTACLES: Readonly<Record<TunnelObstacle, string>> = {
  notInstalled: lines(
    'Tailscale is not installed on this computer. Install it from https://tailscale.com/download and run this again.',
    ONLY_THIS_COMPUTER,
  ),
  disconnected: lines(
    'Tailscale is installed but disconnected. Connect with: sudo tailscale up',
    ONLY_THIS_COMPUTER,
  ),
  loginFailed: lines('Could not log in to your Tailscale account. Run the game again.', ONLY_THIS_COMPUTER),
  noFreePort: lines(
    'The three public Funnel ports (443, 8443 and 10000) are already used by other services.',
    'See which ones with: tailscale serve status',
    ONLY_THIS_COMPUTER,
  ),
};

const FAILURES: Readonly<Record<TunnelFailure['kind'], (output: string) => string>> = {
  permissionDenied: () =>
    lines(
      'Tailscale only lets the administrator open the Funnel. Allow your user once:',
      '',
      '  sudo tailscale set --operator=$USER',
      '',
      'Then run the game again.',
    ),
  httpsDisabled: (output) =>
    lines('The Funnel needs HTTPS enabled in your tailnet: https://login.tailscale.com/admin/dns', '', output),
  unknown: (output) => lines('The Funnel did not open. Tailscale said:', '', output || '(nothing)'),
};

const addressHelp = (address: string | null, port: number): string =>
  address
    ? `The phone cannot open it? Allow port ${port} in the firewall. On Ubuntu: sudo ufw allow ${port}/tcp`
    : lines(
        'The QR code shows up when you open the board with the IP of this computer instead of localhost.',
        'To see the IP: hostname -I (Linux), ipconfig getifaddr en0 (Mac) or ipconfig (Windows)',
      );

export const cli: CliMessages = {
  usage: lines(
    'Options of the game:',
    '',
    '  --local      plays on the same Wi-Fi, without a public link. This is what happens with no option',
    '  --tailscale  opens a public link, to play with people who are far away',
    '  --new        discards the saved match and opens an empty room',
  ),
  unknownOptions: (options) => lines(`Unknown: ${options.join(' ')}`, ''),
  buildingScreens: 'Building the screens...',
  shuttingDown: 'Shutting down.',
  serverReady: (address) => `Server ready at ${address}`,
  matchResumed: (round) => `Match resumed at round ${round}. To start over, use --new.`,
  portInUse: (port, alternative) =>
    lines(
      `Port ${port} is already in use. War may be open in another window.`,
      `To use another port: PORT=${alternative} npm run play`,
    ),
  openToNetwork: (address, game) =>
    lines(
      '',
      'War is open to everyone on the same Wi-Fi.',
      '',
      `  Board    ${game.address}/board`,
      `  Players  ${address ?? `http://IP-OF-THIS-COMPUTER:${game.port}`}`,
      '',
      addressHelp(address, game.port),
      'To invite people who are far away, add --tailscale to the command.',
      'Keep this window open during the match. Ctrl+C closes the game.',
      '',
    ),
  openToInternet: (address, game) =>
    lines(
      '',
      'War is open to everyone.',
      '',
      `  Board    ${address}/board`,
      `           on this computer: ${game.address}/board`,
      `  Players  ${address}`,
      '',
      'The first time, the address may take a few minutes to work outside your network.',
      'Keep this window open during the match. Ctrl+C closes the game.',
      '',
    ),
  tunnelConnecting: 'Connecting to Tailscale...',
  tunnelObstacle: (obstacle) => lines('', OBSTACLES[obstacle], ''),
  tunnelLogin: (link) =>
    lines(
      '',
      'The game still has to be connected to your Tailscale account.',
      `Open this link and log in: ${link}`,
      'The game continues by itself as soon as you do.',
      '',
    ),
  tunnelAuthorization: (link) =>
    lines(
      '',
      'The Funnel is not enabled in your Tailscale account yet.',
      `Open this link, enable it and come back: ${link}`,
      'The game continues by itself as soon as it is enabled.',
      '',
    ),
  tunnelFailure: ({ kind, output }) => lines('', FAILURES[kind](output), ''),
  tunnelReopening: 'The public link dropped. Reopening...',
  tunnelGaveUp: lines('', 'The Funnel dropped several times in a row. Check your internet connection and run it again.', ''),
  botDisconnected: (name) => `${name}: connection closed`,
  serverUnreachable: (address, reason) => `Could not reach ${address}: ${reason}`,
};
