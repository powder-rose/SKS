import { resolve, relative, isAbsolute, sep } from 'node:path';
import { parseSiteOrigin } from '../shared/site-origin.ts';

export interface ServerConfig {
  host: string;
  port: number;
  publicDirectory: string;
  dataDirectory: string;
  siteOrigin?: string;
  requestsEnabled: boolean;
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('PORT must be an integer from 1 to 65535');

  const publicDirectory = resolve('dist/client');
  const dataDirectory = resolve(env.DATA_DIR || 'data');
  const dataRelativeToPublic = relative(publicDirectory, dataDirectory);
  if (
    !dataRelativeToPublic ||
    (!dataRelativeToPublic.startsWith(`..${sep}`) &&
      dataRelativeToPublic !== '..' &&
      !isAbsolute(dataRelativeToPublic))
  ) {
    throw new Error('DATA_DIR must be outside the public directory');
  }

  return {
    host: env.HOST || '127.0.0.1',
    port,
    publicDirectory,
    dataDirectory,
    siteOrigin: env.NODE_ENV === 'development' ? undefined : parseSiteOrigin(env.SITE_URL),
    requestsEnabled: env.REQUESTS_ENABLED === 'true',
  };
}
