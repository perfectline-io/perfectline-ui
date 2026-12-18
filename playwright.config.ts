import { defineConfig } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 4371);

/**
 * The site e2e (tests/e2e): every page and block frame in site-dist/sitemap.json at 390, 768 and 1440 in light
 * and dark, plus one pass over the JS helpers. Build the site first (`bun run e2e` does), and run it through
 * trun: `trun -c 4 -m 6G bun run e2e`. Screenshots land in shots/.
 */
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  workers: Number(process.env.E2E_WORKERS ?? 4),
  timeout: 120_000,
  reporter: [["dot"], ["json", { outputFile: "test-results/e2e.json" }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `bun tests/e2e/serve.ts ${port}`,
    url: `http://127.0.0.1:${port}/sitemap.json`,
    reuseExistingServer: false,
    stdout: "ignore",
  },
});
