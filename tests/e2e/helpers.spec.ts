/**
 * The JS helpers and the site's own controls, used once each the way a visitor would: theme switch, tab keys,
 * dialog open and close, toast, copy, the command palette, the phone menu, block preview widths and the
 * feature-tabs block's panels (screenshots in shots/helpers/).
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

const SHOTS = join(resolve(import.meta.dirname, "../.."), "shots/helpers");
mkdirSync(SHOTS, { recursive: true });

test("theme, accent and corners switch and persist", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Theme, accent and corners" }).click();
  await page.locator('[data-set-theme="dark"]').click();
  await page.locator('[data-set-accent="ember"]').click();
  await page.locator('[data-set-corners="soft"]').click();
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(html).toHaveAttribute("data-accent", "ember");
  await expect(html).toHaveAttribute("data-corners", "soft");
  await expect(page.locator('[data-set-theme="dark"]')).toHaveAttribute("aria-pressed", "true");
  await page.goto("/components/button/");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(html).toHaveAttribute("data-corners", "soft");
});

test("block frames follow the page's theme", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/blocks/marketing/hero-split-code/");
  await page.getByRole("button", { name: "Theme, accent and corners" }).click();
  await page.locator('[data-set-theme="dim"]').click();
  const frame = page.frameLocator(".site-frame-view");
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dim");
});

test("tabs move with the arrow keys and select with Enter", async ({ page }) => {
  await page.goto("/components/tabs/");
  const list = page.locator(".site-preview [role=tablist]").first();
  const tabs = list.getByRole("tab");
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "false");
  const panel = await tabs.nth(1).getAttribute("aria-controls");
  await expect(page.locator(`[id="${panel}"]`)).toBeVisible();
});

test("a dialog opens from its button and closes with Escape", async ({ page }) => {
  await page.goto("/components/dialog/");
  await page.locator(".site-preview").getByRole("button", { name: "Rename" }).first().click();
  const dialog = page.locator("dialog.modal[open]").first();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.modal[open]")).toHaveCount(0);
});

test("toast() shows a toast in the toaster", async ({ page }) => {
  await page.goto("/components/toast/");
  await page.evaluate(async (url) => {
    const mod = await import(url);
    mod.toast({ title: "Saved from the test", tone: "success" });
  }, "/dist/js/toast.js");
  await expect(page.locator(".toaster .toast", { hasText: "Saved from the test" })).toBeVisible();
});

test("a copy button copies the code block", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/components/button/");
  const block = page.locator(".site-example .code-block").first();
  await block.hover();
  await block.locator(".code-copy").click();
  await expect(block.locator(".code-copy")).toHaveAttribute("data-copied", /.*/);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('class="btn');
});

test("the command palette opens with Ctrl+K, filters and opens a page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#site-search-list [role=option]").first()).toBeAttached();
  await page.keyboard.press("Control+k");
  await expect(page.locator("#site-search")).toBeVisible();
  await page.keyboard.type("pricing three");
  const first = page.locator("#site-search-list [role=option]:not([hidden])").first();
  await expect(first).toContainText("Three");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/blocks\/marketing\/pricing-three-tiers\/$/);
});

test("the phone menu opens the site navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/components/button/");
  await expect(page.locator("#site-nav")).toBeHidden();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator("#site-nav")).toBeVisible();
  await expect(page.locator("#site-nav").getByRole("link", { name: "Card", exact: true })).toBeVisible();
});

test("block preview width buttons narrow the frame", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/blocks/marketing/hero-split-code/");
  await page.locator('[data-width="390"]').click();
  await expect.poll(async () => (await page.locator(".site-frame-wrap").boundingBox())?.width ?? 0).toBeLessThan(400);
  await page.locator('[data-width="full"]').click();
  await expect
    .poll(async () => (await page.locator(".site-frame-wrap").boundingBox())?.width ?? 0)
    .toBeGreaterThan(900);
});

test("feature-tabs shows each panel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/blocks/marketing/feature-tabs/frame.html");
  const tabs = page.getByRole("tab");
  const n = await tabs.count();
  expect(n).toBeGreaterThan(1);
  for (let i = 0; i < n; i++) {
    await tabs.nth(i).click();
    await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
    const panel = await tabs.nth(i).getAttribute("aria-controls");
    await expect(page.locator(`[id="${panel}"]`)).toBeVisible();
    await page.screenshot({ path: join(SHOTS, `feature-tabs-${i + 1}.jpg`), type: "jpeg", quality: 70 });
  }
});
