---
title: Keep WordPress as the editor for a static site
description: Build static HTML from public WordPress posts and refresh it when an editor publishes.
sidebar:
  order: 2
  label: Use external WordPress
---

Keep publishing in your existing WordPress dashboard. A repository build on Spacefast can read your public posts and turn them into HTML. The connection reads data from WordPress and leaves the original site in place.

If you want to move editing into the Space, start with [WordPress and SpacePress on Spacefast](/wordpress-and-spacefast). For a one-time copy of public pages, use the [website importer](/guides/migrate).

## Check the source

1. Choose one of the five newest published posts with a distinctive title. Open `https://example.com/wp-json/wp/v2/posts` with your WordPress hostname in place of `example.com`. Check that a signed-out visitor can read public posts as JSON.
2. [Connect the frontend repository](/git). In the linked project, set the [Space variable](/environment-variables) with `sf env set WORDPRESS_URL https://example.com --no-secret`. Substitute the public WordPress HTTPS address without the REST path.
3. Check that branch or preview overrides point at the site you intend to use. For a local build, set `WORDPRESS_URL` in your shell too.

## Build a list of recent posts

For a project with an existing build, fetch the posts in its build step. To test the connection on its own, save this file in a small test repository and use Node.js with built-in `fetch`. Install an HTML entity decoder so titles such as **Light & Shadow** keep their punctuation.

```bash
npm install entities
```

Commit the package manifest and lockfile alongside `build.mjs`.

```js build.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { decodeHTML } from "entities";

const base = process.env.WORDPRESS_URL;
if (!base) throw new Error("Set WORDPRESS_URL to the WordPress site URL");
const url = new URL("wp-json/wp/v2/posts", base.replace(/\/?$/, "/"));
url.searchParams.set("_fields", "link,title");
url.searchParams.set("per_page", "5");
const response = await fetch(url);
if (!response.ok) throw new Error(`WordPress returned ${response.status}`);
const posts = await response.json();

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

const items = posts.map((post) => {
  const link = new URL(post.link);
  if (link.protocol !== "https:") throw new Error("Expected an HTTPS post URL");
  return `<li><a href="${escapeHtml(link.href)}">${escapeHtml(decodeHTML(post.title.rendered))}</a></li>`;
});
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html",
  `<!doctype html><meta charset="utf-8"><title>Journal</title><h1>Journal</h1><ul>${items.join("")}</ul>`);
```

Use `node build.mjs` as the build command and `dist` as the output directory. This example links back to the original posts. It treats the title as plain text, so any HTML formatting appears literally.

## Check an update

Build a [branch preview](/channels) and open the journal. Follow a link to the original post. If the list is empty, confirm that the source has published posts. A JSON error often means the requested URL returned a sign-in page or an HTML error.

Change a published title on a test WordPress site. The generated HTML stays the same until another build reads the new title. Rebuild and compare the result.

## Trigger a build from WordPress

The [optional plugin](/wordpress#rebuild-when-content-changes) can start a production build on the selected Space. Test it with a dedicated frontend first.

1. On the external WordPress site, install the plugin and connect the test Space under **Settings → Spacefast**.
2. Edit a draft. Confirm the draft stays off the site.
3. Publish a change to the title of a recent public post. Leave the site idle for at least a minute so the plugin can group edits.
4. Check the target Space's [build logs](/logs#build-logs). Once the new version is live, reload the frontend. The title should match the post in WordPress. If no build starts, check WP-Cron under **Tools → Site Health**.
