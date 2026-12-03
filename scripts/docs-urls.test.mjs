import assert from "node:assert/strict";
import test from "node:test";
import { docsUrlPattern, extractRootRelativeHtmlUrls } from "./docs-urls.mjs";

test("docs URL rewriting matches Spacefast docs paths and nothing that merely contains /docs", () => {
  const text = [
    'href="/docs/cli"',
    "https://spacefast.com/docs/publish#claim",
    "See https://spacefast.com/docs/zero.",
    "(/docs)",
    String.raw`"line\n/docs/api"`,
    "https://docs.github.com/en/actions",
    "https://example.com/docs/x",
    "./docs-backup.json",
    "/docsearch",
  ].join(" ");
  assert.deepEqual(text.match(docsUrlPattern), ["/docs/cli", "https://spacefast.com/docs/publish#claim", "https://spacefast.com/docs/zero", "/docs", "/docs/api"]);
});

test("extractRootRelativeHtmlUrls ignores escaped examples in code while validating real links inside code", () => {
  const html = [
    `<p>Embed <code>&lt;script src='/__spacefast/sell/client.js' defer&gt;&lt;/script&gt;</code>.</p>`,
    `<pre><code>&lt;a href="/docs/not-a-link/"&gt;example&lt;/a&gt;</code></pre>`,
    `<p><code><a href="/docs/broken-inside-code/">broken</a></code></p>`,
    `<script src="/docs/app.js">const s = '<a href="/docs/inline-js/">x</a>';</script>`,
    `<!-- <a href="/docs/commented/">hidden</a> -->`,
    `<a data-href="/docs/data-attr/" href="/docs/real/">real</a>`,
    `<div data-nav-src="/docs/blume-nav/recipes.html"></div>`,
  ].join("\n");
  assert.deepEqual(extractRootRelativeHtmlUrls(html), [
    "/docs/broken-inside-code/",
    "/docs/app.js",
    "/docs/real/",
    "/docs/blume-nav/recipes.html",
  ]);
});
