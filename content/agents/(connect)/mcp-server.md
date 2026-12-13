---
title: MCP server
description: Choose hosted or On-Device MCP, call a tool, and check what your agent can access.
sidebar:
  order: 4
  label: Hosted and On-Device MCP
---

Use **hosted MCP** to work with a Space from a chat app. Choose **On-Device MCP** for a local project or a service your team connected to Spacefast. If you're already connected, [try a read-only call](#call-a-tool) or [look up a tool](/agents/mcp-tools).

<a id="two-runtimes-one-tool-set"></a>

To compare both catalogs without signing in, use the [offline MCP explorer](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/mcp-tool-explorer). It checks arguments against the published schemas without sending your call.

## Choose a connection

Check the server URL or command in your client's MCP settings. A local command can still run tools on the hosted server.

| Client setting | Where tools run | How you sign in | Use it for |
| --- | --- | --- | --- |
| `https://mcp.spacefast.com` | Hosted, over Streamable HTTP | Authorize the client with OAuth | A chat app or editor with MCP OAuth |
| `sf mcp proxy` | Hosted, through a local stdio process | Your CLI login | An editor that speaks stdio or lacks MCP OAuth |
| `sf mcp` or `npx -y spacefast mcp` | On your device, over stdio | Your CLI login or `SPACEFAST_TOKEN` | Linked projects, workspace files, and [team connectors](#connector-access) |

All three accept inline `files` or a completed `uploadId` for [publishing](#publish). Only On-Device MCP can read a workspace path, and that needs the standalone or Homebrew `sf` on macOS or Linux. With `npx`, the npm package on Node.js, or Windows, send the files inline, upload them first, or run [`sf publish`](/cli/reference/publish) in a terminal.

For [Claude Desktop](/setup/claude-desktop) or another chat app, [follow your client's setup guide](/setup). The hosted endpoint also answers on `/mcp` and `/mcp/` on the `mcp.` hostname. Use the MCP hostname even if you already call the REST API.

### Configure an editor

[`sf setup agent`](/cli/reference/setup#sf-setup-agent) installs skills and configures the hosted proxy by default. To set up MCP alone, [install the CLI](/cli#install) and pick **one** of these [`sf mcp install`](/cli/reference/mcp#sf-mcp-install) commands for [Claude Code](/setup/claude-code). Replace `claude-code` with your [client](/setup/any-mcp) when appropriate.

| Connection | Command |
| --- | --- |
| Hosted through the CLI | `sf mcp install --agent claude-code` |
| Hosted with the editor's OAuth flow | `sf mcp install --agent claude-code --remote --oauth` |
| On-Device | `sf mcp install --agent claude-code --local` |

For the proxy or On-Device setup, run [`sf login`](/cli/reference/login#sf-login) first to work with your team's Spaces. Reconnect your client after a change. If it asks for a command and arguments separately, set the command to `sf` and use `["mcp"]` for On-Device or `["mcp", "proxy"]` for the [hosted proxy](/cli/reference/mcp#sf-mcp-proxy). See [Ways to connect](/connect) for other options.

### Limit what the connection can do

| Goal | Hosted URL | On-Device command |
| --- | --- | --- |
| Read without making changes | `https://mcp.spacefast.com/?access=read` | `sf mcp --read-only` |
| Limit permissions to Spaces and domains | `https://mcp.spacefast.com/?groups=spaces,domains` | `sf mcp --groups spaces,domains` |
| Work on one Space by ID | `https://mcp.spacefast.com/?space=spc_example` | `sf mcp --space spc_example` |
| Shorten the tool list for everyday tasks | `https://mcp.spacefast.com/?toolsets=core` | `sf mcp --toolsets core` |

The [proxy](/cli/reference/mcp#sf-mcp-proxy) accepts the same flags as the On-Device examples. Replace `spc_example` with the Space ID from [`listSpaces`](/api/reference/spaces/listspaces). The Space restriction limits which Space the connection can use. It leaves the OAuth scopes unchanged.

The `toolsets` setting filters the tools a client can discover and call through that connection. It leaves the underlying permissions unchanged. For access control, use read-only mode or permission groups. Your team role and [approval rules](/agents/permissions) still apply.

## Authentication

### Hosted

Hosted MCP requires OAuth to publish or access your account. A client that supports MCP Apps can show a sign-in prompt on the first publish. Other clients sign in when they connect. A `401` response includes a `WWW-Authenticate` challenge pointing at the resource metadata document. The server accepts Bearer and DPoP and returns a DPoP challenge to a DPoP request.

The resource identifier is the MCP origin itself. A platform OAuth token not bound to the MCP resource is rejected here, even though it's a valid Spacefast token.

The consent screen lists what your client requests. Common scopes include the following.

| Scope | What it grants |
|---|---|
| `teams:read` | Read the teams the account belongs to |
| `teams:create` | Create teams |
| `teams:members.write` | Invite people to teams that the account can administer |
| `account:read` | Read personal settings, notifications, and account history |
| `account:write` | Update settings and notification state. Sensitive changes still need approval |
| `spaces:read` | Read Spaces, versions, and build status |
| `spaces:write` | Create and update Spaces and their settings |
| `spaces:rename` | Rename Space slugs and managed addresses |
| `spaces:access.write` | Change who can open a Space, including making it public through its published configuration |
| `versions:download` | Read files from deployment versions |
| `publish:write` | Publish new immutable versions |
| `domains:read` | Read Space hostnames and certificate status. Read domain registrations and DNS records when enabled |
| `domains:write` | Manage Space hostnames. Start domain purchases and manage DNS records when enabled |
| `billing:read` | Read team plans, subscriptions, usage, and saved payment method details |
| `oauth-apps:write` | Register and manage the team's Sign in with Spacefast apps |
| `person-pages:read` | Read private pages other people shared with the account personally |
| `offline_access` | Refresh access without another interactive sign-in |

The default grant leaves out `spaces:delete` and `billing:purchase`. A request to delete a Space needs the right scope or temporary approval for that Space. To list pages shared with you personally, request `person-pages:read`. Hosted MCP carries no connector scopes.

Check `_meta["spacefast/requiredScopes"]` in `tools/list` for the tool's baseline scopes. An empty list can still require an account or permissions for the particular target. A tool appearing in the list does not guarantee that the current credential can run it.

Read each operation's required scopes in its tool schema and the [API reference](/api/reference). `publish` requires `publish:write`; deployment and analytics reads require `spaces:read`. Domain inspection also needs the domain scopes declared by its tool.

A scope shortfall applies to the requested operation. A credential that can read analytics may still lack access to domains.

The hosted server mints a delegation token for each authenticated request instead of handing your client a Spacefast API key. That delegation token lives five minutes and carries the source credential's policy verbatim, so a leaked MCP session can't be replayed against the wider API.

Hosted requests are rate limited to 600 per minute per credential and 300 per minute per IP. That limit is tracked separately from the general `/v1` REST API budget in [Rate limits](/api/rate-limits) and returns HTTP `429` with [`rate_limited`](/errors/rate_limited).

<a id="local"></a>

### On-Device

[`sf mcp`](/cli/reference/mcp#sf-mcp) resolves your CLI login. Standalone runs of `@spacefast/mcp` read `SPACEFAST_TOKEN`. Keep credentials in the process environment and out of shared editor settings and chat. If you publish while signed out, follow the [claim instructions](/agents/anonymous-and-claim).

| Variable | Effect |
|---|---|
| `SPACEFAST_TOKEN` | Bearer token for API calls |
| `SPACEFAST_API_URL` | API base URL |
| `SPACEFAST_MCP_WORKSPACE_ROOT` | Pins the one directory `publish` may read from |

## Available tools

Start with the [MCP tool reference](/agents/mcp-tools). The [discovery card](https://api.spacefast.com/.well-known/mcp/server-card.json) describes the hosted catalog. Your client's `tools/list` gives the names and input schemas available on your connection.

Use the API operation tool directly. For example, [`searchDocs`](/api/reference/docs/searchdocs) searches documentation, [`getDocsPage`](/api/reference/docs/getdocspage) reads an exact slug, [`listSpaces`](/api/reference/spaces/listspaces) finds Spaces, and [`promoteSpaceVersion`](/api/reference/versions/promotespaceversion) promotes a ready version. Hosts that support tool discovery can load operations on demand.

Space Apps provide visual views through tools such as `show_space_deployments`, `show_space_domains`, and `show_space_analytics`. Use `show_domains` for the domain library. These views and the publish card remain available alongside operation tools.

To review a deployed version, read the pinned target with [`getSpaceVisualPreview`](/api/reference/spaces/getspacevisualpreview), capture a screenshot with [`getSpaceVersionVisualScreenshot`](/api/reference/versions/getspaceversionvisualscreenshot), and read [version comments](/api/reference/versions/listspaceversioncomments). For live Space thumbnails and public `1200x630` page cards, use the HTTP endpoints [`getSpaceThumbnail`](/api/reference/spaces/getspacethumbnail) and [`getPageScreenshot`](/api/reference/spaces/getpagescreenshot).

`publish` publishes files, `operation_status` checks an active publish, and `resume_execution` continues a saved execution after approval. `choose_space` asks you to pick a Space when the target is unclear, and `cli_login` signs the `sf` CLI in with this connection's access when you ask for it. Read each tool's schema before calling it.

Results from the built-in tools are capped at 24,000 characters of text across the whole structured value, with an explicit truncation marker. Source-file views refuse results over 1 MiB with `source_result_too_large`.

### Call a tool

After your client connects, ask it to list the available tools. If you're building a client, send this JSON-RPC request over the connection.

```json
{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
```

Find `searchDocs` in `result.tools` and read its `inputSchema`. If the response includes `nextCursor`, send it as `params.cursor` to read the next page. Use the exact tool name in `tools/call`.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "searchDocs",
    "arguments": { "q": "custom domains", "limit": 3 }
  }
}
```

Check for a JSON-RPC `error` or `result.isError` before using the result. Pick a page slug from the matches and pass it to `getDocsPage`. The **MCP** tabs in these docs show the `params` object. For example, use the following to read the quickstart.

```json
{"name":"getDocsPage","arguments":{"slug":"quickstart"}}
```

Most operation tools use the API's `operationId` as the name. Put path and query fields directly in `arguments`. For a JSON request body, use `arguments.body`. Check the tool schema first. Tools such as [`publish`](#publish) accept their own inputs. [Try the same read with the CLI, API, MCP, or SDK](/reference#follow-one-operation-across-interfaces).

### Connector access

Use On-Device MCP with a CLI login that has `connectors:read`. [`listConnectors`](/api/reference/connectors/listconnectors) lists team connectors. To find operations in the **connected service**, call `search_connector_tools`. Each provider's operations appear in the results of this tool. Hosted MCP and `sf mcp proxy` omit connector tools.

Replace `examples` with your team slug. Keep the same team on subsequent calls. [Compare each step with the CLI, API, and SDK](/connectors#inspect-a-connected-tool).

```json
{
  "name": "search_connector_tools",
  "arguments": { "action": "search", "team": "examples", "query": "list issues" }
}
```

1. Pick a result and confirm the account. Use `action: "describe"` with its exact `address` to read the input schema and policy.
2. To run it, use `action: "execute"` with the same `address` and an `arguments` object matching that schema. Execution requires `connectors:execute` and follows [the team's policy](/connectors).
3. If it pauses, give the person the `approvalUrl`. Follow the returned `resumePrompt` with the original `executionId`. The gateway also accepts `action: "resume"` with that ID and team to [check the pending run](/connectors#check-the-run) without repeating or approving it.

### If a tool is missing

Check the URL or command, selected Space, [permissions and tool filters](#limit-what-the-connection-can-do), and whether the client has finished sign-in. Reconnect after changing the setup. A read-only connection omits tools that can change data, including the connector gateway. If a listed operation requests more access, review the requested scopes and team before approving. [Dashboard-only decisions](/agents/permissions#what-always-needs-a-person) still require you.

### `publish`

`publish` is synchronous by default. It waits for the version to finalize and returns the receipt.

| Field | Type | What it does |
|---|---|---|
| `path` | string | Local runtime only, with the standalone or Homebrew `sf` on macOS or Linux. One local directory, file, or archive. Omit `path`, `files`, and `uploadId` to publish the current workspace |
| `uploadId` | string | A completed durable upload from [`completeUpload`](/api/reference/spaces/completeupload), for files too big to send inline. Reuse it when retrying |
| `files` | array of 1 to 1000 | Inline files. Each is `{ path, content, encoding }` with `encoding` one of `utf8` or `base64`, default `utf8` |
| `spaceId` | string starting `spc_` | Update this Space. Omit to create one, or on local to use the Space linked to this workspace |
| `teamId` | string | Destination team ID or slug for a new Space. Send one after a [`team_required`](/errors/team_required) error |
| `access` | `private`, `parent_team`, or `public` | Initial root access for a Space this publish creates (`parent_team` needs Enterprise subteams). Omit unless the user names who should see it so the team's default access applies. Invalid with `spaceId` |
| `createNew` | boolean, default `false` | Local runtime only. Forces a separate Space. Invalid with `spaceId` |
| `slug` | string, 2 to 55 | Slug for a new Space |
| `title` | string, 1 to 255 | Title for a new Space |
| `description` | string, up to 2000 | Changelog for this version. It does not change the Space description |
| `requestId` | string, 16 to 200 | Idempotency handle. Reuse the same value only when retrying a call that timed out |

Send at most one of `path`, `files`, and `uploadId`. Hosted MCP needs one of `files` or `uploadId`. To publish a private one-page site on a team you manage, replace `examples` with the team slug and send these `publish` arguments on a hosted connection.

```json
{
  "teamId": "examples",
  "access": "private",
  "files": [
    { "path": "index.html", "content": "<h1>Workshop schedule</h1>" }
  ]
}
```

To publish the local `dist` directory to a linked Space with On-Device MCP, check the target with [`sf status`](/cli/reference/status#sf-status) first. Then send these `publish` arguments.

```json
{
  "path": "dist",
  "description": "Fix the pricing table"
}
```

The result carries `status` of `publishing` or `published`, `liveUrl`, `immutableUrl`, and a `receipt` with the Space, the version, and any diagnostics. When `status` is `publishing`, `result.job.poll` holds the handle for `operation_status`.

Archives are recognized by extension: `.zip`, `.tar`, `.tgz`, `.tar.gz`.

To publish a [SpacePress](/spacepress) app to a team-owned Space, send the complete source inline or pass a local project directory on a supported On-Device installation. Include the app configuration, `sp/schema.ts` for [collections](/collections) and the [database](/database), any actions, pages, and public assets.

Direct MCP publishing accepts an app-only `spacefast.config.ts` or a separate `spacepress.config.ts`. Supply any separate serving settings in a resolved `sf.jsonc`. Use `sf publish` or a source build to evaluate full TypeScript serving settings or combined runtimes. Before committing source edits, call [`getApprovalPolicy`](/api/reference/agent/getapprovalpolicy) with `spaceId` to check the Space's `code_and_deploy` policy (`allow`, `ask`, or `block`).

### `operation_status`

| Field | Type | What it does |
|---|---|---|
| `url` | string | Copy `publish.result.job.poll.url`. Prefer it when present |
| `operationId` | string | Copy `publish.result.job.poll.operationId` |

Send one of the two:

```json
{ "operationId": "opr_7f2b8c1d4e5a6b7c" }
```

Wait `result.retryAfter` seconds between requests. Stop when `result.done` is true. Report success only when `result.status` is `succeeded`. A job can also fail or be canceled. A `skipped` build never ran.

### Find documentation

Call [`searchDocs`](/api/reference/docs/searchdocs) with a query, then [`getDocsPage`](/api/reference/docs/getdocspage) with the returned slug (`GET /v1/docs/search` and `GET /v1/docs/pages/{slug}`). Read the operation schemas in the [API reference](/api/reference) for their input envelopes.

For an error, open the problem document's `type` URL to read its matching error page.

## Approvals

An operation can pause before Spacefast sends the API request. Follow its approval link, review the exact action, and accept, decline, or cancel in the dashboard. A REST client can check the decision with [`getApproval`](/api/reference/agent/getapproval).

For a paused MCP call, follow its `resumePrompt` and call `resume_execution` with the original `executionId` when requested. Hosted MCP waits for a decision in Spacefast. An On-Device client can also ask for a decision or form input inline. Send an answer only after the person confirms it. For [connector calls](#connector-access), use the continuation tool named in the receipt.

A paused operation waits up to 24 hours for a decision. Resume continues the saved operation, including after a server restart. See [`resumeAction`](/api/reference/agent/resumeaction) for the API equivalent. Do not repeat a pending call or one whose outcome is uncertain. If a publish is already running, use [`operation_status`](#operation_status).

See [Agent permissions](/agents/permissions) for the actions that require a person and the scope of standing access.

## Local file access

Only the local runtime reads files, and it reads them from one directory.

The workspace root is resolved in this order:

1. `SPACEFAST_MCP_WORKSPACE_ROOT`, or the `--workspace-root` flag on `sf mcp`.
2. The first `file:` root your MCP client advertises. The server asks once per session and remembers the answer, so changing roots mid-session has no effect.
3. The directory the server process started in.

Setting the environment variable turns off root discovery. The variable wins and your client's advertised root is ignored.

Inside that root, `publish` refuses a few things outright:

- Absolute paths. Every `path` must be relative to the workspace root.
- Any path that escapes the root.
- Symbolic links, and anything that is not a regular file or a directory.
- Paths that look like credential material.

Some files never upload, at any depth: `.env` and every `.env.*`, `.git`, `node_modules`, `.ssh`, `.aws`, `.npmrc`, `.netrc`, `.DS_Store`, key material such as `*.pem`, `*.key`, `id_rsa`, and `.spacefast/state.json`.

Size caps are checked before any bytes are read:

| Cap | Value |
|---|---|
| Total upload, folder or archive | 128 MiB |
| One regular file | 1 GiB |
| File count | 100,000 |
| One path | 1,024 bytes |

> [!CAUTION]
> **Anonymous publishes fail closed**
>
> When the local runtime publishes anonymously but cannot save the Space key to `.spacefast/state.json`, the tool call fails instead of printing the credential. Fix the directory permissions and publish again.
