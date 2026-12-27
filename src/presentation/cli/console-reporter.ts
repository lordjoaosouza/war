import type { PublishingReporter } from '#application/hosting/publishing-reporter.ts';
import type { CliMessages, GameAddresses } from '../i18n/messages/cli-messages.ts';

export const addressesAt = (base: string, playersPath = ''): GameAddresses => ({
  players: `${base}${playersPath}`,
  board: `${base}/board`,
});

export const consoleReporter = (messages: CliMessages, localAddress: string): PublishingReporter => ({
  published: (address) => console.log(messages.publicAddresses(addressesAt(address), addressesAt(localAddress).board)),
  blocked: (obstacle) => console.log(messages.tunnelObstacle(obstacle)),
  authorizationNeeded: (link) => console.log(messages.tunnelAuthorization(link)),
  failed: (failure) => console.log(messages.tunnelFailure(failure)),
  reopening: () => console.log(messages.tunnelReopening),
  gaveUp: () => console.log(messages.tunnelGaveUp),
});
