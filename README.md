# Tarun 3D Portfolio

A Next.js portfolio for **Lakshmi Tarun Palivela**, Full-Stack Developer. Built in `D:\3D portfolio` with an original LT identity, a procedural developer workstation, and a responsive editorial layout.

Live portfolio: [tarun-3d-portfolio-mauve.vercel.app](https://tarun-3d-portfolio-mauve.vercel.app/).

## Features

The current visual direction is inspired by [sanidhyy/space-portfolio](https://github.com/sanidhyy/space-portfolio): a star field, purple halo lighting, and prominent technology logo rows. The implementation preserves Tarun's content, theme toggle, original workstation, and accessible static skills. Technology SVGs are sourced from [Simple Icons](https://github.com/simple-icons/simple-icons) with the CC0 license included in `public/icons/LICENSE.md`.

- About, categorized skills, one K-Hub experience entry, featured projects, education, direct resume viewing/downloading, contact, and footer.
- TravelSensei and Junior Developer Task Tracker case studies, statically rendered with project-specific metadata.
- StudyMate AI is configured with `published: false`; its public route returns 404.
- Procedural React Three Fiber laptop, pointer movement, orbital rings, lighting, shadows, bounded DPR, offscreen pausing, dynamic loading, and a CSS fallback for mobile, reduced motion, unsupported WebGL, and low-core devices.
- Persistent light/dark theme, mobile menu with Escape handling, active navigation, scroll progress, reveal animations, and reduced-motion support.
- Accessible React Hook Form with Zod validation on client and server, honeypot, streamed payload limits, origin checks, Resend delivery, and MongoDB Atlas message storage with atomic distributed rate limiting.
- Open Graph image, original SVG logos, favicon, Apple icon, robots, sitemap, Person JSON-LD, security headers, and Playwright/axe tests.

## Stack

Next.js App Router, React, TypeScript (strict), Tailwind CSS, Three.js, React Three Fiber, Drei, Motion, Lucide, a shadcn-style Radix/CVA Button, next-themes, React Hook Form, Zod, Playwright, and axe. Exact resolved versions are recorded in `package-lock.json`. TypeScript 6 is used for compatibility with the ESLint toolchain.

## Local setup

Requires Node.js 20.19 or newer; development was tested with Node.js 24.

```powershell
cd 'D:\3D portfolio'
npm ci
# Only create this file if it does not already contain your credentials:
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

Open [localhost:3000](http://localhost:3000). `next/font` downloads Space Grotesk, Inter, and JetBrains Mono during the first build; that build requires network access.

```powershell
npm run lint
npx tsc --noEmit
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:contact
npm run check:contact-db
npm audit
npm run start
```

Playwright uses the production server. Build first. Tests cover navigation, theme persistence, public and hidden routes, contact validation and fallback, server input rejection, accessibility in both themes, assets, mobile menu, reduced motion, and overflow at 320, 375, 390, 768, 1024, 1440, and 1920px. Screenshots and traces are ignored under `test-results`; HTML reports are under `playwright-report`.

## Configuration and missing assets

The supplied project screenshots and portrait are integrated under `public/images/`, and the supplied resume is installed under `public/resume/`. Verified project source URLs are still needed. Set `NEXT_PUBLIC_SITE_URL` to the production origin in Vercel and redeploy so SEO metadata uses the deployed URL.

1. The real resume is at `public/resume/Lakshmi_Tarun_Palivela_Resume.pdf`. Its Portfolio hyperlink points to `https://tarun-3d-portfolio-xi.vercel.app/`. The Resume navigation link scrolls to the section; **View Resume** opens a new tab and **Download Resume** downloads the PDF as `Lakshmi_Tarun_Palivela_Resume.pdf`. No email or request is required. To update the document later, replace this file and rebuild; the prebuild check fails if the PDF is missing or incomplete.
2. Project screenshots are configured in `lib/data.ts` and rendered with `next/image`, explicit dimensions, responsive sizes, descriptive alt text, and full-size image links. The About portrait uses the supplied original photograph. To update these assets, replace the files in `public/images/` and update their dimensions if needed.
3. Edit personal settings, availability, public phone visibility, skills, and project content in `lib/data.ts`. Add repository buttons only after verifying their URLs.
4. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS portfolio origin and rebuild. Without it, absolute canonical URLs and sitemap entries are deliberately omitted rather than guessing a domain.
5. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` to retain Resend delivery. Production senders should use a verified domain. The test sender `onboarding@resend.dev` only sends to the email address associated with the Resend account; this portfolio's recipient is `lakshmitaruntarun@gmail.com`.
6. Set `MONGODB_URI` to the Atlas driver's connection string, `MONGODB_DB_NAME` to `portfolio` (the default), and `CONTACT_RATE_LIMIT_SECRET` to a private random value of at least 32 characters. The local file has a generated secret; copy the same value to Vercel. Keep it stable across function instances and deployments.

Never put secrets into `NEXT_PUBLIC_*` variables. `.env.local` and other environment files are ignored. MongoDB modules use `server-only`, and the contact route explicitly uses the Node.js runtime. Email is sent as plain text; server input is never inserted into HTML. Missing database, hashing-secret, or email configuration makes the endpoint fail closed with HTTP 503 and a direct-email alternative.

## MongoDB Atlas contact setup

1. Create or select an Atlas cluster, create a database user restricted to the portfolio database, and configure network access for local testing and your Vercel deployment. The user needs read/write and index-creation privileges for the two collections. Use the narrowest network access your deployment supports.
2. In Atlas, choose **Connect → Drivers → Node.js** and copy the URI into `MONGODB_URI`. Replace placeholders and URL-encode special characters in the database password. Keep TLS verification enabled. Both `mongodb+srv://` and standard `mongodb://` seed-list URIs are supported. The local file uses an equivalent TLS seed-list URI because this Windows network's default resolver refused SRV lookups; system DNS was not changed. Vercel can use either valid Atlas URI form.
3. Set `MONGODB_DB_NAME=portfolio`. The code creates `contact_messages` and `rate_limits` on first contact initialization; `npm run check:contact-db` initializes and verifies them explicitly.
   The existing `portfolio.data` collection is not used or modified by this integration.
4. Set `CONTACT_RATE_LIMIT_SECRET`. To generate one yourself, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` in your own terminal and save the result privately.
5. Add all variables from `.env.example` to Vercel's server environment and redeploy. Only `NEXT_PUBLIC_SITE_URL` is public. Restart `npm run dev` after changing local settings.

| Collection         | Stored data and indexes                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contact_messages` | Validated name, email, subject, message, HMAC client hash, timestamps, delivery status and optional provider message ID. Indexed by `createdAt`. Messages persist until the owner deletes them; no automatic retention policy is applied. |
| `rate_limits`      | Unique string `_id` containing the HMAC client identity and fixed-window start, atomic count, creation date, and `expiresAt`. A single-field TTL index on `expiresAt` uses `expireAfterSeconds: 0`.                                       |

The limiter admits three valid submissions per client identity per fixed ten-minute window. Each reservation uses one atomic `findOneAndUpdate` with `$inc`; the unique `_id` handles concurrent requests across serverless instances. A racing initial insert retries the increment after a duplicate-key error. Requests beyond the quota return HTTP 429 with the remaining window in `Retry-After`, before storing a message or contacting Resend. Window IDs enforce expiration immediately even if MongoDB's background TTL cleanup is delayed. Fixed windows can allow a burst spanning adjacent windows.

Vercel's `x-vercel-forwarded-for` is used only when `VERCEL=1`. Arbitrary `x-forwarded-for` headers are ignored. Outside Vercel, requests share one conservative bucket; adapt the trusted-proxy boundary before using another production host. Raw IP addresses are not stored. Rotate the hashing secret only deliberately, because changing it changes client identities.

The MongoDB client and connection promise are cached per warm process, with a five-connection pool, no minimum idle pool, finite timeouts, retryable writes, and majority write concern. Index setup is cached and retried on failure. Requests do not open and close a new client each time. Separate cold serverless instances still have separate pools.

Messages are saved with `pending` status before sending email. Resend acceptance records `sent` and the provider ID; a rejection records `failed`, and timeouts/unconfirmed responses record `unknown`. HTTP 200 is returned only after a valid provider acceptance. If updating the delivery audit fails afterward, the persisted message can remain `pending` even though Resend accepted it; a generic server log identifies this case. There is no automatic resend worker, and `sent` means provider acceptance rather than an inbox-delivery guarantee.

## Contact verification

```powershell
# Real temporary MongoDB engine; all email calls are mocked. No Atlas data or real keys are loaded.
npm run test:contact
# Loads .env.local, verifies the real connection, creates collections/indexes if needed.
npm run check:contact-db
# Adds an isolated temporary quota probe and deletes only its own record afterward.
npm run check:contact-db -- --test-rate-limit
# Sends ONE real, labeled test message to the portfolio recipient and stores it in Atlas.
npm run test:contact-live
```

The local integration suite covers concurrent atomic reservations and submissions, TTL deletion, persisted messages, client separation, window rollover, connection reuse/recovery, validation, honeypot spam, oversized bodies, origin checks, forged proxy headers, provider rejection, timeouts, missing configuration, and fail-closed storage behavior. The test-server binary is downloaded only when needed for tests; it is not part of the production app. Browser tests use mocked contact responses for success/error UI checks and never send real email. Live scripts never print credentials. Inbox receipt still needs confirmation from the recipient.

## Project structure

```text
app/                    App Router pages, metadata, icons, contact API
app/projects/[slug]/     Published case study routes
components/             Navigation, form, theme provider, effects, 3D scene
components/ui/          Reusable shadcn-style button
lib/                    Profile/project configuration, validation, utilities
public/                 Original logos and real resume destination
tests/                  Production Playwright and axe checks
```

## Screenshots and verification

Run `npm run test:e2e` after a production build to generate desktop dark/light, mobile, and hero screenshots. The project showcase and case studies use actual developer-supplied application screenshots. See `VERIFICATION.md` for the actual executed checks and outstanding limits.

## GitHub

The local repository uses `main` and origin `https://github.com/lakshmitarun/tarun-3d-portfolio.git`. The existing initial commit is preserved in the branch history. Push changes only when explicitly requested.

```powershell
git status
git remote -v
git fetch origin
# If the remote has commits, review and reconcile histories before committing/pushing.
git add .
git commit -m "Build Tarun full-stack developer portfolio"
git push -u origin main
```

Do not force push. If remote history exists, use a fresh clone or reconcile intentionally instead of replacing it.

## Vercel deployment

1. Verify the supplied resume PDF and final domain, and configure contact email delivery if needed.
2. Run lint, TypeScript, production build, browser tests, and the dependency audit.
3. After reviewing changes, commit and push to the configured GitHub repository.
4. In Vercel, import `lakshmitarun/tarun-3d-portfolio`, select **Next.js**, use the repository root, `npm run build`, and the default output directory.
5. Add environment variables from `.env.example` to the appropriate Vercel environments. Use a Node.js runtime compatible with Next.js.
6. Deploy, set the final `NEXT_PUBLIC_SITE_URL`, and redeploy so canonical metadata and the sitemap use the real domain.
7. Verify both case study routes, real resume view/download, mobile navigation, theme persistence, contact delivery, security headers, robots, sitemap, and social image on the deployed URL.
8. Measure Lighthouse against the deployed production build. Scores vary by device and hosting; do not assume targets have been met from local checks alone.

## Contact

[lakshmitaruntarun@gmail.com](mailto:lakshmitaruntarun@gmail.com) · [GitHub](https://github.com/lakshmitarun) · [LinkedIn](https://www.linkedin.com/in/lakshmi-tarun-palivela-010582292)
