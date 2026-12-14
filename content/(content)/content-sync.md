---
title: Sync Markdown and Git
description: Keep editable content in source control.
sidebar:
  order: 6
  label: Sync content with source
---

Use sync when a team works on the same document in both Git and the [editor](/editor). If editors own all the copy, a regular [collection](/collections) needs no source files. If a separate WordPress site owns the content, use a [read-only build source](/wordpress#build-from-an-external-wordpress-site).

## Bind guides to Markdown files

Export a collection under `sp/`. Its `sync` pattern points to documents in the repository.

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

The `**` pattern maps nested directories to the document hierarchy. An `index.md` file represents the folder item. For example, `content/guides/museum.md` gets its slug from the filename. Leave `slug` out of the front matter. Keep the same `uid` when moving or renaming the file.

To import these files into an empty database, set `seed: true` in the existing `app` block of `spacefast.config.ts` with Spacefast CLI 0.18.0. If your project uses `spacepress.config.ts`, set `seed: true` directly in its `defineConfig()` instead. CLI 0.17.0 requires the separate config for seeding. [Declare the app in one place](/config-file#coexistence-with-spacepressconfigts).

Run `sf check`, then start `sf dev` and check for the records in the [editor](/editor). Add a [page](/pages) to give the records a public URL.

## Check local changes

With `sf dev` running, wait for WordPress Studio to start. Open a second terminal at the project root. Studio needs its own credential, even on your computer. Signing in with `sf login` only signs you in to Spacefast.

Set **one** environment variable in the second terminal. Use `SP_APP_PASSWORD` for a WordPress application password in the form `username:application-password`, or `SP_TOKEN` for a bearer token issued for that site. Keep credentials out of Git.

Run `sf sync --help`. If it mentions WordPress Studio, [`sf sync`](/cli/reference/sync) can find the running site. Check changes without writing to either side.

```bash
sf sync --check
```

**Using CLI 0.17.0?** Its sync command targets the older Zero API. If it asks for `ZERO_APP_PASSWORD` or reports “No local development site”, use the compiler that matches the bundled runtime. Set `STUDIO_URL` to the WordPress site address in Studio. Your frontend may use a different port.

```bash
npx --yes --package spacepress@1.0.1 -- spacepress sync --site "$STUDIO_URL" --check
```

Exit code 2 means there are pending changes or conflicts. Review them before replacing `--check` with `--no-commit` in the same command. This writes to both sides and leaves file changes for you to commit. A conflict during sync writes a draft under `.sp/conflicts/` and exits with code 5.

## Review a change on both sides

Suppose the last shared version said **Meet at the museum at 9 am**. A Git commit moves the meeting to the library. An editor changes the time to 8 am. Keep both changes by comparing the common version with the file and the editor's text. The new sentence should read **Meet at the library at 8 am**.

Open `.sp/conflicts/<uid>.md`. Keep the header comments and one complete document with its original `uid` and frontmatter. Combine the edits and remove the conflict markers. Review the result before applying it to both the file and WordPress.

Replace `<uid>` with the draft’s filename without `.md`. If you used `sf sync`, run `sf sync resolve <uid> --no-commit`. If you used the standalone compiler, run `npx --yes --package spacepress@1.0.1 -- spacepress sync resolve <uid> --site "$STUDIO_URL" --no-commit`.

Check the meeting place and time in both copies. Repeat the [read-only check](#check-local-changes) before committing. Seeding an empty database only imports the initial records.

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
