/**
 * Serves site-dist/ on 127.0.0.1 for the e2e run, the way the nginx container does: /path/ → path/index.html,
 * /path → path, path/ or path.html.
 *   bun tests/e2e/serve.ts [port]
 */
import { existsSync, statSync } from "node:fs";
import { join, normalize, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "../../site-dist");
const port = Number(process.argv[2] ?? process.env.E2E_PORT ?? 4371);

function find(pathname: string): string | null {
  const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const base = join(ROOT, rel);
  if (!base.startsWith(ROOT)) return null;
  for (const p of [base, join(base, "index.html"), `${base}.html`]) {
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

Bun.serve({
  hostname: "127.0.0.1",
  port,
  fetch(req) {
    const file = find(new URL(req.url).pathname);
    return file ? new Response(Bun.file(file)) : new Response("Not found", { status: 404 });
  },
});
console.log(`serving ${ROOT} on http://127.0.0.1:${port}`);
