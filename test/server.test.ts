import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { hash, verify } from '../src/server.js';

test('hash + verify round-trips', async () => {
  // Use cost 4 in tests so it stays fast.
  const h = await hash('correct horse battery staple', 4);
  assert.match(h, /^\$2[aby]\$/);
  assert.equal(await verify('correct horse battery staple', h), true);
});

test('verify returns false for wrong password', async () => {
  const h = await hash('s3cret', 4);
  assert.equal(await verify('not-it', h), false);
});

test('hash with different cost produces different output', async () => {
  const a = await hash('pw', 4);
  const b = await hash('pw', 4);
  assert.notEqual(a, b); // salts make hashes unique
});

test('verify still works across cost factors', async () => {
  const a = await hash('pw', 4);
  const b = await hash('pw', 6);
  assert.equal(await verify('pw', a), true);
  assert.equal(await verify('pw', b), true);
});

test('rejects out-of-range cost', async () => {
  await assert.rejects(() => hash('pw', 2));
  await assert.rejects(() => hash('pw', 20));
});

test('verify is constant-time-style — false on malformed hash', async () => {
  // bcryptjs returns false rather than throw on unrecognized prefixes.
  const r = await verify('pw', 'not a bcrypt hash');
  assert.equal(r, false);
});
