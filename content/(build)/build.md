---
title: Build on a Space
description: Build full-stack SpacePress apps, collections, SQL tables, server actions, Workers, WooCommerce stores, and WordPress integrations in one Space
---

Every Space starts with your files and grows into a full-stack app in one project. Start with HTML, a frontend framework, or `sf init` (which scaffolds a SpacePress app by default), then turn on database, Workers, email, storage, crons, and connectors as you need them.

## Build with SpacePress

> **Labs** SpacePress is available in Labs. Enable it in Team settings → Labs to publish SpacePress apps.

SpacePress is Spacefast's full-stack TypeScript layer. Your team needs SpacePress enabled to publish a SpacePress app. Write your schema, queries, actions, jobs, and TSX pages in TypeScript under `sp/`. On publish, Spacefast compiles them onto Spacefast's managed application server with no Node.js server to manage.

Configure your Space in `spacefast.config.ts` with `defineConfig` from `spacefast/config`. You can declare app settings inline under `app` in `spacefast.config.ts` or in a standalone `spacepress.config.ts` beside it, but not both in the same project. `sf.jsonc` remains permanently supported as the JSON fallback; see [Configuration](/config-file).

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "my-space",
  app: {
    collections: {
      posts: { title: "Posts" },
    },
    actions: {
      subscribe: { access: "anyone" },
    },
  },
  crons: [{ path: "/api/digest", schedule: "daily" }],
  connectors: {
    crm: { connector: "hubspot", tools: ["list_deals"], cache: "60s" },
  },
  templates: ["index.html"],
});
```

Every capability publishes and rolls back with your Space's versions. Each SpacePress preview version runs against its own SQLite database, so preview edits never touch live MySQL data. Worker previews get no database: only the live version reaches `env.DB`.

## SpacePress is managed on Spacefast

Spacefast uses WordPress and SpacePress as a managed application server, not a general-purpose WordPress server: **no custom server code runs on the origin outside SpacePress.** You cannot upload arbitrary PHP files, install third-party WordPress plugins, or upload custom WordPress themes. Every origin route, collection, table, action, and job compiles from your TypeScript under `sp/`, while Node-compatible JavaScript and TypeScript runs in [Workers](/functions). Spacefast provisions the runtime, configures pretty permalinks (`/%postname%/`), strips frontend bloat (no WordPress admin bar on public pages, no emoji scripts), locks schema definitions to your TypeScript code, and rolls out platform updates centrally.

| What you might expect on self-managed WordPress | How it works on Spacefast |
| --- | --- |
| Third-party WordPress plugins (`wp plugin install`, ZIP uploads) | **Not supported.** Spacefast manages the built-in capabilities SpacePress needs (block editor, custom fields, background jobs, redirects, and WooCommerce when you declare `store()`). Installing, uploading, updating, or deleting plugins is disabled in `wp-admin`, over REST, and in `sf wp`. |
| Arbitrary third-party WordPress themes or file editors | **Not supported.** Theme installs, uploads, the Customizer, and the built-in PHP file editors are disabled. Style pages with TSX + CSS imports (`import "./app.css"`), a root `theme.json`, or edit headers and footers in the Site Editor using the managed block theme (`template = "theme"`). |
| Arbitrary uploaded PHP, `.htaccess`, `.user.ini`, `php.ini`, or SSH/SFTP | **Not supported.** Spacefast rejects `.htaccess` and `.user.ini` on publish and never executes arbitrary uploaded PHP. All PHP comes from compiling TypeScript under `sp/`. Use `sf wp` for allowlisted WordPress maintenance commands. |
| Node.js or npm server packages inside `sp/` | **Use Workers instead.** Code under `sp/` compiles to PHP without a Node.js runtime. Put Node-compatible server logic, streaming AI routes, or npm libraries in [Workers](/functions) (`functions/` or `"use worker";` routes in `sp/app/`), and connect external SaaS APIs through [Connectors](/connectors). |
| Manual `spacepress login`, `spacepress push`, or WordPress passwords | **Not needed.** Validate offline with `sf check`, deploy with `sf publish` or Git, sign visitors in with `/__spacefast/sign-in` ([App users and sign-in](/users)), and open the editor with one-use admin links. |

Built-in hardening defaults stay on automatically for every SpacePress app:

- **Closed author enumeration:** Unauthenticated `/wp/v2/users`, `/author/<login>/` archives, `?author=N`, user sitemaps, and oEmbed author fields stay hidden unless you set `publicAuthors: true` or grant public reads on your users kind.
- **Non-enumerating sign-in errors:** Failed sign-in and password-reset responses never reveal whether an account exists.
- **Comments closed by default:** Comments stay off on every post type unless a collection opts in with `comments: true` or `comments: { moderation, threaded }`.
- **Optional legacy protocols:** Turn off XML-RPC (`xmlrpc: false`) or pingbacks and trackbacks (`pings: false`) in `defineConfig()`.

## Capabilities

| Capability | What it does |
| --- | --- |
| [Collections and CMS](/collections) | SpacePress storage kinds (`collection()`, `table()`, `global()`, `taxonomy()`, `wp.posts.extend()`), drafts and scheduled publishing, native revisions, staged versions, soft deletes, RSS and Atom feeds, XML sitemaps, Markdown twins and `/llms.txt`, media sizes, comments, TSX pages, `"use client"` islands, Markdown sync, and WooCommerce stores |
| [Actions, queries, and jobs](/actions) | Typed `query()` and `mutation()` server functions, zero-JS forms, transactional hooks, background `job()`s, custom HTTP routes, and human approval continuation |
| [Database and ORM](/database) | Dedicated MySQL per Space, visitor-scoped `spacepress/server/db` queries, typed `db` ORM, declarative access rules, forward-only SQL migrations, `env.DB`, `sf db`, and a single-use SQL console |
| [App users and sign-in](/users) | Built-in Sign in with Spacefast (`/__spacefast/sign-in`), visitor roles, `ctx.user`, and `sf add auth` |
| [WordPress and Content API](/wordpress) | SpacePress Admin (`/wp-admin/new/`), real-time co-editing, declarative `adminScreen()` views, one-use admin links, proxied and direct WordPress REST APIs, WordPress Abilities, three-way content sync, generated typed clients, allowlisted `sf wp`, and `sf apply` |
| [Workers](/functions) | Server-side JavaScript and TypeScript via `functions/`, a root `handler.ts`, `"use worker";` SpacePress routes, or OpenNext, with `env.SPACE`, `env.DB`, `env.STORAGE`, and `env.CONNECTORS` bindings |
| [Transactional email](/email) | Outbound mail signed with your primary custom domain, React Email templates (`emails/*.tsx`), `mail.render()`, and transactional `mail.send()` |
| [Object storage](/object-storage) | Runtime file uploads separate from published version files, with private and public access plus SpacePress `files()` buckets |
| [Crons](/crons) | Scheduled `GET` requests declared in `spacefast.config.ts`, alongside recurring SpacePress jobs and `cron()` handlers |
| [Environment variables](/environment-variables) | Space- and team-scoped variables, write-only secrets, and build-time template substitution |
| [Connectors](/connectors) | Connect external REST APIs, GraphQL endpoints, and MCP servers with credentials sealed on the server |

## Local workflow and scaffolding

Create a SpacePress app with a contact form and check it locally:

```bash
sf init my-space
cd my-space
sf add form
sf check
sf publish
```

Follow [Build your first full-stack Space](/guides#build-your-first-full-stack-space) to set the recipient, publish the form, and check a submission.

- [`sf init`](/cli/reference/init#sf-init-name) scaffolds a SpacePress `app` project by default (`spacefast.config.ts`, a `notes` collection, `sp/actions.ts`, and `sp/app/page.tsx`), or pass `--template static`, `next`, or `astro`. See [Starters and templates](/guides/starters).
- [`sf add`](/cli/reference/add#sf-add-recipe-directory) writes plain source files you own and edit directly: `form` (contact table, mutation, and form), `shop` (native WooCommerce store, checkout block, and synced products), `auth` (Sign in with Spacefast and `/account`), or `ai-route` (streaming `functions/api/chat.ts` route).
- [`sf check`](/cli/reference/check#sf-check-dir) validates `spacefast.config.ts` (or `sf.jsonc`), SpacePress schemas and handlers, routing rules, Worker routes, and scans publishable files for secrets in one offline pass.
- [`sf dev`](/cli/reference/dev#sf-dev) starts your frontend framework dev server and runs `functions/` Workers locally. To test full SpacePress rendering and database writes without touching live MySQL data, publish to a [preview channel](/channels) (each SpacePress preview version gets its own SQLite database; Worker `env.DB` calls fail in previews).
- Moving an older Zero 0.8 or `zero.config.ts` Space? See [Migrating from Zero 0.8](/guides/zero-migration).

## CLI, API, MCP, and SDK

### Apply saved runtime changes

#### CLI

```bash
sf apply --space quiet-harbor --wait
```

Reference: [CLI reference: sf apply](/cli/reference/apply#sf-apply)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/apply \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)

#### MCP

```json
{
  "tool": "applySpaceRuntimeChanges",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: applySpaceRuntimeChanges](/api/reference/spaces/applyspaceruntimechanges)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const result = await client.post("/v1/spaces/{spaceId}/apply", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {},
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/apply](/api/reference/spaces/applyspaceruntimechanges)
