import { contactSchema } from "@/lib/contact";
import { profile } from "@/lib/data";
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 12000)
    return Response.json({ error: "Message too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const incoming = new URL(origin);
      if (
        !["http:", "https:"].includes(incoming.protocol) ||
        incoming.host !== request.headers.get("host")
      ) {
        return Response.json(
          { error: "Invalid request origin." },
          { status: 403 },
        );
      }
    } catch {
      return Response.json(
        { error: "Invalid request origin." },
        { status: 403 },
      );
    }
  }
  let input;
  try {
    input = await request.text();
    if (input.length > 12000)
      return Response.json({ error: "Message too large." }, { status: 413 });
    input = JSON.parse(input);
  } catch {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }
  const parsed = contactSchema.safeParse(input);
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
  // Distributed atomic rate limiting is required before enabling delivery on serverless hosts.
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  )
    return Response.json(
      {
        error:
          "Contact form is temporarily unavailable. Please use the email link.",
      },
      { status: 503 },
    );
  try {
    const ip =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const key = `portfolio-contact:${ip}:${Math.floor(Date.now() / 600000)}`;
    const limited = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        "EVAL",
        "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n",
        "1",
        key,
      ]),
      signal: AbortSignal.timeout(8000),
    });
    const count = await limited.json();
    if (!limited.ok || typeof count.result !== "number")
      throw Error("Rate limit unavailable");
    if (count.result > 3)
      return Response.json(
        { error: "Too many messages. Please try again in 10 minutes." },
        { status: 429, headers: { "Retry-After": "600" } },
      );
    const { name, email, subject, message } = parsed.data;
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [profile.email],
        reply_to: email,
        subject: `Portfolio: ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!sent.ok) throw Error("Delivery failed");
    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "Unable to send your message. Please try the email link." },
      { status: 502 },
    );
  }
}
