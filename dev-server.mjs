import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3100;
const SEED_TIMEOUT_MS = 15000;
const envLocalPath = path.join(process.cwd(), '.env.local');

let originalEnvContent = null;

/** Read the current .env.local content (if it exists) and save it for later restoration. */
function saveOriginalEnv() {
  try {
    if (fs.existsSync(envLocalPath)) {
      originalEnvContent = fs.readFileSync(envLocalPath, 'utf-8');
      console.log('Saved original .env.local content');
    }
  } catch (err) {
    console.warn('Warning: could not read .env.local:', err.message);
  }
}

/**
 * Write a new .env.local with MONGODB_URI set to the in-memory URI.
 * Preserves any other variables from the original file, but overrides MONGODB_URI.
 */
function writeEnvWithUri(uri) {
  try {
    const lines = originalEnvContent ? originalEnvContent.split('\n') : [];

    // Filter out any existing MONGODB_URI lines
    const filtered = lines.filter(
      (line) => !line.trimStart().startsWith('MONGODB_URI=')
    );

    // Add the in-memory MONGODB_URI
    filtered.push(`MONGODB_URI=${uri}`);

    fs.writeFileSync(envLocalPath, filtered.join('\n'), 'utf-8');
    console.log('Wrote .env.local with in-memory MONGODB_URI');
  } catch (err) {
    console.error('Error writing .env.local:', err.message);
  }
}

/** Restore the original .env.local content. Safe to call multiple times. */
function restoreEnvLocal() {
  try {
    if (originalEnvContent !== null) {
      fs.writeFileSync(envLocalPath, originalEnvContent, 'utf-8');
      console.log('Restored original .env.local');
      originalEnvContent = null;
    } else if (fs.existsSync(envLocalPath)) {
      // If there was no original file, remove the one we created
      fs.unlinkSync(envLocalPath);
      console.log('Removed temporary .env.local');
    }
  } catch (err) {
    console.warn('Warning: could not restore .env.local:', err.message);
  }
}

async function main() {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`In-memory MongoDB started at ${uri}`);

  // Save the original .env.local and write a new one with the in-memory URI
  saveOriginalEnv();
  writeEnvWithUri(uri);

  const env = { ...process.env, WATCHPACK_POLLING: 'true' };
  const child = spawn('npx', ['next', 'dev', '--port', String(PORT)], {
    stdio: 'inherit',
    cwd: process.cwd(),
    env,
    detached: false,
  });

  child.on('error', (err) => {
    console.error('Failed to start Next.js dev server:', err);
    restoreEnvLocal();
  });

  let shuttingDown = false;

  child.on('close', async (code) => {
    if (shuttingDown) return;
    console.log(`Next.js dev server exited with code ${code}`);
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
    console.log('Cleanup complete');
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Keep the parent Node process alive so the child doesn't get orphaned
  setInterval(() => {}, 60000);

  // Wait for the dev server to be ready (allow for webpack first-compile time),
  // then seed the database
  setTimeout(async () => {
    try {
      console.log('Seeding database with demo data...');
      const res = await fetch(`http://localhost:${PORT}/api/seed`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Database seeded successfully:', data.message);
      } else {
        console.error('Seed request failed with status:', res.status);
      }
    } catch (err) {
      console.error('Failed to seed database:', err.message);
    }
    console.log(
      `\nSales Force Manager running at http://localhost:${PORT} (in-memory MongoDB)`
    );
  }, SEED_TIMEOUT_MS);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  restoreEnvLocal();
  process.exit(1);
});
