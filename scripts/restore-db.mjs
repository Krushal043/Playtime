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

function resolveBackupFile(argPath) {
  if (argPath) return path.resolve(process.cwd(), argPath);
  const backupDir = path.resolve(process.cwd(), 'backups');
  if (!fs.existsSync(backupDir)) return '';
  const files = fs
    .readdirSync(backupDir)
    .filter((f) => f.startsWith('backup-') && f.endsWith('.json'))
    .sort()
    .reverse();
  return files[0] ? path.join(backupDir, files[0]) : '';
}

async function runRestore() {
  const uri = loadEnvUri();
  if (!uri) {
    console.error('MONGODB_URI is not set in environment or .env');
    process.exit(1);
  }

  const backupFile = resolveBackupFile(process.argv[2]);
  if (!backupFile || !fs.existsSync(backupFile)) {
    console.error('No backup file found. Pass a path: npm run restore -- backups/backup-....json');
    process.exit(1);
  }

  const snapshot = JSON.parse(fs.readFileSync(backupFile, 'utf8'));
  if (!snapshot?.collections || typeof snapshot.collections !== 'object') {
    console.error('Invalid backup file format.');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB connection db handle unavailable');
  }

  for (const [name, docs] of Object.entries(snapshot.collections)) {
    if (!Array.isArray(docs) || docs.length === 0) continue;
    const ops = docs.map((doc) => ({
      replaceOne: {
        filter: { _id: doc._id },
        replacement: doc,
        upsert: true,
      },
    }));
    await db.collection(name).bulkWrite(ops, { ordered: false });
    console.log(`Restored ${docs.length} docs into ${name}`);
  }

  console.log(`Restore completed from: ${backupFile}`);
  await mongoose.disconnect();
}

runRestore().catch((err) => {
  console.error('Restore failed:', err);
  process.exit(1);
});
