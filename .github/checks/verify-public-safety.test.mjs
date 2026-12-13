import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { findPrivateRepositoryLink } from "./private-repository-links.mjs";

const verifier = fileURLToPath(new URL("./verify-public-safety.mjs", import.meta.url));

test("accepts UUID literals while rejecting a separate short commit hash", () => {
  const directory = mkdtempSync(join(tmpdir(), "docs-public-safety-"));
  try {
    const fixture = join(directory, "schema.json");
    const schema = {
      pattern:
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    };
    writeFileSync(fixture, JSON.stringify(schema));
    const accepted = spawnSync(process.execPath, [verifier], { cwd: directory, encoding: "utf8" });
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(accepted.stdout, /Public-safety verification passed/u);

    writeFileSync(fixture, JSON.stringify({ ...schema, revision: ["abcd", "1234"].join("") }));
    const rejected = spawnSync(process.execPath, [verifier], { cwd: directory, encoding: "utf8" });
    assert.equal(rejected.status, 1);
    assert.match(rejected.stderr, /1 violation\(s\)/u);
    assert.match(rejected.stderr, /short commit hash/u);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects release markers in prose but not a CLI flag that spells one", () => {
  const directory = mkdtempSync(join(tmpdir(), "docs-public-safety-"));
  try {
    const fixture = join(directory, "page.md");
    writeFileSync(
      fixture,
      "Pass `--confidential` for a server-side app. A confidential client keeps its secret.\n",
    );
    const accepted = spawnSync(process.execPath, [verifier], { cwd: directory, encoding: "utf8" });
    assert.equal(accepted.status, 0, accepted.stderr);

    const marker = ["CONFI", "DENTIAL"].join("");
    for (const line of [
      `${marker}: draft pricing.`,
      `<!--${marker}-->`,
      `--${marker}-- draft pricing`,
      `${marker} client roadmap for Q3`,
      `<!--${["INTERNAL", "ONLY"].join(" ")}-->`,
    ]) {
      writeFileSync(fixture, `${line}\n`);
      const rejected = spawnSync(process.execPath, [verifier], { cwd: directory, encoding: "utf8" });
      assert.equal(rejected.status, 1, line);
      assert.match(rejected.stderr, /internal-only marker/u);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("recognizes private repository links without exposing their location in the denylist", () => {
  const repository = "example/private-project";
  const denied = new Set([createHash("sha256").update(repository).digest("hex")]);
  for (const destination of [repository, repository.toUpperCase(), `${repository}.git`]) {
    const text = `[Source](https://github.com/${destination}/blob/example/page.md)`;
    assert.equal(findPrivateRepositoryLink(text, denied), text.indexOf("github.com"));
  }
  assert.equal(findPrivateRepositoryLink("https://github.com/example/public-project", denied), undefined);
});
