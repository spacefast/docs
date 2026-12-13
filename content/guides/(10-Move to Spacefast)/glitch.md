---
title: Move from Glitch
description: Republish a Glitch export and move Node handlers to Workers.
slug: guides/migrate-from/glitch
sidebar:
  order: 5
  label: Glitch
---

Glitch stopped serving projects on July 8, 2025, and offered code downloads through the end of 2025 ([Glitch's announcement](https://blog.glitch.com/post/changes-are-coming-to-glitch), checked 2026-11-14). If you kept the download, unzip it in a new folder. [Connect your agent](/agents) and open that folder.

**Prepare a Glitch export for Spacefast.**

> Move this Glitch project to Spacefast in a local copy. Keep the static pages. Check for Node routes, timers and local data files. Port one route to a Worker if needed and test it with sample data. List missing environment variables by name only. Show me the diff and the remaining work before publishing.

## Move the project

1. **Check the exported files**

    A project with only HTML, CSS and browser scripts can keep those files. Move Node routes to a [Worker](/functions) or a [supported framework](/guides/frameworks). Check how the project saves records and runs scheduled work before you test the routes.

2. **Choose a destination**

    Start with a [new Space](/spaces) and check who can open it. Keep the original export outside the folder you intend to publish.

3. **Set the secrets**

    `.env` files are never published. Set each value on the Space instead with `sf env set` or `sf env import .env`. See [Environment variables](/environment-variables).

4. **Check a preview**

    Run `sf check` and [publish a preview](/channels) from the linked folder. Test the main page and a server route if you have one. Check the destination of any writes before trying a form. When you’re ready, [publish](/publish) and review [who has access](/share).

Without an agent, a folder with an `index.html` and no `package.json` publishes from [drop.fast](https://drop.fast) or with `sf publish`. See the [plain HTML recipe](/guides/recipes/html).

## What carries over

| From Glitch | On Spacefast |
| --- | --- |
| Static files | Published as they sit in the folder |
| Server routes | Rewritten as routes in a [Worker](/functions) that take a standard `Request` and return a `Response` |
| Secrets from `.env` | Set as [environment variables](/environment-variables) and read from `env` |

## What changes

- **Timers inside a running server.** A Worker answers requests. Work that ran on a timer becomes a [cron](/crons), a scheduled `GET` against one of your own paths.
- **Local data files.** Define [tables](/tables) for the records in your JSON or SQLite files. Import data into a test Space, then call [queries and mutations from the Worker](/guides/worker-actions). Verify record ownership before moving the live data.
- **The old project address.** Point your own domain at the Space with [Custom domains](/domains), and update links to the old address.
