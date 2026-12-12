---
title: Collections and CMS
description: Define SpacePress collections, SQL tables, globals, typed fields, TSX pages, interactive islands, Markdown sync, and WooCommerce stores in TypeScript
---

> **Labs** SpacePress is available in Labs. Enable it in Team settings → Labs to publish SpacePress apps.

SpacePress gives every Space a typed CMS, custom SQL tables, server-rendered TSX pages, and native WooCommerce stores. Declare your models in TypeScript under `sp/` (with `spacepress.config.ts`) or inline under `app` in `spacefast.config.ts`. Spacefast backs them with your Space's database on publish.

## Choose a storage kind

SpacePress stores editorial content in WordPress and relational app data in MySQL. Pick the builder that matches how you edit and query the data:

| Builder | Backed by | Best for |
| --- | --- | --- |
| `collection()` | WordPress custom post type | Editorial content needing the block editor, drafts, revisions, staged versions, comments, URL routing, or Markdown sync |
| `table()` | Dedicated SQL table | Relational app data, high-volume records, compound `.index()` definitions, and forward-only SQL migrations |
| `global()` | WordPress options singleton | Site-wide settings, navigation links, and feature flags |
| `wp.posts.extend()` | Built-in WordPress `post` | Native blog posts extended with typed fields, custom URL patterns, comments, and Markdown sync |
| `userProjection()` | WordPress accounts | Typed user profiles without duplicating WordPress accounts |
| `taxonomy()` | WordPress term tables | Flat or hierarchical vocabularies attached with `on: [...]` or `terms()` |
| `store()`, `product()`, `order()` | Native WooCommerce | Online stores with currencies, shipping zones, checkout blocks, and optimistic cart hooks |

### Define collections and tables in TypeScript

Export your storage kinds from `sp/schema.ts` or `spacepress.config.ts`. Pass the fields object first (`table({ ... })` takes no table-name string; the exported variable name becomes the kind name). Declare kinds in `sp/schema.ts` instead of importing them from `spacepress.config.ts`, and pass a lowercase kebab-case slug to `defineConfig({ name })`. All columns are `NOT NULL` unless you chain `.optional()`:

```ts spacepress.config.ts
import {
  boolean,
  collection,
  defineConfig,
  ref,
  richText,
  slug,
  table,
  text,
  wp,
} from "spacepress";

export const posts = wp.posts.extend(
  { subtitle: text().max(200).optional() },
  {
    url: "/blog/:slug",
    sync: "content/posts/*.md",
    comments: { moderation: "first-time", threaded: 2 },
  },
);

export const docs = collection(
  {
    title: text().min(1).max(160),
    slug: slug({ source: "title" }),
    content: richText().searchable(),
    internalNotes: text().optional().searchable(false),
  },
  { hierarchical: true, url: "/docs/:path", sync: "content/docs/**/*.md" },
);

export const tasks = table(
  {
    title: text().min(1).max(120),
    done: boolean().default(false),
    postId: ref(posts).optional().onDelete("cascade"),
  },
  { access: { read: "anyone", create: "authenticated", update: "authenticated", delete: "editor" } },
);

export default defineConfig({ name: "my-space", seed: true });
```

### Field builders and modifiers

SpacePress validates every field across REST requests, `db` calls, CLI writes, and the admin editor:

- **Scalars:** `text()` (single-line or multi-line), `integer()`, `number()`, `boolean()`, `date()`, `timestamp()`, `json<T>()`
- **Semantic:** `email()`, `url()`, `slug({ source })`, `richText()`, `select([...])` (chain `.many()` for multi-select)
- **Relations and files:** `ref(kind)` (`.many()`, `.onDelete("cascade" | "restrict" | "setNull")`, `.reverse("name")`), `terms(taxonomy)`, `media({ accept })`, `file(bucket)`
- **Structured:** `group(fields)`, `repeater(fields)`, `blocks(layouts)`

Chain modifiers directly onto any supported column:

- **Validation and defaults:** `.optional()`, `.min(n)`, `.max(n)`, `.pattern(/.../)`, `.unique()`, `.default(v)`, `.defaultNow()`, `.$default(fn)`, `.$onUpdate(fn)`, `.validate((value, ctx) => ...)`
- **Search:** `.searchable()` (or `.searchable(false)` to exclude title, content, or specific text fields from search)
- **Access and editor UI:** `.access({ read, create, update })` for per-field masks, `.ui({ label, help, placeholder, width })`, and `.showIf({ ... })` for conditional editor visibility
- **Safe renames without data loss:** `.column("old_name")` keeps an existing physical SQL column, `storageName: "old_table"` keeps a table name, and `.alias("oldName")` keeps older API and filter names working during a rename

## Built-in content features

Every SpacePress Space ships with editorial publishing features out of the box, with no third-party WordPress plugins to install or configure.

### Built-in WordPress kinds

Even before you declare custom schemas, SpacePress exposes WordPress's built-in kinds (`posts`, `pages`, `media`, `categories`, `tags`, `comments`, `menus`, and `users`) with flat typed fields and standard REST routes. Extend native blog posts with `wp.posts.extend()` when you want WordPress's default blog, categories, tags, and feeds plus custom typed fields.

### Drafts and scheduled publishing

Every `collection()` and `wp.posts.extend()` automatically includes system columns `id`, `author`, `createdAt`, `updatedAt`, `status` (`"draft" | "published" | "scheduled"`), and `publishedAt`. Custom `table()` kinds can opt into the same lifecycle with `{ drafts: true }`.

- **Automatic visibility:** Anonymous visitors and public queries only receive `"published"` records. Authors and editors see drafts and scheduled items according to their read rules.
- **Scheduled publishing:** Set `status: "scheduled"` with a future `publishedAt` ISO timestamp. WordPress schedules automatic publication on its `publish_future_post` cron event.
- **Publish hook:** Attach `.on({ afterPublish(row) { ... } })` to run side effects whenever an item goes live, whether created published, transitioned from a draft, or published automatically at its scheduled time.

### Native revisions and optimistic concurrency

Revisions are **on by default** for both `collection()` and `table()` (opt out with `{ revisions: false }`). Every `create`, `update`, `delete`, `restore`, and `purge` writes a JSON snapshot with a monotonic `version`, operation type, timestamp, actor `userId`, applied schema migration ID, linked `ref().many()` IDs, and the list of changed fields.

Use the `revisions` API on any kind (in server code, over REST at `/<item>/revisions`, through generated clients, or via WordPress Abilities):

```ts sp/revisions.ts
import { posts } from "spacepress/server/db";

const history = await posts.revisions.list(postId);
const snapshot = await posts.revisions.get(postId, 2);
const changes = await posts.revisions.diff(postId, 1, 2);
const restored = await posts.revisions.restore(postId, 1);
```

- **Optimistic concurrency (`_rev`):** Item reads include an opaque `_rev` token. Passing `_rev` on an update, delete, or staged write rejects stale edits with `409 stale_revision`, listing which fields changed and returning the current token. Omitting `_rev` performs an unconditional write.
- **Editor locks:** On post collections, SpacePress honors WordPress's `_edit_lock`. While another person has the document open in the editor, API and ability writes return `409 locked` naming the holder unless the caller sends `takeover: true`.

### Staged versions (preview edits beside live content)

Staged versions are **on by default** for `collection()` and `wp.posts.extend()` (opt out with `{ staged: false }`). Editors and agents can stage edits beside a published item while visitors, RSS feeds, sitemaps, search, REST, and Markdown twins keep serving the live version:

| Operation | REST endpoint | What it does |
| --- | --- | --- |
| Stage changes | `POST /<kind>/<id>/staged` | Validates and saves patched fields into the item's staged revision without running hooks or changing live output |
| Read staged version | `GET /<kind>/<id>/staged` | Returns the merged row as it will look once promoted, plus which fields are staged and who staged last |
| Compare with live | `GET /<kind>/<id>/staged/compare` | Lists every staged field that differs from live through the caller's field masks |
| Mint preview link | `POST /<kind>/<id>/staged/preview` | Returns a signed, expiring preview URL (`sp_preview` query token, 1 hour default, up to 24 hours) readable without signing in under anonymous field masks |
| Promote or schedule | `POST /<kind>/<id>/staged/promote` | Applies the staged fields as a normal update (running hooks, validation, revisions, webhooks, and cache purges), or schedules a future promotion with `{ at: "<iso-timestamp>" }` (`{ at: null }` cancels) |
| Discard | `DELETE /<kind>/<id>/staged` | Ends the staged version without touching live content, keeping the discarded snapshot in revision history |

Only callers covered by the item's `update` rule can view or modify staged versions. Everyone else receives `404` so staged edits never leak existence.

### Soft deletes and retention policy

Soft deletes are **on by default** for both `collection()` (moves posts to WordPress Trash) and `table()` (sets `deletedAt`, `deletedBy`, and `deletedGroup` while excluding deleted rows from active unique constraints so slugs and emails can be reused). Opt out with `{ softDelete: false }`.

- `kind.delete(id)` soft-deletes the item and tags `onDelete: "cascade"` children with the same `deletedGroup`.
- `kind.restore(id)` restores the item and any children sharing its `deletedGroup`.
- `kind.purge(id)` permanently removes a record (defaults to `"system"` access and fires `beforePurge` and `afterPurge` hooks).
- `kind.list({ deleted: "exclude" | "include" | "only" })` defaults to `"exclude"`; `"include"` and `"only"` require `restore` or `delete` access.
- **Default retention is `"forever"`:** SpacePress unhooks WordPress's 30-day automatic Trash purge (`wp_scheduled_delete`), so soft-deleted items and revisions are never deleted automatically. Opt into scheduled Action Scheduler pruning globally in `defineConfig()` or per kind:

```ts spacepress.config.ts
export default defineConfig({
  name: "my-space",
  retention: {
    deleted: "90d",
    revisions: { keepLast: 50, maxAge: "365d" },
  },
});
```

### RSS and Atom feeds

Built-in WordPress feeds work automatically on every SpacePress Space without installing a feed plugin:

| Feed | Path |
| --- | --- |
| Site posts (RSS 2.0) | `/feed/` |
| Site posts (Atom) | `/feed/atom/` |
| Site comments | `/comments/feed/` |
| Post comments (when comments are enabled) | `<post-url>/feed/` |
| Category, tag, or taxonomy term | `/category/<slug>/feed/`, `/tag/<slug>/feed/` |

SpacePress applies your collection `url` patterns to feed permalinks and purges affected feeds automatically whenever a post or comment changes. Drafts, private records, staged edits, and private authors (`publicAuthors: false`) never appear in feeds.

Custom `collection()` kinds set `has_archive: false` by default. To publish an RSS, Atom, or JSON Feed for a custom collection or SQL table, export a `GET` handler in `sp/app/feed.xml/route.ts` (or `sp/app/feed.json/route.ts`):

```ts sp/app/feed.json/route.ts
import { docs } from "spacepress/server/db";

export async function GET() {
  const items = await docs.list({ orderBy: { publishedAt: "desc" }, limit: 25 });
  return Response.json(
    {
      version: "https://jsonfeed.org/version/1.1",
      title: "Latest docs",
      items: items.map((doc) => ({
        id: String(doc.id),
        url: `/docs/${doc.slug}`,
        title: doc.title,
        content_html: doc.content ?? "",
        date_published: doc.publishedAt,
      })),
    },
    { headers: { "Content-Type": "application/feed+json; charset=utf-8" } },
  );
}
```

### XML sitemaps, `robots.txt`, and SEO metadata

- **Automatic XML sitemaps (`/wp-sitemap.xml`):** SpacePress extends WordPress's built-in sitemap index with a sub-sitemap for each public `collection()` that declares a `url` (`/wp-sitemap-spacepress-<kind>-1.xml`) and one for static `sp/app/` pages (`/wp-sitemap-spacepress-app-pages-1.xml`), alongside core posts, pages, and taxonomies.
  - **Access-safe by default:** Every entry is evaluated as an anonymous visitor. Drafts, guarded routes, password-protected posts, private authors, and pages with `metadata.robots = { index: false }` are automatically left out.
  - **Automatic purging:** Writing or publishing an item purges the sitemap index and affected sub-sitemaps. Setting `frontend: false` turns sitemaps off completely.
- **Head and social metadata (`export const metadata`):** Layouts merge down into pages field-by-field for `title` (including `{ default, template: "%s | My Site" }`), `description`, `canonical`, `robots`, `openGraph`, `twitter`, `links`, and `scripts`. Dynamic pages can export a function to compute metadata from the loaded item.
- **`robots.txt`:** Served automatically with the sitemap link and `Content-Signal` directive (`search=yes, ai-input=yes, ai-train=no`).

### Markdown twins (`*.md`) and `/llms.txt`

Every public SpacePress page and published post automatically serves a clean Markdown twin for AI tools and scripts:

- Append `.md` to any public URL (`/blog/hello` → `/blog/hello.md`, `/` → `/index.md`), send `Accept: text/markdown` on an HTML URL, or pass `?format=md` on a core REST item route (`/wp-json/wp/v2/posts/<id>?format=md`).
- HTML pages advertise their twin in both a `Link: <...>; rel="alternate"; type="text/markdown"` HTTP header and a `<link rel="alternate" type="text/markdown">` tag, plus `Content-Signal: search=yes, ai-input=yes, ai-train=no`.
- `/llms.txt` is generated automatically from public collections, static `sp/app/` pages, and non-empty taxonomies (up to 100 entries per kind), honoring read rules, route guards, and password protection. Drafts, private items, and staged edits never appear in Markdown twins or `/llms.txt`.
- Committed writes automatically purge affected `.md` twins and `/llms.txt`.

### Media library, focal-point image sizes, and comments

- **Media library and focal crops:** `media({ accept })` fields bind to the built-in WordPress Media Library (with `alt`, `filename`, and `mime`). Declare named image sizes in `defineConfig({ media: { sizes: { card: { width: 800, height: 450, fit: "cover" } } } })` to generate `sp_<name>` renditions that honor each image's focal point. For private access-controlled files that never expose public attachment URLs, use `files()` and `file(bucket)` instead (see [Actions, queries, and jobs](/actions#custom-http-routes-and-private-file-buckets)).
- **Comments:** Comments are closed on every post type by default. Opt in per collection with `comments: true` or `comments: { moderation: "first-time", threaded: 2 }`, then render `<Comments for={item} />` in TSX. The form works without JavaScript, holds first-time commenters for review, and editors moderate threads under **Comments** in `/wp-admin/`.

## Inline `app` config in `spacefast.config.ts`

For smaller schemas or when you want every Space setting in one file, declare `app` directly inside `spacefast.config.ts` with `defineConfig` from `spacefast/config`. Publish only one app definition per project, either inline under `app` or in a standalone `spacepress.config.ts`, never both. See [Configuration](/config-file#coexistence-with-spacepressconfigts).

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "my-space",
  app: {
    collections: {
      posts: { label: "Posts", title: "title" },
    },
    tables: {
      subscribers: { columns: { email: "text" } },
    },
    admin: { enabled: true, title: "Editorial" },
    auth: { enabled: true },
  },
});
```

The inline `app` block accepts these keys:

| Key | Type | What it configures |
| --- | --- | --- |
| `name` | string (1–128 chars) | Optional app display name |
| `collections` | record of objects | Structured content collections with admin screens and query access |
| `tables` | record of objects | Custom relational tables in the Space's database |
| `actions` | record of objects | Server actions and form handlers; see [Actions, queries, and jobs](/actions) |
| `pages` | record of objects | App page definitions |
| `routes` | object or array of objects | Custom application routes |
| `admin` | boolean or `{ enabled, path, title }` | Admin interface toggle, path, and title |
| `auth` | `{ enabled, providers, roles, twoFactor }` | App authentication settings and role definitions |

Spacefast manages WordPress plugins for you (third-party WordPress plugins cannot be installed on Spacefast), and `locales` is currently disabled in the SpacePress compiler.

## Pages, layouts, and `"use client"` islands

Place TSX pages and layouts under `sp/app/`. SpacePress compiles them to server-rendered PHP on publish, with zero React shipped to the browser:

- **Routing files:** `sp/app/layout.tsx` (shared shell, `metadata`, `template = "theme" | "blank" | "<slug>"`), `page.tsx`, `[slug]/page.tsx`, `[...path]/page.tsx`, `(group)/`, `not-found.tsx`, and `login.tsx`. Dynamic route `params` is a plain synchronous object (such as `{ slug: string }`), not a Promise. Read `params.slug` directly instead of `await params`.
- **Automatic document shell and assets:** SpacePress renders `<html>`, `<head>`, and `<body>` automatically. Never render `<html>`, `<head>`, `<meta>`, or `<link>` inside TSX components. Set head tags with `export const metadata = { title: "..." }`, import stylesheets directly from TSX (`import "./app.css"`), and place static files or images under `public/` (served from `/`).
- **Page Enhancements and `inject` snippets:** Rendered SpacePress HTML pages receive Spacefast Page Enhancements ([Tag Manager](/tag-manager), browser stats, Remix pill, and Space bar / [Comments](/comments)) plus `inject` snippets from `spacefast.config.ts`. `/wp-json/*`, `/wp-admin/*`, `/__spacefast/auth/*`, and `*.md` Markdown twins are excluded.
- **Typed search params and guards:** Export `search = { page: integer().default(1) }` for typed query parameters and `guard = "authenticated"` (or any role or access function) for route-level protection.
- **Built-in server components (`spacepress/app`):** `<Link>` (Interactivity Router navigation), `<Content>` (block content), `<Html>` (sanitized HTML), `<Comments>`, `<Pagination>`, `<Search>`, `<SearchResults>`, `<LoginForm>`, `<TemplatePart>`, `<Live>`, and `useFormState(action)`.
- **Interactive islands (`"use client"`):** Start a component file with `"use client";`, import `useState`, `useEffect`, or `useRef` from `"react"`, SpacePress client hooks (`useLive`, `useMutation`, `useMount`, `useEvent`, `sharedState`, `uploadFile`) from `"spacepress/react"`, and typed client references from `sp/_generated/api`. SpacePress renders the initial HTML on the server and compiles client interactivity to the WordPress Interactivity API.
- **Page caching and prerendering:** SpacePress classifies every route (`immutable`, `anonymous-public`, `request-private`, or `unknown`), records read dependencies per shareable URL, and purges affected pages, feeds, sitemaps, and `.md` twins automatically when data changes. Eligible literal pages prerender automatically (set `export const prerender = true` or `false` to override).

```tsx sp/app/page.tsx
import { posts } from "spacepress/server/db";
import { Link } from "spacepress/app";

export const metadata = { title: "Home" };

export default async function Home() {
  const latest = await posts.list({ orderBy: { publishedAt: "desc" }, limit: 10 });
  return (
    <main>
      <h1>Latest posts</h1>
      <ul>
        {latest.map((post) => (
          <li key={post.id}>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

## Two-way Markdown and Git sync

Bind any `collection()`, `wp.posts.extend()`, `taxonomy()`, `product()`, or `table()` to Markdown or JSON files in your repository with `sync`:

```ts sp/schema.ts
export const guides = collection(
  {
    title: text(),
    slug: slug({ source: "title" }),
    content: richText().optional(),
  },
  { hierarchical: true, url: "/guides/:path", sync: "content/guides/**/*.md" },
);
```

- A `**` pattern maps subdirectories into parent-child hierarchy (`index.md` represents the folder item).
- Every synced record receives a stable `uid` so file renames and slug changes stay linked across Git and WordPress.
- Set `seed: true` in `defineConfig()` to populate synced files on an empty Space without overwriting existing editorial changes.
- Reconcile changes, inspect conflicts, or convert code-authored pages to editable blocks through the [Content sync API](/wordpress#content-sync-and-source-conversions) or `npx spacepress sync`.

## Native WooCommerce stores (`sf add shop`)

Add a full WooCommerce store to any Space with `sf add shop`. It scaffolds `sp/shop.ts`, a native WooCommerce checkout block at `sp/app/checkout/page.md`, and sample Markdown product and category files you own and edit:

```bash
sf add shop --dry-run
sf add shop
```

`sp/shop.ts` declares `store()` (currency, country, sell-to regions, shipping zones, and payment methods) alongside `product()`, `productCategory()`, `productTag()`, and `order()`. When a project exports `store()`, the build generates `commerce.ts`, `cart-store.ts`, and `cart-react.ts` in `sp/_generated/client/` with `createCartHooks(React)` (`useCart()` and `useCartCount()`, optimistic quantity updates, and automatic rollback on failure).

## How content is stored across live and preview

Spacefast stores live collections, custom tables, and WordPress data in your Space's dedicated MySQL database. You do not provision or manage a connection string.

- Inspect any table and read or edit rows by primary key with `sf db tables` and `sf db rows`. See [Database and ORM](/database).
- Preview versions use an isolated SQLite database per version, seeded from that version's code on its first request. Edits made in a preview never touch live data.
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

Follow these rules when building or editing a SpacePress app on Spacefast:

- **Use `spacepress` names only:** Keep config in `spacepress.config.ts` (or inline under `app` in `spacefast.config.ts`), put app code under `sp/`, and import from `"spacepress"`, `"spacepress/server"`, `"spacepress/server/db"`, `"spacepress/app"`, and `"spacepress/client"`. Never edit `sp/_generated/`.
- **Validate with `sf check`, deploy with `sf publish`:** Run `sf check` after edits (`sf dev` does not run SpacePress yet) and deploy with `sf publish` or a connected Git build. Never run `spacepress login`, `spacepress push`, or `spacepress dev`, and never create WordPress users, passwords, or application passwords manually.
- **Require a signed-in team:** Anonymous unclaimed Spaces cannot run SpacePress. If publish or build returns `feature_unavailable`, a team owner or admin must join SpacePress under [**Settings → Labs**](https://my.spacefast.com/?to=/:team/settings/labs).
- **Enforce access on the server:** Read visitor-scoped records from `"spacepress/server/db"` so every `access` rule applies as the current visitor. Use trusted `db` from `"spacepress/server"` or `<kind>.system` only inside mutations or jobs after verifying `ctx.user`. Never trust a user ID sent by the browser.
- **Built-in sign-in:** Link visitors to `/__spacefast/sign-in?return=/path/` (or scaffold pages with `sf add auth`). Signed-in visitors arrive as `ctx.user`.
- **Managed WordPress runtime:** Spacefast manages WordPress core, themes, and platform plugins for you. Third-party WordPress plugins, uploaded theme ZIPs, `.htaccess`, `.user.ini`, and arbitrary PHP files are not supported. Put Node/npm server code in [Workers](/functions) and external APIs in [Connectors](/connectors).
- **Safe schema evolution:** Add `.optional()` or `.default()` on new fields for kinds with existing rows, and keep physical SQL names intact with `.column("old_name")`, `storageName: "old_table"`, and `.alias("oldName")` (forward-only migrations never rename columns in place). Never drop a kind or field holding live data without confirmation.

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
