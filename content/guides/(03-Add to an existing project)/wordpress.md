---
title: Keep WordPress as the editor for a static site
description: Build from an existing WordPress site.
sidebar:
  order: 6
  label: Keep WordPress
---

Spacefast includes managed [SpacePress](/wordpress-and-spacefast) for editing content inside a Space. Use this guide when editors already publish on a separate WordPress site and you want to keep that workflow. A repository build reads the public posts and turns them into HTML, leaving the original site in place.

For a one-time copy of public pages, use the [website importer](/guides/migrate).

**Build a journal from public WordPress posts.**

> Keep my existing WordPress site as the editor. Add a local build step for Spacefast that reads the five newest public posts from `WORDPRESS_URL` and links to the originals. Check a title containing an ampersand and verify each link uses HTTPS. Show me the generated HTML. Leave WordPress, GitHub and the live Space unchanged.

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

Change the title of a recent published post on a test WordPress site. Confirm the new title appears in the public REST response. The journal still shows the old title until you rebuild.

## Rebuild after an edit

Run [`sf git build`](/cli/reference/git#sf-git-build) against the connected repository. Replace `example` with your Space and `main` with the branch you want to test. The preview leaves the live site unchanged.

```bash
sf git build --space example --ref main --target preview --wait
```

Open the new preview and check the title. If the old one remains, check the [build logs](/logs#build-logs) and the preview's `WORDPRESS_URL`. This example lists only the five newest posts by publication date. Editing an older post won't move it into the list.

When the public posts are ready to go live, [start a production build or automate rebuilds](/wordpress#rebuild-when-content-changes). A production build reads WordPress again, so it can include edits made since you checked the preview.

## Trigger a preview from WordPress

If you control the **source** WordPress installation, you can have it send a GitHub [repository dispatch](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event) when a post becomes public, changes, or leaves the public list. This runs a preview build against the connected repository. It does not update the live site.

Save this workflow on your repository's default branch. Set the repository variable `SPACEFAST_SPACE` to the Space ID and the Actions secret `SPACEFAST_TOKEN` to a [Spacefast API key](/api/authentication) with permission to build that Space. Change `main` to your connected branch.

```yaml .github/workflows/wordpress-preview.yml
name: Preview WordPress changes
on:
  repository_dispatch:
    types: [wordpress-post-changed]
permissions: {}
concurrency:
  group: wordpress-preview
  cancel-in-progress: false
jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - name: Build the journal
        env:
          SPACEFAST_TOKEN: ${{ secrets.SPACEFAST_TOKEN }}
          SPACE: ${{ vars.SPACEFAST_SPACE }}
        run: npx --yes spacefast@0.17.0 git build --space "$SPACE" --ref main --target preview --wait
```

On the source server, set `JOURNAL_DISPATCH_TOKEN` in the PHP environment to a fine-grained GitHub token limited to this repository with **Contents** write permission. Keep it out of the web root and the frontend build. If the source site cannot hold a repository credential, use the manual build above.

Save this as a [must-use plugin](https://developer.wordpress.org/advanced-administration/plugins/mu-plugins/) on that source site. Replace `OWNER/REPOSITORY` with the frontend repository. The event sends no post content.

```php wp-content/mu-plugins/journal-preview.php
<?php
add_action('transition_post_status', function ($new, $old, $post) {
    if ($post->post_type !== 'post' || ($old !== 'publish' && $new !== 'publish')) {
        return;
    }
    $token = getenv('JOURNAL_DISPATCH_TOKEN');
    if (!$token) {
        error_log('Journal preview needs a dispatch token.');
        return;
    }
    $result = wp_safe_remote_post(
        'https://api.github.com/repos/OWNER/REPOSITORY/dispatches',
        [
            'headers' => [
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
            ],
            'body' => wp_json_encode(['event_type' => 'wordpress-post-changed']),
            'redirection' => 0,
            'timeout' => 5,
        ]
    );
    if (is_wp_error($result) || wp_remote_retrieve_response_code($result) !== 204) {
        error_log('Journal preview dispatch failed. Check the repository and token.');
    }
}, 10, 3);
```

Edit a published post and look for **Preview WordPress changes** in GitHub Actions. A 204 confirms delivery to GitHub. Open the build result to verify the title. Saving a draft should leave the run list unchanged. During a burst of edits, the workflow keeps the running build and the newest pending run. If you also render menus or author profiles, those changes need their own trigger.
