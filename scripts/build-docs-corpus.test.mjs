import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { buildDocsCorpus, parseLlmsFull } from "./build-docs-corpus.mjs";

const fixture = `# Spacefast Docs

> Build and publish static sites with Spacefast.

# Quickstart
Source: https://spacefast.com/docs/quickstart

Publish a site in a few commands.

## Install

\`npm install\`

---

# REST API
Source: https://spacefast.com/docs/api/reference

Use the REST API to manage spaces and versions.
`;

test("turns Blume's agent-readable output into ranked corpus records", () => {
  const pages = parseLlmsFull(fixture);
  assert.deepEqual(
    pages.map(({ kind, path, tier }) => ({ kind, path, tier })),
    [
      { kind: "api", path: "/api/reference", tier: "reference" },
      { kind: "guide", path: "/quickstart", tier: "essential" },
    ],
  );
  assert.equal(pages[1].slug, "quickstart");
  assert.equal(pages[1].summary, "Publish a site in a few commands.");
  assert.match(pages[1].body, /## Install/u);
});

test("classifies moved IA routes, API guides, and generated references into the right kind and tier", () => {
  const cases = [
    ["/", "guide", "essential"],
    ["/quickstart", "guide", "essential"],
    ["/build", "guide", "essential"],
    ["/agents", "workflow", "essential"],
    ["/agents/anonymous-and-claim", "workflow", "essential"],
    ["/publish", "workflow", "essential"],
    ["/guides/recipes/astro", "recipe", "full"],
    ["/guides/recipes/spacepress-blog", "recipe", "full"],
    ["/recipes", "recipe", "full"],
    ["/recipes/first-publish-tutorial", "recipe", "full"],
    ["/skills", "workflow", "full"],
    ["/skills/spacefast", "workflow", "full"],
    ["/traffic-rules", "guide", "full"],
    ["/approvals", "guide", "full"],
    ["/visual-reviews", "guide", "full"],
    ["/upgrading", "guide", "full"],
    ["/api", "api", "full"],
    ["/api/authentication", "api", "full"],
    ["/api/reference/spaces/getspace", "api", "reference"],
    ["/platforms/api/reference", "api", "reference"],
    ["/cli", "cli", "full"],
    ["/cli/reference", "cli", "reference"],
    ["/cli/reference/publish", "cli", "reference"],
    ["/errors/rate_limited", "error", "reference"],
  ];

  const source = cases
    .map(
      ([route]) =>
        `# Page ${route}\nSource: https://spacefast.com/docs${route === "/" ? "" : route}\n\nSummary text for ${route}.`,
    )
    .join("\n---\n");

  const byPath = new Map(parseLlmsFull(source).map((page) => [page.path, page]));
  for (const [route, kind, tier] of cases) {
    const page = byPath.get(route);
    assert.ok(page, `missing parsed page for ${route}`);
    assert.deepEqual({ kind: page.kind, tier: page.tier }, { kind, tier }, route);
  }
});

test("writes a versioned corpus artifact", async () => {
  const directory = await mkdtemp(join(tmpdir(), "spacefast-docs-corpus-"));
  const input = join(directory, "llms-full.txt");
  const output = join(directory, "docs-corpus.json");
  await writeFile(input, fixture);
  const corpus = await buildDocsCorpus({ input, output, revision: "abc123" });
  const written = JSON.parse(await readFile(output, "utf8"));
  assert.equal(corpus.revision, "abc123");
  assert.equal(written.schemaVersion, 1);
  assert.equal(written.pages.length, 2);
});
