---
title: Spacefast
description: "Build better and ship with Spacefast: skills, database, Workers, auth, domains, and infrastructure in one Space"
---

Spacefast is the build companion and infrastructure for you and your AI. Connect it before you start so your agent ships straight to one Space — database, Workers, auth, and domains included — without wiring five separate services together.

Publish with your AI, drag a folder onto [drop.fast](https://drop.fast) (no install, no account required; see [Drop](/publish#drop)), push to [`push.fast`](/git), or run the CLI. Already have a website? Paste its address into the [website importer](https://spacefast.com/migrate/) to copy it into a Space; see [Copy a website](/guides/migrate).

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "quiet-harbor",
  app: {
    collections: { posts: { title: "Posts" } },
    actions: { subscribe: { access: "anyone" } },
  },
  crons: [{ path: "/api/digest", schedule: "daily" }],
});
```

## Start in seconds

### With your AI

Paste this prompt into Claude, ChatGPT, Codex, Cursor, or any AI that can fetch URLs and make HTTP requests:

**Paste into your AI to connect Spacefast, load skills, and start building.**

> Fetch https://spacefast.com/setup.md and follow it.

Your AI connects to Spacefast, loads Spacefast skills, and builds and publishes directly to your Space. See [Agents](/agents) for plugins, connectors, [MCP](/agents/mcp-server), and [Poppy](/agents/poppy).

### From your terminal

Set up Spacefast and publish this project with `npx`:

```bash
npx spacefast setup
```

`spacefast setup` signs you in and offers to install the `sf` CLI and the plugins or skills for the agents it finds before asking whether to publish this project.

Want to try it without setting up? Publish a folder directly:

```bash
npx -y spacefast publish ./dist
```

No account is required. Spacefast creates a Space, uploads changed files, and prints a live URL plus a claim link. Sign in later to keep it. See [`sf setup`](/cli/reference/setup#sf-setup), [`sf publish`](/cli/reference/publish#sf-publish-dir), and [`sf init`](/cli/reference/init#sf-init-name).

### From Git or a browser

Push a repository to `push.fast` with [Publish from Git](/git), or drag a folder, a `.zip`, or an `index.html` onto [drop.fast](https://drop.fast).

## How one Space works

A **Space** is your project's home on the web. Every publish that changes files creates an immutable **version** with its own URL. The `live` channel points at the version visitors see, and stays empty before the first publish. Rolling back restores a retained, ready version without rebuilding (by default refreshing current rewrites into a new version, or keeping the exact saved snapshot with `--no-refresh-rewrites`; see [Versions](/versions)). Preview publishes and manual promotion policies leave `live` untouched. For every core term, see the [glossary](/glossary).

Every Space starts static and grows in place without switching products. Add full-stack SpacePress apps with [Collections and CMS](/collections), [Actions, queries, and jobs](/actions), [Database and ORM](/database), and [WordPress and Content API](/wordpress). Combine them with [Workers](/functions), [Transactional email](/email), [Object storage](/object-storage), [Crons](/crons), [Environment variables](/environment-variables), and [Connectors](/connectors) in `spacefast.config.ts` — see [Build on a Space](/build) and [Project configuration](/config-file).

Your team owns the Spaces you claim, even when you are the only member. On [Pro](/pricing), invite teammates to publish and roll back without sharing your login; Personal and Go include one seat. See [Teams and members](/teams).

## Start building

**[Quickstart](/quickstart)**

Install the CLI, sign in, publish a folder, and attach a custom domain.

**[Build on a Space](/build)**

Add collections, server actions, MySQL, Workers, email, storage, and crons in `spacefast.config.ts`.

**[Agents](/agents)**

Connect Claude, ChatGPT, Claude Code, Codex, Cursor, or any MCP client.

**[Guides and starters](/guides)**

Scaffold with `sf init` and `sf add`, configure frameworks, or migrate from another platform.

## Deploy, route, and operate

- **[Publishing](/publish)** and **[Channels and previews](/channels)**: change-only uploads, preview channels, promotion policies, and receipts.
- **[Custom domains](/domains)**, **[Redirects and rewrites](/redirects)**, and **[Response headers](/headers)**: DNS, at-cost domain registration, routing rules, and edge caching.
- **[Share and access](/share)**, **[SSO](/sso)**, **[Stats](/stats)**, **[Logs](/logs)**, and **[Security](/security)**: private-by-default Spaces, grants, traffic stats, and protection.
- **[Request lifecycle](/request-lifecycle)** and **[Troubleshooting](/troubleshooting)**: trace requests from DNS to your Space and resolve error codes.

## Reference and platforms

- **[CLI reference](/cli)** and **[Generated CLI commands](/cli/reference)**: every `sf` command, flag, and exit code.
- **[REST API](/api)**, **[API reference](/api/reference)**, **[Configuration](/config-file)**, **[Limits](/limits)**, and **[Errors](/errors)**: exact schemas, config keys, caps, and RFC 9457 error pages.
- **[Spacefast for Platforms](/platforms)**: embed Spacefast infrastructure in your own product with the [Partner API](/platforms/partner-api).

## For AI assistants

Reading this for someone? Start with [`https://spacefast.com/docs/llms.txt`](https://spacefast.com/docs/llms.txt) for the curated index and machine-readable endpoints, or append `.md` to any docs URL (such as [`https://spacefast.com/docs/config-file.md`](https://spacefast.com/docs/config-file.md)) for plain Markdown.

Asked to find or check a domain name? Do the research yourself: it needs no account. Check names live, then show availability and prices in your reply instead of linking to the API. [Domain research for assistants](/agents/domain-research) has the requests, the fields, and what to say.
