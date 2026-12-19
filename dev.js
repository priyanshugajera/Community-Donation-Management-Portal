import { spawn } from 'node:child_process';
import { existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const installOnly = process.argv.includes('--install-only');

function packageExists(relativePath) {
  return existsSync(path.join(root, relativePath, 'node_modules', 'package.json'));
}

function run(command, args, cwd = root) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });
    child.on('error', reject);
    child.on('close', code => code === 0
      ? resolve()
      : reject(new Error(`${command} ${args.join(' ')} exited with code ${code}`)));
  });
}

async function ensureDependencies() {
  const required = [
    { folder: 'server', check: 'express' },
    { folder: 'client', check: 'vite' }
  ];

  for (const item of required) {
    const marker = path.join(root, item.folder, 'node_modules', item.check, 'package.json');
    if (!existsSync(marker)) {
      console.log(`\n[SETUP] ${item.folder} dependencies are missing. Installing them now...`);
      console.log('[SETUP] npm uses the proxy and registry settings already configured on this PC.');
      await run(npmCommand, [
        'install', '--prefix', item.folder,
        '--no-audit', '--no-fund',
        '--fetch-retries=3',
        '--fetch-retry-mintimeout=10000',
        '--fetch-retry-maxtimeout=60000',
        '--fetch-timeout=120000'
      ]);
    } else {
      console.log(`[OK] ${item.folder} dependencies are installed.`);
    }
  }
}

async function main() {
  try {
    await ensureDependencies();

    const envPath = path.join(root, 'server', '.env');
    const examplePath = path.join(root, 'server', '.env.example');
    if (!existsSync(envPath) && existsSync(examplePath)) {
      copyFileSync(examplePath, envPath);
      console.log('\n[SETUP] Created server/.env from server/.env.example.');
    }

    if (installOnly) {
      console.log('\n[OK] All project dependencies are installed.');
      return;
    }

    console.log('\n[START] Starting the API and React development server...');
    console.log('[INFO] Frontend: http://localhost:5173');
    console.log('[INFO] Backend:  http://localhost:5000/api/health');
    console.log('[INFO] Press Ctrl+C to stop both servers.\n');

    const server = spawn(npmCommand, ['run', 'dev'], {
      cwd: path.join(root, 'server'),
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });
    const client = spawn(npmCommand, ['run', 'dev'], {
      cwd: path.join(root, 'client'),
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });

    let stopping = false;
    const stop = () => {
      if (stopping) return;
      stopping = true;
      for (const child of [server, client]) {
        if (child && !child.killed) child.kill();
      }
    };

    process.on('SIGINT', () => { stop(); process.exit(0); });
    process.on('SIGTERM', () => { stop(); process.exit(0); });

    server.on('error', error => { console.error('[API ERROR]', error.message); stop(); });
    client.on('error', error => { console.error('[WEB ERROR]', error.message); stop(); });
    server.on('close', code => {
      if (!stopping && code !== 0) {
        console.error(`\n[API] Backend stopped with exit code ${code}.`);
        stop();
      }
    });
    client.on('close', code => {
      if (!stopping && code !== 0) {
        console.error(`\n[WEB] Frontend stopped with exit code ${code}.`);
        stop();
      }
    });
  } catch (error) {
    console.error('\n[ERROR]', error.message);
    console.error('\nCheck internet/proxy access, then run install.bat or npm run dev again.');
    process.exitCode = 1;
  }
}

main();
