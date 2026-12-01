import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_SCENARIO,
  RESPONSE,
  SCENARIOS,
  STAGES,
  laneAt,
  nodeTitle,
  requestLifecycleMarkdown,
  tracePath,
} from "./request-lifecycle.mjs";

const dist = path.join(fileURLToPath(new URL("..", import.meta.url)), "dist");
const titles = (scenarioId) => {
  const scenario = SCENARIOS.find((candidate) => candidate.id === scenarioId);
  assert.ok(scenario, `scenario ${scenarioId} exists`);
  return tracePath(scenario).nodes.map(nodeTitle);
};

test("every branch leads to a later stage, the stage's own exit, or the response", () => {
  const ids = STAGES.map((stage) => stage.id);
  for (const [index, stage] of STAGES.entries()) {
    for (const branch of stage.branches) {
      const target = ids.indexOf(branch.to);
      const reachable = target > index || branch.to === stage.side?.id || branch.to === RESPONSE.id;
      assert.ok(reachable, `${stage.id}:${branch.id} leads nowhere (${branch.to})`);
      // Only a branch that skips stages may ride the return lane.
      assert.equal(Boolean(branch.lane), target > index + 1, `${stage.id}:${branch.id} lane flag`);
    }
    if (stage.side?.to) assert.ok(ids.indexOf(stage.side.to) > index, `${stage.id} exit rejoins a later stage`);
  }
});

test("each example request ends where the page says it does", () => {
  assert.deepEqual(titles("cache-hit").slice(-2), ["Edge cache", "Return cached response"]);
  assert.deepEqual(titles("firewall"), ["DNS and hostname resolution", "Traffic rules", "Return block or challenge"]);
  assert.deepEqual(titles("protected").slice(-2), ["Access control", "Return sign-in or 403"]);
  assert.deepEqual(titles("redirect").slice(-3), [
    "Redirects, rewrites, and proxies",
    "Apply response headers",
    "Return response",
  ]);
  assert.deepEqual(titles("proxy").slice(-4), [
    "Redirects, rewrites, and proxies",
    "Fetch upstream origin",
    "Apply response headers",
    "Return response",
  ]);
  assert.deepEqual(titles("static").slice(-3), ["Static file match", "Apply response headers", "Return response"]);
  assert.deepEqual(titles("worker").slice(-3), ["Worker or app handler", "Apply response headers", "Return response"]);
  assert.deepEqual(titles("not-found").slice(-4), [
    "Worker or app handler",
    "405, SPA fallback, or 404",
    "Apply response headers",
    "Return response",
  ]);
});

test("responses that end early never reach response headers", () => {
  for (const id of ["cache-hit", "firewall", "protected"]) {
    const trace = tracePath(SCENARIOS.find((scenario) => scenario.id === id));
    assert.ok(!trace.nodes.includes("headers"), `${id} skips response headers`);
    assert.notEqual(trace.end, RESPONSE.id);
  }
});

test("every example marks exactly one deciding stage and the default example exists", () => {
  assert.ok(SCENARIOS.some((scenario) => scenario.id === DEFAULT_SCENARIO));
  for (const scenario of SCENARIOS) {
    const decisive = [...tracePath(scenario).verdicts.values()].filter((verdict) => verdict.decisive);
    assert.equal(decisive.length, 1, `${scenario.id} has one deciding stage`);
  }
});

test("examples between them take every branch of every stage", () => {
  const taken = new Set(SCENARIOS.flatMap((scenario) => scenario.steps.map((step) => `${step.stage}:${step.branch}`)));
  const missing = STAGES.flatMap((stage) =>
    stage.branches.map((branch) => `${stage.id}:${branch.id}`).filter((key) => !taken.has(key)),
  );
  assert.deepEqual(missing, []);
});

test("a path that skips stages is rejected", () => {
  const broken = { ...SCENARIOS[0], id: "broken", steps: [{ stage: "dns", branch: "next" }, { stage: "cache", branch: "hit" }] };
  assert.throws(() => tracePath(broken), /leads to "traffic", not "cache"/u);
  assert.throws(() => tracePath({ ...SCENARIOS[0], id: "open", steps: [{ stage: "dns", branch: "next" }] }), /never returns/u);
});

test("the return lane spans from the first skipping stage to response headers", () => {
  const rows = STAGES.map((stage, index) => ({ id: stage.id, ...laneAt(index) }));
  assert.deepEqual(
    rows.filter((row) => row.out).map((row) => row.id),
    ["routing", "access", "static", "worker", "fallback"],
  );
  assert.deepEqual(
    rows.filter((row) => row.branch).map((row) => row.id),
    ["routing", "static", "worker"],
  );
  assert.deepEqual(
    rows.filter((row) => row.merge).map((row) => row.id),
    ["headers"],
  );
});

test("the Markdown rendering states every stage, branch, and example", () => {
  const markdown = requestLifecycleMarkdown();
  for (const stage of STAGES) {
    assert.ok(markdown.includes(`**${stage.title}**`), `stage ${stage.title}`);
    for (const branch of stage.branches) {
      if (branch.label) assert.ok(markdown.includes(`- ${branch.label}: `), `branch ${branch.label}`);
    }
    if (stage.side) assert.ok(markdown.includes(stage.side.title), `exit ${stage.side.title}`);
  }
  for (const scenario of SCENARIOS) assert.ok(markdown.includes(`| ${scenario.label} | \`${scenario.request}\` |`));
  assert.ok(markdown.includes("- Proxy (`200` to external URL): Fetch upstream origin, then Apply response headers"));
  assert.ok(markdown.includes("- Hit: Return cached response (the request ends here)"));
  assert.doesNotMatch(markdown, /<|hosting/iu);
});

test("the built page draws every stage, links each to its section, and ships clean Markdown", async () => {
  const html = await readFile(path.join(dist, "request-lifecycle", "index.html"), "utf8");
  assert.doesNotMatch(html, /class="[^"]*mermaid/u, "the Mermaid flowchart is gone");
  const figure = html.slice(html.indexOf('<figure class="sf-rl not-prose"'));
  assert.ok(figure.startsWith("<figure"), "the diagram is server-rendered inside a not-prose root");
  for (const stage of STAGES) {
    assert.ok(figure.includes(`>${stage.title}</span>`), `stage ${stage.title} is rendered`);
    assert.ok(html.includes(` id="${stage.anchor}"`), `section #${stage.anchor} exists for ${stage.title}`);
    if (stage.side) assert.ok(figure.includes(`>${stage.side.title}</span>`), `exit ${stage.side.title} is rendered`);
  }
  for (const scenario of SCENARIOS) assert.ok(figure.includes(`>${scenario.label}</button>`), `example ${scenario.label}`);

  const markdown = await readFile(path.join(dist, "request-lifecycle.md"), "utf8");
  assert.ok(markdown.includes(requestLifecycleMarkdown()), "the .md page carries the Markdown rendering");
  assert.doesNotMatch(markdown, /RequestLifecycle|```mermaid/u);
  const full = await readFile(path.join(dist, "llms-full.txt"), "utf8");
  assert.doesNotMatch(full, /<RequestLifecycle/u);
});
