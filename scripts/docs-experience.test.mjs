import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = path.join(root, "dist");

async function builtPage(route) {
  const name = route === "/" ? "index" : route.slice(1);
  const source = await readFile(path.join(dist, `${name}.md`), "utf8");
  return source.replace(/^---\n[\s\S]*?\n---\n/u, "").trimStart();
}

function opening(page) {
  const paragraph = page.split(/\n\s*\n/u).find((block) => {
    const text = block.trim();
    return text && !/^(#|<|:::|```|\||- |\d+\. )/u.test(text);
  });
  assert.ok(paragraph, "page should have an opening paragraph");
  return paragraph.replace(/\s+/gu, " ");
}

test("every authored page opens with its subject instead of a page promise", async () => {
  const offenders = [];
  const manifest = JSON.parse(await readFile(path.join(root, ".blume", "blume.manifest.json"), "utf8"));
  const authored = manifest.routes.filter((route) =>
    route.source?.name === "filesystem" && route.entryId?.endsWith(".mdx") && !route.draft,
  );
  for (const route of authored) {
    const lead = opening(await builtPage(route.path));
    if (/^(after this page|by the end of this page)\b/iu.test(lead)) {
      offenders.push(route.path);
    }
  }
  assert.ok(authored.length > 50, "the authored corpus should be present");
  assert.deepEqual(offenders, [], "generic page promises hide the useful first fact");
});

test("a browser-first reader sees Drop before the CLI install on the homepage", async () => {
  const home = await builtPage("/");
  const publish = await builtPage("/publish");
  const drop = home.indexOf("no install, no account required");
  const install = home.indexOf("npx spacefast setup");
  assert.ok(drop >= 0 && install > drop, "show Drop before the CLI command");
  assert.match(home, /\[Drop\]\(\/docs\/publish\/#drop\)/u);
  assert.match(publish.replaceAll("**", ""), /^## Drop\n+Drop takes a folder/mu);
});

test("Quickstart gives a no-install route before the CLI steps", async () => {
  const quickstart = await builtPage("/quickstart");
  const drop = quickstart.indexOf("Don't want to install anything?");
  const install = quickstart.indexOf("Install the CLI");
  assert.ok(drop >= 0 && install > drop, "offer Drop before CLI instructions");
  assert.match(quickstart.slice(drop, install), /\[Drop\]\(\/docs\/publish\/#drop\)/u);
});

test("unfamiliar homepage terms have a linked glossary with definitions", async () => {
  const home = await builtPage("/");
  const glossary = await builtPage("/glossary");
  assert.match(home, /\[glossary\]\(\/docs\/glossary\/\)/iu);
  for (const term of ["Ability", "Capsule", "Grant", "Live", "Space", "Version", "Zero"]) {
    assert.match(glossary, new RegExp(`^## ${term}(?:\\b| \\()`, "mu"), `${term} needs a definition`);
  }
});

test("Database explains automatic provisioning and code access before CLI commands", async () => {
  const database = await builtPage("/database");
  const how = database.indexOf("## How a Space gets a database");
  const query = database.indexOf("## Query from code");
  const inspect = database.indexOf("## Inspect tables and rows");
  assert.ok(how >= 0 && query > how && inspect > query);
  assert.match(database.slice(how, query), /dedicated MySQL database automatically/iu);
  assert.match(database.slice(how, query), /env\.DB/u);
  assert.match(database.slice(query, inspect), /env\.DB\.prepare/u);
  assert.match(database.slice(query, inspect), /import \{ db \} from "spacepress"/u);
});

test("Troubleshooting gives a first diagnostic step before the error catalog", async () => {
  const troubleshooting = await builtPage("/troubleshooting");
  const overview = troubleshooting.indexOf("Overview");
  const errors = troubleshooting.indexOf("## Publishing");
  assert.ok(overview >= 0 && errors > overview, "start with the Space Overview");
  assert.match(troubleshooting.slice(0, errors), /last publish and its status/iu);
});

const firstFactCases = [
  {
    route: "/versions",
    question: "Does rollback rebuild, and which versions can it use?",
    evidence: [/rollback/iu, /doesn't rebuild|does not rebuild/iu, /live/iu, /retained, ready version/iu, /deleted or expired versions cannot/iu],
  },
  {
    route: "/crons",
    question: "Where is a schedule set, and when does it take effect?",
    evidence: [/no dashboard editor/iu, /spacefast\.config\.ts/u, /publish/iu],
  },
  {
    route: "/environment-variables",
    question: "Which variable wins when Space and team names collide?",
    evidence: [/Space-level value/iu, /wins/iu, /team/iu],
  },
  {
    route: "/share",
    question: "Does removing one public grant remove all access?",
    evidence: [/removing a public grant/iu, /no other public grant matches/iu, /links, people, and team access can remain/iu],
  },
  {
    route: "/caching",
    question: "How do I request a cache refresh?",
    evidence: [/republish/iu, /fresh response/iu],
  },
  {
    route: "/stats",
    question: "Which traffic counts exclude crawlers?",
    evidence: [
      /views exclude crawlers and failed requests/iu,
      /requests count every HTTP request/iu,
      /unique visitors .* without those filters/iu,
    ],
  },
];

for (const { route, question, evidence } of firstFactCases) {
  test(`${route} answers “${question}” in its opening paragraph`, async () => {
    const lead = opening(await builtPage(route));
    for (const pattern of evidence) assert.match(lead, pattern);
  });
}

test("each CLI command has the same anchor in the full and family references", async () => {
  const index = await builtPage("/cli/reference");
  const commands = [...index.matchAll(/^- \[`sf ([a-z0-9-]+)[^`]*`\]\(#(sf-[a-z0-9-]+)\)/gmu)];
  assert.ok(commands.length > 0, "the full reference lists its commands");
  const readHtml = (route) => readFile(path.join(dist, route, "index.html"), "utf8");
  const full = await readHtml("cli/reference");
  const families = new Map();
  for (const [, topic, anchor] of commands) {
    if (!families.has(topic)) families.set(topic, await readHtml(`cli/reference/${topic}`));
    for (const html of [full, families.get(topic)]) {
      assert.ok(html.includes(`id="${anchor}"`), `missing anchor ${anchor} for sf ${topic}`);
    }
  }
});
