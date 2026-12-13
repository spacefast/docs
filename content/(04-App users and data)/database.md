---
title: Database
description: Model app data and compare preview and live records.
sidebar:
  order: 3
---

Your Space has a database. In a [managed app](/spacepress), define your records and access rules in TypeScript. SpacePress turns the schema into typed methods like `db.workshops.list()`. This built-in object-relational mapper (ORM) applies the caller's row and field rules.

## Model a workshop

| Information | Where it belongs | Why |
| --- | --- | --- |
| Title, date, photo and registration status | [Workshops collection](/collections) | Staff can review drafts and publish changes in the editor. |
| A student's reservation | [Bookings table](/tables) | A unique index prevents a second booking for the same student and workshop. |
| Student identity | [App users](/users) | The signed-in account tells the operation who is booking. |
| A private assignment PDF | [Files and uploads](/object-storage) | File access can follow ownership. Store a reference on the record. |

An editor can close registration without hiding past bookings. The table's read rule lets students see their own reservations. The [reservation mutation](/guides/workshop-booking#check-registration-on-the-server) checks whether registration is open before creating a new one.

Give each operation a name. A [query or mutation](/actions) can serve a form, a JavaScript client or a [Worker](/guides/worker-actions). An [Ability](/abilities) lets authorized agents discover the operation. Each caller can ask for a result without knowing the table layout.

## How a Space gets a database

Spacefast provisions the database with the Space, even if you start with a static site. Live data stays in MySQL across releases. Each managed app preview has a separate SQLite database.

| What you need | Live version | Preview version |
| --- | --- | --- |
| Pages, queries, and mutations using the ORM | Live MySQL | Isolated SQLite database seeded from that version's code on first use |
| Worker calling [a query or mutation](/actions#call-actions-from-workers) through `env.SPACE` | The live app's data | The same SQLite data as that preview's pages |
| `sf db tables`, `sf db rows`, or the SQL console | Live tables and rows | These tools always target the live database |

[Promotion](/channels#promote-a-version) applies the new schema to live MySQL without copying test bookings. **While a version is live, even its fixed version URL uses live data.** Before testing writes, check [which version is live](/channels#list-channels) and [what a preview can change](/guides/preview-data).

A preview cannot prove that a [migration](/schema-changes#rehearse-the-rename-on-a-test-space) works with existing live records. Rehearse that change on a separate test Space.

> [!CAUTION]
> There is no external connection string. Open the [single-use SQL console](#open-the-sql-console) for direct access. Do not copy console links into app code.

## Query from code

<a id="visitor-scoped-spacepress-queries-spacepressserverdb"></a>

### Visitor-scoped SpacePress queries

On a [page](/pages), import `db` from `"spacepress/server"` or use the page's `db` prop. A [query or mutation](/actions) receives `ctx.db`. With the [bookings read rule](/tables#define-the-relationship), `ctx.db.bookings.list({ limit: 20 })` returns up to 20 of the signed-in student's own bookings.

<a id="trusted-typed-orm-db"></a>

### Trusted operations

`ctx.db.system` bypasses access checks. Limit it to a specific operation after checking the caller and the input. [Create a booking](/tables#create-a-booking-for-the-signed-in-student) shows how to derive the owner ID on the server. In a [background job](/jobs), `ctx.db` already has system access.

### Call the app from a Worker

Call `env.SPACE.action("findWorkshops", { term: "night" })` from a [Worker](/functions) to run the [workshop search](/search-and-feeds#search-workshops) in the same version. The query selects published titles and slugs and limits the number of matches. [Check the caller](/actions#check-which-visitor-the-worker-sees) before returning private data or accepting changes.

## Declarative access control, search, and migrations

### Role ladder and row-level filters

Roles run from `guest < subscriber < author < editor < admin`. A role requirement admits that role and higher ones. Use [row filters and field masks](/tables) for personal records and [test with separate users](/protect-pages).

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
- `sf db rows delete` prompts for confirmation. Pass `--yes` for non-interactive runs. Deleted rows cannot be restored from the CLI.

All table and row endpoints require write access (`spaces:write`) and an authenticated API key or CLI login.

## Open the SQL console

When you need raw SQL, Spacefast mints a single-use phpMyAdmin sign-in URL and records the access in your Space's [activity log](/activity).

Open [**Database**](https://my.spacefast.com/?to=/:team/:space/database) for the Space in the dashboard and select **Open Console**. You can also open it from the CLI.

```bash
sf db console
sf db console --show-secret
```

`sf db console` opens a browser by default because the URL grants full SQL authority over the Space's database. `--show-secret` prints the URL instead, and the URL is masked in `--json` receipts unless you pass it.

## Direct SQL from Workers (`env.DB`)

Existing Workers can use `env.DB.prepare(sql).bind(...).all()` with MySQL syntax. This low-level interface skips the app's row and field rules. A preview rejects every call with `relay_forbidden`, including reads. Use [named queries and mutations](/actions#call-actions-from-workers) for app data. If you maintain a direct SQL integration, test it on a separate Space's live version with sample data.

## Backups and database exports

Spacefast takes automatic MySQL backups for every Space. Check the [backup schedule and recovery window](/exports#database-backups-and-exports) for your plan. Enterprise terms are custom. If records disappear, [identify a recovery point](/guides/recover-data) before changing any data.

The `sf db export` command applies only to older projects with a declared capsule schema. For a managed app, [rehearse recovery](/guides/recovery-drill) using the options available on your plan.

<a id="legacy-zero-08-schema-commands"></a>

## Older schema commands

Existing [capsule projects](/guides/zero-migration) have a separate set of [schema commands](/cli/reference/db#sf-db-target). Running them against a Worker can return [`runtime_kind_mismatch`](/errors/runtime_kind_mismatch). A static Space can return [`db_not_available`](/errors/db_not_available). Use `sf db tables`, `sf db rows` and `sf db console` to inspect live app data.

| Capsule command | Purpose |
| --- | --- |
| `sf db` | Inspect the live version's declared tables, schema hash and pending migration plan. Use `--port` or `--local-url` to target a local `sf dev` server. |
| `sf db dump --table notes --limit 100` | Read rows through the live runtime. |
| `sf db migrate` | Check local configuration, reapply the live capsule's stored migration plan and preview additive source changes. |
| `sf db export --output ./backup.json` | Write all declared tables to one JSON file with mode `0600`. A failed export leaves any existing file at that path untouched. |

## Limits

| Limit | Value |
| --- | --- |
| Databases per Space | 1 |
| `sf db rows list --limit` | 1 to 100, default 50 |
| `sf db rows` batch write (`add`, `update`, `delete`) | 50 rows per transaction |
| `sf db dump --limit` (capsules) | 1 to 100, default 25 |
| `sf db export` page size (capsules) | 500 rows, fixed |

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

List the tables in a provisioned Space. This reads the **live** database, even if you're testing a preview. An API key needs `spaces:write` for this inspection. Check the Space ID before you run it. The response lists available tables and their columns.

#### CLI

```bash
sf db tables --space quiet-harbor --json
```

Reference: [CLI reference: sf db tables [SPACE]](/cli/reference/db#sf-db-tables-space)

#### API

```bash
curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/db/tables \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/db/tables](/api/reference/database/listspacedatabasetables)

#### MCP

```json
{
  "name": "listSpaceDatabaseTables",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listSpaceDatabaseTables](/api/reference/database/listspacedatabasetables)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const db = await client.get("/v1/spaces/{spaceId}/db/tables", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/db/tables](/api/reference/database/listspacedatabasetables)
