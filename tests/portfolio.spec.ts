import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("desktop navigation, case studies, metadata and hidden draft", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Lakshmi Tarun",
  );
  await expect(page).toHaveTitle(
    "Lakshmi Tarun Palivela | Full-Stack Developer",
  );
  for (const image of await page.locator("#about img, #projects img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  await expect(page.getByText("Screenshot pending")).toHaveCount(0);
  await expect(page.getByText("StudyMate AI")).toHaveCount(0);
  await page.getByRole("link", { name: "Explore My Work" }).click();
  await expect(page).toHaveURL(/#projects/);
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Projects" }),
  ).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "View Case Study" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "TravelSensei",
  );
  await expect(
    page.getByRole("heading", { name: "Database and security" }),
  ).toBeVisible();
  await page.goto("/projects/task-tracker");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Junior Developer Task Tracker",
  );
  await page.goto("/projects/studymate-ai");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "hasn’t been built",
  );
  expect(errors).toEqual([]);
});
test("theme switching persists and contact validation is honest", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveClass("light");
  await page.reload();
  await expect(page.locator("html")).toHaveClass("light");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveClass("dark");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByText("Please enter your full name.")).toBeVisible();
  await page.getByLabel("Full name").fill("Test Recruiter");
  await page.getByLabel("Email address").fill("test@example.com");
  await page
    .getByLabel("Subject", { exact: true })
    .fill("Portfolio opportunity");
  await page
    .getByLabel("Message", { exact: true })
    .fill("I would like to discuss a full-stack development opportunity.");
  // Browser checks must not send real email or depend on local secret values.
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error:
          "Contact form is temporarily unavailable. Please use the email link.",
      }),
    }),
  );
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Contact form is temporarily unavailable",
  );
  await expect(page.getByRole("status")).not.toContainText("was sent");
  await page.unroute("**/api/contact");
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true }),
    }),
  );
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Your message was sent.",
  );
  await expect(page.getByLabel("Full name")).toHaveValue("");
  await expect(
    page
      .locator("#resume")
      .getByRole("link", { name: "View Resume", exact: true }),
  ).toBeVisible();
});
test("server rejects malformed input and cross-origin submissions", async ({
  request,
}) => {
  expect(
    (await request.post("/api/contact", { data: { email: "bad" } })).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/contact", {
        headers: { origin: "https://untrusted.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/contact", {
        data: {
          name: "Test",
          email: "test@example.com",
          subject: "Valid subject",
          message: "A valid message of more than twenty characters.",
          website: "spam",
        },
      })
    ).status(),
  ).toBe(400);
});
test("responsive layouts, mobile menu and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow at ${width}px`,
    ).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if ([320, 768, 1024].includes(width))
      await page.screenshot({ path: `test-results/responsive-${width}.png` });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.goto("/");
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    (document.activeElement as HTMLElement)?.blur();
  });
  await page.screenshot({
    path: "test-results/mobile-dark.png",
    fullPage: true,
  });
});
test("light and dark accessibility scans and production screenshots", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  for (const theme of ["dark", "light"]) {
    if (theme === "light")
      await page.getByRole("button", { name: "Toggle color theme" }).click();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    await page.screenshot({
      path: `test-results/desktop-${theme}.png`,
      fullPage: true,
    });
  }
});
test("desktop WebGL scene or fallback and external destinations", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("img", {
      name: "Floating developer workstation with orbital rings and technology symbols",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Live Demo", exact: true }).first(),
  ).toHaveAttribute("href", "https://travel-sensei.vercel.app/");
  await expect(
    page.getByRole("link", { name: "Live Demo", exact: true }).last(),
  ).toHaveAttribute(
    "href",
    "https://taskflow-intelligent-task-managemen.vercel.app/login",
  );
  await expect(
    page.getByRole("link", { name: "GitHub", exact: true }).first(),
  ).toHaveAttribute("href", "https://github.com/lakshmitarun");
  await expect(page.locator("a[download]")).toHaveCount(2);
  for (const url of [
    "/icon.svg",
    "/opengraph-image",
    "/apple-icon",
    "/robots.txt",
    "/sitemap.xml",
    "/favicon.ico",
  ]) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
  await page.screenshot({ path: "test-results/desktop-webgl.png" });
});
test("unsupported WebGL keeps the complete static experience", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    }),
  );
  await page.goto("/");
  await expect(page.locator(".static-workstation")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Explore My Work" }),
  ).toBeVisible();
});
