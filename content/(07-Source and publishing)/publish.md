---
title: Publishing
description: Upload changed files and read the publish receipt.
sidebar:
  order: 6
  label: Publish files or a project
---

A folder can be published from the CLI, dashboard, or API, and the receipt it returns tells you whether the Space is live.

For a first project, [publish a deck](/guides/private-deck) or [a folder of HTML](/guides/recipes/html). For a repeat publish, [keep the same link](/guides/update-a-space).

Only have a public website URL? [Copy the website](/guides/migrate) to Spacefast instead.

## How publishing works

One publish is four steps.

1. **Declare.** The client lists every file it wants the version to hold, with a size and usually a `sha256`.
2. **Upload.** The server answers with upload targets for the bytes it does not already have. Everything else is reused.
3. **Finalize.** The version compiles into its served form and becomes `ready`.
4. **Promote.** The `live` pointer moves to it.

By default `sf publish` runs all four and prints a URL. A [preview or manual promotion policy](/channels) stops before the last step. `POST /v1/publish` collapses all four into one request and returns a receipt. The steps are separately addressable when you need them, which is how a resumed upload and a promote-later flow work.

For a client that sends a file across multiple calls, [resume a chunked upload](/guides/resume-upload) and check the result without moving live.

## Publish

**CLI**

```bash
sf publish ./dist --prebuilt
```

Run this from the project root. `--prebuilt` skips the build and keeps the Space link outside `dist/`. Without that flag, a plain folder can hold its own `.spacefast/` directory. If you already published from that folder, [confirm the destination](/guides/update-a-space) before changing commands.

With no argument, `sf publish` publishes the current directory, building it first if it detects a project. `--message` records a changelog entry on the version. `--target preview` creates a ready version without moving `live`.

```bash
sf publish ./dist --prebuilt --message "Fix pricing table"
sf publish --target preview --json
```

**Dashboard**

[Drop](/publish#drop) accepts a folder or archive in your browser. For a Space you already have open, the topbar **Publish** button asks **How do you want to publish?** and offers **Publish from Git**, **Drop files**, **Use the Spacefast CLI**, or an agent.

**API**

```bash
curl -X POST https://api.spacefast.com/v1/publish \
  -H "Authorization: Bearer sfa_xxxxxxxxxxxxxxxxxxxxxxxx" \
  -H "Content-Type: application/zip" \
  --data-binary @my-space.zip
```

`createPublish` also takes a JSON manifest, multipart form data, a single HTML document, or raw bytes for one file. See [What the API accepts](#what-the-api-accepts).

---

## Drop

**Drop** takes a folder, a `.zip`, or a single `index.html`. Drag it onto [drop.fast](https://drop.fast), or select **Choose a folder** or **Choose files**.

- **Signed out:** Use **Anonymous drop**. Save the [claim link](/agents/anonymous-and-claim#claim-an-anonymous-space) to keep the Space.
- **Signed in:** Pick a **Team** and a **Destination**. For an **Existing space**, choose **Add & update** or **Replace all**.

Progress runs **Prepare → Upload → Build → Go live**.

## What gets uploaded

Publishing walks the directory and builds a manifest. Three things can happen to a path.

### Ignored files

Some paths are dropped and counted instead of failing the publish. Exact names at any depth:

```text
.DS_Store  .gitignore  .npmrc  .netrc
.env  .env.local  .env.production  .env.development  .env.test
_routes.json  .spacefast/state.json  .spacefast/space.json
```

Whole directories at any depth: `.git`, `.hg`, `.svn`, `.ssh`, `.aws`, `.cache`, `.turbo`, `.vercel`, `.netlify`, `.wrangler`, `.zero`, `node_modules`, `.next/cache`, and `__MACOSX`.

Anything that looks like a credential is dropped the same way: `.env`, `.envrc`, and `.dev.vars`, plus those names with a dot suffix such as `.env.local` or `.dev.vars.production` (a name like `.dev.vars-backup` is not dropped), SSH keys (`id_rsa`, `id_ed25519`, and friends), files named like a private key, and any `.pem`, `.key`, `.p12`, or `.pfx`.

Symlinks are skipped, not followed. The CLI prints `Warning: skipped symlink <path> (symlinks are not published).` for each one.

`_headers` and `_redirects` are optional convention files and always publish. See [Redirects and rewrites](/redirects) and [Headers](/headers).

### Rejected with an error

These fail the publish rather than getting dropped, because silently ignoring them would change what your Space does.

| Path | Error code |
| --- | --- |
| Untrimmed, starting `/`, containing `\` or `//`, or not canonical | `invalid_file_path` |
| A segment ending in `.` or a space | `invalid_file_path` |
| Canonical path over 1,024 bytes | `path_too_long` |
| Named `.htaccess`, `.user.ini`, or raw `spacefast.config.ts` | `static_control_file_not_supported` |
| Under a runtime control prefix, such as a top-level `__sf` or `__spacefast` | `static_runtime_control_path_not_supported` |
| Two entries that canonicalize to the same path | `manifest_duplicate_path` |

When you run `sf publish` or a remote build with `spacefast.config.ts`, Spacefast evaluates it into `sf.jsonc` and saves the TypeScript source at `.spacefast/config-source.ts` instead of uploading a raw `spacefast.config.ts`. Uploading a raw `spacefast.config.ts` directly via the API or an archive fails with `static_control_file_not_supported`.

Two artifacts that claim the same request route also stop the publish, so visitors never get an arbitrary one of them.

### Size and count

| Limit | Value | Error |
| --- | --- | --- |
| Files per version | 100,000, 1,000 for an anonymous publish | `manifest_too_many_files` |
| Largest single file | 1 GiB, 50 MiB for an anonymous publish | `version_file_too_large` |
| Total bytes per version | 2 GiB | `version_total_bytes_exceeded` |
| Manifest request body | 16 MiB | `manifest_body_too_large` |
| Inline archive body | 128 MiB | `publish_archive_too_large` |

The file count is a platform ceiling, and every claimed plan gets the same 100,000. Anonymous publishes use stricter limits; see [Limits](/limits).

Every plan publishes every file type. A PDF, a video, or a zip lands in the version like an HTML page does; only the size and count table above applies.

## Incremental uploads

Every declared file carries a `sha256`. The server compares your declaration against the version you are replacing, keeps the bytes it already has, and asks for the rest. The upload instructions come with a `summary` counting exactly that:

```json
{ "upload": 3, "reused": 41, "ignored": 0 }
```

Deleting a file means leaving it out of the declaration. There is no delete list, which has one consequence:

| Mode | What your file list means |
| --- | --- |
| `snapshot` | The complete Space. Paths you leave out are removed |
| `additive` | Additions and replacements. Paths you leave out stay |

`sf publish` defaults to `snapshot`. `POST /v1/publish` defaults to `additive`. Set it with `--publish-mode` or the `publishMode` field, and in the dashboard Drop it is the **Add & update** and **Replace all** choice.

## No-op publishes

If your declaration reproduces the live version byte for byte, no version is created. The response comes back with a null version ID and one info diagnostic:

```text
noop_publish
```

That diagnostic is the only signal. There is no separate boolean.

A file declared without a `sha256` can't be shown to be unchanged, so a manifest missing any hash always creates a new version.

## Synchronous vs. asynchronous publishes

A publish holds one HTTP request open while the work runs, up to a 240-second ceiling. Past that the receipt degrades to `next.action` of `poll` and the work carries on in the background. You did not lose the publish.

Add `?async=1` to skip the wait and get an operation handle immediately. Only `async=1` and `async=true` do that. `async=0`, `async=false`, and leaving it off all wait.

On the CLI it is `--wait` (on by default), `--no-wait`, and `--wait-timeout` in seconds.

## Reading the receipt

The fields you'll use most:

| Field | What it tells you |
| --- | --- |
| `space.id`, `space.slug` | Which Space this landed in |
| `space.liveUrl` | The URL to open |
| `version.id`, `version.ref`, `version.number` | The version this publish created |
| `version.status` | `ready` means finalized |
| `version.immutableUrl` | The fixed URL for a retained version, null while finalizing |
| `activation.outcome` | `activated`, `unpromoted`, `superseded`, or `pending` |
| `next.action` | `done`, `upload`, `finalize`, or `poll` |
| `next.url` | Where to go for that action |
| `diagnostics` | Warnings, dropped paths, and `noop_publish` |
| `operation` | The handle to poll when finalize kept running |

`next.action` is the field to branch on. `done` means there is nothing left to do, and the `hint` says why, for example `Live. Nothing left to do.` An `unpromoted` outcome with `done` means the version is ready and you need to promote it yourself. The promote URL is right there in `links.promote`.

Anonymous publishes add a `claim` block instead of the `access` link. See [Publish without an account](/agents/anonymous-and-claim).

## What the API accepts

`POST /v1/publish` sniffs the content type.

| Content type | Body |
| --- | --- |
| `application/json` | A file manifest plus metadata |
| `application/zip`, `application/x-tar`, `application/gzip` | A project archive |
| `multipart/form-data` | One binary part per file, or one `archive` part, plus an optional `payload` JSON part |
| `text/html` | A single document, published as `index.html` |
| `application/octet-stream` | Raw bytes for one file, path from the `x-spacefast-path` header |

Anything else answers `unsupported_publish_media_type`.

## Static zip or a build

An archive takes one of two paths, decided from the file names alone without unpacking it.

A zip publishes directly as static files when it contains an `index.html` **and** no build markers. A build marker is a lockfile, a workspace root file, a framework config file, or a `vercel.json`, `netlify.toml`, or `wrangler.toml`. A `package.json` next to your `index.html` is enough to make it a build.

Everything else becomes a Build that installs and builds your project, then publishes the output. Tar and tar.gz are always builds, only zip has the static path.

Before classification, a single wrapper directory is stripped, and `__MACOSX` and `.DS_Store` entries are dropped. Zipping a folder rather than its contents works fine.

An archive that needs a build returns a receipt with a `build` object and `next.action` of `poll`. Follow `links.status` until it settles. See [Frameworks and builds](/guides/frameworks).

## When a publish fails

| Code | What happened | Fix |
| --- | --- | --- |
| `manifest_too_many_files` | More files than your plan allows | Publish a built output directory, not a source tree |
| `version_file_too_large` | One file over the per-plan ceiling | Store the asset elsewhere, or move up a plan |
| `version_total_bytes_exceeded` | The version is over 2 GiB | Split it across Spaces, or drop unused assets |
| `manifest_duplicate_path` | Two entries canonicalize to one path | Two files differ only by encoding or case folding. Rename one |
| `invalid_file_path` | A path Spacefast cannot canonicalize | Remove backslashes, doubled slashes, and trailing dots or spaces |
| `static_control_file_not_supported` | An `.htaccess`, `.user.ini`, or raw `spacefast.config.ts` shipped | Remove it, or configure redirects and headers in `spacefast.config.ts` via `sf publish` |
| `unsupported_publish_media_type` | The content type is not one of the five above | Send a zip or a JSON manifest |
| `publish_archive_compression_ratio_exceeded` | The archive expands over 100 times its size | Repack without highly compressed or recursive entries |
| `slug_reserved`, `slug_unavailable` | The slug you asked for is taken or held | Take the `details.suggestion` |
| `space_selection_conflict` | You passed both a Space and a creation-only flag such as `--access` | Drop the creation flag |

Every code, and whether to retry it, is on [Error codes](/api/errors).

## CLI, API, MCP, and SDK

### Publish files to a Space

Use a test Space you own. Replace the sample slug and `spc_` ID with your [Space details](/reference#follow-one-operation-across-interfaces). The CLI publishes `dist/` and the other examples send a single `index.html` file. Keep the same idempotency key or `requestId` when retrying a request. Start each new publish with a fresh key.

#### CLI

```bash
sf publish ./dist --space quiet-harbor
```

Reference: [CLI reference: sf publish [DIR]](/cli/reference/publish#sf-publish-dir)

#### API

```bash
curl -sS -X POST "https://api.spacefast.com/v1/publish?async=1" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Idempotency-Key: 01J8ZQ7WYX3M4N5P6R7S8T9V0W" \
  -F "spaceId=spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" \
  -F "files=@index.html"
```

Reference: [API reference: POST /v1/publish](/api/reference/publishing/createpublish)

#### MCP

```json
{
  "name": "publish",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "requestId": "01J8ZQ7WYX3M4N5P6R7S8T9V0W",
    "files": [
      {
        "path": "index.html",
        "content": "<h1>Hello Spacefast</h1>"
      }
    ],
    "description": "Publish production build"
  }
}
```

Reference: [MCP publish tool](/agents/mcp-server#publish) · [Underlying API: createPublish](/api/reference/publishing/createpublish)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";
import { publishDirect } from "@spacefast/sdk/publish";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const form = new FormData();
form.set("spaceId", "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c");
form.set("index.html", new Blob(["<h1>Hello Spacefast</h1>"], {
  type: "text/html",
}), "index.html");

const receipt = await publishDirect({
  client,
  body: { kind: "multipart", value: form },
  idempotencyKey: crypto.randomUUID(),
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/publish](/api/reference/publishing/createpublish)

## Next steps

For a standalone file, start with the [plain HTML recipe](/guides/recipes/html), or inspect every flag on [`sf publish`](/cli/reference/publish#sf-publish-dir).
