---
title: Collections and fields
description: Model editable content and choose its fields.
sidebar:
  order: 3
  label: Collections and fields
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

Use a collection when someone needs to edit and publish content. A photography school could keep its home page in HTML and let staff manage a workshop catalog in the WordPress editor. Store the students' reservations in a [table](/tables).

Build a [speaker directory](/guides/speaker-directory) for a working example of a taxonomy, searchable biographies, and pagination.

## Choose a storage kind

Both the WordPress content and the application's tables live in the Space's database. Choose the builder by what you do with each record.

| Builder | Backed by | Best for |
| --- | --- | --- |
| `collection()` | WordPress custom post type | Editorial content needing the block editor, drafts, revisions, staged versions, comments, or Markdown sync |
| `table()` | Dedicated SQL table | Relational app data, high-volume records, compound `.index()` definitions, and forward-only SQL migrations |
| `global()` | WordPress options singleton | Site-wide settings, navigation links, and feature flags |
| `extend("posts", …)` | Built-in WordPress `post` | Native blog posts extended with typed fields, custom URL patterns, comments, and Markdown sync |
| `extend("users", …)` | WordPress accounts | Typed user profiles without duplicating WordPress accounts |
| `taxonomy()` | WordPress term tables | Flat or hierarchical vocabularies attached with `on: [...]` or `f.terms()` |
| `store()`, `product()`, `order()` | Native WooCommerce | Online stores with currencies, shipping zones, checkout blocks, and optimistic cart hooks |

### Define collections and tables in TypeScript

For a new project, run `sf init field-school --template app` and open the `field-school` directory. For an existing SpacePress project, keep its config. Add the following export to `sp/schema.ts`. If you already import `collection` or `f`, add the missing names to that import.

```ts sp/schema.ts
import { collection, f } from "spacepress";

export const workshops = collection(
  {
    title: f.text().min(1).max(120),
    cover: f.media({ accept: "image" }).optional(),
    open: f.boolean().default(false),
    day: f.date().optional(),
    slug: f.slug({ source: "title" }),
    content: f.richText().optional(),
  },
  {
    label: "Workshops",
    title: "title",
    access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
  },
);
```

The export name gives you `db.workshops`. The title supplies a default slug. The optional `cover` stores a Media Library reference. The `content` field holds the block editor's rich text. Anyone can read published workshops, and editors can make changes.

Run `sf check`. Add a [list and detail page](/pages) to give each workshop a URL. For a test, publish a [preview](/channels), create a workshop in the [editor](/editor), and check the listing as a signed-out visitor. A [draft](/drafts) should stay out of that view.

### Field builders and modifiers

Import `f` from `spacepress`. Each field is required unless you mark it `.optional()`. A default lets you omit the value when you create a record.

- **Scalars:** `f.text()` (single-line or multi-line), `f.integer()`, `f.number()`, `f.boolean()`, `f.date()`, `f.timestamp()`, `f.json<T>()`
- **Semantic:** `f.email()`, `f.url()`, `f.slug({ source })`, `f.richText()`, `f.select([...])` (chain `.many()` for multi-select)
- **Relations and files:** `f.ref(kind)` (`.many()`, `.onDelete("cascade" | "restrict" | "setNull")`, `.reverse("name")`), `f.terms(taxonomy)`, `f.media({ accept })`, `f.file(bucket)`
- **Structured:** `f.group(fields)`, `f.repeater(fields)`, `f.blocks(layouts)`

Chain modifiers on a field, for example `f.text().max(120).optional()`.

- **Validation and defaults:** `.optional()`, `.min(n)`, `.max(n)`, `.pattern(/.../)`, `.unique()`, `.default(v)`, `.defaultNow()`, `.$default(fn)`, `.$onUpdate(fn)`, `.validate((value, ctx) => ...)`
- **Search:** `.searchable()` (or `.searchable(false)` to exclude title, content, or specific text fields from search)
- **Access and editor UI:** `.access({ read, create, update })` for per-field masks, `.ui({ label, help, placeholder, width })`, and `.showIf({ ... })` for conditional editor visibility
- **Safe renames without data loss:** `.column("old_name")` keeps an existing physical SQL column, `storageName: "old_table"` keeps a table name, and `.alias("oldName")` keeps older API and filter names working during a rename

## Built-in content features

### Built-in WordPress kinds

You can query WordPress posts, pages, and users without a custom model. Use `extend` to add fields or rules. This example keeps WordPress's blog posts, adds a subtitle, and holds first-time comments for moderation.

```ts sp/posts.ts
import { extend, f } from "spacepress";

export const posts = extend("posts", {
  fields: { subtitle: f.text().max(200).optional() },
  comments: { moderation: "first-time", threaded: 2 },
  sync: "content/posts/*.md",
});
```

### Drafts and scheduled publishing

[Stage or schedule a change](/drafts) to a published item without changing the current version of the site.

### Native revisions and optimistic concurrency

Use [revision history](/drafts#native-revisions-and-optimistic-concurrency) to compare edits and avoid overwriting a newer change.

### Staged versions (preview edits beside live content)

[Stage an edit](/drafts#staged-versions-preview-edits-beside-live-content) to review a new workshop date while readers still see the published one.

### Soft deletes and retention policy

[Find and restore a removed item](/drafts#soft-deletes-and-retention-policy) before its retention period ends.

### Media library, focal-point image sizes, and comments

[Configure crops and reader discussions](/editor) for editorial content. Use [Space comments](/comments) for project feedback.

### RSS and Atom feeds

[Check the post feed](/search-and-feeds#rss-and-atom-feeds) as a visitor before sharing it with readers.

### XML sitemaps, robots.txt, and SEO metadata

[Check the sitemap and page metadata](/search-and-feeds#sitemaps-and-metadata) after publishing a new page.

### Markdown twins (`*.md`) and `/llms.txt`

[Read a page as Markdown](/search-and-feeds#markdown-for-agents) to check what an agent can see.

## Inline `app` config in `spacefast.config.ts`

Choose one location for app settings. Keep the starter's `spacepress.config.ts` or put `app` inside [`spacefast.config.ts`](/config-file). Keep model and action exports under `sp/` in either case.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "field-school",
  app: { name: "field-school" },
});
```

## Pages, layouts, and `"use client"` islands

Use [pages and layouts](/pages) for server-rendered HTML. Add [interactive components](/interactive-components) for browser state.

## Two-way Markdown and Git sync

[Bind content to files](/content-sync) and resolve changes made in both Git and the editor.

## Native WooCommerce stores (`sf add shop`)

Add a full WooCommerce store to any Space with `sf add shop`. It scaffolds `sp/shop.ts`, a native WooCommerce checkout block at `sp/app/checkout/page.md`, and sample Markdown product and category files you own and edit:

```bash
sf add shop --dry-run
sf add shop
```

`sp/shop.ts` declares `store()` (currency, country, sell-to regions, shipping zones, and payment methods) alongside `product()`, `productCategory()`, `productTag()`, and `order()`. When a project exports `store()`, the build generates `commerce.ts`, `cart-store.ts`, and `cart-react.ts` in `sp/_generated/client/` with `createCartHooks(React)` (`useCart()` and `useCartCount()`, optimistic quantity updates, and automatic rollback on failure).

## How content is stored across live and preview

Spacefast stores live collections, custom tables, and WordPress data in your Space's dedicated MySQL database. You do not provision or manage a connection string.

- Inspect any table and read or edit rows by primary key with `sf db tables` and `sf db rows`. See [Database](/database).
- SpacePress preview versions use an isolated SQLite database per version, seeded from that version's code on its first request. Edits made in a preview never touch live data.
- Promoting a preview version initializes it against the live MySQL database before switching traffic.
- Owning team members keep their live Space role when administering a preview version.

## Read collections from Workers and `"use worker"` routes

When a Space runs both a SpacePress app and a [Worker](/functions) (from `functions/` or a SpacePress `route.ts` starting with `"use worker";`), Spacefast injects `env.SPACE` into the Worker handler (typed by generated `worker.d.ts`; `env.SPACEPRESS` and `env.APP` remain aliases). Use `env.SPACE.collection(name)` to read and write records while forwarding the visitor's session cookie:

```ts functions/api/posts.ts
export async function GET(request: Request, { env }: { env: any }) {
  const posts = await env.SPACE.collection("posts").list({ limit: 10 });
  return Response.json(posts);
}
```

`env.SPACE.collection(name)` exposes five methods:

| Method | Request | Returns |
| --- | --- | --- |
| `list(params?)` | `GET` | Collection list payload |
| `get(id, params?)` | `GET` | One record, or `null` on `404` |
| `create(data)` | `POST` | Created record |
| `update(id, data)` | `PATCH` | Updated record |
| `delete(id)` | `DELETE` | Delete response |

`env.SPACE.query(path, params)` runs a `GET` query against the app's REST namespace, and `env.SPACE.fetch(path, init)` forwards `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, or `DELETE` requests to the app runtime.

## Admin editor, REST API, and CLI

- **Admin editor, WordPress REST API, Content sync, Abilities, and WP-CLI:** See [WordPress and Content API](/wordpress) for `POST /v1/spaces/{spaceId}/content/*`, direct WordPress REST tokens, and `sf wp`.
- **Validate offline:** Run [`sf check`](/cli/reference/check#sf-check-dir) to validate `spacefast.config.ts`, SpacePress schemas, routing rules, Worker routes, and secret scanning in one pass (exits `2` on failure).
- **System and error pages:** [`sf pages`](/cli/reference/pages#sf-pages) manages Spacefast system and error page templates (`_pages/*.html`), not CMS collections. See [Customization and error pages](/customization).

## SpacePress rules on Spacefast

Use `sf check` before publishing with Git or `sf publish`. Keep your code under `sp/`. Spacefast manages WordPress, so you can skip plugin installation and a separate WordPress deployment. Read [how the managed runtime works](/build) for supported extensions.

Check [access rules](/protect-pages) before exposing data. Plan [schema changes](/schema-changes) before you rename a field or change a required value.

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
