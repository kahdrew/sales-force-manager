import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3100;
const envLocalPath = path.join(process.cwd(), '.env.local');

let originalEnvContent = null;

function saveOriginalEnv() {
  try {
    if (fs.existsSync(envLocalPath)) {
      originalEnvContent = fs.readFileSync(envLocalPath, 'utf-8');
    }
  } catch {}
}

function writeEnvWithUri(uri) {
  const lines = originalEnvContent ? originalEnvContent.split('\n') : [];
  const filtered = lines.filter(l => !l.trimStart().startsWith('MONGODB_URI='));
  filtered.push(`MONGODB_URI=${uri}`);
  fs.writeFileSync(envLocalPath, filtered.join('\n'), 'utf-8');
}

function restoreEnvLocal() {
  try {
    if (originalEnvContent !== null) {
      fs.writeFileSync(envLocalPath, originalEnvContent, 'utf-8');
      originalEnvContent = null;
    } else if (fs.existsSync(envLocalPath)) {
      fs.unlinkSync(envLocalPath);
    }
  } catch {}
}

async function waitForServer(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`http://localhost:${PORT}/api/accounts`);
      if (res.ok) return true;
    } catch {}
    await new Promise(r => setTimeout(r, 1000));
  }
  return false;
}

async function main() {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`MongoDB ready at ${uri}`);

  saveOriginalEnv();
  writeEnvWithUri(uri);

  // Build
  console.log('Building Next.js application...');
  try {
    execSync('npx next build', {
      stdio: 'inherit',
      cwd: process.cwd(),
      env: { ...process.env, MONGODB_URI: uri }
    });
  } catch (e) {
    console.error('Build failed');
    restoreEnvLocal();
    await mongod.stop();
    process.exit(1);
  }

  console.log(`Starting production server on port ${PORT}...`);
  const child = spawn('npx', ['next', 'start', '--port', String(PORT)], {
    stdio: 'inherit',
    cwd: process.cwd(),
    env: { ...process.env, MONGODB_URI: uri },
  });

  child.on('error', (err) => {
    console.error('Server failed:', err);
    restoreEnvLocal();
  });

  let shuttingDown = false;
  child.on('close', async (code) => {
    if (shuttingDown) return;
    restoreEnvLocal();
    await mongod.stop();
    process.exit(code ?? 1);
  });

  async function shutdown() {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('\nShutting down...');
    restoreEnvLocal();
    child.kill('SIGTERM');
    await mongod.stop();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Wait for server to be ready, then seed
  console.log('Waiting for server to be ready...');
  const ready = await waitForServer();
  if (ready) {
    console.log('Server ready. Seeding database...');
    try {
      const res = await fetch(`http://localhost:${PORT}/api/seed`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        console.log('Database seeded:', data.message);
      } else {
        console.error('Seed failed:', res.status);
      }
    } catch (err) {
      console.error('Seed error:', err.message);
    }
    console.log(`\nSales Force Manager running at http://localhost:${PORT}`);
  } else {
    console.error('Server failed to start');
  }

  setInterval(() => {}, 60000);
}

main().catch(err => {
  console.error('Fatal:', err);
  restoreEnvLocal();
  process.exit(1);
});
