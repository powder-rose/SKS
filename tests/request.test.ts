import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialRequest,
  validateRequest,
  validateAttachments,
  MAX_FILE_BYTES,
} from '../shared/request.ts';
import { parseSiteOrigin } from '../shared/site-origin.ts';
import { readConfig } from '../server/config.ts';

test('only the contacts and consent required by each scenario are mandatory', () => {
  assert.deepEqual(
    validateRequest({ ...initialRequest('quote'), email: 'sales@example.com', consent: true }, []),
    {},
  );
  assert.deepEqual(
    validateRequest(
      { ...initialRequest('callback'), phone: '+7 (900) 123-45-67', consent: true },
      [],
    ),
    {},
  );
  assert.equal(
    validateRequest(
      { ...initialRequest('callback'), email: 'sales@example.com', consent: true },
      [],
    ).phone,
    'Укажите телефон.',
  );
  const missing = validateRequest(initialRequest('drawing'), []);
  assert.ok(missing.phone && missing.consent && missing.files);
  assert.ok(
    validateRequest({ ...initialRequest('quote'), phone: '123', email: 'mail@', consent: true }, [])
      .email,
  );
});

test('attachment count, individual size, total size and allowed formats are constrained', () => {
  assert.equal(validateAttachments([{ name: 'drawing.DWG', size: MAX_FILE_BYTES }]), undefined);
  assert.ok(
    validateAttachments(Array.from({ length: 6 }, () => ({ name: 'drawing.pdf', size: 1 }))),
  );
  assert.ok(validateAttachments([{ name: 'drawing.pdf', size: MAX_FILE_BYTES + 1 }]));
  assert.ok(
    validateAttachments(
      Array.from({ length: 3 }, () => ({ name: 'drawing.pdf', size: MAX_FILE_BYTES })),
    ),
  );
  assert.ok(validateAttachments([{ name: 'drawing.exe', size: 1 }]));
  assert.ok(validateAttachments([{ name: 'drawing.pdf', size: 0 }]));
});

test('canonical origin accepts only a configured HTTPS origin', () => {
  assert.equal(parseSiteOrigin(''), undefined);
  assert.equal(parseSiteOrigin('https://example.com/'), 'https://example.com');
  assert.throws(() => parseSiteOrigin('http://example.com'));
  assert.throws(() => parseSiteOrigin('https://example.com/path'));
});

test('production data is private and request intake is opt-in', () => {
  assert.equal(readConfig({}).requestsEnabled, false);
  assert.throws(() => readConfig({ DATA_DIR: 'dist/client/uploads' }));
});
