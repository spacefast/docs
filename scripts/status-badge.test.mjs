import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { resolveStatusBadge, statusBadgeMarkdown } from "./status-badge.mjs";

const contentDir = fileURLToPath(new URL("../content", import.meta.url));

function walkMdx(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkMdx(full));
    else if (entry.isFile() && entry.name.endsWith(".mdx")) results.push(full);
  }
  return results;
}

test("StatusBadge resolves statuses and emits Markdown callout text", () => {
  const badge = resolveStatusBadge("private-beta", "Custom short note.");
  assert.equal(badge.label, "Private Beta");
  assert.equal(badge.variant, "warning");
  assert.equal(badge.note, "Custom short note.");
  assert.equal(resolveStatusBadge("go-plus").label, "Go+");
  assert.equal(statusBadgeMarkdown("labs"), "- **Labs:** Early access feature. Enable it in Team settings → Labs to use it on your team.");
  assert.throws(() => resolveStatusBadge("unknown"), /Unknown StatusBadge status/u);
});

test("no authored page uses sidebar badge frontmatter and every StatusBadge resolves", () => {
  let count = 0;
  for (const file of walkMdx(contentDir)) {
    const source = readFileSync(file, "utf8");
    const fm = /^---\n([\s\S]*?)\n---/u.exec(source)?.[1] ?? "";
    assert.doesNotMatch(fm, /^\s*badge:/mu, `${path.relative(contentDir, file)} should not set a sidebar badge`);
    for (const match of source.matchAll(/<StatusBadge\s+status="([^"]+)"(?:\s+note="([^"]*)")?\s*\/>/gu)) {
      count += 1;
      assert.doesNotThrow(() => resolveStatusBadge(match[1], match[2]));
    }
  }
  assert.ok(count >= 10, `Expected StatusBadge usages across content/, found ${count}`);
});
