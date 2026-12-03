import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const prepare = fileURLToPath(new URL("./prepare-generated.mjs", import.meta.url));

test("an invalid section order leaves overlays intact and can be retried", async () => {
  const root = await mkdtemp(join(tmpdir(), "docs-sections-"));
  try {
    await cp(new URL("../generated/", import.meta.url), join(root, "generated"), { recursive: true });
    await mkdir(join(root, "public"));
    const run = () => spawnSync(process.execPath, [prepare], { cwd: root, encoding: "utf8" });
    const first = run();
    assert.equal(first.status, 0, first.stderr);
    const sentinel = join(root, "content/recipes/keep.txt");
    await writeFile(sentinel, "previous overlay");
    const path = join(root, "generated/skills/sections.json");
    const original = await readFile(path, "utf8");
    const manifest = JSON.parse(original);
    manifest.pages[1] = manifest.pages[0];
    await writeFile(path, JSON.stringify(manifest));
    const failed = run();
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /generated\/skills\/sections.json must list each generated page exactly once/u);
    assert.equal(await readFile(sentinel, "utf8"), "previous overlay");
    await writeFile(path, original);
    const retried = run();
    assert.equal(retried.status, 0, retried.stderr);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
