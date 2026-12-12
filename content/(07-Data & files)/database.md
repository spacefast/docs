---
title: Database
description: Compare live MySQL, SpacePress previews, and Worker SQL. Inspect tables, open the SQL console, and find backups.
sidebar:
  order: 1
  label: Database
---

Each provisioned Space gets a dedicated MySQL database. Spacefast manages the connection. You can inspect it even when the Space only serves static files.

## How a Space gets a database

Use [SpacePress](/spacepress) for collections and app records. A Worker can run SQL directly on the live database, even in a project without SpacePress.

| What you need | Live version | Preview version |
| --- | --- | --- |
| [Editable content](/collections) and [app records](/tables) in SpacePress | The Space's MySQL database | An isolated SQLite database for that version |
| Direct SQL in a [Worker](/functions) | `env.DB` uses the Space's MySQL database | Every `env.DB` call, including reads, fails with `relay_forbidden` |
| Inspect the Space's MySQL tables | `sf db tables`, `sf db rows`, or the SQL console | These commands do not show preview records |

Promoting a version uses the live database. Preview records stay in the preview. Use a dedicated test Space for live Worker SQL checks.

> [!CAUTION]
> There is no external connection string. Open the [single-use SQL console](#open-the-sql-console) for direct access. Do not copy console links into app code.

## Query from code

<a id="visitor-scoped-spacepress-queries-spacepressserverdb"></a>

### Visitor-scoped SpacePress queries

In a [page](/pages), import `db` from `"spacepress/server"` or use the page's `db` prop. A [query or mutation](/actions) receives `ctx.db`. These reads respect access rules for the current visitor. For example, `ctx.db.bookings.list({ limit: 20 })` returns up to 20 bookings that visitor can read.

<a id="trusted-typed-orm-db"></a>

### Trusted operations

`ctx.db.system` bypasses access checks. Limit it to a specific operation after checking the caller and the input. [Create a booking](/tables#create-a-booking-for-the-signed-in-student) shows how to derive the owner ID on the server. In a [background job](/jobs), `ctx.db` already has system access.

### Direct SQL from Workers (`env.DB`)

The Worker binding uses a D1-shaped interface backed by MySQL. Check connectivity on a live test Space with a query that reads no customer data.

```ts functions/api/check-db.ts
export async function GET(request: Request, { env }: { env: { DB: D1Database } }) {
  const { results } = await env.DB.prepare("SELECT 1 AS connected").all();
  return Response.json(results);
}
```

Open `/api/check-db` and look for the `connected` value. Bind parameters with `.bind(...)` when a query takes input. Direct SQL does not apply SpacePress record permissions. For visitor data, consider [calling an app action](/actions#call-actions-from-workers).

## Declarative access control, search, and migrations

### Role ladder and row-level filters

SpacePress checks roles in the order `guest < subscriber < author < editor < admin`. A role requirement admits that role and higher ones. Use [row filters and field masks](/tables) for personal records and [test with separate users](/protect-pages).

### Full-text search (`.searchable()`)

[Configure search](/search-and-feeds) to limit the fields that contribute to results.

### Forward-only SQL migrations and retention

Review [schema changes](/schema-changes) before a release. For older content, check [revision history and retention](/drafts).

## Inspect tables and rows

`sf db tables` and `sf db rows` work on any provisioned Space, regardless of runtime. They list your Space's tables and the tables your code created, excluding Spacefast's internal tables. Use an existing table name from `sf db tables`. The examples below assume a test table named `notes` with columns `id` and `title`. Check the ID returned by `add` before you update that row.

```bash
sf db tables
sf db rows list notes --limit 20
sf db rows list notes --where title="First note"
sf db rows add notes --data '{"title":"First note"}'
sf db rows update notes --key id=1 --set title="Updated note"
```

- `sf db rows list` returns 1 to 100 rows per page (default 50) in primary-key order. Secret columns such as password hashes and session tokens read as `[redacted]`.
- `add`, `update`, and `delete` accept up to 50 rows in one transaction (either all changes apply or none do).
- Rows are editable only when the table has a primary key with no binary or secret column, uses InnoDB, and has no triggers. You cannot write to binary, generated, or secret columns.
- `sf db rows delete` prompts for confirmation; pass `--yes` for non-interactive runs. Deleted rows cannot be restored from the CLI.

All table and row endpoints require write access (`spaces:write`) and an authenticated API key or CLI login.

## Open the SQL console

When you need raw SQL, Spacefast mints a single-use phpMyAdmin sign-in URL and records the access in your Space's [activity log](/activity).

Open [**Database**](https://my.spacefast.com/?to=/:team/:space/database) for the Space in the dashboard and select **Open db console**. From the CLI:

```bash
sf db console
sf db console --show-secret
```

`sf db console` opens a browser by default because the URL grants full SQL authority over the Space's database. `--show-secret` prints the URL instead, and the URL is masked in `--json` receipts unless you pass it.

## Backups and database exports

Spacefast takes automatic MySQL backups for every Space. Check the [backup schedule and recovery window](/exports#database-backups-and-exports) for your plan. Enterprise terms are custom. If records disappear, [identify a recovery point](/guides/recover-data) before changing any data.

For Spaces running an existing [Zero 0.8](/guides/zero-migration) capsule, `sf db export` walks every declared table in paginated 500-row batches through `GET /v1/spaces/{spaceId}/db/export` and writes one atomic JSON backup (`mode 0600`):

```bash
sf db export
sf db export docs --output ./docs-backup.json
```

Without `--output`, Spacefast writes `spacefast-backup-<space>-<timestamp>.json`. If the export fails part-way, any existing file at that path stays untouched.

## Legacy Zero 0.8 schema commands

The declared-schema commands (`sf db`, `sf db dump`, `sf db migrate`, and `sf db export`) apply only to existing [Zero 0.8](/guides/zero-migration) capsules that declare a capsule schema. Running them against a Worker returns [`runtime_kind_mismatch`](/errors/runtime_kind_mismatch), and running them against a static Space returns [`db_not_available`](/errors/db_not_available). Use `sf db tables`, `sf db rows`, and `sf db console` instead for Workers and SpacePress apps.

```bash
sf db
sf db dump --table notes --limit 100
sf db migrate
```

- `sf db` inspects the live Zero 0.8 version's declared tables, schema hash, and pending migration plan (`--port` or `--local-url` targets a local `sf dev` loopback server).
- `sf db dump` reads 1 to 100 rows per declared table (default 25) through the live runtime.
- `sf db migrate` checks your local project configuration (`spacefast.config.ts` or `sf.jsonc`) before contacting the API, re-applies the live capsule's stored migration plan, and previews additive source changes.

## Limits

| Limit | Value |
| --- | --- |
| Databases per Space | 1 |
| `sf db rows list --limit` | 1 to 100, default 50 |
| `sf db rows` batch write (`add`, `update`, `delete`) | 50 rows per transaction |
| `sf db dump --limit` (Zero 0.8) | 1 to 100, default 25 |
| `sf db export` page size (Zero 0.8) | 500 rows, fixed |

## API

| Operation | Route |
| --- | --- |
| [`listSpaceDatabaseTables`](/api/reference/database/listspacedatabasetables) | `GET /v1/spaces/{spaceId}/db/tables` |
| [`listSpaceDatabaseRows`](/api/reference/database/listspacedatabaserows) | `GET /v1/spaces/{spaceId}/db/tables/{table}/rows` |
| [`createSpaceDatabaseRows`](/api/reference/database/createspacedatabaserows) | `POST /v1/spaces/{spaceId}/db/tables/{table}/rows` |
| [`updateSpaceDatabaseRows`](/api/reference/database/updatespacedatabaserows) | `PATCH /v1/spaces/{spaceId}/db/tables/{table}/rows` |
| [`deleteSpaceDatabaseRows`](/api/reference/database/deletespacedatabaserows) | `DELETE /v1/spaces/{spaceId}/db/tables/{table}/rows` |
| [`openSpaceDatabaseConsole`](/api/reference/database/openspacedatabaseconsole) | `POST /v1/spaces/{spaceId}/db/console` |
| [`getSpaceDatabase`](/api/reference/database/getspacedatabase) | `GET /v1/spaces/{spaceId}/db` |
| [`getSpaceDatabaseDump`](/api/reference/database/getspacedatabasedump) | `GET /v1/spaces/{spaceId}/db/dump` |
| [`getSpaceDatabaseExport`](/api/reference/database/getspacedatabaseexport) | `GET /v1/spaces/{spaceId}/db/export` |
| [`getSpaceDatabaseExportPage`](/api/reference/database/getspacedatabaseexportpage) | `GET /v1/spaces/{spaceId}/db/export/{table}` |
| [`migrateSpaceDatabase`](/api/reference/database/migratespacedatabase) | `POST /v1/spaces/{spaceId}/db/migrate` |

See [`sf db`](/cli/reference/db#sf-db-target) in the CLI reference for every subcommand and flag.
## CLI, API, MCP, and SDK

### Inspect a Space database

#### CLI

```bash
sf db --space quiet-harbor
```

Reference: [CLI reference: sf db [TARGET]](/cli/reference/db#sf-db-target)

#### API

```bash
curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/db \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/db](/api/reference/database/getspacedatabase)

#### MCP

```json
{
  "tool": "getSpaceDatabase",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: getSpaceDatabase](/api/reference/database/getspacedatabase)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const db = await client.get("/v1/spaces/{spaceId}/db", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/db](/api/reference/database/getspacedatabase)
