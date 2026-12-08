import { createServer } from 'node:http';
import type { ServerConfig } from './config.ts';
import { HttpError, sendJson, setSecurityHeaders } from './http.ts';
import { createRequestMailer, type DeliverRequest } from './request-mail.ts';
import { handleRequestSubmission } from './requests.ts';
import { serveStatic } from './static.ts';

export function createApp(
  config: ServerConfig,
  deliverRequest: DeliverRequest | undefined = config.smtp && createRequestMailer(config.smtp),
) {
  let activeSubmissions = 0;
  let stopping = false;

  const server = createServer(
    { requestTimeout: 45_000, headersTimeout: 15_000, keepAliveTimeout: 5_000 },
    async (request, response) => {
      setSecurityHeaders(response);
      try {
        const url = new URL(request.url || '/', 'http://localhost');
        if (url.pathname === '/health' && request.method === 'GET') {
          sendJson(response, stopping ? 503 : 200, { ok: !stopping });
          return;
        }
        if (stopping) throw new HttpError(503, 'Сервис временно недоступен.');
        if (url.pathname === '/api/requests') {
          if (request.method !== 'POST') {
            response.setHeader('Allow', 'POST');
            throw new HttpError(405, 'Метод не поддерживается.');
          }
          if (activeSubmissions >= 4)
            throw new HttpError(503, 'Сервис занят. Повторите отправку позже.');
          activeSubmissions++;
          try {
            await handleRequestSubmission(request, response, config, deliverRequest);
          } finally {
            activeSubmissions--;
          }
          return;
        }
        if (url.pathname.startsWith('/api/')) throw new HttpError(404, 'Не найдено.');
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.setHeader('Allow', 'GET, HEAD');
          throw new HttpError(405, 'Метод не поддерживается.');
        }
        await serveStatic(request, response, url, config);
      } catch (error) {
        if (response.destroyed || response.headersSent) return;
        if (error instanceof HttpError) {
          sendJson(response, error.status, { message: error.message });
        } else {
          console.error('Request processing failed');
          sendJson(response, 500, { message: 'Внутренняя ошибка сервера.' });
        }
      }
    },
  );

  function shutdown(timeoutMs = 25_000): Promise<boolean> {
    stopping = true;
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        server.closeAllConnections();
        resolve(false);
      }, timeoutMs);
      timeout.unref();
      server.close(() => {
        clearTimeout(timeout);
        resolve(true);
      });
      server.closeIdleConnections();
    });
  }

  return { server, shutdown };
}
