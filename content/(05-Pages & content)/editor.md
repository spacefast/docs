---
title: Editor, media, and reader comments
description: Publish an article, prepare a card image, and moderate reader comments in WordPress.
sidebar:
  order: 4
  label: Editor, media, and comments
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

Give editors control over the parts of a page that change. A heading written directly in a TSX file changes when you publish code. A heading read from a [collection](/collections) changes when an editor publishes the record.

[Build a landing page](/guides/editable-page) that lets an editor change text, replace a photo, and reorder sections.

## Publish a workshop

1. Add the [workshops collection](/collections#define-collections-and-tables-in-typescript) and its [pages](/pages). Open the version you want to test.
2. Open [SpacePress Admin](/wordpress#open-spacepress-admin-and-one-use-sign-in-links) at `/wp-admin/new/` with an account that can create and edit workshops.
3. In **Workshops**, create an item. Enter a title and add a description in the block editor. Save a draft.
4. Open `/workshops` as a visitor without editing rights. The draft stays hidden. Publish the item in the editor and check the list again.

For eligible documents, editors can work in the same draft and see each other's cursors. A conflicting API write can return `409 content_context_live_editing`. Let the editors finish before retrying. Use [staged edits](/drafts) to review changes beside an article that's already public.

## Prepare a card image

The workshop's `cover` field uses `f.media({ accept: "image" })`. Select an image from the WordPress Media Library and add alt text. For a portrait that appears on a listing and an article, add two named sizes to your existing app config.

```ts spacepress.config.ts
import { defineConfig } from "spacepress";

export default defineConfig({
  name: "field-school",
  media: {
    sizes: {
      card: { width: 480, height: 480, fit: "cover" },
      banner: { width: 1200, height: 480, fit: "cover" },
    },
  },
});
```

Upload a new photo large enough for both crops. Set the focal point on the subject's face. In the [listing](/pages), include `with: { cover: true }` in the options passed to `db.workshops.list()`. Read `item.cover?.sizes.card?.url` for the square image. On the detail page, use `db.workshops.get({ slug: params.slug }, { with: { cover: true } })` and read `item.cover?.sizes.banner?.url`.

Fall back to the original `cover.url` if a size is missing. Skip the image if the item has no cover. Check the square and wide images on a narrow screen. Confirm the face stays in both crops and the alt text describes the image. For an attachment that only its owner can open, use [private storage](/object-storage) instead of a public media URL.

## Moderate comments on a post

Reader comments start closed. Enable them on the content type with `comments: { moderation: "first-time", threaded: 2 }`, as in [the posts example](/collections#built-in-wordpress-kinds). Import `Comments` from `spacepress/app` and render `<Comments for={item} />` after the post.

Submit a comment as a new reader. Check **Comments** in `/wp-admin/` and approve it when you're ready. Confirm the comment appears on the post.

For private feedback on a design, use [Space comments](/comments) or a [screenshot review](/visual-reviews).
