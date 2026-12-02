import { ObjectId, MongoServerError } from "mongodb";
import { contactSchema } from "@/lib/contact";
import { profile } from "@/lib/data";
import { hasMongoConfiguration } from "@/lib/mongodb";
import {
  contactClientHash,
  consumeContactLimit,
  getContactStore,
  type ContactMessage,
} from "@/lib/contact-store";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 12_000;
const unavailable = () =>
  Response.json(
    {
      error:
        "Contact form is temporarily unavailable. Please use the email link.",
    },
    { status: 503 },
  );

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return { error: "Invalid message.", status: 400 } as const;
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      length += part.value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        return { error: "Message too large.", status: 413 } as const;
      }
      chunks.push(part.value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    return {
      value: JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      ) as unknown,
    };
  } catch {
    return { error: "Invalid message.", status: 400 } as const;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES)
    return Response.json({ error: "Message too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const incoming = new URL(origin);
      if (
        !["http:", "https:"].includes(incoming.protocol) ||
        incoming.host !== request.headers.get("host")
      )
        return Response.json(
          { error: "Invalid request origin." },
          { status: 403 },
        );
    } catch {
      return Response.json(
        { error: "Invalid request origin." },
        { status: 403 },
      );
    }
  }
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return Response.json(
      { error: "Please send a JSON message." },
      { status: 415 },
    );
  const body = await readBody(request);
  if ("error" in body)
    return Response.json({ error: body.error }, { status: body.status });
  const parsed = contactSchema.safeParse(body.value);
  if (!parsed.success)
    return Response.json(
      { error: "Please check your form entries." },
      { status: 400 },
    );
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL)
    return Response.json(
      {
        error:
          "Email delivery is not configured. Please use the email link to contact Tarun directly.",
      },
      { status: 503 },
    );
  if (!hasMongoConfiguration()) return unavailable();

  let store: Awaited<ReturnType<typeof getContactStore>>;
  const id = new ObjectId();
  try {
    store = await getContactStore();
    const clientHash = contactClientHash(request);
    const limit = await consumeContactLimit(store.db, clientHash);
    if (!limit.allowed)
      return Response.json(
        { error: "Too many messages. Please try again in 10 minutes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    const { name, email, subject, message } = parsed.data;
    const now = new Date();
    await store.messages.insertOne({
      _id: id,
      name,
      email,
      subject,
      message,
      clientHash,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    console.error(
      "Contact storage or rate limiting is unavailable.",
      error instanceof Error ? error.name : "UnknownError",
      error instanceof MongoServerError ? error.code : undefined,
    );
    return unavailable();
  }

  const { name, email, subject, message } = parsed.data;
  let status: ContactMessage["status"] = "unknown";
  let providerMessageId: string | undefined;
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `portfolio-contact/${id.toHexString()}`,
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [profile.email],
        reply_to: email,
        subject: `Portfolio: ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!sent.ok) status = "failed";
    else {
      const result: unknown = await sent.json();
      if (
        result &&
        typeof result === "object" &&
        "id" in result &&
        typeof result.id === "string" &&
        result.id.length > 0
      ) {
        providerMessageId = result.id;
        status = "sent";
      }
    }
  } catch {
    /* A timeout may occur after provider acceptance; never label it sent. */
  }
  try {
    await store.messages.updateOne(
      { _id: id },
      {
        $set: {
          status,
          updatedAt: new Date(),
          ...(providerMessageId ? { providerMessageId } : {}),
          ...(status !== "sent"
            ? {
                failureCode:
                  status === "failed"
                    ? "provider_rejected"
                    : "provider_unconfirmed",
              }
            : {}),
        },
      },
    );
  } catch {
    // The message is already durable. Do not report an accepted email as failed
    // merely because updating its audit status failed afterward.
    console.error("Contact delivery audit update failed.");
  }
  if (status === "sent") return Response.json({ success: true });
  return Response.json(
    {
      error:
        status === "unknown"
          ? "We could not confirm email delivery. Please use the email link."
          : "Unable to send your message. Please try the email link.",
    },
    { status: 502 },
  );
}
