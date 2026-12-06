import dns from "node:dns";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__mongooseCache) {
  globalThis.__mongooseCache = cached;
}

/**
 * Checks whether a MongoDB connection URI is configured in the environment.
 */
export function isDatabaseConfigured(): boolean {
  const uri = process.env.MONGODB_URI;
  return Boolean(uri && uri.trim().length > 0 && !uri.includes("username:password@cluster"));
}

/**
 * Resolves Atlas SRV records reliably on Windows/ISP networks where the default
 * local DNS stub refuses `_mongodb._tcp` SRV queries (`querySrv ECONNREFUSED`).
 */
async function ensureSrvDnsResolvable(uri: string): Promise<void> {
  if (!uri.startsWith("mongodb+srv://")) {
    return;
  }

  const hostMatch = uri.match(/^mongodb\+srv:\/\/(?:[^@/]+@)?([^/?]+)/i);
  const host = hostMatch?.[1];
  if (!host) {
    return;
  }

  const srvName = `_mongodb._tcp.${host}`;
  try {
    await dns.promises.resolveSrv(srvName);
  } catch {
    // Fallback to public resolvers for Node's c-ares SRV lookups
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    try {
      await dns.promises.resolveSrv(srvName);
    } catch {
      // Let mongoose.connect surface the underlying connection error
    }
  }
}

/**
 * Connects to MongoDB using a serverless-safe cached connection singleton
 * with tuned pooling, IPv4 preference, and SRV DNS resilience.
 */
export async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.trim().length === 0) {
    throw new Error("MONGODB_URI environment variable is not defined.");
  }

  if (!cached.promise) {
    mongoose.set("strictQuery", true);
    cached.promise = (async () => {
      await ensureSrvDnsResolvable(uri);
      return mongoose.connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 2,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        bufferCommands: false,
        family: 4,
      });
    })().catch((error: unknown) => {
      cached.promise = null;
      throw error;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

/**
 * Non-throwing connection helper for public read-only pages so temporary
 * network/whitelist outages degrade gracefully to default fallback content.
 */
export async function tryDbConnectForRead(): Promise<boolean> {
  if (!isDatabaseConfigured()) {
    return false;
  }
  try {
    await dbConnect();
    return true;
  } catch (error: unknown) {
    console.warn(
      "[db] Public read falling back (MongoDB unreachable):",
      error instanceof Error ? error.message : "Unknown connection error"
    );
    return false;
  }
}
