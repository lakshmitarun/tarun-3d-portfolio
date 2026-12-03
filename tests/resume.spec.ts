import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

// Full Chromium's new headless mode includes its PDF viewer.
test.use({ channel: "chromium", reducedMotion: "reduce" });
const filename = "Lakshmi_Tarun_Palivela_Resume.pdf";
const resumePath = `/resume/${filename}`;
const digest = (bytes: Buffer) =>
  createHash("sha256").update(bytes).digest("hex");

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
  { name: "small mobile", width: 320, height: 812 },
]) {
  test(`${viewport.name}: resume navigation, new-tab viewing, and direct download`, async ({
    page,
    request,
  }, testInfo) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    let contactRequests = 0;
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/contact") contactRequests++;
    });
    await page.goto("/");
    if (viewport.width < 768) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page
        .getByRole("navigation")
        .getByRole("link", { name: "Resume", exact: true })
        .click();
      await expect(
        page.getByRole("button", { name: "Open navigation" }),
      ).toHaveAttribute("aria-expanded", "false");
    } else {
      const navResume = page
        .locator(".nav-actions")
        .getByRole("link", { name: "Resume", exact: true });
      const link = (await navResume.isVisible())
        ? navResume
        : page
            .getByRole("navigation")
            .getByRole("link", { name: "Resume", exact: true });
      await expect(link).toHaveAttribute("href", "/#resume");
      await expect(link).not.toHaveAttribute("download");
      await link.click();
    }
    await expect(page).toHaveURL(/#resume$/);
    const section = page.locator("#resume");
    await expect(section).toBeInViewport();
    await expect(
      page.getByRole("link", { name: "Request Resume", exact: true }),
    ).toHaveCount(0);
    await expect(section.locator("form,input,dialog")).toHaveCount(0);
    const view = section.getByRole("link", {
      name: "View Resume",
      exact: true,
    });
    const download = section.getByRole("link", {
      name: "Download Resume",
      exact: true,
    });
    await expect(view).toBeVisible();
    await expect(download).toBeVisible();
    await expect(view).toHaveAttribute("target", "_blank");
    await expect(view).toHaveAttribute("href", resumePath);
    await expect(download).toHaveAttribute("download", filename);
    const expected = await readFile(
      path.join(process.cwd(), "public", "resume", filename),
    );
    const response = await request.get(resumePath);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    const served = await response.body();
    expect(served.subarray(0, 5).toString()).toBe("%PDF-");
    expect(digest(served)).toBe(digest(expected));
    const popupPromise = page.waitForEvent("popup");
    await view.click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(
      new RegExp(`/resume/${filename.replaceAll(".", "\\.")}($|[?#])`),
    );
    await popup.close();
    const downloadPromise = page.waitForEvent("download");
    await download.click();
    const file = await downloadPromise;
    expect(file.suggestedFilename()).toBe(filename);
    expect(await file.failure()).toBeNull();
    const saved = testInfo.outputPath(filename);
    await file.saveAs(saved);
    expect(digest(await readFile(saved))).toBe(digest(expected));
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    if (viewport.width < 768) {
      for (const button of [view, download]) {
        const bounds = await button.boundingBox();
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }
    }
    expect(contactRequests).toBe(0);
    await section.screenshot({
      path: testInfo.outputPath("resume-section.png"),
      style: ".site-header,.skip-link{visibility:hidden!important}",
    });
  });
}
