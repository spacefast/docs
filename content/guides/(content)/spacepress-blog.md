---
title: Build a blog your editors can publish
description: Give editors control of posts, drafts, and revisions.
slug: guides/recipes/spacepress-blog
sidebar:
  order: 2
  label: Build an editor-run blog
---

An editor can publish a field report without touching Git. Your code decides how the report looks. WordPress stores the article, its drafts, and its revisions.

Sign in to the [Spacefast CLI](/cli) and use a test Space.

**Give an editor a blog with private drafts.**

> Add a Field notes blog to my Spacefast app using the built-in WordPress posts. Give each post an optional subtitle and render its blocks on a detail page. Use local test posts to check that a draft stays off the list and its direct URL returns a missing page. Show me the changes before publishing.

<a id="1-scaffold-the-project"></a>

## Add a subtitle to WordPress posts

Start with a config file and an empty project. If you already have a SpacePress site, keep your config and add the `posts` export to your existing schema.

```bash
sf init field-notes --template static
cd field-notes
```

<a id="2-declare-the-posts-collection-in-spschemats"></a>

Create `spacepress.config.ts`. WordPress posts already have a title, slug, and body. Extend them with one optional field.

```ts spacepress.config.ts
import { defineConfig, extend, f } from "spacepress";

export const posts = extend("posts", {
  fields: { subtitle: f.text().max(200).optional() },
  comments: { moderation: "first-time" },
});

export default defineConfig({ name: "field-notes" });
```

<a id="3-add-tsx-pages-under-spapp"></a>

## List published articles

Create `sp/app/blog/page.tsx`. The status filter keeps drafts off the list, even when an editor views the page. Show the latest 20 posts first.

```tsx sp/app/blog/page.tsx
import type { PageProps } from "spacepress/app";

export default async function Blog({ db }: PageProps) {
  const posts = await db.posts.list({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
    limit: 20,
  });
  return (
    <main>
      <h1>Field notes</h1>
      {posts.length === 0 && <p>No posts yet.</p>}
      {posts.map((post) => (
        <article key={post.id}>
          <h2><a href={`/blog/${post.slug}/`}>{post.title}</a></h2>
          {post.subtitle && <p>{post.subtitle}</p>}
        </article>
      ))}
    </main>
  );
}
```

## Render the article body

Create `sp/app/blog/[slug]/page.tsx`, including the brackets in the folder name. Return a missing page for an unknown or unpublished slug. The `Content` component renders the blocks the editor saved.

```tsx sp/app/blog/[slug]/page.tsx
import { Comments, Content, notFound, type PageProps } from "spacepress/app";

export default async function Article({ db, params }: PageProps<"blog/[slug]">) {
  const post = await db.posts.get({ slug: params.slug });
  if (!post || post.status !== "published") notFound();
  return (
    <article>
      <a href="/blog/">All posts</a>
      <h1>{post.title}</h1>
      <Content value={post.content} />
      <Comments for={post} />
    </article>
  );
}
```

<a id="4-validate-and-publish"></a>

## Check a draft and a published article

```bash
sf check
sf publish --target preview
```

Open `/blog/` on the version URL. Keep the editor and reader on this same version. Each preview uses a separate database.

1. In the [WordPress editor](/editor), create a post called **Photographing a night sky**. Give it the slug `night-sky`, a subtitle, and a paragraph. In the WordPress post editor, create the **Field reports** category and assign it to the article. Save a draft.
2. As a reader, check that the title is absent from `/blog/` and that `/blog/night-sky/` doesn't show the draft.
3. Publish the post in the editor. Reload `/blog/` and follow the title. Check that the article shows your paragraph.
4. Check the category in WordPress. Open `/feed/` and find the title. Check `/wp-sitemap.xml` for the post sitemap. See [Search and feeds](/search-and-feeds) for public discovery settings.
5. On the article, submit a comment as a first-time reader. Verify that another visitor can't see it until a moderator approves it in [Comments](/editor#moderate-comments-on-a-post). Keep design feedback in [Space comments](/comments).

<a id="what-ships-automatically"></a>

On a public site, [check the feed, sitemap, and Markdown version of a post](/search-and-feeds#check-what-a-reader-can-discover). Make sure the draft stays out of each one.

[Schedule a subtitle change](/guides/edit-a-post) to review later edits before they appear on the list. To maintain articles in a repository too, [set up Markdown sync](/content-sync). Keep real articles in the live collection. Promotion doesn't copy preview content into live MySQL.
