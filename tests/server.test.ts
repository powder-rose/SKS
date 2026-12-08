import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createApp } from '../server/app.ts';
import { routes } from '../src/app/routes.ts';
import { parseSiteOrigin } from '../shared/site-origin.ts';

let directory: string;
let app: ReturnType<typeof createApp>;
let base: string;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'sks-test-'));
  app = createApp({
    host: '127.0.0.1',
    port: 0,
    publicDirectory: resolve('dist/client'),
    dataDirectory: directory,
    requestsEnabled: true,
  });
  app.server.listen(0, '127.0.0.1');
  await once(app.server, 'listening');
  const address = app.server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not start');
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  assert.equal(await app.shutdown(), true);
  assert.equal(app.server.listening, false);
  await rm(directory, { recursive: true, force: true });
});

test('public pages contain prerendered content, unique metadata and canonical routes', async () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const origin = parseSiteOrigin(process.env.SITE_URL);
  for (const page of routes) {
    const response = await fetch(base + page.path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /<h1[ >]/);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
    assert.ok(html.includes('<title>'));
    assert.match(html, /<meta name="description" content="/);
    assert.ok(
      html.includes(
        `<meta name="robots" content="${origin && page.indexable ? 'index, follow' : 'noindex, nofollow'}">`,
      ),
    );
    if (origin) assert.ok(html.includes(`<link rel="canonical" href="${origin}${page.path}">`));
    else assert.ok(!html.includes('rel="canonical"'));
    titles.add(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '');
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '');
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
  const sitemap = await (await fetch(base + '/sitemap.xml')).text();
  const robots = await (await fetch(base + '/robots.txt')).text();
  if (origin) {
    for (const page of routes) {
      assert.equal(sitemap.includes(`<loc>${origin}${page.path}</loc>`), page.indexable);
    }
    assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  } else {
    assert.ok(!sitemap.includes('<loc>'));
    assert.equal(robots, 'User-agent: *\nDisallow: /\n');
  }
  const redirect = await fetch(base + '/produktsiya?utm_source=test', { redirect: 'manual' });
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get('location'), '/produktsiya/?utm_source=test');
  const missing = await fetch(base + '/missing/');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /noindex/);
  assert.equal((await fetch(base + '/health')).status, 200);
});

test('logo links return to the site root from page and index URLs', async () => {
  for (const page of routes) {
    const response = await fetch(base + page.path);
    const html = await response.text();
    assert.ok(html.includes(`data-page-path="${page.path}"`));

    const index = await fetch(`${response.url}index.html`);
    assert.equal(index.status, 200);
    assert.equal(await index.text(), html);

    const logos = [...html.matchAll(/href="([^"]+)" aria-label="СКС — главная"/g)];
    assert.ok(logos.length > 0);
    for (const [, href] of logos) {
      assert.equal(new URL(href!, response.url).pathname, '/');
      assert.equal(new URL(href!, index.url).pathname, '/');
      assert.equal(new URL(href!, `${base}/preview${page.path}`).pathname, '/preview/');
    }
  }
});

function submission(values: Record<string, string> = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    mode: 'quote',
    name: 'Test',
    email: 'test@example.com',
    consent: 'true',
    ...values,
  }))
    form.set(key, value);
  return form;
}

test('the server stores a valid request and attachment before acknowledging success', async () => {
  const form = submission({ mode: 'drawing' });
  form.append(
    'files',
    new Blob(['%PDF-1.4\nTest document'], { type: 'application/pdf' }),
    'specification.pdf',
  );
  const response = await fetch(base + '/api/requests', { method: 'POST', body: form });
  assert.equal(response.status, 201);
  const { id } = (await response.json()) as { id: string };
  const inbox = join(directory, 'requests', id);
  const record = JSON.parse(await readFile(join(inbox, 'request.json'), 'utf8'));
  assert.equal(record.email, 'test@example.com');
  assert.equal(record.consent, true);
  assert.equal(record.attachments[0].originalName, 'specification.pdf');
  assert.equal(
    await readFile(join(inbox, record.attachments[0].storedName), 'utf8'),
    '%PDF-1.4\nTest document',
  );
  assert.equal((await fetch(base + `/data/requests/${id}/request.json`)).status, 404);
});

test('invalid submissions are rejected without writing new records', async () => {
  const before = await readdir(join(directory, 'requests'));
  const consent = await fetch(base + '/api/requests', {
    method: 'POST',
    body: submission({ consent: 'false' }),
  });
  assert.equal(consent.status, 422);
  const missingDrawing = await fetch(base + '/api/requests', {
    method: 'POST',
    body: submission({ mode: 'drawing' }),
  });
  assert.equal(missingDrawing.status, 422);
  const wrongFormat = submission();
  wrongFormat.append('files', new Blob(['not a PDF']), 'specification.pdf');
  assert.equal(
    (await fetch(base + '/api/requests', { method: 'POST', body: wrongFormat })).status,
    422,
  );
  const unsupported = await fetch(base + '/api/requests', { method: 'POST', body: 'invalid' });
  assert.equal(unsupported.status, 415);
  assert.equal((await fetch(base + '/api/requests')).status, 405);
  assert.deepEqual(await readdir(join(directory, 'requests')), before);
});
