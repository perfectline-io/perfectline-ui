/**
 * The files for agents and crawlers, written next to the pages: llms.txt (a map of the site), llms-full.txt (the
 * package's agent guide plus every guide, in one file), robots.txt, sitemap.xml and the skill zip under skills/.
 * The shapes below are structural, so scripts/site.ts can pass its own nav and page list without importing this
 * file back (that would be a cycle).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./meta.ts";
import { frontMatter } from "./render.ts";
import { zip } from "./zip.ts";

const ROOT = resolve(import.meta.dir, "../..");
const SKILL = join(ROOT, "skills/perfectline-ui");
const SKILL_FILES = ["SKILL.md", "references/guide.md", "references/principles.md", "references/writing.md"];

interface AgentItem {
  path: string;
  title: string;
  description: string;
}

interface AgentGuide extends AgentItem {
  file: string;
}

interface AgentNav {
  guides: AgentGuide[];
  docs: Record<string, AgentItem[]>;
  blocks: Record<string, AgentItem[]>;
  examples: (AgentItem & { pages: AgentItem[] })[];
}

interface AgentPage {
  path: string;
  title: string;
  kind: string;
}

interface AgentLabels {
  docs: Record<string, string>;
  blocks: Record<string, string>;
}

const pageUrl = (path: string) => `${SITE_URL}${path}`;

const line = (i: AgentItem) => `- [${i.title}](${pageUrl(i.path)}): ${i.description}`;

/** llms.txt: the site in one short file — what it is, then every section with its pages. */
export function buildLlmsTxt(nav: AgentNav, labels: AgentLabels): string {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- [Overview](${pageUrl("/")}): the whole system on one page, with the install steps and every section.`,
    "",
    "## Guides",
    "",
    ...nav.guides.map(line),
  ];
  for (const [kind, items] of Object.entries(nav.docs)) {
    const label = labels.docs[kind] ?? kind;
    lines.push(
      "",
      `## ${label}`,
      "",
      `- [All ${label.toLowerCase()}](${pageUrl(`/${kind}/`)}): ${items.length} pages.`,
      "",
      ...items.map(line)
    );
  }
  lines.push(
    "",
    "## Blocks",
    "",
    `- [Blocks](${pageUrl("/blocks/")}): every block group, with live previews.`,
    ...Object.entries(nav.blocks).map(
      ([g, items]) => `- [${labels.blocks[g] ?? g} blocks](${pageUrl(`/blocks/${g}/`)}): ${items.length} blocks.`
    ),
    "",
    "## Examples",
    "",
    ...nav.examples.flatMap((set) => [line(set), ...set.pages.map(line)])
  );
  lines.push(
    "",
    "## Optional",
    "",
    `- [llms-full.txt](${pageUrl("/llms-full.txt")}): the package's agent guide and every guide, in one file.`,
    `- [sitemap.xml](${pageUrl("/sitemap.xml")}): every page of the site.`,
    `- [Skill (zip)](${pageUrl("/skills/perfectline-ui.zip")}): the perfectline-ui skill (SKILL.md, guide, principles, writing) for your agent's skills folder.`
  );
  return `${lines.join("\n")}\n`;
}

/** llms-full.txt: dist/AGENTS.md, then every guide's markdown with its front matter stripped. */
function buildLlmsFull(nav: AgentNav): string {
  const parts: string[] = [];
  const guide = join(ROOT, "dist/AGENTS.md");
  if (existsSync(guide)) parts.push(readFileSync(guide, "utf8").trim());
  for (const g of nav.guides) {
    if (!existsSync(g.file)) continue;
    const { fm, body } = frontMatter(readFileSync(g.file, "utf8"));
    parts.push(`# ${fm.title || g.title}\n\n${body.trim()}`);
  }
  return `${parts.join("\n\n")}\n`;
}

function sitemapXml(pages: AgentPage[]): string {
  const urls = pages.filter((p) => p.kind === "page").map((p) => `  <url><loc>${pageUrl(p.path)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

function writeSkillZip(outDir: string): void {
  if (!existsSync(SKILL)) {
    console.warn("skill zip skipped: skills/perfectline-ui/ is missing");
    return;
  }
  const entries = SKILL_FILES.filter((f) => existsSync(join(SKILL, f))).map((f) => ({
    name: `perfectline-ui/${f}`,
    data: readFileSync(join(SKILL, f)),
  }));
  mkdirSync(join(outDir, "skills"), { recursive: true });
  writeFileSync(join(outDir, "skills/perfectline-ui.zip"), zip(entries));
}

/** Writes llms.txt, llms-full.txt, robots.txt, sitemap.xml and the skill zip into the built site. */
export function writeAgentFiles(outDir: string, pages: AgentPage[], nav: AgentNav, labels: AgentLabels): void {
  writeFileSync(join(outDir, "llms.txt"), buildLlmsTxt(nav, labels));
  writeFileSync(join(outDir, "llms-full.txt"), buildLlmsFull(nav));
  writeFileSync(join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${pageUrl("/sitemap.xml")}\n`);
  writeFileSync(join(outDir, "sitemap.xml"), sitemapXml(pages));
  writeSkillZip(outDir);
}
