import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { closeMongoConnection, hasMongoConfiguration } from "../lib/mongodb";
import {
  getContactStore,
  consumeContactLimit,
  CONTACT_WINDOW_MS,
} from "../lib/contact-store";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (!hasMongoConfiguration()) {
    console.log(
      "NOT CONFIGURED: set MONGODB_URI and a CONTACT_RATE_LIMIT_SECRET of at least 32 characters in .env.local.",
    );
    process.exitCode = 2;
    return;
  }
  let stage = "connection/index setup";
  try {
    const { db, messages, limits } = await getContactStore();
    stage = "ping";
    await db.command({ ping: 1 });
    stage = "collection and TTL index verification";
    const [messageIndexes, indexes] = await Promise.all([
      messages.indexes(),
      limits.indexes(),
    ]);
    assert.ok(messageIndexes.length > 0 && indexes.length > 0);
    assert.ok(
      indexes.some(
        (index) => index.key.expiresAt === 1 && index.expireAfterSeconds === 0,
      ),
    );
    console.log("PASS: MongoDB ping and contact collections initialized.");
    console.log("Database:", db.databaseName);
    console.log("Collections: contact_messages, rate_limits");
    console.log("TTL index: configured");
    if (process.argv.includes("--test-rate-limit")) {
      stage = "concurrent rate-limit probe";
      const hash = randomBytes(32).toString("hex");
      const now = new Date();
      const id = `contact:${hash}:${Math.floor(now.getTime() / CONTACT_WINDOW_MS) * CONTACT_WINDOW_MS}`;
      try {
        const results = await Promise.all(
          Array.from({ length: 12 }, () => consumeContactLimit(db, hash, now)),
        );
        assert.equal(results.filter((result) => result.allowed).length, 3);
        assert.equal((await limits.findOne({ _id: id }))?.count, 12);
        console.log(
          "PASS: live database atomically allowed exactly 3 of 12 simultaneous reservations.",
        );
      } finally {
        await limits.deleteOne({ _id: id });
      }
    }
  } catch (error) {
    console.error("Failed stage:", stage);
    if (error instanceof Error) console.error("Error category:", error.name);
    console.error(
      "FAIL: check database credentials, network access, database name, and collection/index privileges. No credentials were logged.",
    );
    process.exitCode = 1;
  } finally {
    await closeMongoConnection();
  }
}
void main();
