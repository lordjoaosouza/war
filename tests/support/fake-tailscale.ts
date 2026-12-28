import { mkdirSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import type { TestContext } from 'node:test';
import { temporaryDirectory } from './temporary-directory.ts';

export const LOGIN_LINK = 'https://login.tailscale.com/a/abc123';

const DAEMON = `#!/bin/sh
touch "$0.answering"
exec sleep 30
`;

const clientThat = (login: 'accepts' | 'refuses'): string => `#!/bin/sh
case "$1" in
  status) [ -e "$(dirname "$0")/tailscaled.answering" ] && echo '{"BackendState":"Running"}' ;;
  serve) echo '{}' ;;
  up) printf 'To authenticate, visit:\\n\\n\\t${LOGIN_LINK}\\n' >&2; exit ${login === 'accepts' ? 0 : 1} ;;
esac
`;

export function installFakeTailscale(context: TestContext, login: 'accepts' | 'refuses'): void {
  const directory = join(temporaryDirectory(context), 'bin');
  mkdirSync(directory);
  writeFileSync(join(directory, 'tailscaled'), DAEMON, { mode: 0o755 });
  writeFileSync(join(directory, 'tailscale'), clientThat(login), { mode: 0o755 });
  const { PATH } = process.env;
  process.env.PATH = `${directory}${delimiter}${PATH}`;
  context.after(() => void (process.env.PATH = PATH));
}
