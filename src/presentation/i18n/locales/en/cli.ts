import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';
import type { CliMessages } from '../../messages/cli-messages.ts';

const lines = (...text: string[]): string => text.join('\n');

const OBSTACLES: Readonly<Record<TunnelObstacle, string>> = {
  notInstalled: lines(
    'Tailscale is not installed on this computer. Install it from https://tailscale.com/download and run this again.',
    'Meanwhile, the game works only on this computer.',
  ),
  disconnected: lines(
    'Tailscale is installed but disconnected. Connect with: sudo tailscale up',
    'Meanwhile, the game works only on this computer.',
  ),
  noFreePort: lines(
    'The three public Funnel ports (443, 8443 and 10000) are already used by other services.',
    'See which ones with: tailscale serve status',
  ),
};

const FAILURES: Readonly<Record<TunnelFailure['kind'], (output: string) => string>> = {
  permissionDenied: () =>
    lines(
      'Tailscale only lets the administrator open the Funnel. Allow your user once:',
      '',
      '  sudo tailscale set --operator=$USER',
      '',
      'Then run again: npm run play',
    ),
  httpsDisabled: (output) =>
    lines('The Funnel needs HTTPS enabled in your tailnet: https://login.tailscale.com/admin/dns', '', output),
  unknown: (output) => lines('The Funnel did not open. Tailscale said:', '', output || '(nothing)'),
};

export const cli: CliMessages = {
  buildingScreens: 'Building the screens...',
  shuttingDown: 'Shutting down.',
  serverReady: (address) => `Server ready at ${address}`,
  matchResumed: (round) => `Match resumed at round ${round}. To start over, use --new.`,
  portInUse: (port, alternative) =>
    lines(
      `Port ${port} is already in use. War may be open in another window.`,
      `To use another port: PORT=${alternative} npm run play`,
    ),
  localAddresses: ({ players, board }) =>
    lines('', `  Players  ${players}`, `  Board    ${board}`, '', 'Ctrl+C closes the game.', ''),
  publicAddresses: ({ players, board }, localBoard) =>
    lines(
      '',
      'War is open to everyone.',
      '',
      `  Players  ${players}`,
      `  Board    ${board}`,
      `           on this computer: ${localBoard}`,
      '',
      'The first time, the address may take a few minutes to work outside your network.',
      'Keep this window open during the match. Ctrl+C closes the game and the link.',
      '',
    ),
  noPublicLink: (command) => `No public link. To open one with Tailscale: ${command}`,
  publicLink: (address) => `Invite: ${address}`,
  tunnelObstacle: (obstacle) => lines('', OBSTACLES[obstacle], ''),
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
