---
title: Search, feeds, and discovery
description: Help readers find published content through search, feeds, sitemaps, and Markdown.
sidebar:
  order: 7
  label: Search and feeds
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

Check discovery as a signed-out visitor. A workshop that you can see as an editor might still be a draft.

## Search workshops

Add this query alongside the [workshops collection](/collections). The query searches fields the visitor can read and returns only the title and slug.

```ts sp/find.ts
import { query } from "spacepress";

export const findWorkshops = query(
  { access: "anyone" },
  async (ctx, input: { term: string }) => {
    return ctx.db.workshops.list({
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

To put a search box on a page, follow the [workshop booking guide](/guides/workshop-booking#search-workshops-and-take-bookings).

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

Open `/feed/` and check the title and permalink of a published post. If you need a separate feed for a custom collection, create an [HTTP route](/http-routes) such as `sp/app/feed.json/route.ts`. Limit the response to public, published fields. Check the feed again after staging an edit. Readers should still see the public version.

## Sitemaps and metadata

Check `/wp-sitemap.xml` for the sitemap index. Follow the links to your public [pages](/pages) and content. Leave drafts, private pages, and password-protected posts out of the index. Setting `frontend: false` disables sitemaps.

Export `metadata` on a page or layout to set a title, description, canonical URL, and social image. Use `robots: { index: false }` to exclude a public page from indexing. [Require sign-in](/protect-pages) to keep content private.

## Markdown for agents

Append `.md` to a public SpacePress page URL, such as `/blog/hello.md`. You can also send `Accept: text/markdown`. For a WordPress REST item, add `?format=md`.

To find the Markdown URL from an HTML response, look for a `Link` header with `rel="alternate"` and `type="text/markdown"`. The HTML head also includes an alternate link. Try the [SpacePress documentation](https://spacepress.dev/docs/) or substitute a public app page.

```bash
curl -sS -D - -o /dev/null https://spacepress.dev/docs/
curl -sS https://spacepress.dev/robots.txt
```

The example page advertises `https://spacepress.dev/docs.md`. The default `Content-Signal: search=yes, ai-input=yes, ai-train=no` appears in the response headers and in `robots.txt`. It tells crawlers how you want the content used. To restrict who can read a page, [set access rules](/protect-pages).

Check `/llms.txt` for links to public content. Read rules and password protection still apply. Open a Markdown link after updating a post to confirm that it reflects the published text.

## Check what a reader can discover

Use the [blog example](/guides/recipes/spacepress-blog). Give a published post and a new draft distinct titles. On a test site that already allows public reads, use a browser signed out of the editor.

1. Open the published article. Check the title, canonical link if configured, and the description in the HTML head.
2. Follow the article from `/feed/`. Find its permalink in the post sitemap linked from `/wp-sitemap.xml`.
3. Check `/llms.txt` and open the article's Markdown URL. Look for the published text.
4. Search the same responses for the draft title and slug. Neither should appear. Check that the draft URL itself stays private, even with `.md` appended.
