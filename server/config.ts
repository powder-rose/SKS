import { resolve } from 'node:path';
import { parseSiteOrigin } from '../shared/site-origin.ts';

export interface SmtpConfig {
  host: string;
  port: 465 | 587;
  user: string;
  password: string;
  from: string;
  to: string;
}

export interface ServerConfig {
  host: string;
  port: number;
  publicDirectory: string;
  siteOrigin?: string;
  smtp?: SmtpConfig;
}

function readSmtpConfig(env: NodeJS.ProcessEnv): SmtpConfig {
  const host = env.SMTP_HOST?.trim();
  const port = Number(env.SMTP_PORT || 465);
  const user = env.SMTP_USER?.trim();
  const password = env.SMTP_PASSWORD;
  const from = (env.SMTP_FROM || user)?.trim();
  const to = env.SMTP_TO?.trim();
  const address = /^[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i;

  if (!host || !/^[a-z\d][a-z\d.-]*$/i.test(host)) {
    throw new Error('SMTP_HOST must be a hostname without a scheme or port');
  }
  if (port !== 465 && port !== 587) throw new Error('SMTP_PORT must be 465 or 587');
  if (!user || !password) throw new Error('SMTP_USER and SMTP_PASSWORD are required');
  if (!from || !address.test(from) || !to || !address.test(to)) {
    throw new Error('SMTP_FROM and SMTP_TO must each be a single email address');
  }

  return { host, port, user, password, from, to };
}

export function readConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('PORT must be an integer from 1 to 65535');

  return {
    host: env.HOST || '127.0.0.1',
    port,
    publicDirectory: resolve('dist/client'),
    siteOrigin: env.NODE_ENV === 'development' ? undefined : parseSiteOrigin(env.SITE_URL),
    smtp: env.REQUESTS_ENABLED === 'true' ? readSmtpConfig(env) : undefined,
  };
}
