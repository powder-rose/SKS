import { spawn } from 'node:child_process';

const port = process.env.DEV_API_PORT ?? '3001';
const children = [
  spawn(process.execPath, ['--watch', 'server/index.ts'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: port,
      REQUESTS_ENABLED: process.env.REQUESTS_ENABLED ?? 'true',
    },
  }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, DEV_API_PORT: port },
  }),
];

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
}

for (const child of children) {
  child.once('exit', (code) => {
    if (!stopping) {
      process.exitCode = code ?? 1;
      stop();
    }
  });
  child.once('error', (error) => {
    console.error(error.message);
    process.exitCode = 1;
    stop();
  });
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
