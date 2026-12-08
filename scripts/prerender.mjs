import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { notFound, routes, render } from '../dist/ssr/entry-server.js';
import { parseSiteOrigin } from '../shared/site-origin.ts';

const output = resolve('dist/client');
const origin = parseSiteOrigin(process.env.SITE_URL);
const template = await readFile(join(output, 'index.html'), 'utf8');

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function metadata(route) {
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const canonical = origin && route !== notFound ? `${origin}${route.path}` : undefined;
  const indexable = origin && route.indexable;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, nofollow'}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="ru_RU">',
    canonical
      ? `<link rel="canonical" href="${escapeHtml(canonical)}">\n<meta property="og:url" content="${escapeHtml(canonical)}">\n<meta property="og:image" content="${escapeHtml(origin)}/images/hero.webp">`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');
}

if (!template.includes('<!--page-meta-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('Prerender template markers are missing');
}

for (const route of [...routes, notFound]) {
  const directory = join(output, route.path.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, 'index.html'),
    template
      .replace('<!--page-meta-->', metadata(route))
      .replace(
        '<div id="root"></div>',
        () => `<div id="root" data-page-path="${escapeHtml(route.path)}">${render(route)}</div>`,
      ),
    'utf8',
  );
}

const sitemap = origin
  ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .filter((route) => route.indexable)
      .map((route) => `  <url><loc>${escapeHtml(origin + route.path)}</loc></url>`)
      .join('\n')}\n</urlset>\n`
  : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n';
await writeFile(join(output, 'sitemap.xml'), sitemap);
await writeFile(
  join(output, 'robots.txt'),
  origin
    ? `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n',
);
console.log(`Prerendered ${routes.length} pages and a 404 page (${origin ?? 'staging, noindex'})`);
