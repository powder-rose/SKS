import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { createApp } from '../server/app.ts';
import { buildRequestMail, type RequestSubmission } from '../server/request-mail.ts';
import { pages, routes } from '../src/app/routes.ts';
import { company } from '../src/content/company.ts';
import { parseSiteOrigin } from '../shared/site-origin.ts';

let app: ReturnType<typeof createApp>;
let base: string;
let deliveryError: Error | undefined;
const delivered: RequestSubmission[] = [];

before(async () => {
  app = createApp(
    { host: '127.0.0.1', port: 0, publicDirectory: resolve('dist/client') },
    async (request) => {
      if (deliveryError) throw deliveryError;
      delivered.push(request);
    },
  );
  app.server.listen(0, '127.0.0.1');
  await once(app.server, 'listening');
  const address = app.server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not start');
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  assert.equal(await app.shutdown(), true);
  assert.equal(app.server.listening, false);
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

test('company and contact pages show the address and working hours', async () => {
  for (const page of [pages.about, pages.contacts]) {
    const response = await fetch(base + page.path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(company.contactAddress));
    for (const hours of company.workingHours) assert.ok(html.includes(hours));
  }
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

test('a valid drawing request is sent with its attachment before success', async () => {
  const form = submission({ mode: 'drawing' });
  form.append(
    'files',
    new Blob(['%PDF-1.4\nTest document'], { type: 'application/pdf' }),
    'specification.pdf',
  );
  const response = await fetch(base + '/api/requests', { method: 'POST', body: form });
  assert.equal(response.status, 201);
  const { id } = (await response.json()) as { id: string };
  const sent = delivered.find((request) => request.id === id);
  assert.ok(sent);
  const email = buildRequestMail({ from: 'sender@example.com', to: 'intake@example.com' }, sent);
  assert.deepEqual(email.to, { name: '', address: 'intake@example.com' });
  assert.deepEqual(email.replyTo, { name: '', address: 'test@example.com' });
  assert.equal(email.subject, 'Запрос по чертежу — СКС');
  assert.ok(String(email.text).includes(`Номер заявки: ${id}`));
  assert.ok(String(email.text).includes('Согласие на обработку персональных данных: дано'));
  assert.equal(email.attachments?.[0]?.filename, 'specification.pdf');
  assert.deepEqual(email.attachments?.[0]?.content, Buffer.from('%PDF-1.4\nTest document'));
});

test('a mail failure returns an error and lets the visitor retry', async () => {
  const before = delivered.length;
  deliveryError = new Error('SMTP unavailable');
  try {
    const failure = await fetch(base + '/api/requests', { method: 'POST', body: submission() });
    assert.equal(failure.status, 502);
    assert.equal((await failure.json()).id, undefined);
    assert.equal(delivered.length, before);
  } finally {
    deliveryError = undefined;
  }
  const retry = await fetch(base + '/api/requests', { method: 'POST', body: submission() });
  assert.equal(retry.status, 201);
  assert.equal(delivered.length, before + 1);
});

test('invalid submissions are rejected before reaching mail delivery', async () => {
  const before = delivered.length;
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
  assert.equal(delivered.length, before);
});
