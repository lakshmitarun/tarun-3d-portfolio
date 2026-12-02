import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { MongoServerError, type Db, type ObjectId } from "mongodb";
import type { ContactInput } from "./contact";
import { ensureContactIndexes } from "./mongodb";

export const CONTACT_LIMIT = 3;
export const CONTACT_WINDOW_MS = 10 * 60 * 1000;
export type ContactMessage = Omit<ContactInput, "website"> & {
  _id: ObjectId;
  createdAt: Date;
  updatedAt: Date;
  clientHash: string;
  status: "pending" | "sent" | "failed" | "unknown";
  providerMessageId?: string;
  failureCode?: "provider_rejected" | "provider_unconfirmed";
};
export type RateLimitRecord = {
  _id: string;
  count: number;
  createdAt: Date;
  expiresAt: Date;
};

export function contactClientHash(request: Request) {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET?.trim();
  if (!secret || secret.length < 32)
    throw new Error("Rate-limit secret is missing.");
  // Vercel overwrites this header. Never trust arbitrary x-forwarded-for.
  // Local/non-Vercel requests conservatively share one bucket.
  const forwarded =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
      : undefined;
  let identity = "shared-untrusted-origin";
  if (forwarded && isIP(forwarded))
    identity =
      isIP(forwarded) === 6
        ? new URL(`http://[${forwarded}]/`).hostname.toLowerCase()
        : forwarded;
  return createHmac("sha256", secret).update(identity).digest("hex");
}

export async function getContactStore() {
  const db = await ensureContactIndexes();
  return {
    db,
    messages: db.collection<ContactMessage>("contact_messages"),
    limits: db.collection<RateLimitRecord>("rate_limits"),
  };
}

export async function consumeContactLimit(
  db: Db,
  clientHash: string,
  now = new Date(),
) {
  const windowStart =
    Math.floor(now.getTime() / CONTACT_WINDOW_MS) * CONTACT_WINDOW_MS;
  const expiresAt = new Date(windowStart + CONTACT_WINDOW_MS);
  const collection = db.collection<RateLimitRecord>("rate_limits");
  const filter = { _id: `contact:${clientHash}:${windowStart}` };
  const update = {
    $inc: { count: 1 },
    $setOnInsert: { createdAt: now, expiresAt },
  };
  let record: RateLimitRecord | null;
  try {
    record = await collection.findOneAndUpdate(filter, update, {
      upsert: true,
      returnDocument: "after",
      includeResultMetadata: false,
      maxTimeMS: 5_000,
    });
  } catch (error) {
    // A racing first upsert can lose the unique _id insert. It did not count,
    // so increment the winning document once without another upsert.
    if (!(error instanceof MongoServerError) || error.code !== 11000)
      throw error;
    record = await collection.findOneAndUpdate(
      filter,
      { $inc: { count: 1 } },
      {
        returnDocument: "after",
        includeResultMetadata: false,
        maxTimeMS: 5_000,
      },
    );
  }
  if (!record) throw new Error("Rate-limit reservation failed.");
  return {
    allowed: record.count <= CONTACT_LIMIT,
    retryAfter: Math.max(
      1,
      Math.ceil((expiresAt.getTime() - now.getTime()) / 1000),
    ),
  };
}
