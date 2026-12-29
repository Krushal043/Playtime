import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

function loadEnvUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    const match = raw.match(/^MONGODB_URI=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

const MAX_BACKUPS_TO_KEEP = 14;

async function runBackup() {
  const uri = loadEnvUri();
  if (!uri) {
    console.error('MONGODB_URI is not set in environment or .env');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB connection db handle unavailable');
  }

  const collections = await db.listCollections().toArray();
  const snapshot = {
    createdAt: new Date().toISOString(),
    collections: {},
  };

  for (const col of collections) {
    const name = col.name;
    if (name.startsWith('system.')) continue;
    const docs = await db.collection(name).find({}).toArray();
    snapshot.collections[name] = docs;
  }

  const backupDir = path.resolve(process.cwd(), 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outFile = path.join(backupDir, `backup-${stamp}.json`);
  fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2), 'utf8');

  // Auto-prune old backups beyond MAX_BACKUPS_TO_KEEP
  const files = fs
    .readdirSync(backupDir)
    .filter((f) => f.startsWith('backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  for (const oldFile of files.slice(MAX_BACKUPS_TO_KEEP)) {
    fs.unlinkSync(path.join(backupDir, oldFile));
  }

  const counts = Object.entries(snapshot.collections)
    .map(([k, v]) => `${k}:${v.length}`)
    .join(', ');
  console.log(`Backup saved: ${outFile} (${counts})`);

  await mongoose.disconnect();
}

runBackup().catch((err) => {
  console.error('Backup failed:', err);
  process.exit(1);
});
