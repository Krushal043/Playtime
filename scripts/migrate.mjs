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

const MIGRATIONS = [
  {
    version: '001_initial_indexes',
    description: 'Create core indexes on orders, products, coupons, customers, and reviews',
    async up(db) {
      await db.collection('orders').createIndex({ createdAt: -1 });
      await db.collection('orders').createIndex({ fulfillmentStatus: 1, createdAt: -1 });
      await db.collection('products').createIndex({ sortOrder: 1, createdAt: -1 });
      await db.collection('coupons').createIndex({ code: 1, isActive: 1 });
      await db.collection('customers').createIndex({ lastLoginAt: -1 });
    },
  },
  {
    version: '002_default_product_stock',
    description: 'Backfill default stockCount=100 on products missing stockCount',
    async up(db) {
      await db
        .collection('products')
        .updateMany({ stockCount: { $exists: false } }, { $set: { stockCount: 100 } });
    },
  },
  {
    version: '003_default_video_slot',
    description: 'Backfill default videoSlot=6 on products missing videoSlot',
    async up(db) {
      await db
        .collection('products')
        .updateMany({ videoSlot: { $exists: false } }, { $set: { videoSlot: 6 } });
    },
  },
];

async function runMigrations() {
  const uri = loadEnvUri();
  if (!uri) {
    console.error('MONGODB_URI is not set in environment or .env');
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB db handle unavailable');

  const appliedDocs = await db.collection('migrations').find({}).toArray();
  const applied = new Set(appliedDocs.map((d) => d.version));

  let ran = 0;
  for (const mig of MIGRATIONS) {
    if (applied.has(mig.version)) {
      console.log(`[SKIP] ${mig.version} (already applied)`);
      continue;
    }
    console.log(`[RUN]  ${mig.version} — ${mig.description}`);
    await mig.up(db);
    await db.collection('migrations').insertOne({
      version: mig.version,
      description: mig.description,
      appliedAt: new Date(),
    });
    ran += 1;
  }

  console.log(`Migrations complete. Applied ${ran} new migration(s).`);
  await mongoose.disconnect();
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
