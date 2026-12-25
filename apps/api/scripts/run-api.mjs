import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const mode = process.argv[2];
if (mode !== 'dev' && mode !== 'start') {
  console.error('Expected API launch mode "dev" or "start".');
  process.exit(2);
}

const env = { ...process.env };
if (!env.NODE_EXTRA_CA_CERTS) {
  const localEnvPaths = [resolve('.env.local'), resolve('.env')];
  for (const envPath of localEnvPaths) {
    if (!existsSync(envPath)) continue;
    const line = readFileSync(envPath, 'utf8').split(/\r?\n/).find((entry) => /^\s*NODE_EXTRA_CA_CERTS\s*=/.test(entry));
    const configuredPath = line?.replace(/^\s*NODE_EXTRA_CA_CERTS\s*=\s*/, '').trim().replace(/^['"]|['"]$/g, '');
    if (!configuredPath) continue;
    env.NODE_EXTRA_CA_CERTS = resolve(configuredPath);
    break;
  }
}

if (env.NODE_EXTRA_CA_CERTS && !existsSync(env.NODE_EXTRA_CA_CERTS)) {
  console.error('The configured Node.js trusted CA bundle is unavailable.');
  process.exit(1);
}

const childArgs = mode === 'dev'
  ? [resolve('node_modules/@nestjs/cli/bin/nest.js'), 'start', '--watch']
  : [resolve('dist/main.js')];
const child = spawn(process.execPath, childArgs, { stdio: 'inherit', env });

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('error', () => {
  console.error('The API process could not be started.');
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exitCode = code ?? 1;
});
