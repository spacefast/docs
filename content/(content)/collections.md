---
title: Collections and fields
description: Give editors typed fields, drafts and revisions.
sidebar:
  order: 3
  label: Collections
---

A collection gives an editor a set of entries with the same fields. At Field School, a developer defines the workshop fields and the page that displays them. An instructor can then change a date, replace a photo or save a draft in the [block editor](/editor) without a code release.

On the [workshop booking site](/guides/workshop-booking), the homepage stays in HTML. The [schedule](/pages) reads published workshops from a collection. Each reservation goes in a [table](/tables) so the app can limit students to their own bookings.

## Choose a storage kind

Collections and tables share the [database](/database) and its built-in ORM. Spacefast manages [SpacePress](/spacepress), the framework behind the `spacepress` imports and `sp/` files below.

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

For a new project, run `sf init field-school --template app` and open the `field-school` directory. Keep an existing project's config. Add the following export to `sp/schema.ts`. If you already import `collection` or `f`, add the missing names to that import.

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

Run `sf check`. Add a [list and detail page](/pages) to give each workshop a URL. In a [preview](/channels), [publish a workshop](/editor#publish-a-workshop) and save another as a draft. Only the published workshop should appear for a signed-out visitor.

### Field builders and modifiers

Import `f` from `spacepress`. Each field is required unless you mark it `.optional()`. A default lets you omit the value when you create a record.

- **Scalars:** `f.text()` (single-line or multi-line), `f.integer()`, `f.number()`, `f.boolean()`, `f.date()`, `f.timestamp()`, `f.json<T>()`
- **Semantic:** `f.email()`, `f.url()`, `f.slug({ source })`, `f.richText()`, `f.select([...])` (chain `.many()` for multi-select)
- **Relations and files:** `f.ref(kind)` (`.many()`, `.onDelete("cascade" | "restrict" | "setNull")`, `.reverse("name")`), `f.terms(taxonomy)`, `f.media({ accept })`, `f.file(bucket)`
- **Structured:** `f.group(fields)`, `f.repeater(fields)`, `f.blocks(layouts)`

Chain modifiers on a field, for example `f.text().max(120).optional()`.

- **Validation and defaults:** `.optional()`, `.min(n)`, `.max(n)`, `.pattern(/.../)`, `.unique()`, `.default(v)`, `.defaultNow()`, `.default(fn)`, `.onUpdate(fn)`, `.validate((value, ctx) => ...)`
- **Search:** `.searchable()` (or `.searchable(false)` to exclude title, content, or specific text fields from search)
- **Access and editor UI:** `.access({ read, create, update })` for per-field masks, `.ui({ label, help, placeholder, width })`, and `.showIf({ ... })` for conditional editor visibility
- **Safe renames without data loss:** `.column("old_name")` keeps an existing physical SQL column, `storageName: "old_table"` keeps a table name, and `.alias("oldName")` keeps older API and filter names working during a rename

For a collection with categories and searchable biographies, [build a speaker directory](/guides/speaker-directory). For a [changelog with tags](/search-and-feeds#publish-a-changelog-with-tags), give each release a date, title, summary and tags. Use the same public fields in the listing, detail page and feed.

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

Choose one location for app settings. Keep the starter’s `app` block in [`spacefast.config.ts`](/config-file) or its separate `spacepress.config.ts`. Keep model and action exports under `sp/` in either case.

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

The `sf add shop` command writes `sp/shop.ts`, a native WooCommerce checkout block at `sp/app/checkout/page.md`, and sample Markdown product and category files you own and edit:

```bash
sf add shop --dry-run
sf add shop
```

`sp/shop.ts` declares `store()` (currency, country, sell-to regions, shipping zones, and payment methods) alongside `product()`, `productCategory()`, `productTag()`, and `order()`. Before sharing the store, open the category and product URLs as a signed-out visitor. A working `/checkout` page only confirms that the block page exists. If a product returns 404, check that its record exists and is published in the same environment.

When a project exports `store()`, the build generates `commerce.ts`, `cart-store.ts`, and `cart-react.ts` in `sp/_generated/client/` with `createCartHooks(React)` (`useCart()` and `useCartCount()`, optimistic quantity updates, and automatic rollback on failure).

## How content is stored across live and preview

To review a new date on a published workshop, [stage the edit](/drafts#staged-versions-preview-edits-beside-live-content). To try a new field or layout, [publish a preview](/channels). Each preview has its own records. Workshops created there stay out of the live catalog when you promote the code.

See [preview and live databases](/database#how-a-space-gets-a-database) for which data each URL, Worker, and database tool uses.

## Read collections from Workers and `"use worker"` routes

When a [Worker](/functions#bindings-on-env) needs the published schedule, [call the workshop query](/guides/worker-actions). The query decides which rows and fields to return. You can reuse the same checks from a page, a Worker or an [Ability](/abilities).

For a single collection operation, `env.SPACE.collection(name)` takes the collection's REST path in the same version. For example, `await env.SPACE.collection("workshops").list()` reads the workshops collection above. In a `"use worker"` route, [generate the Worker types](/local-development#check-a-worker-build) to see the available names. Keep private fields out of public responses.

`env.SPACE.collection(name)` exposes five methods:

| Method | Request | Returns |
| --- | --- | --- |
| `list(params?)` | `GET` | Collection list payload |
| `get(id, params?)` | `GET` | One record, or `null` on `404` |
| `create(data)` | `POST` | Created record |
| `update(id, data)` | `PATCH` | Updated record |
| `delete(id)` | `DELETE` | Delete response |

`env.SPACE.query(path, params)` runs a `GET` query against the app's REST namespace. `env.SPACE.fetch(path, init)` accepts `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, and `DELETE` for app, identity, and WordPress Abilities routes. For a booking that requires several checks, [call a mutation](/actions#call-actions-from-workers) and [test the visitor's identity](/actions#check-which-visitor-the-worker-sees).

## Admin editor, REST API, and CLI

- **Admin editor, WordPress REST API, Content sync, Abilities, and WP-CLI:** See [WordPress and Content API](/wordpress) for `POST /v1/spaces/{spaceId}/content/*`, direct WordPress REST tokens, and `sf wp`.
- **Validate offline:** Run [`sf check`](/cli/reference/check#sf-check-dir) to validate `spacefast.config.ts`, SpacePress schemas, routing rules, Worker routes, and secret scanning in one pass (exits `2` on failure).
- **System and error pages:** [`sf pages`](/cli/reference/pages#sf-pages) manages Spacefast system and error page templates (`_pages/*.html`), not CMS collections. See [Customization and error pages](/customization).

## SpacePress rules on Spacefast

Keep app code under `sp/` and run `sf check` before publishing with Git or `sf publish`. Spacefast runs the app on managed WordPress. Check [supported extensions](/wordpress-and-spacefast) before moving an existing site.

Check [access rules](/protect-pages) before exposing data. Plan [schema changes](/schema-changes) before you rename a field or change a required value.

<a id="cli-api-mcp-and-sdk"></a>

<a id="apply-saved-runtime-changes"></a>

<a id="cli"></a>

<a id="api"></a>

<a id="mcp"></a>

<a id="js-sdk"></a>

Changing a collection definition requires a [new version](/publish). To edit the records an existing version displays, use the [content API](/wordpress) or the editor. For settings saved on the Space, [apply runtime changes](/build#apply-saved-runtime-changes).
