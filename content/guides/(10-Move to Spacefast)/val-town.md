---
title: Move from Val Town
description: Move HTTP vals and check the new endpoints.
slug: guides/migrate-from/val-town
sidebar:
  order: 8
  label: Val Town
---

Val Town closes on January 10, 2027, and code on Val Town becomes read-only on December 10, 2026 ([Val Town's announcement](https://blog.val.town/winding-down), checked 2026-11-14). Export your code first, then have your AI move it to Spacefast.

## Move your vals

1. **Get the code**

    Copy your vals and the vals they import into a folder. Val Town's [migration guides](https://docs.val.town/migration) cover exporting to GitHub.

2. **Ask your AI**

    Connect Spacefast to your agent ([Agents](/agents) lists the setup paths), open the folder, and send:

    **Publish Val Town vals on Spacefast.**

    > Publish the project in this folder on Spacefast. It used to run on Val Town. Keep it working the same way and send me the link.

3. **Set the secrets**

    Set each environment variable your vals read on the Space with `sf env set` or `sf env import`. See [Environment variables](/environment-variables).

4. **Choose who can open it**

    A team's new Spaces start private unless the team changed its default. Make the Space public or create a share link in [Spacefast Share](/share) once it works.

## Where each kind of val goes

| On Val Town | On Spacefast |
| --- | --- |
| HTTP val | A [Workers](/functions) route. A module in `functions/` exports a handler per HTTP method, or a root `handler.ts` default-exports `{ fetch }` and answers the whole Space |
| Scheduled val | A [cron](/crons) in `spacefast.config.ts` or `sf.jsonc`: a scheduled `GET` against a Worker route on your own Space |
| SQLite tables | [Tables](/tables) with [queries and mutations](/actions) |
| Environment variables | [Environment variables](/environment-variables) on the Space, read from the handler's `env` argument |
| Static pages | Published files. See the [plain HTML recipe](/guides/recipes/html) |

Handlers take a standard `Request` and return a standard `Response`, matching the shape HTTP vals use.

## What to check

- **Imports and runtime calls.** Replace `esm.town` imports with local files or npm packages, and replace `Deno.env.get` with the handler's `env` argument. The [Workers](/functions) page lists supported module types.
- **SQL.** Model the records in the [managed database](/database). Check SQLite-specific syntax when importing into MySQL. Keep access rules in the app and [call its operations from a Worker](/guides/worker-actions).
- **Schedules.** A five-field crontab schedule requires Boost. Until advanced schedules are enabled, crontabs run at the closest simple schedule, and a Space can declare at most 8 crons with no automatic retries. See [Crons](/crons).
- **Outbound requests.** A Worker's `fetch()` reaches any public host once the Space is claimed. See [Workers outbound HTTP](/functions#outbound-http).
