---
title: Sync Markdown and Git
description: Bind Markdown files to editable content and resolve changes made in both Git and WordPress.
sidebar:
  order: 6
  label: Markdown and Git sync
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

Use sync when a team works on the same document in both Git and the [editor](/editor). If editors own all the copy, a regular [collection](/collections) needs no source files. If a separate WordPress site owns the content, use a [read-only build source](/wordpress#build-from-an-external-wordpress-site).

## Bind guides to Markdown files

Export a collection under `sp/` in your SpacePress project. Its `sync` pattern points to documents in the repository.

```ts sp/guides.ts
import { collection, f } from "spacepress";

export const guides = collection(
  {
    title: f.text(),
    slug: f.slug({ source: "title" }),
    content: f.richText().optional(),
  },
  {
    hierarchical: true,
    sync: "content/guides/**/*.md",
    access: { read: "anyone", create: "editor", update: "editor", delete: "editor" },
  },
);
```

The `**` pattern maps nested directories to the document hierarchy. An `index.md` file represents the folder item. Preserve the stable `uid` when you rename a synced file or change its slug.

Run `sf check`. To populate an empty Space with the files, set `seed: true` in the existing SpacePress config. Add a [page](/pages) to render the records. The file pattern controls which documents sync, while the page path controls the public URL.

## Review a change on both sides

Use the [Content sync API](/wordpress#content-sync-and-source-conversions) for documents bound to your Space.

1. Read the sync status. Find the document and check for a pending build or an open conflict.
2. For a changed file, compare the source and editor versions with the stored common version. If the API returns prepared text, commit those exact bytes before acknowledging the write.
3. For a conflict, read both current revisions and the common version. Combine the edits and submit the result with the revision IDs you reviewed. If either side changed again, read both versions before retrying.
4. Check the build and sync status. Confirm that Git and the editor show the intended text, then open the version that serves it.

A source conversion can give editors control over a code-authored document while keeping the original in Git history. Check the resulting blocks and links before you publish.
