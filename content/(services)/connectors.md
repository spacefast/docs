---
title: Connect a service
description: Connect a service and grant access to specific tools.
sidebar:
  order: 1
  label: Connectors
---

> **Public Beta** Connectors are in Public Beta while the tool catalog, policy engine, and API settle.

Field School wants staff to see a shared calendar and students to add workshops to their own calendars. Both use a calendar service. The account performing each action determines who can read the result or change it.

Connectors let your team connect an external service once (an OpenAPI spec, a GraphQL endpoint, or a remote MCP server) and call its tools from Space pages, [Workers](/functions), local AI agents, and scripts. Credentials stay sealed in Spacefast and never enter prompts, source code, or browsers.

Connectors are available on Go, Pro, and Enterprise plans. A team on Personal receives [`feature_unavailable`](/errors/feature_unavailable). Enterprise adds team-wide connector allowlists and blocklists.

[Try a read-only tool with the CLI, API, MCP, or SDK](#inspect-a-connected-tool). To use the same service from a Space, [build a private CRM dashboard](/guides/private-dashboard).

## Choose the account before the tool

A **connector** describes the service and its tools. A **connection** authorizes an account. A **role** gives a Space a name for the connection and the tools it can use.

Use a team connection for shared staff data. Use a visitor connection when the student should authorize their own calendar. Review [the audience and account rules](/connector-accounts) before binding a shared connection to a public page.

Before running a tool that writes data, [check which account a preview can change](/guides/preview-data). For a student’s own calendar, follow the [visitor account guide](/guides/visitor-accounts).

## How Connectors work

Choose a service, an account, and the operations you want to expose.

| Concept | What it is |
| --- | --- |
| **Connector** | A tool source your team registers once from the catalog or any URL. Its slug becomes the tool namespace, such as `hubspot` or `linear`. |
| **Connection** | One authenticated account (`cxn_…`) on a connector, owned by the **Team** (shared) or **Personal** (only yours within this team). |
| **Policy** | Rules that decide whether a tool call **Runs freely** (`approve`), **Ask first** (`require_approval`), or is **Blocked** (`block`). |
| **Role** | A Space-level declaration in `spacefast.config.ts` or `sf.jsonc` that exposes chosen tools to a Space's pages and Workers. |

### Where you can call them

| Surface | Best for | How it runs |
| --- | --- | --- |
| **Space pages and Workers** | Showing live data or running actions on a Space with no backend to write | Declare a role, bind an account, and call `space.connectors.<role>.<tool>()` or `env.CONNECTORS` |
| **AI agents (On-Device MCP)** | Letting a local coding agent such as Claude Code or Codex search and call your team's tools | `sf mcp` exposes `search_connector_tools` under your team's policy and approval rules. Hosted MCP and `sf mcp proxy` omit connector tools |
| **CLI, API, and SDK** | Scripts, CI jobs, or testing a call directly | [Run a tool](#run-a-read-only-tool) or a multi-tool sandbox program with `sf connectors run` or `POST /v1/connectors/runs` |

### Who can do what

- **Team owners and admins** manage connectors in the dashboard: registering tool sources, connecting or disconnecting team accounts, and editing team policy rules (`connectors:write`).
- **Team members** can list and run team connections through the API, CLI, and On-Device MCP (`connectors:read` and `connectors:execute`), subject to team policy rules and per-credential connection limits. The team's **Connectors** dashboard pages remain owner and admin only.
- **API keys** need connector scopes: `connectors:read` reads connectors, connections, tools, rules, and runs; `connectors:write` manages connectors, accounts, and rules; `connectors:execute` runs tools. `write` and `execute` each include `read`, and neither includes the other. See [API keys](/api-keys).

## Connect a service

In the dashboard, open [**Connectors**](https://my.spacefast.com/?to=/:team/connectors) in the team sidebar. A header switch moves between **Connectors**, **Runs**, and **Policies**.

### Add a connector

Click **Browse Connectors** to search curated presets, the public registry, and your team's own connectors, or filter by **All**, **API**, **GraphQL**, or **MCP**. The catalog has one row per source type, so a service with an API and an MCP server appears as two rows. Click **Add** on a row (or **Set Up** if the provider needs a custom endpoint).

To add a service from any URL:

1. Paste the URL into the search box on **Browse**.
2. Click **Detect**.
3. Choose a candidate.
4. Check **Name**, **Namespace**, and **Description**.
5. Click **Register**.

Detection inspects the URL, so the registered endpoint can differ from what you pasted.

- **Namespace** is the connector slug: lowercase letters, digits, and dashes, starting with a letter or digit.
- **Description** helps agents choose between connectors.
- No credentials are entered at registration. Authentication comes from the source, and Spacefast asks remote MCP servers how they authenticate.

From the CLI:

```bash
sf connectors search linear
sf connectors create linear

# Or register from any URL
sf connectors detect https://api.example.com
sf connectors create https://api.example.com/openapi.json
```

### Connect an account

1. Open the connector.
2. Click **Connect Account**.
3. Pick **Team** or **Personal**.
4. Choose a **Method** if more than one exists.
5. Add an optional **Label** so agents can tell accounts apart.
6. Click **Connect**.

- **Team** shares the account with the team and agents acting for it.
- **Personal** keeps it yours, only within this team.
- API keys can connect **Team** accounts only.

```bash
sf connectors connections connect linear
sf connectors connections connect stripe --api-key "$STRIPE_KEY"
sf connectors connections connect linear --owner personal
sf connectors connections list --connector linear
```

Connecting ends in one of three states:

| Result | What to do |
| --- | --- |
| `connected` | Ready to use |
| `authorization_required` | Finish OAuth sign-in at the provider (**Open Sign-In** in the dashboard, or open the URL printed by the CLI). The callback completes the connection automatically |
| `input_required` | Supply the fields the connector asks for and connect again. Provider setup notes and links appear inline (or via [`getConnectorCredentialGuidance`](/api/reference/connectors/getconnectorcredentialguidance)) |

A tool address is `<connectionId>/<tool>`. While a connector has one usable account, `<connector>/<tool>` also works. Adding a second account turns the short form into `connection_ambiguous`, so address tools by connection id.

## Policy rules and approvals

[Check a tool policy](/tool-approvals) before you run it. A team rule can block a call or require review.

### Approve or deny a parked run

[Review the pending call](/tool-approvals#approve-or-deny-a-parked-run) in the dashboard. Approval runs the call once. Inspect the result before you retry.

## Use connectors in a Space

A Space can show live data or run actions through a connected service with no backend to write and no keys in the browser. You declare a role in your Space config, bind an account, and call `/__spacefast/connectors/<role>/<tool>` from a page or `env.CONNECTORS` from a [Worker](/functions). Spacefast runs the tool on the server with sealed credentials and returns JSON.

### Declare a role

Put roles under `connectors` in `spacefast.config.ts` or `sf.jsonc`:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  connectors: {
    crm: {
      connector: "hubspot",
      tools: ["list_deals"],
      args: { list_deals: { pipeline: "sales" } },
      cache: "60s",
    },
  },
});
```

```jsonc sf.jsonc
{
  "$schema": "https://spacefast.com/schemas/sf.schema.json",
  "connectors": {
    "crm": {
      "connector": "hubspot",
      "tools": ["list_deals"],
      "args": { "list_deals": { "pipeline": "sales" } },
      "cache": "60s"
    }
  }
}
```

When both files exist, `spacefast.config.ts` wins. Publish to apply changes, because each version freezes the roles it was published with. Tool names and arguments here (`list_deals`, `stage`) are examples — check what your connection exposes with `sf connectors connections inspect <connectionId>` or [`listConnectionTools`](/api/reference/connectors/listconnectiontools).

| Key | Required | What it does |
| --- | --- | --- |
| `connector` | yes | Connector slug registered on your team, such as `hubspot` (`sf connectors list` shows them) |
| `tools` | yes | A list of tool names, or `"*"` for every tool on the connection, including tools added later |
| `as` | no | Whose account answers: `team` (default), `personal`, or `visitor` |
| `args` | no | Argument values pinned per tool on the server |
| `cache` | no | How long viewers share one read: `"30s"` by default, up to `"1440m"` (1 day). `"0"` disables sharing |

Role names are camelCase, start with a lowercase letter, and are up to 64 characters. A Space declares at most 32 roles, and each role lists at most 200 tools. Tool names use letters, digits, `_`, `.`, `:`, and `-`. `connect`, `callback`, and `disconnect` are reserved.

- **Pinned arguments (`args`):** Every call runs with the pinned values regardless of what the page sends. Sending a different value fails with `connector_arg_pinned` and a `pointer` naming the argument. Pin anything viewers shouldn't choose, such as a pipeline, project, or workspace id.
- **Shared reads (`cache`):** For `team` and `personal` roles, Spacefast shares one successful upstream read across viewers for the `cache` window. Writes, `visitor` roles, and tools requiring approval are never shared.

| Cache rule | Behavior |
| --- | --- |
| Cache key | Space, role, connection ID, credential version, tool, and final pinned arguments (order-independent). Cached `ok` answers include `cachedAt`. |
| Upstream budget | 60 upstream reads per role per rolling minute per Space; concurrent viewers wait on a cold key (`cache: "0"` disables sharing but still counts) |
| Over budget | Serves the last cached value for up to an hour past its window, otherwise returns `connectors_unavailable` |

### Bind an account and site serving

[Bind a team or personal account](/connector-accounts#bind-an-account-and-site-serving) to the role. Visitor roles use each visitor's own OAuth account.

### Access, writes, and previews

Check [what the audience can read and write](/connector-accounts#access-writes-and-previews) before you publish or change sharing. Shared accounts restrict writes to signed-in team members and block writes in previews.

### Call from a page

The same page client can [show who’s reviewing the page](/collaboration). Connector watches refresh data on a schedule. The collaboration store receives live room updates.

Install `@spacefast/client` for typed calls. `sf dev` and `sf publish` generate `spacefast.generated.ts` next to your config file automatically (or run `sf client`, passing `--out` to place it elsewhere). When roles are declared, `sf publish` stops if regeneration fails so you never ship stale types; `sf dev` warns and continues.

```bash
npm install @spacefast/client
```

```ts
import { space } from "./spacefast.generated";

const answer = await space.connectors.crm.list_deals({ stage: "won" });
if (answer.state === "ok") render(answer.data);
else showNotice(answer.message);
```

Each generated method knows its HTTP method: read-only tools send `GET`, and write tools send `POST`. Pass `{ idempotencyKey }` as the last argument so a retried write runs once. Pinned arguments are omitted from parameter types, non-identifier tool names use bracket keys (`space.connectors.github["issues.list"]()`), and tools without an output schema return `unknown`.

Keep a read live with `.watch()` or `useConnector` in React. `.watch()` refreshes on an interval (`every` in milliseconds or `"30s"`, `"5m"`, `"1h"`, never under one second) and on window focus while sharing identical requests. Writes cannot be watched.

```ts TypeScript
const deals = space.connectors.crm.list_deals.watch({ stage: "won" }, { every: "60s" });
const stop = deals.subscribe(() => render(deals.getSnapshot()));
```

```tsx React
import { useConnector } from "@spacefast/client/react";
import { space } from "./spacefast.generated";

export function Deals() {
  const deals = useConnector(space.connectors.crm.list_deals, { stage: "won" }, { every: "60s" });
  if (deals.state === "ok") return <DealList deals={deals.data} />;
  return <p>{deals.message ?? "Loading…"}</p>;
}
```

`useConnector` returns `data`, `state`, `message`, `connectUrl`, `approvalUrl`, `cachedAt`, `refreshing`, `error`, and `refresh`, keeping the last good `data` during refreshes and sharing requests across components.

For pages with no build step, import `/__spacefast/client.js` (types live at `/__spacefast/client.d.ts`) or call the route with `fetch`:

```html Plain HTML
<script type="module">
  import { space } from "/__spacefast/client.js";

  const { state, data, message } = await space.connectors.crm.list_deals({ stage: "won" });
  document.querySelector("#deals").textContent = state === "ok" ? JSON.stringify(data) : message;
</script>
```

```js fetch
const args = encodeURIComponent(JSON.stringify({ stage: "won", limit: 5 }));
const response = await fetch(`/__spacefast/connectors/crm/list_deals?__args=${args}`);
const { state, data } = await response.json();
```

Without generated types, every client call uses `GET`; pass `{ method: "POST" }` for writes. With `fetch`, query parameters pass string arguments (`?stage=won`), `__args` passes typed JSON, and `POST` accepts a JSON body of at most 64 KiB. Cross-site calls fail with `browser_origin_not_allowed` when `Sec-Fetch-Site` or `Origin` names another host, and writes always require same-origin proof (`Origin` or `Sec-Fetch-Site: same-origin`). Every response is `private, no-store`.

### Call from Workers

A [Worker](/functions) whose version declares roles receives `env.CONNECTORS`:

```js functions/deals.js
export async function GET(request, { env }) {
  const deals = await env.CONNECTORS.crm.list_deals({ stage: "won" });
  return Response.json(deals);
}
```

The proxy returns the tool's output or throws `ConnectorCallError` with `state.code` (such as `connect_required` or `forbidden`). `env.CONNECTORS.call("crm", "list_deals", args)` returns `{ state, result }` without throwing. Workers forward the request's signed-in viewer, so `visitor` roles, write permissions, and preview write rules match page calls. Worker calls are never shared reads.

### States and errors

A Space call returns `{ state, data }`. When `state` is `ok`, `data` holds the tool's output; every other state returns `data: null` and a user-facing `message`:

| State | What it means | What the page should do |
| --- | --- | --- |
| `ok` | `data` is the provider's payload. HTTP-backed tools add `http` (`status`, `headers`), and shared reads add `cachedAt` | Render `data` |
| `unbound` | No account serves this role yet | Show `message`; the Space's owner binds an account |
| `connect_required` | A `visitor` role needs this viewer's account | Link to `connectUrl` |
| `reconnect_required` | The account's authorization expired | For `visitor` roles, link to `connectUrl`. For `team` or `personal` roles, the team reconnects it; don't show `connectUrl` |
| `approval_pending` | The call is waiting for human approval | Show `message` and link to `approvalUrl` when present |
| `running` | Still executing | Retry shortly (watched reads retry automatically) |

Hard failures return an RFC 9457 problem document with a stable `code`, thrown as `ConnectorError` (`status`, `code`, `message`) by the client (`state: "error"` in `useConnector`):

| Code | Status | When |
| --- | --- | --- |
| [`connection_forbidden`](/errors/connection_forbidden) | 403 | Policy blocks the connector, read tool, or visitor write; approval denied; site serving off; or Space too open for the role |
| [`connector_role_unknown`](/errors/connector_role_unknown) | 404 | The live version doesn't declare this role |
| `connector_tool_not_allowed` | 403 | The role's `tools` list omits this tool |
| `connector_arg_pinned` | 422 | The call sent a different value for a pinned argument |
| `connector_preview_write_not_allowed` | 403 | A preview version tried to run a non-read-only tool on a shared `team` or `personal` role |
| `connector_write_sign_in_required` | 403 | A write on a `team` or `personal` role from someone who isn't a signed-in current member of the owning team |
| [`connector_tool_blocked`](/errors/connector_tool_blocked) | 403 | Team policy blocks this write tool on a `team` or `personal` role |
| [`connector_write_in_read_handler`](/errors/connector_write_in_read_handler) | 403 | A `GET` to a write tool; send `POST` instead |
| [`browser_origin_not_allowed`](/errors/browser_origin_not_allowed) | 403 | Cross-site call, or write without same-origin proof |
| `connectors_unavailable` | 502 or 503 | The provider or Spacefast couldn't answer; retry |

### Change roles without a publish

Use the Space's **Integrations** page or `sf connectors roles` to override, turn off, or reset roles on a live Space without republishing:

```bash
sf connectors roles list --space example
sf connectors roles set crm --connector hubspot --tools list_deals --cache 60s --space example
sf connectors roles remove crm --space example
sf connectors roles reset crm --space example
```

Overrides apply immediately to the live version and persist across future publishes until reset (**Use config file**). Over the API, `config` on [`updateSpace`](/api/reference/spaces/updatespace) replaces the Space's stored settings overlay (except `config.network`). Read `config` and `settingsDigest` from [`getSpace`](/api/reference/spaces/getspace), send back the full `config` with your `config.connectors` change (set a role to `null` to remove it), and pass `settingsDigest` as `baseSettingsDigest`.

## Use connectors from agents, CLI, and API

The `/__spacefast/connectors/...` route answers only the Space's own pages. From an AI agent, script, CI job, or terminal, calls run directly against your credential and team policy, with no Space role, no pinned arguments, and no shared reads.

- **AI agents** use [On-Device MCP](/agents/mcp-server#configure-an-editor) with `sf mcp`. Run `sf mcp install --agent claude-code --local` for Claude Code, then reconnect. The `search_connector_tools` tool finds and runs operations from connected services under your team's rules. Hosted MCP and `sf mcp proxy` omit connector tools and grant no connector scopes.
- **Dashboard Tools view:** Click **See tools** on a connector row (or open [**Connector tools**](https://my.spacefast.com/?to=/:team/connectors/tools) from the command palette) to browse reachable tools, resolved policy effects, input schemas, and declared safety (**Read-only**, **Writes**, or **Destructive**). Run any tool directly from a form or JSON payload.
- **CLI and API** clients can inspect tools and run one tool or a multi-tool sandbox program with `sf connectors run` or [`createConnectorRun`](/api/reference/connectors/createconnectorrun). The [examples below](#inspect-a-connected-tool) show the same call in each interface.

```bash
sf connectors inspect hubspot --query deals
sf connectors connections inspect cxn_abc123
sf connectors run --tool cxn_abc123/issues.list --args '{"limit":5}'
```

| Run status | Meaning |
| --- | --- |
| `running` | Still working. Check again with `sf connectors run inspect` |
| `awaiting_approval` | Parked on a person's decision |
| `succeeded` | Finished. Output is in `result` |
| `failed` | Finished with an RFC 9457 problem document in `error` |
| `expired` | Parked past 15 minutes without a decision |

`sf connectors run` waits up to 30 seconds by default (`--wait` up to 120 seconds) and exits `1` on `failed` or `expired`.

### Limit which connections a key or app can use

By default, a credential with connector scopes reaches every team connection it is allowed to use. Narrow it to specific connections when a script, CI job, or AI client should touch only one account:

- **API keys:** Pass `--connection <connectionId>` (repeatable) on `sf api-keys create` or `sf api-keys update`, or pass `connectorAccess: { connectionIds: ["cxn_abc123"] }` over the API. Remove the limit with `--all-connections` or `connectorAccess: null`. See [API keys](/api-keys#limit-connector-access).
- **OAuth apps and CLI logins:** Open **Choose Connections** on the consent screen, or edit the allowlist later on [**Connected apps**](https://my.spacefast.com/account/connected-apps) without re-authorizing.

Direct lookups of a connection outside a credential's allowlist answer `404` as if it doesn't exist. Tool runs still return a run record (HTTP `200` or `201`): addressing a disallowed connection by ID (`<connectionId>/<tool>`) fails in `error` with `connection_forbidden`, while the short `<connector>/<tool>` form fails with `connection_not_found`; see [Errors](/api/connectors#errors).

## Manage connections and clean up

On [**Connectors**](https://my.spacefast.com/?to=/:team/connectors), open a connector's **Accounts** tab for connection actions:

| Action | What it does | CLI |
| --- | --- | --- |
| **Edit…** | Changes **Label** and the agent note, **What it's for** | `sf connectors connections update` |
| **Check Health** | Probes the provider without changing state | `sf connectors connections health` |
| **Re-Sync Tools** | Re-reads the tool list so added or removed tools show up | `sf connectors connections refresh` |
| **Reconnect…** | Re-authenticates or replaces a key while keeping the id, label, policies, and Space bindings | `sf connectors connections reconnect` |
| **Disconnect…** | Purges the stored credential permanently | `sf connectors connections disconnect` |

Token refresh happens automatically; reconnect only when a connection reports `needs_reauth` or `degraded`, or to rotate an API key. A disconnected account cannot be reconnected — connect again to create a new connection id.

### When a member leaves

Before removing a team member, the dashboard shows their connector dependencies:

- **Personal connections** owned by that member disconnect automatically on removal. Stored credentials are purged, pending sign-ins are canceled, and any Space bindings pointing to them are removed.
- **Team connections** the departing member created stay active while their existing Space bindings stay in place. If an owner or admin rebinds a role on a public, link-shared, or password-protected Space, restore its public-serving allowance before expecting calls to succeed.

### Remove a connector

```bash
sf connectors delete linear --yes
```

Deleting a connector disconnects every account on it, then deletes the connector and its tools. Built-in connectors cannot be removed.

<a id="cli-api-and-sdk"></a>

## CLI, API, MCP, and SDK

Use the same [connected account](#connect-an-account) and team throughout. You need `connectors:read` to inspect tools and `connectors:execute` to run one. Check the [API scopes and team selection](/api/connectors#scopes-and-team-selection) first.

| Interface | Before you start |
| --- | --- |
| CLI | [Sign in](/cli#authentication) and check the account with `sf whoami`. |
| API | Set `SPACEFAST_API_KEY` in your shell. Keep service credentials in the connection. |
| MCP | Use [On-Device MCP](/agents/mcp-server#connector-access) with your CLI login. The examples show [`tools/call` parameters](/agents/mcp-server#call-a-tool). Hosted MCP and the hosted proxy cannot make these calls. |
| JS SDK | [Install the SDK](/api/sdk#install). Set `SPACEFAST_API_KEY` in a server-side environment. |

### List team connectors

Replace `team_example` with your team ID. `listConnectors` lists services registered on that team. To find accounts, run `sf connectors connections list --team team_example` or call [`listConnections`](/api/reference/connectors/listconnections). Use `search_connector_tools` with `action: "search"` to [find a provider operation from MCP](/agents/mcp-server#connector-access).

#### CLI

```bash
sf connectors list --team team_example
```

Reference: [CLI reference: sf connectors list](/cli/reference/connectors#sf-connectors-list)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/connectors?team=team_example" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/connectors](/api/reference/connectors/listconnectors)

#### MCP

```json
{
  "name": "listConnectors",
  "arguments": { "team": "team_example" }
}
```

Reference: [On-Device connector access](/agents/mcp-server#connector-access) · [listConnectors](/api/reference/connectors/listconnectors)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connectors = await client.get("/v1/connectors", {
  query: { team: "team_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/connectors](/api/reference/connectors/listconnectors)

For a working example of browser pairing and a restricted role, run the [live dashboard](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/live-dashboard) locally.

### Inspect a connected tool

Suppose your team connected an issue tracker. Replace `cxn_example` with the connection ID for the account you intend to use. Check the address, input schema, safety, and policy effect. If the results include several accounts, confirm the account before running anything.

#### CLI

```bash
sf connectors connections inspect cxn_example --team team_example --query issues --json
```

Reference: [Inspect a connection](/cli/reference/connectors#sf-connectors-connections-inspect-connection)

#### API

```bash
curl --fail-with-body -sS \
  'https://api.spacefast.com/v1/connectors/connections/cxn_example/tools?team=team_example&query=issues' \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [List connection tools](/api/reference/connectors/listconnectiontools)

#### MCP

```json
{
  "name": "search_connector_tools",
  "arguments": {
    "action": "search",
    "team": "team_example",
    "connector": "cxn_example",
    "query": "issues"
  }
}
```

Reference: [Search and describe provider tools](/agents/mcp-server#connector-access)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const { SPACEFAST_API_KEY: apiKey } = process.env;
if (!apiKey) throw new Error("Set SPACEFAST_API_KEY before running this example.");
const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey,
});
const page = await client.get("/v1/connectors/connections/{connectionId}/tools", {
  path: { connectionId: "cxn_example" },
  query: { team: "team_example", query: "issues" },
});
console.log(page.data);
```

Reference: [TypeScript SDK](/api/sdk) · [List connection tools](/api/reference/connectors/listconnectiontools)

If MCP search omits `inputSchema`, copy the exact `address` into a second call. Here `issues.list` is an example tool name. Your service supplies its own names and arguments.

```json
{
  "name": "search_connector_tools",
  "arguments": {
    "action": "describe",
    "team": "team_example",
    "address": "cxn_example/issues.list"
  }
}
```

### Run a read-only tool

Choose a tool with `safety: "read_only"`. Stop if the effect is `block`. Replace the sample address and arguments with the ones you checked. In this example the tool accepts a `limit` of five issues.

#### CLI

```bash
sf connectors run --team team_example --tool cxn_example/issues.list \
  --args '{"limit":5}' --json
```

Reference: [Run a connector tool](/cli/reference/connectors#sf-connectors-run-code)

#### API

```bash
curl --fail-with-body -sS 'https://api.spacefast.com/v1/connectors/runs?team=team_example' \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"input":{"kind":"tool","address":"cxn_example/issues.list","args":{"limit":5}}}'
```

Reference: [Create a connector run](/api/reference/connectors/createconnectorrun)

#### MCP

```json
{
  "name": "search_connector_tools",
  "arguments": {
    "action": "execute",
    "team": "team_example",
    "address": "cxn_example/issues.list",
    "arguments": { "limit": 5 }
  }
}
```

Reference: [Run a connected service through On-Device MCP](/agents/mcp-server#connector-access)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const { SPACEFAST_API_KEY: apiKey } = process.env;
if (!apiKey) throw new Error("Set SPACEFAST_API_KEY before running this example.");
const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey,
});
const run = await client.post("/v1/connectors/runs", {
  query: { team: "team_example" },
  body: {
    input: { kind: "tool", address: "cxn_example/issues.list", args: { limit: 5 } },
  },
});
console.log(run.id, run.status);
```

Reference: [TypeScript SDK](/api/sdk) · [Create a connector run](/api/reference/connectors/createconnectorrun)

### Check the run

An HTTP success can still carry a failed run. On the run record, look for `succeeded` before using `result`. If the run is still processing, inspect the existing `cxr_` ID. If it needs approval, let a person [review the exact action](/tool-approvals#approve-or-deny-a-parked-run). Keep the original run ID to check the outcome.

#### CLI

```bash
sf connectors run inspect cxr_example --team team_example --json
```

Reference: [Inspect a run](/cli/reference/connectors#sf-connectors-run-inspect-run)

#### API

```bash
curl --fail-with-body -sS 'https://api.spacefast.com/v1/connectors/runs/cxr_example?team=team_example' \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [Get a connector run](/api/reference/connectors/getconnectorrun)

#### MCP

```json
{
  "name": "getConnectorRun",
  "arguments": { "team": "team_example", "runId": "cxr_example" }
}
```

Reference: [On-Device connector access](/agents/mcp-server#connector-access) · [Get a connector run](/api/reference/connectors/getconnectorrun)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const { SPACEFAST_API_KEY: apiKey } = process.env;
if (!apiKey) throw new Error("Set SPACEFAST_API_KEY before running this example.");
const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey,
});
const run = await client.get("/v1/connectors/runs/{runId}", {
  path: { runId: "cxr_example" },
  query: { team: "team_example" },
});
if (run.status === "succeeded") console.log(run.result);
if (run.status === "failed") console.error(run.error);
```

Reference: [TypeScript SDK](/api/sdk) · [Get a connector run](/api/reference/connectors/getconnectorrun)

The `search_connector_tools` result uses MCP status names. It returns `completed` on success and `error` on failure. For `user_approval_required`, give the person the `approvalUrl` and follow the returned `resumePrompt` with the original `executionId`. For `waiting_for_interaction`, check the same run using `action: "resume"`. This cannot grant approval or start a second call.

```json
{
  "name": "search_connector_tools",
  "arguments": {
    "action": "resume",
    "team": "team_example",
    "executionId": "cxr_example"
  }
}
```

## Reference

- [`sf connectors`](/cli/reference/connectors#sf-connectors) — every CLI command, flag, and exit code
- [Connectors API](/api/connectors) — `/v1/connectors` endpoints, scopes, and errors
- [MCP server](/agents/mcp-server) — On-Device MCP setup for local AI agents
