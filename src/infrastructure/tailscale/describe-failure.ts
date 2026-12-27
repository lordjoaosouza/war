import type { TunnelFailure } from '#application/ports/tunnel.ts';

const PERMISSION_DENIED = /denied|operator|sudo|permission/i;
const MENTIONS_HTTPS = /https|cert/i;
const MENTIONS_DISABLED_FEATURE = /enable|disabled/i;

export function describeFailure(output: string): TunnelFailure {
  if (PERMISSION_DENIED.test(output)) return { kind: 'permissionDenied', output };
  if (MENTIONS_HTTPS.test(output) && MENTIONS_DISABLED_FEATURE.test(output)) return { kind: 'httpsDisabled', output };
  return { kind: 'unknown', output };
}
