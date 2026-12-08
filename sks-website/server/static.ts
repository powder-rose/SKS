import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { routes } from '../src/app/routes.ts';
import { type ServerConfig } from './config.ts';

const mimeTypes: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function sendFile(
  request: IncomingMessage,
  response: ServerResponse,
  file: string,
  status: number,
  cache: string,
) {
  const content = await readFile(file);
  response.writeHead(status, {
    'Content-Type': mimeTypes[extname(file)] || 'application/octet-stream',
    'Content-Length': content.byteLength,
    'Cache-Control': cache,
  });
  response.end(request.method === 'HEAD' ? undefined : content);
}

export async function serveStatic(
  request: IncomingMessage,
  response: ServerResponse,
  url: URL,
  config: ServerConfig,
) {
  const path = url.pathname;
  const canonical = path === '/' || path.endsWith('/') ? path : `${path}/`;
  const page = routes.find((route) => route.path === canonical);
  if (page) {
    if (path !== canonical) {
      response.writeHead(301, { Location: canonical + url.search });
      response.end();
      return;
    }
    await sendFile(
      request,
      response,
      join(config.publicDirectory, page.path.slice(1), 'index.html'),
      200,
      'no-cache',
    );
    return;
  }

  const isAsset =
    /^\/(assets|images)\/[a-zA-Z0-9_.-]+$/.test(path) &&
    !path.endsWith('/.') &&
    !path.endsWith('/..');
  const isPublicFile = ['/robots.txt', '/sitemap.xml', '/favicon.svg', '/manrope-OFL.txt'].includes(
    path,
  );
  if (isAsset || isPublicFile) {
    try {
      await sendFile(
        request,
        response,
        join(config.publicDirectory, path.slice(1)),
        200,
        path.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
      );
      return;
    } catch (error) {
      if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') throw error;
    }
  }
  await sendFile(
    request,
    response,
    join(config.publicDirectory, '404/index.html'),
    404,
    'no-store',
  );
}
