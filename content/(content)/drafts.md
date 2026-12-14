---
title: Drafts, scheduling, and revisions
description: Review content before publishing it.
sidebar:
  order: 5
  label: Drafts and revisions
---

For a new article, start with a draft. For an article that readers can already see, stage the change. To test code against separate data, publish a [Space preview](/channels).

[Schedule a change to an article](/guides/edit-a-post) and test what happens if two editors save the same draft.

## Drafts and scheduled publishing

[Collections](/collections) and WordPress posts include `status` and `publishedAt`. A table can opt into this lifecycle with `{ drafts: true }`.

1. Save a draft in the [editor](/editor). In code, set `status: "draft"` explicitly. API-created rows can default to published.
2. Check the listing as a signed-out reader. The draft stays hidden. Authors and editors see drafts according to the read rules.
3. Publish now or set `status: "scheduled"` with a future ISO timestamp in `publishedAt`. WordPress schedules the publication.
4. Check the public URL after publication. Use an `onPublish` [hook](/jobs) for work that should start when the article becomes public.

## Native revisions and optimistic concurrency

Revisions are on by default for collections and tables. Each change records a version, timestamp, actor, and changed fields. On the server, call `ctx.db.posts.revisions.list(id)` to find the version numbers. This editor-only query compares two of them.

```ts sp/history.ts
import { query } from "spacepress";

export const comparePosts = query(
  { access: "editor" },
  async (ctx, input: { id: number; before: number; after: number }) => {
    return ctx.db.posts.revisions.diff(input.id, input.before, input.after);
  },
);
```

Use `ctx.db.posts.revisions.get(id, version)` for a snapshot. To restore content after review, call `ctx.db.posts.revisions.restore(id, version)` in an authorized mutation. Check the article and its revision history again. Rolling back a [Space version](/versions) changes deployed code and files separately.

Pass the item's current `_rev` token when updating it through the API. A `409 stale_revision` means someone else saved first. Read the new version and merge the edits before retrying. Omitting `_rev` allows an unconditional write. For `409 locked`, wait for the other editor to finish.

## Staged versions (preview edits beside live content)

Staged versions are **on by default** for `collection()` and `extend("posts", …)` (opt out with `{ staged: false }`). Editors and agents can stage edits beside a published item while visitors, RSS feeds, sitemaps, search, REST, and Markdown twins keep serving the live version:

| Operation | REST endpoint | What it does |
| --- | --- | --- |
| Stage changes | `PATCH /<kind>/<id>/staged` | Validates and saves patched fields into the item's staged revision without running hooks or changing live output |
| Read staged version | `GET /<kind>/<id>/staged` | Returns the merged row as it will look once promoted, plus which fields are staged and who staged last |
| Compare with live | `GET /<kind>/<id>/staged/compare` | Lists every staged field that differs from live through the caller's field masks |
| Mint preview link | `POST /<kind>/<id>/staged/preview` | Returns a signed API link and a page link when available. They expire after an hour by default, with a maximum of 24 hours. Readers see only fields available to anonymous visitors |
| Promote or schedule | `POST /<kind>/<id>/staged/promote` | Applies the staged fields as a normal update (running hooks, validation, revisions, webhooks, and cache purges), or schedules a future promotion with `{ at: "<iso-timestamp>" }` (`{ at: null }` cancels) |
| Discard | `DELETE /<kind>/<id>/staged` | Ends the staged version without touching live content, keeping the discarded snapshot in revision history |

Use these paths under `/wp-json/spacepress/v1`. The staged API requires the item's `update` permission. Other callers receive `404`. Share signed preview links only with the intended reviewer.

## Soft deletes and retention policy

By default, removing a collection item moves it to WordPress Trash. Tables mark removed rows with `deletedAt`, `deletedBy`, and `deletedGroup`. A normal list excludes them. Use `deleted: "only"` with restore or delete permission to find them.

Call `restore(id)` on the model to recover a soft-deleted item and its dependent records in the same deletion group. Check for reused slugs or email addresses if a unique value conflicts. The default retention policy is `"forever"` unless you configure a shorter one. A purged item has no restore operation.

To set a policy for the whole app, add `retention` to the existing `app` block in `spacefast.config.ts`. Keep your app name and other settings. This example keeps deleted items and revisions indefinitely.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  app: {
    name: "field-school",
    retention: { deleted: "forever", revisions: "forever" },
  },
});
```

If your project already uses `spacepress.config.ts`, put `retention` directly in that file’s `defineConfig()`. CLI 0.17.0 requires this separate config for app-wide retention. [Declare the app in one place](/config-file#coexistence-with-spacepressconfigts).

You can also set `retention` on an individual collection or table. Check the policy before shortening it. A shorter window can permanently remove existing records or revisions.

| Option | What it controls |
| --- | --- |
| `retention.deleted` | How long soft-deleted items stay recoverable. Use `"forever"` or a duration such as `"90d"`. |
| `retention.revisions.keepLast` | How many recent revisions to keep for each item. |
| `retention.revisions.maxAge` | How long to keep revisions, for example `"1y"`. |

To keep all revisions, set `retention.revisions` to `"forever"`. These settings are separate from the [database backup window](/exports#database-backups-and-exports).
