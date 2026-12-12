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

## Check local changes

`sf sync` needs the native SpacePress compiler and a local site. Start `sf dev`, then run `sf sync --check` from another terminal at the project root. If the compiler cannot find the running site, stop before applying changes. A manually selected site with `--site` needs separate authentication.

Exit code 2 means the check found pending changes. Review them before running `sf sync` to apply changes in both directions. The optional argument is a project directory. A conflict writes a draft under `.sp/conflicts/` and exits with code 5.

## Review a change on both sides

Suppose the last shared version said **Meet at the museum at 9 am**. A Git commit moves the meeting to the library. An editor changes the time to 8 am. Keep both changes by comparing the common version with the file and the editor's text. The new sentence should read **Meet at the library at 8 am**.

For a SpacePress collection, preserve the document's `uid` and frontmatter. Check the [framework's sync workflow](https://spacepress.dev/docs/integrations/markdown-sync/) if you run a separate sync process. Seeding an empty database does not keep two copies in sync after someone edits a record.

## Resolve a conflict in an existing managed document

Use the [Content sync API](/wordpress#content-sync-and-source-conversions) only for an existing Space with managed Content and a binding to the file. The resolution queues a source commit and build that can update the live site. Use a test Space and review the complete document before submitting it.

Use the [CLI](/cli) with `spaces:read` and `spaces:write`, Node.js, and `jq`. In a private working directory outside the project, set `SPACE_ID` to the test Space ID. The responses can include unpublished text.

```bash
sf api GET "/v1/spaces/$SPACE_ID/content/sync" | jq '.data[] | select(.state == "conflicted")'
```

Check the source path and set `BINDING_ID` to its `bindingId`. Save the [comparison](/api/reference/spaces/getspacecontentsourceconflict) and open the three versions.

```bash
sf api GET "/v1/spaces/$SPACE_ID/content/sync/$BINDING_ID" > comparison.json
jq '.data | {baseText, sourceText, wordpressText}' comparison.json
```

Write the complete combined Markdown or HTML to `merged.txt`. Build the request from the exact revisions you reviewed. This keeps the server from replacing a newer edit.

```bash
OP=$(node -p '"op_" + crypto.randomUUID().replaceAll("-", "")')
jq -e --arg op "$OP" --rawfile text merged.txt '.data | {
  bindingId, operationId: $op, text: $text,
  expectedBaseRevision: .baseRevision,
  expectedWordpressDigest: .wordpressDigest,
  expectedSourceRevision: .sourceRevision
}' comparison.json > resolution.json
```

Review `resolution.json` before sending it. Keep the same request file and [idempotency key](/api/idempotency) when retrying the same operation.

```bash
sf api POST "/v1/spaces/$SPACE_ID/content/sync/resolve" --input @resolution.json --idempotency-key "$OP"
```

If [resolution](/api/reference/spaces/resolvespacecontentsourceconflict) reports a stale revision, read a fresh comparison. Review the new edit and generate a new request. For `queued`, check sync status again. Match the new commit to its build and check `deployment.live` before checking the live address. Confirm the location and time in Git, in the editor, and on the page.

If your integration uses [reconciliation](/api/reference/spaces/reconcilespacecontentsync) and receives text to write back, commit those exact bytes before [acknowledging the write](/api/reference/spaces/acknowledgespacecontentsync). A clean receipt describes that change. Later edits can still be pending.

To change who edits a code-authored document, [convert an eligible component into blocks](/guides/editable-page#convert-an-existing-component-document).
