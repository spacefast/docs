---
title: Move from Glitch
description: Publish a downloaded Glitch project on Spacefast. Static projects publish as they sit; Node servers rewrite as Workers routes
---

Glitch stopped serving projects on July 8, 2025, and offered code downloads through the end of 2025 ([Glitch's announcement](https://blog.glitch.com/post/changes-are-coming-to-glitch), checked 2026-11-14). If you kept the download, your AI can publish it on Spacefast.

## Move the project

1. **Unzip the download**

    Put the project in its own folder.

2. **Ask your AI**

    Connect Spacefast to your agent ([Agents](/agents) lists the setup paths), open the folder, and send:

    **Publish a Glitch project on Spacefast.**

    > Publish the project in this folder on Spacefast. It used to run on Glitch. Keep it working the same way and send me the link.

    A project with only HTML, CSS, and browser scripts publishes as it sits. A Node server needs its routes rewritten as [Workers](/functions) routes or moved to a [supported framework](/guides/frameworks), and your agent can do that rewrite.

3. **Set the secrets**

    `.env` files are never published. Set each value on the Space instead with `sf env set` or `sf env import .env`. See [Environment variables](/environment-variables).

4. **Choose who can open it**

    A team's new Spaces start private unless the team changed its default. Make the Space public or create a share link in [Spacefast Share](/share) once it works.

Without an agent, a folder with an `index.html` and no `package.json` publishes from [drop.fast](https://drop.fast) or with `sf publish`. See the [plain HTML recipe](/guides/recipes/html).

## What carries over

| From Glitch | On Spacefast |
| --- | --- |
| Static files | Published as they sit in the folder |
| Server routes | Rewritten as [Workers](/functions) routes taking a standard `Request` and returning a `Response` |
| Secrets from `.env` | Set as [environment variables](/environment-variables) and read from `env` |

## What changes

- **Timers inside a running server.** A Worker answers requests. Work that ran on a timer becomes a [cron](/crons), a scheduled `GET` against one of your own paths.
- **Local data files.** A Worker reaches the Space's [database](/database) through `env.DB`, not through a file in the project. Rewrite JSON or SQLite file reads and writes against `env.DB`, and load existing rows through the [SQL console](/database#open-the-sql-console).
- **The old project address.** Point your own domain at the Space with [Custom domains](/domains), and update links to the old address.
