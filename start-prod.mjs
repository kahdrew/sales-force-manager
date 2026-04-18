import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'node:child_process';

const PORT = 3100;

async function main() {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`MongoDB: ${uri}`);

  // Start production server
  const child = spawn('npx', ['next', 'start', '--port', String(PORT)], {
    stdio: 'inherit',
    cwd: process.cwd(),
    env: { ...process.env, MONGODB_URI: uri },
  });

  // Wait for server to be ready
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 1000));
    try {
      const res = await fetch(`http://localhost:${PORT}/api/accounts`);
      if (res.ok) {
        console.log('Server ready, seeding...');
        const seedRes = await fetch(`http://localhost:${PORT}/api/seed`, { method: 'POST' });
        if (seedRes.ok) {
          const data = await seedRes.json();
          console.log('Seeded:', data.message);
        }
        console.log(`\nRunning at http://localhost:${PORT}`);
        break;
      }
    } catch {}
  }

  child.on('close', async (code) => {
    await mongod.stop();
    process.exit(code ?? 1);
  });

  process.on('SIGINT', async () => {
    child.kill('SIGTERM');
    await mongod.stop();
    process.exit(0);
  });
  process.on('SIGTERM', async () => {
    child.kill('SIGTERM');
    await mongod.stop();
    process.exit(0);
  });
}

main().catch(err => { console.error(err); process.exit(1); });
