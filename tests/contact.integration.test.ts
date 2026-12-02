import {
  after,
  afterEach,
  before,
  beforeEach,
  describe,
  it,
  mock,
} from "node:test";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { Collection } from "mongodb";
import { POST } from "../app/api/contact/route";
import {
  contactClientHash,
  consumeContactLimit,
  getContactStore,
  CONTACT_WINDOW_MS,
} from "../lib/contact-store";
import { closeMongoConnection, getMongoClient } from "../lib/mongodb";

const input = {
  name: "Integration Tester",
  email: "tester@example.com",
  subject: "Contact integration check",
  message: "A real database integration test with a mocked email provider.",
};
const deliveries: Array<{
  payload: Record<string, unknown>;
  headers: Headers;
}> = [];
let server: MongoMemoryServer;
let uri: string;
let store: Awaited<ReturnType<typeof getContactStore>>;

function request(
  ip = "198.51.100.10",
  data: unknown = input,
  headers: Record<string, string> = {},
) {
  return new Request("http://localhost:3005/api/contact", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "localhost:3005",
      origin: "http://localhost:3005",
      "x-vercel-forwarded-for": ip,
      ...headers,
    },
    body: JSON.stringify(data),
  });
}

describe("MongoDB-backed contact endpoint", { concurrency: false }, () => {
  before(async () => {
    server = await MongoMemoryServer.create({
      instance: {
        launchTimeout: 60_000,
        args: ["--setParameter", "ttlMonitorSleepSecs=1"],
      },
    });
    uri = server.getUri();
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "portfolio_contact_tests";
    store = await getContactStore();
  });
  beforeEach(async () => {
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB_NAME = "portfolio_contact_tests";
    process.env.CONTACT_RATE_LIMIT_SECRET =
      "integration-only-secret-not-a-production-credential";
    process.env.RESEND_API_KEY = "integration-test-key";
    process.env.CONTACT_FROM_EMAIL = "test@example.com";
    process.env.VERCEL = "1";
    deliveries.length = 0;
    await store.messages.deleteMany({});
    await store.limits.deleteMany({});
    mock.method(
      globalThis,
      "fetch",
      async (url: Parameters<typeof fetch>[0], init?: RequestInit) => {
        assert.equal(String(url), "https://api.resend.com/emails");
        deliveries.push({
          payload: JSON.parse(String(init?.body)),
          headers: new Headers(init?.headers),
        });
        return Response.json({ id: `test-provider-${deliveries.length}` });
      },
    );
    mock.method(console, "error", () => {});
  });
  afterEach(() => mock.restoreAll());
  after(async () => {
    await closeMongoConnection();
    await server?.stop();
  });

  it("connects, shares the client under concurrency, and creates both collections and TTL index", async () => {
    assert.equal((await store.db.command({ ping: 1 })).ok, 1);
    const clients = await Promise.all(
      Array.from({ length: 20 }, () => getMongoClient()),
    );
    assert.ok(clients.every((client) => client === clients[0]));
    const names = (await store.db.listCollections().toArray()).map(
      (value) => value.name,
    );
    assert.ok(
      names.includes("contact_messages") && names.includes("rate_limits"),
    );
    const ttl = (await store.limits.indexes()).find(
      (index) => index.name === "rate_limits_expiry",
    );
    assert.equal(ttl?.key.expiresAt, 1);
    assert.equal(ttl?.expireAfterSeconds, 0);
  });

  it("atomically permits exactly three of forty simultaneous reservations", async () => {
    const results = await Promise.all(
      Array.from({ length: 40 }, () =>
        consumeContactLimit(
          store.db,
          "test-hash",
          new Date("2030-01-01T12:00:05Z"),
        ),
      ),
    );
    assert.equal(results.filter((result) => result.allowed).length, 3);
    assert.equal(await store.limits.countDocuments(), 1);
    assert.equal((await store.limits.findOne({}))?.count, 40);
  });

  it("isolates clients and opens the next window even while expired records remain", async () => {
    const now = new Date("2030-01-01T12:00:01Z");
    for (let i = 0; i < 3; i++)
      assert.equal(
        (await consumeContactLimit(store.db, "client-a", now)).allowed,
        true,
      );
    assert.equal(
      (await consumeContactLimit(store.db, "client-a", now)).allowed,
      false,
    );
    assert.equal(
      (await consumeContactLimit(store.db, "client-b", now)).allowed,
      true,
    );
    assert.equal(
      (
        await consumeContactLimit(
          store.db,
          "client-a",
          new Date(now.getTime() + CONTACT_WINDOW_MS),
        )
      ).allowed,
      true,
    );
    assert.equal(await store.limits.countDocuments(), 3);
  });

  it("stores the validated message and records provider acceptance before returning success", async () => {
    const response = await POST(request());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    const message = await store.messages.findOne({});
    assert.ok(message);
    assert.equal(message.message, input.message);
    assert.equal(message.status, "sent");
    assert.equal(message.providerMessageId, "test-provider-1");
    assert.match(message.clientHash, /^[a-f0-9]{64}$/);
    assert.equal("website" in message, false);
    assert.equal(JSON.stringify(message).includes("198.51.100.10"), false);
    assert.equal(deliveries.length, 1);
    assert.equal(deliveries[0].payload.reply_to, input.email);
    assert.ok(deliveries[0].payload.text);
    assert.equal("html" in deliveries[0].payload, false);
    assert.match(
      deliveries[0].headers.get("Idempotency-Key") || "",
      /^portfolio-contact\/[a-f0-9]{24}$/,
    );
  });

  it("blocks excess concurrent submissions before storage or email sending", async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, () => POST(request())),
    );
    assert.equal(results.filter((result) => result.status === 200).length, 3);
    assert.equal(results.filter((result) => result.status === 429).length, 17);
    assert.equal(deliveries.length, 3);
    assert.equal(await store.messages.countDocuments(), 3);
    const blocked = results.find((result) => result.status === 429)!;
    const retry = Number(blocked.headers.get("Retry-After"));
    assert.ok(retry > 0 && retry <= 600);
  });

  it("rejects honeypot spam and invalid input without touching storage or email", async () => {
    assert.equal(
      (await POST(request("198.51.100.10", { ...input, website: "spam" })))
        .status,
      400,
    );
    assert.equal(
      (await POST(request("198.51.100.10", { ...input, email: "invalid" })))
        .status,
      400,
    );
    assert.equal(
      (await POST(request("198.51.100.10", { ...input, message: "short" })))
        .status,
      400,
    );
    assert.equal(await store.messages.countDocuments(), 0);
    assert.equal(await store.limits.countDocuments(), 0);
    assert.equal(deliveries.length, 0);
  });

  it("rejects cross-origin, malformed, non-JSON, and oversized bodies", async () => {
    assert.equal(
      (
        await POST(
          request("198.51.100.10", input, {
            origin: "https://hostile.example",
          }),
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await POST(
          request("198.51.100.10", input, { "content-type": "text/plain" }),
        )
      ).status,
      415,
    );
    assert.equal(
      (
        await POST(
          new Request("http://localhost:3005/api/contact", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{",
          }),
        )
      ).status,
      400,
    );
    assert.equal(
      (
        await POST(
          new Request("http://localhost:3005/api/contact", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(input) + " ".repeat(12000),
          }),
        )
      ).status,
      413,
    );
    assert.equal(await store.limits.countDocuments(), 0);
    assert.equal(deliveries.length, 0);
  });

  it("ignores forged forwarding headers outside the Vercel trust boundary", async () => {
    delete process.env.VERCEL;
    const responses = [];
    for (let i = 0; i < 4; i++)
      responses.push(
        await POST(
          request(`198.51.100.${i + 1}`, input, {
            "x-forwarded-for": `203.0.113.${i + 1}`,
          }),
        ),
      );
    assert.deepEqual(
      responses.map((response) => response.status),
      [200, 200, 200, 429],
    );
    assert.equal(await store.limits.countDocuments(), 1);
  });

  it("canonicalizes IPv6 identities and hashes them with the private secret", () => {
    assert.equal(
      contactClientHash(request("2001:db8::1")),
      contactClientHash(request("2001:0db8:0:0:0:0:0:1")),
    );
    assert.notEqual(
      contactClientHash(request("198.51.100.1")),
      contactClientHash(request("198.51.100.2")),
    );
  });

  it("retains a failed message and never confirms success on provider rejection", async () => {
    mock.restoreAll();
    mock.method(globalThis, "fetch", async () =>
      Response.json({ message: "provider rejected" }, { status: 403 }),
    );
    const response = await POST(request());
    assert.equal(response.status, 502);
    assert.equal((await response.json()).success, undefined);
    const message = await store.messages.findOne({});
    assert.equal(message?.status, "failed");
    assert.equal(message?.failureCode, "provider_rejected");
  });

  it("records uncertain delivery on a network failure or invalid provider response", async () => {
    mock.restoreAll();
    mock.method(globalThis, "fetch", async () => {
      throw new Error("simulated timeout");
    });
    assert.equal((await POST(request())).status, 502);
    assert.equal((await store.messages.findOne({}))?.status, "unknown");
    mock.restoreAll();
    mock.method(globalThis, "fetch", async () => Response.json({}));
    assert.equal((await POST(request("198.51.100.11"))).status, 502);
    assert.equal(await store.messages.countDocuments({ status: "unknown" }), 2);
  });

  it("fails closed when message storage fails and never calls the email provider", async () => {
    mock.method(Collection.prototype, "insertOne", async () => {
      throw new Error("simulated storage failure");
    });
    assert.equal((await POST(request())).status, 503);
    assert.equal(deliveries.length, 0);
    assert.equal(await store.messages.countDocuments(), 0);
  });

  it("fails closed on missing database, hashing secret, or email configuration", async () => {
    delete process.env.MONGODB_URI;
    assert.equal((await POST(request())).status, 503);
    process.env.MONGODB_URI = uri;
    process.env.CONTACT_RATE_LIMIT_SECRET = "short";
    assert.equal((await POST(request())).status, 503);
    process.env.CONTACT_RATE_LIMIT_SECRET =
      "integration-only-secret-not-a-production-credential";
    delete process.env.RESEND_API_KEY;
    assert.equal((await POST(request())).status, 503);
    assert.equal(deliveries.length, 0);
    assert.equal(await store.limits.countDocuments(), 0);
  });

  it("keeps provider acceptance truthful if updating the audit status fails", async () => {
    mock.method(Collection.prototype, "updateOne", async () => {
      throw new Error("simulated audit failure");
    });
    const response = await POST(request());
    assert.equal(response.status, 200);
    assert.equal((await store.messages.findOne({}))?.status, "pending");
    assert.equal(deliveries.length, 1);
  });

  it("persists messages across a closed and reopened connection", async () => {
    assert.equal((await POST(request())).status, 200);
    const id = (await store.messages.findOne({}))!._id;
    await closeMongoConnection();
    store = await getContactStore();
    assert.equal((await store.messages.findOne({ _id: id }))?.status, "sent");
  });

  it("recovers the cached connection after a failed connection attempt", async () => {
    await closeMongoConnection();
    process.env.MONGODB_URI = "mongodb://127.0.0.1:1/unused";
    await assert.rejects(getMongoClient());
    process.env.MONGODB_URI = uri;
    store = await getContactStore();
    assert.equal((await store.db.command({ ping: 1 })).ok, 1);
  });

  it("automatically deletes expired rate-limit records through the TTL index", async () => {
    await store.limits.insertOne({
      _id: "ttl-probe",
      count: 1,
      createdAt: new Date(0),
      expiresAt: new Date(Date.now() - 60000),
    });
    const deadline = Date.now() + 8000;
    while (await store.limits.countDocuments({ _id: "ttl-probe" })) {
      if (Date.now() > deadline)
        assert.fail("TTL cleanup did not run within the local test timeout.");
      await delay(100);
    }
    assert.equal(await store.limits.countDocuments({ _id: "ttl-probe" }), 0);
  });
});
