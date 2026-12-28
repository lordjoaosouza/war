import type { PublishingReporter } from '#application/hosting/publishing-reporter.ts';
import type { CliMessages, GameOnThisComputer } from '../i18n/messages/cli-messages.ts';

export const consoleReporter = (messages: CliMessages, game: GameOnThisComputer): PublishingReporter => ({
  connecting: () => console.log(messages.tunnelConnecting),
  opened: ({ reach, address }) =>
    console.log(
      reach === 'internet' ? messages.openToInternet(address, game) : messages.openToNetwork(address, game),
    ),
  blocked: (obstacle) => console.log(messages.tunnelObstacle(obstacle)),
  loginNeeded: (link) => console.log(messages.tunnelLogin(link)),
  authorizationNeeded: (link) => console.log(messages.tunnelAuthorization(link)),
  failed: (failure) => console.log(messages.tunnelFailure(failure)),
  reopening: () => console.log(messages.tunnelReopening),
  gaveUp: () => console.log(messages.tunnelGaveUp),
});
