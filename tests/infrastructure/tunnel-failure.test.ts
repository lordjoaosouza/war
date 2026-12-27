import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeFailure } from '#infrastructure/tailscale/describe-failure.ts';

test('recognizes the failures that have a known solution', () => {
  assert.equal(describeFailure('Access denied: serve config denied').kind, 'permissionDenied');
  assert.equal(describeFailure('HTTPS certificates are not enabled, enable them first').kind, 'httpsDisabled');
  assert.deepEqual(describeFailure('unexpected state'), { kind: 'unknown', output: 'unexpected state' });
});
