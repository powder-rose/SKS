import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createApp } from './app.ts';
import { readConfig } from './config.ts';

const config = readConfig();
if (process.env.NODE_ENV !== 'development')
  await access(join(config.publicDirectory, 'index.html'));
if (config.requestsEnabled) await mkdir(config.dataDirectory, { recursive: true, mode: 0o700 });

const { server, shutdown } = createApp(config);
let terminating = false;

async function stop(signal: NodeJS.Signals) {
  if (terminating) return;
  terminating = true;
  console.log(`Received ${signal}; draining HTTP connections`);
  const graceful = await shutdown();
  process.exitCode = graceful ? 0 : 1;
  console.log(graceful ? 'Server stopped gracefully' : 'Shutdown deadline exceeded');
}

process.once('SIGTERM', () => void stop('SIGTERM'));
process.once('SIGINT', () => void stop('SIGINT'));
server.listen(config.port, config.host, () =>
  console.log(`SKS server listening on ${config.host}:${config.port}`),
);
