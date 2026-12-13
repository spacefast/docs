---
title: Migrate a Zero app
description: Port a capsule or convert a zero.config.ts project.
sidebar:
  hidden: true
---

**Ask an agent to plan the migration.**

> Inspect the configuration and entry points without modifying the project. Identify the runtime, which source can be converted and which data needs a separate transfer. Give me a test plan for accounts, records, files and rollback. Stop before exporting data, running a conversion or publishing.

Deployed Zero apps keep serving. Before your next code change, check the project files. A Zero 0.8 capsule needs a manual port. A `zero.config.ts` project has a source converter. Neither path moves your records for you.

| In your source | Start here |
| --- | --- |
| `runtime.kind` is `zero` with server and client entries | [Port the capsule](#move-a-zero-08-app-to-spacefastconfigts). |
| `zero.config.ts` | [Preview the source conversion](#move-a-zeroconfigts-app-with-sf-migrate-app). |

## What changed

Zero 0.8 could already serve HTML alongside a database-backed app. Each version chose one server runtime, either a Zero capsule or Functions. Today a single version can include [static files, SpacePress pages, and Workers](/guides/static-and-spacepress).

For example, keep a school homepage as HTML. Move the workshop schedule into an editable collection, port a reservation mutation to a server action, and run a JavaScript API in a Worker. [SpacePress](/spacepress) compiles the pages and actions for managed WordPress.

| Project | Stage | What happens |
| --- | --- | --- |
| Zero 0.8 (`runtime.kind: "zero"`) | Closed to new Spaces | Spaces that have never run a Zero 0.8 app, and remixes of 0.8 Spaces, are refused with [`lane_deprecated`](/errors/lane_deprecated) |
| Zero 0.8 (`runtime.kind: "zero"`) | Closed to new versions | New Zero 0.8 versions are refused with [`zero_upgrade_required`](/errors/zero_upgrade_required) |
| `zero.config.ts` apps | Closed to new Spaces and versions | New Spaces are refused with [`zero_config_unavailable`](/errors/zero_config_unavailable); new versions are refused with [`lane_deprecated`](/errors/lane_deprecated) |

### What keeps working

- **Live serving continues:** Deployed Zero 0.8 and `zero.config.ts` apps keep serving visitors without interruption.
- **Settings and rollbacks keep working:** Promoting ready versions, rolling back, and changing Space settings or environment variables carry the saved app forward and remain allowed.
- **Version retirement after moving:** Once a Space publishes a newer app runtime, older Zero 0.8 version URLs return [`zero_legacy_retired`](/errors/zero_legacy_retired).
- **Capsule connector roles are frozen:** A Zero 0.8 publish cannot add new connector roles inside `capsule({ connectors })`; declare new roles at the top level of `spacefast.config.ts` under `connectors`.

### Check a live Zero integration

If an existing integration depends on realtime updates, [read the retained events](/api/reference/runtime/listspaceruntimerealtimeevents) with `GET /v1/spaces/{spaceId}/runtime/realtime/events`. Match `mutationName` to a known change and note the affected tables and queries. Pass `nextAfterEventId` as `afterEventId` until the next cursor is null. An expired cursor returns `validation_error`. Start a fresh read and account for the missing history.

These are invalidation notices. They tell you what to refresh. Use the database export for the actual rows, then [test updates in the new app](/guides/react-frontend).

| Capsule command | Purpose |
| --- | --- |
| `sf db` | Inspect the live version's declared tables, schema hash and pending migration plan. Use `--port` or `--local-url` to target a local `sf dev` server. |
| `sf db dump --table notes --limit 100` | Read rows through the live runtime. |
| `sf db migrate` | Check local configuration, reapply the live capsule's stored migration plan and preview additive source changes. |
| `sf db export --space SOURCE_SPACE --output ../zero-backup.json` | Run from the project root and save the backup outside the published folder. The JSON file contains all declared tables and has mode `0600`. A failed export leaves any existing file at that path untouched. |

For `sf db dump`, `--limit` accepts 1 to 100 rows and defaults to 25. An export reads 500 rows per page.

The CLI reads rows in paginated batches and replaces the destination file only after the export completes. Without `--output`, the CLI writes `spacefast-backup-<space>-<timestamp>.json`.

Over HTTP, list exportable tables and read the schema fence with [`getSpaceDatabaseExport`](/api/reference/database/getspacedatabaseexport) (`GET /v1/spaces/{spaceId}/db/export`), then page through each table with [`getSpaceDatabaseExportPage`](/api/reference/database/getspacedatabaseexportpage) (`GET /v1/spaces/{spaceId}/db/export/{table}?schemaHash=...`). The `schemaHash` and opaque cursor prevent pages from being mixed across exports.

Existing capsules read [environment variables](/environment-variables) from `ctx.env` and send mail with `ctx.email.send()`. A call to `ctx.email` without a configured local email service in `sf dev` returns [`zero_email_unavailable`](/errors/zero_email_unavailable).

## Capability mapping

Map each Zero 0.8 feature to its replacement on a Space:

| Zero 0.8 feature | Replacement | Guide |
| --- | --- | --- |
| `schema` (`table(...)`) | `collection()` or `table()` in `sp/schema.ts` | [Collections and CMS](/collections), [Database](/database) |
| `queries`, `mutations`, `actions` | `query()` and `mutation()` in `sp/`, or `functions/` routes | [Actions and forms](/actions), [Workers](/functions) |
| `endpoints` | `functions/` file router, root `handler.ts`, or a [SpacePress HTTP route](/http-routes) | [Workers](/functions) |
| `ctx.db` | `db` in app code, [named queries and mutations](/guides/worker-actions) in Workers | [Database](/database) |
| `ctx.env` | `env` in Workers, managed with `sf env` and `.env.server` | [Environment variables](/environment-variables) |
| `ctx.email` | `ctx.mail.send()` in app actions | [Transactional email](/email) |
| `@spacefast/zero/client` `storage` | SpacePress object storage through `createSpaceServer(request, env).storage.objects` in Workers, `sf storage` or the API | [Object storage](/object-storage) |
| `capsule({ connectors })` | Top-level `connectors` in `spacefast.config.ts` | [Connectors](/connectors) |

## Move a Zero 0.8 app to `spacefast.config.ts`

`sf migrate app` does not convert Zero 0.8 `capsule()` projects automatically (it converts `zero.config.ts` and `content.managed` projects). Move a Zero 0.8 app step by step:

1. **Export your Zero 0.8 database**

    Replace `SOURCE_SPACE` with the original Space ID. Save a JSON backup outside the published project. Keep the backup private and check that it contains the expected tables before changing the Space. See [Database](/database) and [Backups, archives, and exports](/exports).

    ```bash
    sf db export --space SOURCE_SPACE --output ../zero-backup.json
    ```

2. **Switch to spacefast.config.ts**

    Create `spacefast.config.ts` using `defineConfig` from `spacefast/config` (or start clean in a new directory with `sf init`). Remove the `runtime: { kind: "zero", ... }` block and migrate any `crons`, `redirects`, `rewrites`, `headers`, `templates`, and `connectors` into `spacefast.config.ts`.

    If an older `sf.jsonc` still has a top-level `functions` key, remove it or publishing fails with [`config_functions_key_removed`](/errors/config_functions_key_removed). Place Worker overrides under `runtime: { kind: "functions" }` or let `sf publish` detect `functions/` or `handler.ts` automatically.

3. **Port data models and handlers**

    Define [collections](/collections) and [tables](/tables) in `sp/schema.ts`. Port reads and writes to [queries and mutations](/actions). Move custom HTTP endpoints to app routes or Workers. Call [named operations](/guides/worker-actions) through `env.SPACE.action` and let authorized clients discover [Abilities](/abilities).

4. **Validate and publish**

    Run `sf check` and test locally with `sf dev`. Use a separate test Space for the first hosted check. Publishing a newer app runtime on the original Space retires the old Zero 0.8 version URLs.

    ```bash
    sf check
    sf publish --space YOUR_TEST_SPACE --target preview
    ```

    Replace `YOUR_TEST_SPACE` with the test Space ID or slug. Test SpacePress pages and access rules with sample data in the [isolated preview database](/database). Preview writes never populate live MySQL. Test each Worker’s named operations too. If you still have a direct `env.DB` integration, that binding is unavailable in previews.

5. **Rehearse the import**

    The database CLI targets live MySQL. A preview alone does not install the new schema there. First promote the reviewed version on the dedicated test Space. Confirm the test Space ID and inspect its tables.

    ```bash
    sf db tables --space YOUR_TEST_SPACE
    ```

    Map a few sample rows to the new schema in `../mapped-rows.json`. Replace `TABLE` with the destination table printed above. Keep the target explicit so a local link to the original Space cannot redirect the write.

    ```bash
    sf db rows add TABLE --space YOUR_TEST_SPACE --data @../mapped-rows.json
    ```

    On the **live URL of the test Space**, check the Worker endpoints against the imported data. Check the returned sample rows and verify that each test role can see only its own permitted records.

    Check row counts, ownership, and permissions across the app. Follow [the final transfer steps](#transfer-the-final-data-and-switch-traffic) before you move traffic. The original app may have accepted new writes since the first export.

## Move a `zero.config.ts` app with `sf migrate app`

If your project uses `zero.config.ts`, `sf migrate app --from zero` converts it in place by rewriting `zero` and `typedpress` module imports as text without executing your code. It verifies that the migrated project compiles before writing anything, and removes `zero.config.ts` after writing `spacepress.config.ts`.

Work in a copy of the project. If you have a legacy `tp/` directory, move its files to `sp/` first. Preview the changes, then review the proposed files before applying them.

```bash
sf migrate app --from zero --dry-run
```

Check the target directory and file list. To apply the conversion in that copy, run the following commands.

```bash
sf migrate app --from zero
sf check
sf dev
```

## Test the converted app

The converter changes source files. Before you move any data, [save a recovery copy](/guides/recover-data) and compare the old app with the converted one.

1. Choose a separate test Space for the converted app. Replace `YOUR_TEST_SPACE` with its ID or slug and run `sf publish --space YOUR_TEST_SPACE --target preview` from your converted copy.
2. On the preview URL, create sample records through SpacePress pages and actions. Check access as a signed-out visitor, an ordinary user, and an editor. If a flow uses a Worker that reads or writes `env.DB`, save the whole flow for the live test in step 4. Worker previews can't use that binding.
3. Before you import data, confirm the **test Space** ID and promote the reviewed version there. Run `sf db tables --space YOUR_TEST_SPACE` to check the live MySQL schema. The preview uses a separate SQLite database, so its records stay behind.
4. On the **live URL of the test Space**, rehearse your import with sample records. Exercise the Worker flows, including any remaining direct SQL calls. Repeat the role checks there. Confirm that each user sees only the records they should.

Keep these limits in mind:

- `sf migrate app` does not move database rows, users, or content; export and import data separately.
- `sf migrate app` keeps existing files unless you pass `--force`.
- `sf migrate site <url>` captures a public website into a static Space; it does not migrate a local app. See [`sf migrate app`](/cli/reference/migrate#sf-migrate-app-input).

## Transfer the final data and switch traffic

For either migration path, keep the original app serving reads while you prepare a separate destination. Keep the destination closed to public writes until you finish these checks.

1. Pause writes to the original app, including editor changes, scheduled tasks, webhooks, and uploads. Let in-flight writes finish. If you can't stop all writers, keep traffic on the original app until you have a tested way to capture and replay every later change.
2. Take a fresh [export of the source data](/guides/recover-data#preserve-what-still-works) under a new filename. For a Zero 0.8 capsule, repeat `sf db export --space SOURCE_SPACE --output ../zero-final.json`. Include the files and account mappings your app needs. Keep the first backup separately.
3. Import the final export into the destination using the mapping you tested. Keep rehearsal rows out of this import. Compare counts and record IDs for each table, using your ID mapping if keys changed. Check ownership, linked records, and file hashes. Compare the contents of changed rows, including the last booking or edit accepted before the pause.
4. Test reads as each role. If any check fails, keep traffic on the original app. If you resume writes there, repeat the final export and comparison before trying again.
5. Switch traffic only after the checks pass. Keep writes paused on the old app. Enable writes on the destination and confirm a new record can be saved and read there.
