import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { POST } from "../app/api/contact/route";
import { getContactStore } from "../lib/contact-store";
import { closeMongoConnection, hasMongoConfiguration } from "../lib/mongodb";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (
    !hasMongoConfiguration() ||
    !process.env.RESEND_API_KEY ||
    !process.env.CONTACT_FROM_EMAIL
  ) {
    console.log(
      "NOT CONFIGURED: live contact testing requires Atlas, rate-limit secret, and Resend settings.",
    );
    process.exitCode = 2;
    return;
  }
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const subject = `Portfolio integration check ${randomUUID()}`;
  try {
    const response = await POST(
      new Request(new URL("/api/contact", origin), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          host: new URL(origin).host,
          origin,
        },
        body: JSON.stringify({
          name: "Portfolio integration test",
          email: "lakshmitaruntarun@gmail.com",
          subject,
          message:
            "This is an explicitly requested contact integration test for the Tarun portfolio. Please confirm arrival in your inbox.",
        }),
      }),
    );
    console.log("Contact HTTP status:", response.status);
    const { messages } = await getContactStore();
    const stored = await messages.findOne({ subject });
    console.log("Message stored:", Boolean(stored));
    console.log("Recorded status:", stored?.status || "none");
    console.log(
      "Resend accepted:",
      stored?.status === "sent" && Boolean(stored.providerMessageId),
    );
    if (response.status !== 200 || stored?.status !== "sent")
      process.exitCode = 1;
    else
      console.log(
        "Check the configured recipient inbox to confirm final delivery; API acceptance alone does not prove inbox delivery.",
      );
  } catch (error) {
    if (error instanceof Error) console.error("Error category:", error.name);
    console.error(
      "FAIL: live contact test could not complete. Check Atlas and Resend configuration; no credentials were logged.",
    );
    process.exitCode = 1;
  } finally {
    await closeMongoConnection();
  }
}
void main();
