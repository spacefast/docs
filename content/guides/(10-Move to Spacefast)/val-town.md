---
title: Move from Val Town
description: Move HTTP vals and check the new endpoints.
slug: guides/migrate-from/val-town
sidebar:
  order: 8
  label: Val Town
---

Val Town [announced](https://blog.val.town/winding-down) read-only access from December 10, 2026 and closure on January 10, 2027. Open a copy of your exported code with [your agent](/agents).

**Move an HTTP val and its schedule.**

> In a local copy of this Val Town export, map HTTP vals to Spacefast Worker routes and scheduled vals to crons. Use managed queries and mutations for stored records. Port one endpoint and compare its response with a sample from the original. Flag schedules that would run at different times. Stop before importing data or publishing.

## Move your vals

1. **Get the code**

    Copy your vals and the vals they import into a folder. Val Town's [migration guides](https://docs.val.town/migration) cover exporting to GitHub.

2. **Review the port**

    Check the proposed Worker routes and schedules. Use sample records to compare responses locally. Confirm that each scheduled task can run safely before you enable it.

3. **Set the secrets**

    Set each environment variable your vals read on the Space with `sf env set` or `sf env import`. See [Environment variables](/environment-variables).

4. **Choose who can open it**

    Check [who can open the Space](/share) and [publish a preview](/channels). Compare an HTTP response with the original. After you publish live, check that each [cron](/crons) is active and only one service runs each task.

## Where each kind of val goes

| On Val Town | On Spacefast |
| --- | --- |
| HTTP val | A [Worker](/functions) route. A module in `functions/` exports a handler per HTTP method, or a root `handler.ts` default-exports `{ fetch }` and answers the whole Space |
| Scheduled val | A [cron](/crons) in `spacefast.config.ts` or `sf.jsonc` sends a scheduled `GET` to a Worker route on your Space. |
| SQLite tables | [Tables](/tables) with [queries and mutations](/actions) |
| Environment variables | [Environment variables](/environment-variables) on the Space, read from the handler's `env` argument |
| Static pages | Published files. See the [plain HTML recipe](/guides/recipes/html) |

Handlers take a standard `Request` and return a standard `Response`, matching the shape HTTP vals use.

## What to check

- **Imports and runtime calls.** Replace `esm.town` imports with local files or npm packages, and replace `Deno.env.get` with the handler's `env` argument. The [Workers](/functions) page lists supported module types.
- **SQL.** Model the records in the [managed database](/database). Check SQLite-specific syntax when importing into MySQL. Keep access rules in the app and [call its operations from a Worker](/guides/worker-actions).
- **Schedules.** A five-field crontab schedule requires Boost. Until advanced schedules are enabled, crontabs run at the closest simple schedule, and a Space can declare at most 8 crons with no automatic retries. See [Crons](/crons).
- **Outbound requests.** A Worker's `fetch()` reaches any public host once the Space is claimed. See [Workers outbound HTTP](/functions#outbound-http).
