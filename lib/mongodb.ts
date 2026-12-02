import "server-only";
import { MongoClient } from "mongodb";

type MongoCache = {
  client?: MongoClient;
  connection?: Promise<MongoClient>;
  indexes: Map<string, Promise<void>>;
};
const globalCache = globalThis as typeof globalThis & {
  portfolioMongo?: MongoCache;
};
// Reuse one pool in each warm serverless process and across development reloads.
const cache: MongoCache = (globalCache.portfolioMongo ??= {
  indexes: new Map(),
});

export function hasMongoConfiguration() {
  return (
    Boolean(process.env.MONGODB_URI?.trim()) &&
    (process.env.CONTACT_RATE_LIMIT_SECRET?.trim().length ?? 0) >= 32
  );
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MongoDB configuration is missing.");
  if (!cache.connection) {
    const client = new MongoClient(uri, {
      appName: "tarun-portfolio-contact",
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 60_000,
      maxConnecting: 2,
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      waitQueueTimeoutMS: 5_000,
      retryWrites: true,
      writeConcern: { w: "majority", wtimeoutMS: 5_000 },
    });
    cache.client = client;
    const connection = client.connect().catch(async (error: unknown) => {
      if (cache.client === client) {
        cache.connection = undefined;
        cache.client = undefined;
        cache.indexes.clear();
      }
      await client.close().catch(() => undefined);
      throw error;
    });
    cache.connection = connection;
  }
  return cache.connection;
}

export async function getContactDatabase() {
  const name = process.env.MONGODB_DB_NAME?.trim() || "portfolio";
  if (!/^[a-zA-Z0-9_-]{1,63}$/.test(name))
    throw new Error("Invalid MongoDB database name.");
  return (await getMongoClient()).db(name);
}

export async function ensureContactIndexes() {
  const db = await getContactDatabase();
  if (!cache.indexes.has(db.databaseName)) {
    const setup = Promise.all([
      // createIndex creates each collection if it does not already exist.
      db
        .collection("rate_limits")
        .createIndex(
          { expiresAt: 1 },
          { name: "rate_limits_expiry", expireAfterSeconds: 0 },
        ),
      db
        .collection("contact_messages")
        .createIndex(
          { createdAt: -1 },
          { name: "contact_messages_created_at" },
        ),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        cache.indexes.delete(db.databaseName);
        throw error;
      });
    cache.indexes.set(db.databaseName, setup);
  }
  await cache.indexes.get(db.databaseName);
  return db;
}

// Maintenance/test cleanup only. Request handlers leave the pool open.
export async function closeMongoConnection() {
  const client = cache.client;
  cache.connection = undefined;
  cache.client = undefined;
  cache.indexes.clear();
  await client?.close();
}
