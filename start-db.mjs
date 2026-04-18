import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'node:fs';
import path from 'node:path';

const envLocalPath = path.join(process.cwd(), '.env.local');

let originalEnvContent = null;
let mongod = null;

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

async function shutdown() {
  console.log('\nShutting down...');
  restoreEnvLocal();
  if (mongod) {
    await mongod.stop();
    console.log('MongoMemoryServer stopped');
  }
  console.log('Cleanup complete');
  process.exit(0);
}

async function main() {
  console.log('Starting in-memory MongoDB...');
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`In-memory MongoDB started at ${uri}`);

  // Save the original .env.local and write a new one with the in-memory URI
  saveOriginalEnv();
  writeEnvWithUri(uri);

  // Print the URI to stdout for easy reference
  console.log(`\nMONGODB_URI=${uri}`);
  console.log('\nDatabase is ready. Run "npm run dev" in another terminal.');
  console.log('Press Ctrl+C to stop the database and restore .env.local.\n');

  // Keep the process alive until SIGINT/SIGTERM
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  // Prevent the event loop from exiting
  setInterval(() => {}, 60000);
}

main().catch(async (err) => {
  console.error('Fatal error:', err);
  restoreEnvLocal();
  if (mongod) {
    await mongod.stop();
  }
  process.exit(1);
});
