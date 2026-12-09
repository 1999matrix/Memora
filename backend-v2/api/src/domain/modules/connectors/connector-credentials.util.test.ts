import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { redactConnectorConfig } from './connector-credentials.util.js';

describe('redactConnectorConfig', () => {
  it('removes secret fields and keeps non-secret config', () => {
    const out = redactConnectorConfig({
      owner: 'acme',
      token: 'ghp_secret',
      connectionString: 'postgres://u:p@localhost/db',
    });
    assert.equal(out.owner, 'acme');
    assert.equal('token' in out, false);
    assert.equal('connectionString' in out, false);
    assert.equal(out.credentialsConfigured, true);
  });
});
