import assert from "node:assert/strict";
import test from "node:test";

import { commandPages } from "./cli-command-pages.mjs";

const reference = [
  "---",
  "title: CLI reference",
  "---",
  "",
  "## Commands",
  "",
  "- [`sf domains`](#sf-domains)",
  "",
  "## `sf domains`",
  "",
  "Manage domains.",
  "",
  "```text",
  "## `sf not-a-heading`",
  "```",
  "",
  "## `sf domains add HOSTNAME`",
  "",
  "Add a domain.",
  "",
  "## `sf whoami`",
  "",
  'Show the "current" account: yours.',
  "",
].join("\n");

test("groups command sections into one page per top-level command", () => {
  const pages = commandPages(reference);
  assert.deepEqual(pages.map(({ topic }) => topic), ["domains", "whoami"]);

  const [domains, whoami] = pages;
  assert.match(domains.content, /^---\ntitle: sf domains\ndescription: "Manage domains\."\nslug: cli\/reference\/domains\n---\n/u);
  assert.match(domains.content, /## `sf domains`[\s\S]+## `sf domains add HOSTNAME`\n\nAdd a domain\.\n$/u);
  assert.ok(domains.content.includes("## `sf not-a-heading`"), "a heading inside a code block stays in its section");
  assert.ok(!domains.content.includes("## Commands"), "the reference preamble is not repeated");
  assert.match(whoami.content, /description: "Show the \\"current\\" account: yours\."/u);
});

test("tracks fence length so nested backtick fences do not swallow later commands", () => {
  const nested = [
    "## `sf first`",
    "",
    "First summary.",
    "",
    "````markdown",
    "```bash",
    "## `sf fake`",
    "```",
    "````",
    "",
    "## `sf second`",
    "",
    "Second summary.",
    "",
  ].join("\n");

  const pages = commandPages(nested);
  assert.deepEqual(pages.map(({ topic }) => topic), ["first", "second"]);
  assert.ok(pages[0].content.includes("## `sf fake`"));
});

test("refuses a reference without command sections", () => {
  assert.throws(() => commandPages("---\ntitle: CLI reference\n---\n\nNothing here.\n"), /no `sf` command sections/u);
});
