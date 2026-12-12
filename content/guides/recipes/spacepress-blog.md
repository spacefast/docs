---
title: SpacePress blog and CMS
description: Scaffold a SpacePress blog with typed collections, Markdown sync, drafts, revisions, RSS feeds, XML sitemaps, and TSX pages in one Space
---

> **Labs** SpacePress is available in Labs. Enable it in Team settings → Labs to publish SpacePress apps.

Build a typed blog and CMS with [SpacePress](/build) in five mechanical steps. Spacefast compiles your schema and TSX templates to native managed WordPress and PHP on publish, with drafts, revisions, staged versions, RSS/Atom feeds, XML sitemaps, and Markdown twins (`*.md`) built in.

## 1. Scaffold the project

```bash
sf init my-blog
cd my-blog
```

## 2. Declare the `posts` collection in `sp/schema.ts`

Extend WordPress's built-in `posts` kind with typed fields, pretty URLs, Markdown sync, and optional comments (keep schema declarations in `sp/schema.ts` and `defineConfig` in `spacepress.config.ts`; never declare both `spacepress.config.ts` and inline `app` in `spacefast.config.ts`):

```ts sp/schema.ts
import { text, wp } from "spacepress";

export const posts = wp.posts.extend(
  {
    subtitle: text().max(200).optional(),
  },
  {
    url: "/blog/:slug",
    sync: "content/posts/*.md",
    comments: { moderation: "first-time", threaded: 2 },
  },
);
```

```ts spacepress.config.ts
import { defineConfig } from "spacepress";

export default defineConfig({
  name: "my-blog",
  seed: true,
});
```

## 3. Add TSX pages under `sp/app/`

Read published posts through `spacepress/server/db`, which enforces collection access rules automatically:

```tsx sp/app/blog/page.tsx
import { posts } from "spacepress/server/db";

export const metadata = {
  title: "Blog",
  description: "Latest updates",
};

export default async function BlogIndex() {
  const items = await posts.list({ status: "publish", limit: 20 });
  return (
    <main>
      <h1>Blog</h1>
      <ul>
        {items.map((post) => (
          <li key={post.id}>
            <a href={`/blog/${post.slug}`}>{post.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

## 4. Validate and publish

```bash
sf check
sf publish
```

Open the returned access link to check `/blog`, `/feed/`, and `/wp-sitemap.xml`, then repeat on your custom domain once HTTPS is active.

## What ships automatically

- **Editorial workflow:** Drafts, scheduled publishing (`future`), native revisions with `_rev` conflict protection, staged versions (`sp_preview`), and SpacePress Admin at `/wp-admin/new/`.
- **Feeds and SEO:** RSS 2.0 (`/feed/`), Atom (`/feed/atom/`), XML sitemaps (`/wp-sitemap.xml`), `robots.txt`, and structured `metadata` tags.
- **Agent-readable output:** Markdown twins at `/blog/<slug>.md` and a `/llms.txt` index.
- **Two-way Markdown sync:** Run `sf sync pull` and `sf sync push` to sync `content/posts/*.md` with edits made in SpacePress Admin.

See [Collections and CMS](/collections) and [WordPress and Content API](/wordpress) for field modifiers, custom feeds, focal-point media crops, and three-way content sync.
