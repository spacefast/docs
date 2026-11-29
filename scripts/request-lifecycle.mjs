// The request lifecycle as data: the stages Spacefast evaluates in order, the
// branches each one can take, and example requests traced through them. The
// <RequestLifecycle /> island draws it, and requestLifecycleMarkdown() writes
// the same facts for .md pages, llms-full.txt, and MCP.
//
// Text wrapped in backticks renders as code in both outputs.

/**
 * @typedef {object} Branch
 * @property {string} id
 * @property {string | null} label Condition that selects the branch; null when the stage always continues.
 * @property {string} short The verdict shown beside the stage when a request takes this branch.
 * @property {string} to Id of the next stage, of the stage's side node, or of the response node.
 * @property {boolean} [lane] True when the branch skips the stages between here and its target.
 *
 * @typedef {object} SideNode
 * @property {string} id
 * @property {string} title
 * @property {string} [to] Next stage. A side node without one ends the request.
 *
 * @typedef {object} Stage
 * @property {string} id
 * @property {string} title
 * @property {string} [qualifier]
 * @property {string} anchor Heading id of the stage's section on the page.
 * @property {string} rule
 * @property {SideNode} [side]
 * @property {Branch[]} branches
 *
 * @typedef {object} Step
 * @property {string} stage
 * @property {string} branch
 * @property {string} [verdict] Overrides the branch's short verdict for this request.
 *
 * @typedef {object} Scenario
 * @property {string} id
 * @property {string} label
 * @property {string} request
 * @property {string} note
 * @property {{ status: string, label: string }} outcome
 * @property {Step[]} steps
 *
 * @typedef {object} Verdict
 * @property {string} text
 * @property {number} order Position of the stage's node in the signal.
 * @property {boolean} decisive True for the stage that decided the response.
 *
 * @typedef {object} Trace
 * @property {Map<string, number>} order Every piece of the diagram the request lights, keyed `node:piece`, in the order the signal reaches it.
 * @property {Map<string, Verdict>} verdicts Verdict per evaluated stage.
 * @property {string[]} nodes Stages and side nodes visited, in order, ending on the node that returns.
 * @property {string} end The node that returns the response.
 */

/** The node every completed response ends on. */
export const RESPONSE = { id: "response", title: "Return response" };

/** @type {Stage[]} */
export const STAGES = [
  {
    id: "dns",
    title: "DNS and hostname resolution",
    anchor: "dns-and-hostname-resolution",
    rule: "DNS routes the hostname to Spacefast's edge, which maps it to a Space and a target version. Host-level redirects, such as `www` to the apex domain, run here.",
    branches: [{ id: "next", label: null, short: "Resolved", to: "traffic" }],
  },
  {
    id: "traffic",
    title: "Traffic rules",
    qualifier: "firewall and cache bypass",
    anchor: "traffic-rules",
    rule: "Firewall rules evaluate first at the edge and can `block` or `challenge` a request before it reaches your Space. Cache-bypass rules decide whether a request skips the edge cache.",
    side: { id: "block", title: "Return block or challenge" },
    branches: [
      { id: "block", label: "Firewall block or challenge", short: "Blocked", to: "block" },
      { id: "allowed", label: "Allowed", short: "Allowed", to: "cache" },
    ],
  },
  {
    id: "cache",
    title: "Edge cache",
    qualifier: "public `GET`/`HEAD`, not bypassed",
    anchor: "edge-cache",
    rule: "For public `GET` and `HEAD` requests that no cache-bypass or no-store rule excludes, the edge checks its shared cache, keyed on host, path, and query string. A hit returns immediately.",
    side: { id: "cached", title: "Return cached response" },
    branches: [
      { id: "hit", label: "Hit", short: "Hit", to: "cached" },
      { id: "miss", label: "Miss or bypassed", short: "Miss", to: "routing" },
    ],
  },
  {
    id: "routing",
    title: "Redirects, rewrites, and proxies",
    anchor: "redirects-rewrites-and-proxies",
    rule: "Spacefast evaluates compiled rules in order, and the first match wins. Redirects and proxies answer without checking the static file table. Rewrites yield to an existing static file unless you set `force`.",
    side: { id: "upstream", title: "Fetch upstream origin", to: "headers" },
    branches: [
      { id: "redirect", label: "Redirect (`301`/`302`/`303`/`307`/`308`)", short: "Redirect", to: "headers", lane: true },
      { id: "proxy", label: "Proxy (`200` to external URL)", short: "Proxy", to: "upstream" },
      { id: "pass", label: "Rewrite or no match", short: "No match", to: "access" },
    ],
  },
  {
    id: "access",
    title: "Access control",
    qualifier: "protected Spaces",
    anchor: "access-control",
    rule: "On protected Spaces, Spacefast checks grants before serving files, proxies, storage, or dynamic handlers. Checks run against the requested path and any rewritten destination. Public Spaces skip this step.",
    side: { id: "denied", title: "Return sign-in or 403" },
    branches: [
      { id: "denied", label: "Denied", short: "Denied", to: "denied" },
      { id: "admitted", label: "Public or admitted", short: "Admitted", to: "static" },
    ],
  },
  {
    id: "static",
    title: "Static file match",
    anchor: "static-file-match",
    rule: "Spacefast looks up the effective path in the version's published file table, applying clean URLs and folder `index.html` resolution. Unless a Worker route runs ahead of static assets, a matching file answers `GET` and `HEAD` directly.",
    branches: [
      { id: "matched", label: "Matched `GET`/`HEAD`", short: "Matched", to: "headers", lane: true },
      { id: "miss", label: "Miss or worker-first route", short: "Miss", to: "worker" },
    ],
  },
  {
    id: "worker",
    title: "Worker or app handler",
    anchor: "worker-and-app-handler",
    rule: "If no static file answered, or a route runs worker-first, Spacefast dispatches matching paths to the Space's app handler or Worker.",
    branches: [
      { id: "handled", label: "Handled", short: "Handled", to: "headers", lane: true },
      { id: "unmatched", label: "No route match", short: "No route", to: "fallback" },
    ],
  },
  {
    id: "fallback",
    title: "405, SPA fallback, or 404",
    anchor: "method-check-spa-fallback-and-404",
    rule: "A path that matched for a different HTTP method returns `405` with an `Allow` header. Otherwise, non-asset misses serve the configured or inferred SPA fallback with `200`, or the nearest `404.html`.",
    branches: [{ id: "next", label: null, short: "Answered", to: "headers" }],
  },
  {
    id: "headers",
    title: "Apply response headers",
    anchor: "response-headers",
    rule: "On the way out, Spacefast applies every matching header rule, matched against the visitor's original request path. Default `Cache-Control` and `ETag` headers attach here unless your rules override them.",
    branches: [{ id: "next", label: null, short: "Applied", to: RESPONSE.id }],
  },
];

const resolved = { stage: "dns", branch: "next" };
const allowed = { stage: "traffic", branch: "allowed" };
const cacheMiss = { stage: "cache", branch: "miss" };
const noRule = { stage: "routing", branch: "pass" };
const publicSpace = { stage: "access", branch: "admitted", verdict: "Public" };
const staticMiss = { stage: "static", branch: "miss" };
const applied = { stage: "headers", branch: "next" };

/** @type {Scenario[]} */
export const SCENARIOS = [
  {
    id: "cache-hit",
    label: "Cache hit",
    request: "GET /",
    note: "A public `GET` the edge already holds in its shared cache. The edge returns the copy immediately.",
    outcome: { status: "200", label: "Cached response" },
    steps: [resolved, allowed, { stage: "cache", branch: "hit" }],
  },
  {
    id: "static",
    label: "Static file",
    request: "GET /about",
    note: "A cache miss on a public Space, with no routing rule in the way. The published file answers, and header rules apply on the way out.",
    outcome: { status: "200", label: "Published file" },
    steps: [resolved, allowed, cacheMiss, noRule, publicSpace, { stage: "static", branch: "matched" }, applied],
  },
  {
    id: "worker",
    label: "Worker",
    request: "GET /hello",
    note: "No published file matches the path, so Spacefast dispatches the request to the Space's Worker.",
    outcome: { status: "200", label: "Worker response" },
    steps: [resolved, allowed, cacheMiss, noRule, publicSpace, staticMiss, { stage: "worker", branch: "handled" }, applied],
  },
  {
    id: "redirect",
    label: "Redirect",
    request: "GET /blog",
    note: "The first matching rule is a redirect. Redirects answer without checking the static file table.",
    outcome: { status: "301", label: "Redirect" },
    steps: [resolved, allowed, cacheMiss, { stage: "routing", branch: "redirect" }, applied],
  },
  {
    id: "proxy",
    label: "Proxy",
    request: "GET /api/orders",
    note: "The first matching rule rewrites to an absolute URL. Spacefast fetches the upstream origin and relays its response.",
    outcome: { status: "200", label: "Upstream response" },
    steps: [resolved, allowed, cacheMiss, { stage: "routing", branch: "proxy" }, applied],
  },
  {
    id: "protected",
    label: "Protected",
    request: "GET /reports",
    note: "A protected Space and a visitor without a grant. Protected Spaces skip the shared cache, and the access check answers before any file or handler runs.",
    outcome: { status: "403", label: "Access page" },
    steps: [
      resolved,
      allowed,
      { stage: "cache", branch: "miss", verdict: "Bypassed" },
      noRule,
      { stage: "access", branch: "denied" },
    ],
  },
  {
    id: "firewall",
    label: "Firewall block",
    request: "GET /wp-login.php",
    note: "A firewall rule with the `block` action matches. The edge answers before the request reaches the Space.",
    outcome: { status: "403", label: "Blocked at the edge" },
    steps: [resolved, { stage: "traffic", branch: "block" }],
  },
  {
    id: "not-found",
    label: "404 / SPA",
    request: "GET /missing",
    note: "No rule, file, or Worker route matches. A configured or inferred SPA fallback answers `200`; otherwise the nearest `404.html` answers. A path that exists for another HTTP method gets `405`.",
    outcome: { status: "404", label: "Not found page" },
    steps: [
      resolved,
      allowed,
      cacheMiss,
      noRule,
      publicSpace,
      staticMiss,
      { stage: "worker", branch: "unmatched" },
      { stage: "fallback", branch: "next", verdict: "404" },
      applied,
    ],
  },
];

export const DEFAULT_SCENARIO = "static";

const stageIndex = new Map(STAGES.map((stage, index) => [stage.id, index]));

/** @param {Stage} stage */
const entersLane = (stage) => stage.branches.some((branch) => branch.lane) || Boolean(stage.side?.to);

// The return lane: a second track that carries a response past the stages it
// skips. It opens at the first stage that can skip ahead and closes on the
// stage those branches target.
const laneStart = STAGES.findIndex(entersLane);
const laneEnd = Math.max(
  ...STAGES.flatMap((stage) => [
    ...stage.branches.filter((branch) => branch.lane).map((branch) => stageIndex.get(branch.to) ?? -1),
    stage.side?.to ? (stageIndex.get(stage.side.to) ?? -1) : -1,
  ]),
);

/** Which pieces of the return lane cross the row of the stage at `index`. */
export function laneAt(index) {
  const inside = index >= laneStart && index < laneEnd;
  return {
    branch: inside && entersLane(STAGES[index]),
    in: index > laneStart && index < laneEnd,
    out: inside,
    merge: index === laneEnd,
  };
}

/** Title of a stage, side node, or the response node. */
export function nodeTitle(id) {
  if (id === RESPONSE.id) return RESPONSE.title;
  const index = stageIndex.get(id);
  if (index !== undefined) return STAGES[index].title;
  const side = STAGES.find((stage) => stage.side?.id === id)?.side;
  if (!side) throw new Error(`Unknown request lifecycle node: ${id}`);
  return side.title;
}

/**
 * Walk a scenario through the stages: which pieces of the diagram it lights
 * and in what order, the verdict at each stage, and where the request ends.
 *
 * @param {Scenario} scenario
 * @returns {Trace}
 */
export function tracePath(scenario) {
  /** @type {Map<string, number>} */
  const order = new Map();
  /** @type {Map<string, Verdict>} */
  const verdicts = new Map();
  /** @type {string[]} */
  const nodes = [];
  const light = (key) => order.set(key, order.size);
  const fail = (message) => {
    throw new Error(`Request lifecycle scenario "${scenario.id}": ${message}`);
  };

  // How the request reaches the next stage: down the main track, or down the
  // return lane from the row it left the main track on.
  /** @type {{ track: "main" | "lane", from: number, to: string } | null} */
  let arrival = null;
  let end = "";
  let decisive = "";

  for (const step of scenario.steps) {
    if (end) fail(`step "${step.stage}" follows the end of the request`);
    const index = stageIndex.get(step.stage);
    const stage = index === undefined ? undefined : STAGES[index];
    const branch = stage?.branches.find((candidate) => candidate.id === step.branch);
    if (index === undefined || !stage || !branch) fail(`unknown step ${step.stage}:${step.branch}`);
    if (arrival && arrival.to !== stage.id) fail(`"${STAGES[arrival.from].id}" leads to "${arrival.to}", not "${stage.id}"`);

    if (arrival?.track === "main") {
      light(`${stage.id}:in`);
    } else if (arrival) {
      for (let row = arrival.from + 1; row < index; row += 1) {
        light(`${STAGES[row].id}:laneIn`);
        light(`${STAGES[row].id}:laneOut`);
      }
      light(`${stage.id}:merge`);
    }
    light(`${stage.id}:node`);
    nodes.push(stage.id);
    verdicts.set(stage.id, {
      text: step.verdict ?? branch.short,
      order: order.get(`${stage.id}:node`) ?? 0,
      decisive: false,
    });

    const side = stage.side?.id === branch.to ? stage.side : undefined;
    if (side) {
      light(`${stage.id}:side`);
      nodes.push(side.id);
    }
    if (branch.to !== RESPONSE.id) decisive = stage.id;

    if (side && !side.to) {
      end = side.id;
    } else if (side?.to || branch.lane) {
      light(`${stage.id}:branch`);
      light(`${stage.id}:laneOut`);
      arrival = { track: "lane", from: index, to: side?.to ?? branch.to };
    } else if (branch.to === RESPONSE.id) {
      light(`${stage.id}:out`);
      light(`${RESPONSE.id}:in`);
      light(`${RESPONSE.id}:node`);
      nodes.push(RESPONSE.id);
      end = RESPONSE.id;
    } else {
      light(`${stage.id}:out`);
      arrival = { track: "main", from: index, to: branch.to };
    }
  }

  if (!end) fail("never returns a response");
  const winner = verdicts.get(decisive);
  if (winner) winner.decisive = true;
  return { order, verdicts, nodes, end };
}

/** @param {Stage} stage @param {Branch} branch */
function branchMarkdown(stage, branch) {
  const side = stage.side?.id === branch.to ? stage.side : undefined;
  let destination = nodeTitle(branch.to);
  if (side?.to) destination += `, then ${nodeTitle(side.to)}`;
  else if (side) destination += " (the request ends here)";
  return `   - ${branch.label ?? "Then"}: ${destination}`;
}

/** The diagram as Markdown, for agents and every non-HTML rendering of the page. */
export function requestLifecycleMarkdown() {
  const stages = STAGES.map((stage, index) => {
    const qualifier = stage.qualifier ? ` (${stage.qualifier})` : "";
    return [
      `${index + 1}. **${stage.title}**${qualifier}`,
      ...stage.branches.map((branch) => branchMarkdown(stage, branch)),
    ].join("\n");
  });
  const examples = SCENARIOS.map((scenario) => {
    const path = tracePath(scenario).nodes.map(nodeTitle).join(" → ");
    return `| ${scenario.label} | \`${scenario.request}\` | ${path} | \`${scenario.outcome.status}\` ${scenario.outcome.label} |`;
  });
  return [
    "Stages run in this order. Each one lists the branches a request can take.",
    "",
    ...stages,
    `${STAGES.length + 1}. **${RESPONSE.title}**`,
    "",
    "Example requests traced through those stages:",
    "",
    "| Example | Request | Stages evaluated | Result |",
    "| --- | --- | --- | --- |",
    ...examples,
  ].join("\n");
}
