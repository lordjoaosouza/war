import { execFile } from 'node:child_process';

const TIMEOUT_MS = 5000;
const FUNNEL_PORTS = [443, 8443, 10000];
const DEFAULT_HTTPS_PORT = ':443';

interface WebHost {
  readonly Handlers?: Readonly<Record<string, { readonly Proxy?: string }>>;
}

export interface ServeConfig {
  readonly TCP?: Readonly<Record<string, unknown>>;
  readonly AllowFunnel?: Readonly<Record<string, boolean>>;
  readonly Web?: Readonly<Record<string, WebHost>>;
  readonly Foreground?: Readonly<Record<string, ServeConfig>>;
}

const readStatus = (): Promise<string | null> =>
  new Promise((resolve) => {
    execFile('tailscale', ['serve', 'status', '--json'], { timeout: TIMEOUT_MS }, (error, output) =>
      resolve(error ? null : output),
    );
  });

export async function readServeConfig(): Promise<ServeConfig> {
  try {
    return (JSON.parse((await readStatus()) ?? '{}') as ServeConfig | null) ?? {};
  } catch {
    return {};
  }
}

const allSessions = (config: ServeConfig): ServeConfig[] => [config, ...Object.values(config.Foreground ?? {})];

const isLocalAddress = (address: string, port: number): boolean =>
  new RegExp(`^https?://(localhost|127\\.0\\.0\\.1|\\[::1\\]):${port}/?$`).test(address);

function publicHostOf({ Web = {}, AllowFunnel = {} }: ServeConfig, port: number): string | undefined {
  return Object.keys(Web).find((host) => {
    const target = Web[host].Handlers?.['/']?.Proxy;
    return AllowFunnel[host] === true && target !== undefined && isLocalAddress(target, port);
  });
}

export function findPublicAddress(config: ServeConfig, port: number): string | null {
  const host = allSessions(config)
    .map((session) => publicHostOf(session, port))
    .find((found) => found !== undefined);
  if (!host) return null;
  return `https://${host.endsWith(DEFAULT_HTTPS_PORT) ? host.slice(0, -DEFAULT_HTTPS_PORT.length) : host}`;
}

export function findFreeFunnelPort(config: ServeConfig): number | null {
  const portsInUse = new Set(
    allSessions(config).flatMap(({ TCP = {}, Web = {} }) => [
      ...Object.keys(TCP),
      ...Object.keys(Web).map((host) => host.split(':').at(-1)),
    ]),
  );
  return FUNNEL_PORTS.find((port) => !portsInUse.has(String(port))) ?? null;
}
