# Tarun 3D Portfolio

A Next.js portfolio for **Lakshmi Tarun Palivela**, Full-Stack Developer. Built in `D:\3D portfolio` with an original LT identity, a procedural developer workstation, and a responsive editorial layout.

## Features

The current visual direction is inspired by [sanidhyy/space-portfolio](https://github.com/sanidhyy/space-portfolio): a star field, purple halo lighting, and prominent technology logo rows. The implementation preserves Tarun's content, theme toggle, original workstation, and accessible static skills. Technology SVGs are sourced from [Simple Icons](https://github.com/simple-icons/simple-icons) with the CC0 license included in `public/icons/LICENSE.md`.

- About, categorized skills, one K-Hub experience entry, featured projects, education, resume, contact, and footer.
- TravelSensei and Junior Developer Task Tracker case studies, statically rendered with project-specific metadata.
- StudyMate AI is configured with `published: false`; its public route returns 404.
- Procedural React Three Fiber laptop, pointer movement, orbital rings, lighting, shadows, bounded DPR, offscreen pausing, dynamic loading, and a CSS fallback for mobile, reduced motion, unsupported WebGL, and low-core devices.
- Persistent light/dark theme, mobile menu with Escape handling, active navigation, scroll progress, reveal animations, and reduced-motion support.
- Accessible React Hook Form with Zod validation on client and server, honeypot, payload limits, origin checks, optional Resend delivery, and atomic distributed rate limiting through Upstash Redis.
- Open Graph image, original SVG logos, favicon, Apple icon, robots, sitemap, Person JSON-LD, security headers, and Playwright/axe tests.

## Stack

Next.js App Router, React, TypeScript (strict), Tailwind CSS, Three.js, React Three Fiber, Drei, Motion, Lucide, a shadcn-style Radix/CVA Button, next-themes, React Hook Form, Zod, Playwright, and axe. Exact resolved versions are recorded in `package-lock.json`. TypeScript 6 is used for compatibility with the ESLint toolchain.

## Local setup

Requires Node.js 20.9 or newer; development was tested with Node.js 24.

```powershell
cd 'D:\3D portfolio'
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). `next/font` downloads Space Grotesk, Inter, and JetBrains Mono during the first build; that build requires network access.

```powershell
npm run lint
npx tsc --noEmit
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
npm run start
```

Playwright uses the production server. Build first. Tests cover navigation, theme persistence, public and hidden routes, contact validation and fallback, server input rejection, accessibility in both themes, assets, mobile menu, reduced motion, and overflow at 320, 375, 390, 768, 1024, 1440, and 1920px. Screenshots and traces are ignored under `test-results`; HTML reports are under `playwright-report`.

## Configuration and missing assets

The supplied project screenshots and portrait are integrated under `public/images/`. The resume PDF, verified project source URLs, and deployed portfolio domain are still needed.

1. Place the real resume at `public/resume/Lakshmi_Tarun_Palivela_Resume.pdf`, then rebuild. View/download controls enable automatically when it exists. Until then, the resume section honestly offers an email request. No replacement PDF is generated.
2. Project screenshots are configured in `lib/data.ts` and rendered with `next/image`, explicit dimensions, responsive sizes, descriptive alt text, and full-size image links. The About portrait uses the supplied original photograph. To update these assets, replace the files in `public/images/` and update their dimensions if needed.
3. Edit personal settings, availability, public phone visibility, skills, and project content in `lib/data.ts`. Add repository buttons only after verifying their URLs.
4. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS portfolio origin and rebuild. Without it, absolute canonical URLs and sitemap entries are deliberately omitted rather than guessing a domain.
5. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (a sender on a verified Resend domain) to enable delivery.
6. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for distributed rate limiting: three valid submissions per IP per 10-minute window. Delivery fails closed if rate limiting is unavailable. Vercel's trusted forwarding header is preferred; on another host, ensure the reverse proxy overwrites forwarded IP headers. This is a lightweight abuse barrier, not a substitute for provider-level traffic controls.

Never put secrets into `NEXT_PUBLIC_*` variables. `.env.local` and other environment files are ignored. Email is sent as plain text; server input is never inserted into HTML. Without delivery credentials, the endpoint returns 503 with a working direct-email alternative; it never confirms an unsent message.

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

1. Supply the real resume PDF and final domain, and configure email delivery if needed.
2. Run lint, TypeScript, production build, browser tests, and the dependency audit.
3. After reviewing changes, commit and push to the configured GitHub repository.
4. In Vercel, import `lakshmitarun/tarun-3d-portfolio`, select **Next.js**, use the repository root, `npm run build`, and the default output directory.
5. Add environment variables from `.env.example` to the appropriate Vercel environments. Use a Node.js runtime compatible with Next.js.
6. Deploy, set the final `NEXT_PUBLIC_SITE_URL`, and redeploy so canonical metadata and the sitemap use the real domain.
7. Verify both case study routes, real resume view/download, mobile navigation, theme persistence, contact delivery, security headers, robots, sitemap, and social image on the deployed URL.
8. Measure Lighthouse against the deployed production build. Scores vary by device and hosting; do not assume targets have been met from local checks alone.

## Contact

[lakshmitaruntarun@gmail.com](mailto:lakshmitaruntarun@gmail.com) · [GitHub](https://github.com/lakshmitarun) · [LinkedIn](https://www.linkedin.com/in/lakshmi-tarun-palivela-010582292)
