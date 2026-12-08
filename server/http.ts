import type { IncomingMessage, ServerResponse } from 'node:http';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function sendJson(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(status === 413 ? { Connection: 'close' } : {}),
  });
  response.end(JSON.stringify(body));
}

export function readBody(request: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const declaredLength = Number(request.headers['content-length']);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return Promise.reject(new HttpError(413, 'Размер запроса превышает допустимый лимит.'));
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    function cleanup() {
      request.off('data', data);
      request.off('end', end);
      request.off('error', failed);
      request.off('aborted', aborted);
    }
    function data(chunk: Buffer) {
      size += chunk.length;
      if (size > maxBytes) {
        request.pause();
        cleanup();
        reject(new HttpError(413, 'Размер запроса превышает допустимый лимит.'));
        return;
      }
      chunks.push(chunk);
    }
    function end() {
      cleanup();
      resolve(Buffer.concat(chunks, size));
    }
    function failed(error: Error) {
      cleanup();
      reject(error);
    }
    function aborted() {
      failed(new HttpError(400, 'Загрузка запроса прервана.'));
    }

    request.on('data', data).once('end', end).once('error', failed).once('aborted', aborted);
  });
}

export function setSecurityHeaders(response: ServerResponse) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  );
}
