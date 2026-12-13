---
title: Edge, access, app and build logs
description: Trace a request, a build, or an application error.
sidebar:
  label: Logs
  order: 3
---

If a student can load the workshop page but can’t reserve a place, start with the booking request. Record the version, hostname, path, time with time zone, HTTP method and response status. Leave credentials and private details out of shared notes.

## Four streams

Open [**Logs**](https://my.spacefast.com/?to=/:team/:space/logs) in the Space or run these commands from the linked project. For a build failure, use the build ID from the receipt.

| Question | Dashboard | CLI |
| --- | --- | --- |
| Did the edge serve a cached response, block a request or issue a challenge? | **Logs → Edge Logs** | `sf logs edge --json` |
| Did the request reach the origin? | **Logs → Access** | `sf logs --json` |
| What did the handler, Worker, job or connector report? | **Logs → App** | `sf logs runtime --json` |
| Why did the proposed version fail to build? | **Builds** → select the build | `sf builds logs "$BUILD_ID"` |

A cached workshop page can appear only in Edge Logs. A booking can reach the app and fail a registration check. Match the method, hostname, path, status and time across the logs. If a runtime entry includes a request ID, use it to find related app messages. [Trace one visit](/guides/trace-request) to try this on your Space.

For audience trends use [Spacefast Stats](/stats). For traffic totals use [Requests and bandwidth](/requests). To see who changed a setting use [Activity](/activity).

Access, edge and app logs belong to a Space. Teams that are or have been on Enterprise restrict access to Space logs to owners and admins. Build logs belong to one build.

## Read logs from the CLI

[`sf logs`](/cli/reference/logs#sf-logs-target-kind) defaults to access logs for the linked Space. Specify a Space ID, slug, live URL or custom domain to select another Space. The log kind can be `access`, `edge` or `runtime`. Replace the example slug and URL with your own.

```bash
sf logs
sf logs edge
sf logs runtime
sf logs example runtime
sf logs https://example.space.fast/ access
sf logs runtime --follow
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--limit` | 50 | Entries per page, 1 to 100 |
| `--follow`, `-f` | off | Polls for new entries until Ctrl-C |
| `--wait-timeout` | none | With `--follow`, stops after the specified number of seconds and exits 0 |
| `--cursor` | none | Continues from the previous page’s cursor |
| `--since`, `--until` | none | Sets the time window with ISO 8601 timestamps in UTC |
| `--hostname` | none | Selects one assigned hostname for access or edge logs |
| `--request-id` | none | Runtime messages for a request |
| `--handler` | none | Runtime messages from one handler |
| `--version` | none | Runtime messages attributed to a version ID |
| `--source` | `all` | Runtime source, one of `all`, `box`, `worker`, `job` or `connector` |

The CLI rejects `--request-id`, `--handler`, `--version` and `--source` on access and edge logs. See [Edge request logs](#edge-request-logs) for additional filters.

`--follow` polls every 2 seconds while entries arrive. After each poll with no new entries, it doubles the interval up to 30 seconds. It remembers the last 5,000 entries to avoid repeats. For edge logs, choose either `--follow` for new requests or `--cursor` to page through an existing result.

`--follow --json` writes one JSON object per line. This example prints errors and ignores the final `{"data":{"followed":true,"kind":"runtime"}}` receipt.

```bash
sf logs runtime --follow --json | jq 'select(.level == "error")'
```

## What an entry carries

Access entries carry the time, host, method, path, status and byte count. The dashboard shows **Time**, **Host**, **Method**, **Path** and **Status**.

App logs contain messages your code emits. A successful request can have no app log entry if the handler wrote nothing. A Space that serves only static files has no runtime output.

| Runtime field | Meaning |
| --- | --- |
| `timestamp` | When the code wrote the line |
| `level` | `debug`, `info`, `warn` or `error` |
| `requestId` | Request ID, when available. Pass it to `--request-id` |
| `handlerName` | Handler that wrote the line, when available |
| `versionId` | Version that handled the request, when available |
| `message` | What your code logged |
| `metadata` | Structured data logged alongside the message |

## Indexing delay and empty pages

Runtime lines take time to reach the index after a request finishes. If you just reproduced an error, wait for the logs to arrive and check again before concluding the handler never ran.

**An empty page can have more results.** If the response includes `hasMore: true`, the scan stopped early. Pass the returned cursor to `--cursor` to read the next page.

## Edge request logs

Edge Logs show cache hits, rate limits and browser challenges that never reach the origin. Each query covers one assigned hostname and defaults to the primary hostname. Query a bare domain and its `www` counterpart separately.

For example, replace the slug and hostname below with your own to inspect rate limits and denied requests.

```bash
sf logs edge --space example
sf logs edge --space example --hostname example.space.fast --status 429
sf logs edge --space example --status 403 --json
```

| CLI flag | Selects |
| --- | --- |
| `--hostname` | One hostname assigned to the Space |
| `--remote-addr` | Client IPv4 or IPv6 source address |
| `--ja3-hash` | JA3 TLS fingerprint, exactly 32 hexadecimal characters matched in lowercase |
| `--method` | HTTP method such as `GET` or `POST`, matched in uppercase |
| `--status` | HTTP response status such as `403` or `429` |
| `--user-agent` | Exact complete `User-Agent` header value |
| `--asn` | Autonomous system number of the source IP |
| `--since`, `--until` | Start and end timestamps in UTC |

Repeat `--remote-addr`, `--ja3-hash`, `--method`, `--status`, `--user-agent` or `--asn` to match any of several values within one field. Different fields must all match. For example, `--method POST --status 403 --status 429` selects POST requests with either status. Supply `--hostname`, `--since` and `--until` only once each.

Each query defaults to the past hour and can span at most one hour within the past 24 hours. Plan retention can shorten that window. For older traffic totals, use [Requests and bandwidth](/requests).

Inspect `timestamp`, `hostname`, `method`, `path`, `status`, `durationMs` and `cacheStatus`. When available, entries also include client IP, user agent, country, `rateLimited`, `rateLimitReason` and `defensiveMode` details such as `cookieStatus`, `challengeReason` and `challengeResult`. Spacefast redacts access credentials in URLs. Review other personal data before sharing a log.

Each page contains up to 100 entries, with up to 5,000 entries per query. Cursors preserve the original snapshot and filters for five minutes. If a cursor expires, start a new query. An `edge_logs_truncated` warning means the query reached the record limit. Narrow the time window or add filters to see the missing results.

## Filters

For a booking failure, start with a short window around the reported time. If the code logged a request ID, set `REQUEST_ID` to that value. To inspect messages for the affected version, set `VERSION_ID` to its ID from the release receipt.

```bash
sf logs runtime --request-id "$REQUEST_ID" --json
sf logs runtime --version "$VERSION_ID" --json
```

A filtered scan can return fewer entries than `--limit`. Check the cursor even when the first page is empty. If a source filter returns nothing, remove `--source` to include older lines without source information.

## Retention

Runtime log retention depends on the plan. Personal keeps 1 day, Go keeps 3 days and Pro keeps 7 days. Enterprise offers custom retention and log drains. Edge logs reach back at most 24 hours. Build logs stay with each version.

If the service shortens a query to the plan’s retention window, the `log_retention_clamped` warning gives the effective `since`. An edge query that starts more than 24 hours ago fails validation. See [Limits](/limits) and [Pricing](/pricing).

## Build logs

Set `BUILD_ID` to the build ID from the receipt. Use [`sf builds logs`](/cli/reference/builds#sf-builds-logs-build) to read the output or follow it until the build finishes.

```bash
sf builds logs "$BUILD_ID"
sf builds logs "$BUILD_ID" --follow
```

Use `--limit` for 1 to 100 lines and `--cursor` for another page. In the dashboard, open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) and choose a run to see its output as it builds.

## API

| Operation | Route |
| --- | --- |
| [`listSpaceAccessLogs`](/api/reference/activity/listspaceaccesslogs) | `GET /v1/spaces/{spaceId}/logs/access` |
| [`listSpaceEdgeLogs`](/api/reference/activity/listspaceedgelogs) | `GET /v1/spaces/{spaceId}/logs/edge` |
| [`listSpaceRuntimeLogs`](/api/reference/activity/listspaceruntimelogs) | `GET /v1/spaces/{spaceId}/logs/runtime` |
| [`listBuildLogs`](/api/reference/builds/listbuildlogs) | `GET /v1/builds/{buildId}/logs` |

## CLI, API, MCP, and SDK

### Read Space runtime logs

Use your own Space ID or slug to retrieve up to 50 recent app log entries.

#### CLI

```bash
sf logs example runtime --limit 50
```

[CLI reference for sf logs](/cli/reference/logs#sf-logs-target-kind)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/logs/runtime?limit=50" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

[API reference for GET /v1/spaces/{spaceId}/logs/runtime](/api/reference/activity/listspaceruntimelogs)

#### MCP

```json
{
  "name": "listSpaceRuntimeLogs",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "limit": 50
  }
}
```

[MCP server reference](/agents/mcp-server#available-tools) · [Tool schema for listSpaceRuntimeLogs](/api/reference/activity/listspaceruntimelogs)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const logs = await client.get("/v1/spaces/{spaceId}/logs/runtime", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 50 },
});
```

[TypeScript SDK reference](/api/sdk) · [API operation GET /v1/spaces/{spaceId}/logs/runtime](/api/reference/activity/listspaceruntimelogs)
