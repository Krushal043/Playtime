import mongoose from 'mongoose';

// Globally sanitize query filters to block NoSQL `$` operator injection
mongoose.set('sanitizeFilter', true);

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      connectTimeoutMS: 6000,
      socketTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
    };

    cached!.promise = mongoose.connect(MONGODB_URI!, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}

// Graceful shutdown on SIGINT / SIGTERM so in-flight DB sockets close cleanly
declare global {
  // eslint-disable-next-line no-var
  var __raftaarShutdownRegistered: boolean | undefined;
}

if (typeof process !== 'undefined' && typeof process.on === 'function' && !global.__raftaarShutdownRegistered) {
  global.__raftaarShutdownRegistered = true;
  const gracefulClose = async (signal: string) => {
    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    } finally {
      if (signal === 'SIGTERM' || signal === 'SIGINT') {
        process.exit(0);
      }
    }
  };
  process.once('SIGTERM', () => void gracefulClose('SIGTERM'));
  process.once('SIGINT', () => void gracefulClose('SIGINT'));
}

export default connectToDatabase;
