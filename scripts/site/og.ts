/**
 * The og:image for the site's metadata: a 1200×630 screenshot of the built homepage, taken with the site's own
 * files served from a throwaway local server. If the Playwright browser is missing the build warns and moves on:
 * a shared card is a nicety, not a gate.
 */

import { existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { type Browser, chromium } from "@playwright/test";

const MIME: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

/** Screenshots the site in `outDir` at 1200×630 and writes it as `outDir/og.png`. */
export async function writeOgImage(outDir: string): Promise<void> {
  const server = Bun.serve({
    port: 0,
    fetch(req) {
      const path = decodeURIComponent(new URL(req.url).pathname);
      if (path.includes("..")) return new Response("Bad path", { status: 400 });
      const file = join(outDir, path.endsWith("/") ? `${path}index.html` : path);
      if (!existsSync(file) || !statSync(file).isFile()) return new Response("Not found", { status: 404 });
      return new Response(Bun.file(file), {
        headers: { "content-type": MIME[extname(file)] ?? "application/octet-stream" },
      });
    },
  });
  let browser: Browser | undefined;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready.then(() => null));
    await page.screenshot({ path: join(outDir, "og.png") });
  } catch (err) {
    console.warn(`og.png skipped: ${err instanceof Error ? err.message : err}`);
  } finally {
    await browser?.close();
    server.stop(true);
  }
}
