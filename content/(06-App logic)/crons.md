---
title: Scheduled tasks
description: Schedule a GET request to a path on your Space, test the handler, and check recent failures.
sidebar:
  order: 6
  label: Scheduled tasks
---

Use a cron to call a URL on a schedule, such as a Worker that prepares a daily digest. To run a function inside your app, use a [recurring job](/jobs#choose-a-schedule).

Declare HTTP schedules in `spacefast.config.ts` or `sf.jsonc`, then publish and make that version live to apply them. A preview does not replace the live version's schedules.

## How a run happens

A cron is a scheduled `GET` against a path on your own Space. It goes through the same front door a visitor uses, so whatever serves that path answers it: a [Worker](/functions) route, an [app route](/http-routes), or a static file.

A response under 400 is a success and is silent. A response of 400 or worse, or a fatal error, is a failure and is reported.

| Rule | Behavior |
| --- | --- |
| Timing | Fires approximately on schedule, on the provider clock, jittered. Real fire times are never surfaced |
| Overlap | Still running when the next fire comes? That fire is skipped, not queued |
| Concurrency | 3 runs at once, at most |
| Run ceiling | 8 hours per run |
| Retries | None. The next fire is the retry |

## Declare schedules

There is no write API and no dashboard editor. [Project configuration](/config-file) is the only writer, and a publish is the only edit. Rolling back a version restores that version's schedules against your current allowance.

Add a `crons` array in `spacefast.config.ts` (or in your existing `sf.jsonc`):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  crons: [
    { path: "/api/digest", schedule: "daily" },
    { path: "/api/poll", schedule: "*/15 * * * *" },
  ],
});
```

Publish the Space and inspect the active jobs:

```bash
sf publish
sf crons list
```

Validation is blocking. A bad cron fails the publish rather than shipping a schedule that never fires.

## Schedule syntax

Crons support three schedule formats across two tiers. Named and shorthand schedules are **simple** crons. Five-field crontab schedules are **advanced** crons, and your plan sets how many of each a Space runs.

| Kind | Examples | Notes |
| --- | --- | --- |
| Named (simple) | `hourly`, `daily`, `twicedaily`, `weekly` | The provider picks the moment |
| Shorthand (simple) | `3h`, `2d`, `1w` | `N` runs per hour, day, or week: `3h` runs three times an hour. Up to 12 an hour, 23 a day, 6 a week |
| Crontab (advanced) | `30 16 * * 1-5`, `*/15 * * * *` | Five numeric fields, down to every minute |

Crontab fields are minute `0-59`, hour `0-23`, day of month `1-31`, month `1-12`, weekday `0-7`. Lists (`1,15`), ranges (`1-5`), `*`, and a `/step` over a span are supported.

There are no `@daily` macros and no month or day names. `@daily` and `mon` are rejected.

Your schedule string is stored verbatim and never normalized.

## Paths

| Rule | Value |
| --- | --- |
| Shape | Starts with `/`, matching `/^\/[^*:?#\s\\]*$/` |
| Length | 512 characters |
| Not allowed | Query strings, fragments, `*` splats, `:placeholders` |
| Substitution | `{{ vars.NAME }}` resolves when the version publishes |
| Requirement | At least one letter or digit after slug normalization |

Each entry gets a **key** derived by slugging its path. `/api/cron/digest` becomes `api-cron-digest`. Two paths that slug to the same key are rejected at publish.

## Allowance by plan

Each Space runs a set number of crons, by plan. Advanced (crontab) crons come with Boost and count toward the total:

| Item | Personal — $0, no card | Go — $5 a month | Pro — $15 a month | Business (Soon) — From $500, $25 per member | Boost — +$9 per Space | Enterprise — Talk to us |
| --- | --- | --- | --- | --- | --- | --- |
| Crons | 3 | 10 | 20 | Custom | 40 | Custom |
| Advanced crons | — | — | — | Custom | Up to 10 | Custom |

- **Crons**: Scheduled jobs that run hourly, daily or weekly. A project config declares at most 8 today, whatever the plan allows.
- **Advanced crons**: Any five-field crontab schedule, down to every minute. Counts toward the crons above.

Boost is a per-Space add-on on Go and up. See [Pricing](/pricing) for every plan's limits.

Each cron takes a slot of its own kind, in the order you declare them. A later crontab can still take an advanced slot after an earlier simple cron runs out of simple slots:

- A crontab takes an advanced slot while one is left.
- A crontab with no advanced slot left still publishes, with a warning. It runs at its closest simple schedule and counts against the simple allowance. That can run more or less often than the crontab asked, and not at the times it names: `*/5 * * * *` runs `12h` (12 times an hour), and `0 9 * * 1-5` runs `5w` (5 times a week, not necessarily on weekdays at 9:00).
- Crons past the allowance still publish, and the publish carries a warning. Within each kind of slot, the first ones declared run. The rest show as not scheduled, "over this plan's cron limit", on the dashboard's [**Crons**](https://my.spacefast.com/?to=/:team/:space/crons) page and in `sf crons list`.

For now, advanced crons also run at their closest simple schedule rather than exact crontab times.

A raised limit applies right away. After an upgrade or Boost, crons that were waiting start running without a publish.

A lowered limit applies at your next publish, promote, or rollback. Until then, a downgrade or Boost ending changes nothing, and crons that are running keep running.

For now, whatever the plan, a Space can declare at most **8** crons, and past that the publish fails validation. `allowance` in the API reports the capped numbers.

## List and trigger

List active crons or trigger a manual run from the CLI:

```bash
sf crons list
sf crons run api-cron-digest
sf crons run /api/digest --header "authorization: Bearer $CRON_SECRET"
```

`sf crons run` takes a key or an exact path, and the argument is required. A leading `/` is slugged to a key first. An unknown target exits `20` with `cron_not_found`.

`--header` repeats and takes `name: value`. A value with no colon, or a colon at position zero, exits `2`.

The run prints a receipt with the URL, status, duration, content type, byte count, and a 200-character body preview. An HTTP status of 400 or worse exits `1` with `cron_run_failed` and the whole receipt as details.

> [!NOTE]
> `sf crons run` cannot send the platform's own `x-spacefast-cron` header. A handler that gates on it will refuse a manual run, which is why the example above passes a shared secret explicitly.

Before the first publish, `sf crons list` reports no scheduled jobs. Add a `crons` block to your existing project configuration, either `spacefast.config.ts` or `sf.jsonc`, then publish. Do not create a second configuration file to add crons.

## Test a scheduled Worker

Use a linked test Space with a path the scheduler can reach. Keep the handler read-only so opening the same URL twice is safe. Add this file and keep just the daily `/api/digest` entry from the [schedule example](#declare-schedules).

```js functions/api/digest.mjs
export function GET() {
  const day = new Date().toISOString().slice(0, 10);
  console.log("Digest check", day);
  return Response.json({ day }, { headers: { "Cache-Control": "no-store" } });
}
```

Run `sf check` and publish to the test Space. Confirm the live schedule with `sf crons list`, then run `sf crons run /api/digest`. Look for status `200` and the UTC date in the receipt. Use `sf logs YOUR_TEST_SPACE runtime --source worker` to find the matching log. After the scheduled run, look for a second entry. If you see HTML or a redirect, check [routing](/request-lifecycle) and access before relying on the schedule.

## Failures

The dashboard's [**Crons**](https://my.spacefast.com/?to=/:team/:space/crons) page and `sf crons list` both report recent failures per cron, plus failures that could not be attributed to one. A failure carries the time it occurred, an exit code when there is one, and a reason when the provider gave one. Some rows read only "no detail", which means the provider said only that it failed.

Run output is never echoed. A response body can carry secrets and response data, so it is not stored.

Only the newest failures are kept, with no history behind them. A real failure and a skipped overlap are stored identically today, so read a row as "this fire did not complete".

## API

| Operation | Route | What it does |
| --- | --- | --- |
| [`listSpaceCrons`](/api/reference/spaces/listspacecrons) | `GET /v1/spaces/{spaceId}/crons` | Lists declared schedules, active status, allowance, and recent failures |
| [`runSpaceCron`](/api/reference/spaces/runspacecron) | `POST /v1/spaces/{spaceId}/crons/run` | Runs one scheduled job immediately |

`listSpaceCrons` returns the version the schedules came from (`null` before the first publish). Each entry carries its key, path, schedule, and recent failures, plus:

| Field | Meaning |
| --- | --- |
| `scheduled` | Whether the cron runs |
| `tier` | `simple` or `advanced`; `null` when not scheduled |
| `runsAs` | The active schedule; `null` when not scheduled |
| `reason` | `over_plan_limit` past the allowance, `unsupported_schedule` for a schedule that cannot run; `null` when scheduled |

The response's `allowance` carries the Space's `simple` and `advanced` counts and `upgrade`, the step that unlocks more: `upgrade_plan`, `upgrade_or_boost`, `boost`, or `null` when there is none. See [`sf crons`](/cli/reference/crons#sf-crons) in the CLI reference for full flags.
## CLI, API, MCP, and SDK

### Run a scheduled job on demand

#### CLI

```bash
sf crons run /api/digest --space quiet-harbor
```

Reference: [CLI reference: sf crons run TARGET](/cli/reference/crons#sf-crons-run-target)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/crons/run \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"target":"/api/digest"}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/crons/run](/api/reference/spaces/runspacecron)

#### MCP

```json
{
  "name": "runSpaceCron",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "body": {
      "target": "/api/digest"
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: runSpaceCron](/api/reference/spaces/runspacecron)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const run = await client.post("/v1/spaces/{spaceId}/crons/run", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { target: "/api/digest" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/crons/run](/api/reference/spaces/runspacecron)
