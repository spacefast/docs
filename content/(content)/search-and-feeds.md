---
title: Search, tags and feeds
description: Help people and agents find published entries.
sidebar:
  order: 7
---

A workshop schedule, a search result and an RSS feed can all use the same [collection](/collections). Decide which entries and fields readers can see. Check every format as a signed-out visitor, including direct links. Editors can often see drafts.

## Search workshops

Add this query alongside the [workshops collection](/collections). The query asks for published workshops even when the caller can see drafts. It returns the title and slug for each matching entry.

```ts sp/find.ts
import { query } from "spacepress";

export const findWorkshops = query(
  { access: "anyone" },
  async (ctx, input: { term: string }) => {
    return ctx.db.workshops.list({
      where: { status: "published" },
      search: input.term,
      columns: { title: true, slug: true },
      limit: 10,
    });
  },
);
```

1. Run `sf check`, then publish a [preview](/channels). In the [editor](/editor) for that version, publish **Night photography** and save **Night portraits** as a draft.
2. Open the same preview in a signed-out browser. For a private preview, use a [viewer link](/share) that covers the API path.
3. On the preview hostname, open `/wp-json/spacepress/v1/actions/findWorkshops?term=night`. The browser sends a `GET` request with `night` as the [query](/actions) input `term`. Look in the JSON `data` array for the title and slug of **Night photography**. **Night portraits** should stay hidden.

Put [a search box on the schedule](/guides/workshop-booking#search-workshops-and-take-bookings) or [call this query from a Worker](/guides/worker-actions).

Use `.searchable()` to select text fields for search. Title and content stay searchable unless you exclude them with `.searchable(false)`. Restrict sensitive fields with [access rules](/tables) as well.

## RSS and Atom feeds

WordPress supplies these feeds for posts and comments.

| Feed | Path |
| --- | --- |
| Site posts (RSS 2.0) | `/feed/` |
| Site posts (Atom) | `/feed/atom/` |
| Site comments | `/comments/feed/` |
| Post comments (when comments are enabled) | `<post-url>/feed/` |
| Category, tag, or taxonomy term | `/category/<slug>/feed/`, `/tag/<slug>/feed/` |

Open `/feed/` and check the title and permalink of a published post. Follow the feed link advertised by the archive. If your installed version doesn't provide a feed for a custom collection, you can serve public, published entries from an [HTTP route](/http-routes) such as `sp/app/feed.json/route.ts`.

### Publish a changelog with tags

1. Give each release a stable URL, a publication date and a summary. For a release that lists only fixes, use the visible fix descriptions to fill an empty summary.
2. Assign tags using a [taxonomy](/guides/speaker-directory). Open the **Fixes** archive. Check that releases without that tag stay out. Sort releases by date and break ties with a stable field such as the slug.
3. Open the main feed and the tag feed in a reader. Compare the newest titles, dates, links and summaries with the corresponding archive. Check that an entry with several fixes has readable text in the feed.
4. [Stage a change](/drafts) to a published entry and save a separate draft. The archive and feed should show the published text and omit the draft.

## Sitemaps and metadata

Check `/wp-sitemap.xml` for the sitemap index. Follow the links to your public [pages](/pages) and content. Leave drafts, private pages, and password-protected posts out of the index. Setting `frontend: false` disables sitemaps.

Export `metadata` on a page or layout to set a title, description, canonical URL, and social image. Use `robots: { index: false }` to exclude a public page from indexing. [Require sign-in](/protect-pages) to keep content private.

## Markdown for agents

For a public [app page](/pages), replace the trailing slash with `.md`. The homepage uses `/index.md`. You can also request the HTML address with `Accept: text/markdown`. For a WordPress REST item, add `?format=md`.

Use the [published article from the blog guide](/guides/recipes/spacepress-blog#check-a-draft-and-a-published-article) on an app that already allows public reads. Set `APP_URL` to the app’s origin, including `https://` and no trailing slash. If you use another article, replace `/blog/night-sky/` with its path.

```bash
curl -fsSL -D - -o /dev/null "$APP_URL/blog/night-sky/"
curl -fsSL "$APP_URL/blog/night-sky.md"
curl -fsSL "$APP_URL/robots.txt"
```

Look for a `Link` header with `rel="alternate"` and `type="text/markdown"` pointing to `/blog/night-sky.md`. The HTML head also includes an alternate link. Check that the Markdown contains the published article.

The default `Content-Signal: search=yes, ai-input=yes, ai-train=no` appears in the response headers and in `robots.txt`. It tells crawlers how you want the content used. To restrict who can read a page, [set access rules](/protect-pages).

Check `/llms.txt` for links to public content. Read rules and password protection still apply. Open a Markdown link after updating a post to confirm that it reflects the published text.

## Check what a reader can discover

Use the [blog example](/guides/recipes/spacepress-blog). Give a published post and a new draft distinct titles. On a test site that already allows public reads, use a browser signed out of the editor.

1. Open the published article. Check the title, canonical link if configured, and the description in the HTML head.
2. Follow the article from `/feed/`. Find its permalink in the post sitemap linked from `/wp-sitemap.xml`.
3. Check `/llms.txt` and open the article's Markdown URL. Look for the published text.
4. Search the same responses for the draft title and slug. Neither should appear. Check that the draft URL itself stays private, even with `.md` appended.
