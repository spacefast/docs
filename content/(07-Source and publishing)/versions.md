---
title: Versions and the live channel
description: Inspect versions and roll back a release.
sidebar:
  order: 8
  label: Compare and roll back versions
---

A rollback puts the files from a retained, ready version back on `live`. Spacefast uses those files without rerunning your project's build command. Deleted or expired versions cannot be rollback targets.

A rollback leaves database records unchanged. If a booking disappeared, [recover the missing data](/guides/recover-data). For an article edit, [check drafts and revisions](/drafts). You can also [roll back a tag release](/tag-manager) or [restore an archived Space](/exports#archive-and-restore-spaces).

[Try updating the schedule behind a QR code](/guides/update-a-space) and check which URL follows each release.

## Immutable version snapshots

A publish that changes files creates a version, an immutable snapshot of those files and the config they finalized with. Nothing modifies a version after it is ready. A publish with no changes can return `noop_publish` without creating a version.

IDs are `ver_` plus 32 hex characters. Once a version reaches `ready` it also gets a number, and the CLI and dashboard call it by that number.

```text
ver_4b81f0c2d9a7431e8c6d05fa27b3e914   v7
```

Numbers are handed out in the order versions become ready, not the order they were started. Two publishes racing each other get two distinct numbers, and a version that never reaches ready never takes one.

## States

| State | What it means |
| --- | --- |
| `created` | The manifest is declared, bytes are still expected |
| `uploading` | Bytes are landing |
| `uploaded` | Every declared file arrived |
| `finalizing` | The version is being compiled into its served form |
| `ready` | Ready to serve, numbered, and promotable |
| `failed` | Finalize or the build that fed it failed |
| `canceled` | Stopped before it finished |
| `expired` | A draft that ran out of time before finalize |

The path is `created`, `uploading`, `uploaded`, `finalizing`, `ready`. `failed`, `canceled`, and `expired` are terminal, and so is `ready`. A version produced by a remote build reports the build's own progress on the Build, not here. See [Frameworks and builds](/guides/frameworks).

## The live channel

A channel is a named pointer from the Space to one version. `live` is the only channel today, and it is the one visitors follow. Your default hostname and every custom domain serve whatever `live` points at right now.

A channel has a promotion policy.

| Policy | What a publish does |
| --- | --- |
| `auto` (default) | Finalizing a version moves the pointer to it |
| `manual` | The version becomes ready and the pointer stays put |

On a manual channel an ordinary publish comes back with `activation.outcome` of `unpromoted` and `reason` `channel_promotion_manual`. Nothing failed. The version is ready and waiting for an explicit promote.

```bash
sf channels list --space docs
sf channels set live --promotion manual --space docs
```

For staging workflows, preview publishes, and channel promotion history, see [Channels and previews](/channels).

## Promote and roll back

Promoting points `live` at a ready version. A newer version goes live as saved. Promoting an older version is a rollback.

By default, Spacefast checks whether the older version needs a refresh. It can reuse the saved version when settings match. If a refresh is needed, it creates a new version with the old files and current rewrites. To make the older version live exactly as saved, pass `--no-refresh-rewrites` or set `refreshRewrites: false` in the API. Either way, the previous version keeps its own URL.

**CLI**

```bash
sf versions list --space docs
sf rollback v12 --space docs
sf promote v14 --space docs
```

Both take a version ID, a ref such as `v12`, or a bare number. Both wait for the pointer to settle by default. Pass `--no-wait` to get the operation handle back immediately.

**Dashboard**

1. Open the Space's [**Versions**](https://my.spacefast.com/?to=/:team/:space/versions) page.
2. Find the row.
3. Select **Make live**.
4. Confirm on **Make v12 live?**

The [**Overview**](https://my.spacefast.com/?to=/:team/:space) page carries the same action as **Roll back to** next to the previous version.

Afterward, the list shows the rollback state, for example *Rolled back from v13. Make it live below to roll forward.*

**API**

```bash
curl -X POST \
  https://api.spacefast.com/v1/spaces/spc_9f2c.../versions/ver_4b81.../promote \
  -H "Authorization: Bearer sfa_xxxxxxxxxxxxxxxxxxxxxxxx" \
  -H "Content-Type: application/json" \
  -d '{"channel":"live"}'
```

[`promoteSpaceVersion`](/api/reference/versions/promotespaceversion) waits by default and returns the version plus an operation handle. Add `?async=1` to get the handle without waiting. `channel` defaults to `live`, and any other name is rejected with [`channel_unsupported`](/errors/channel_unsupported).

---

An explicit promote is never held by a manual policy. That hold only applies to promotions a publish asked for implicitly.

## Per-version URLs

Every version that reaches ready gets a fixed hostname of its own, computed once and stored. It serves that snapshot while the version is retained:

```text
https://my-space--v7.space.fast/
```

It serves that exact snapshot no matter what is live, and it survives a rename, a transfer, and any number of rollbacks. The API reports it as `immutableUrl`, with `immutableUrlStatus` of `pending` until the hostname is routable.

A version published from a connected Git branch also gets a branch hostname, `https://my-space--br-<alias>.space.fast/`, which follows the branch rather than the snapshot. The dashboard shows it on the version page as **Branch preview URL**. Existing Spaces stay on `view.fast`, and existing version and branch URLs retain their format. Full hostname rules are on [URLs and hostnames](/urls).

## Drafts expire in 24 hours

A version that is declared but never finalized is a draft. Drafts live for 24 hours. Past that they flip to `expired` and stop accepting uploads, so an abandoned draft cannot be resumed. Publish again instead. The expired draft stays in the version history.

This only affects versions still in `created`, `uploading`, or `uploaded`. A ready version has no clock on it.

## How many versions are kept

All of them. Ready versions stay until you delete them, on every plan.

To delete one:

```bash
sf versions delete v12 --space docs
```

A version the `live` channel points at cannot be deleted, and neither can one a branch hostname serves. Promote something else first. The refusal is `version_in_use` and names what is holding it.

## Stored config source

When `sf publish` or a remote build packs a version from `spacefast.config.ts`, the CLI evaluates the file into `sf.jsonc` and also stores the authored TypeScript config inside the version as `.spacefast/config-source.ts`. At finalize, the version records which config file produced it (`file`, `format`, `sourceSha256`, `evaluatedSha256`, and `compatibilityDate`).

`.spacefast/config-source.ts` is never served to visitors. Your team can read it alongside the version's uploaded files. Because `spacefast.config.ts` is also part of your source repository, enabling [source sharing](/git#source-sharing) lets anyone read it on the repository's `main` branch. Keep credentials and internal URLs out of `spacefast.config.ts` and read them from [Environment variables](/environment-variables) instead. The first time you publish with `spacefast.config.ts` to a Space whose source is available, `sf publish` warns you once.

## Compare what you uploaded with what is served

A version stores two representations of every path. `uploaded` is the byte you sent, before any transform. `served` is the immutable byte the version answers with. They differ where Spacefast processes a file. Private inputs such as `sf.jsonc` and `.spacefast/config-source.ts` exist in `uploaded` and are absent from `served` entirely.

[`listSpaceVersionFileLinks`](/api/reference/versions/listspaceversionfilelinks) mints short-lived read links for up to 200 paths at a time and takes `view=uploaded` or `view=served`. Fetch the same path both ways and diff them.

```bash
curl "https://api.spacefast.com/v1/spaces/spc_9f2c.../versions/ver_4b81.../files/links?path=index.html&view=served" \
  -H "Authorization: Bearer sfa_xxxxxxxxxxxxxxxxxxxxxxxx"
```

Link minting does not check whether the version holds the path. A path missing from the view you asked for fails as `version_file_not_found` when you follow the link.

To browse rather than diff, [`listSpaceVersionFiles`](/api/reference/versions/listspaceversionfiles) lists one version's files and [`listSpaceFiles`](/api/reference/spaces/listspacefiles) lists whatever `live` currently serves. In the dashboard, **Code** browses any version, with `?version=` pinning an older one.

To compare two completed versions directly, call [`compareSpaceDeploymentVersions`](/api/reference/versions/comparespacedeploymentversions) (`GET /v1/spaces/{spaceId}/versions/compare`; reading file contents requires `versions:download`). To inspect the compiled `_redirects` and `_headers` artifacts a version serves, use [`listSpaceVersionConventionArtifacts`](/api/reference/versions/listspaceversionconventionartifacts) and [`getSpaceVersionConventionArtifactContent`](/api/reference/versions/getspaceversionconventionartifactcontent).

## Storage by version vs. Space

| Task | CLI | Dashboard |
| --- | --- | --- |
| List versions | [`sf versions list`](/cli/reference/versions#sf-versions-list-space) | [**Versions**](https://my.spacefast.com/?to=/:team/:space/versions) |
| Inspect one | [`sf versions inspect v12`](/cli/reference/versions#sf-versions-inspect-version) | A version row, then the detail page |
| Make one live | [`sf promote v12`](/cli/reference/promote#sf-promote-version) | **Make live** |
| Go back | [`sf rollback v12`](/cli/reference/rollback#sf-rollback-version) | **Roll back to** on [**Overview**](https://my.spacefast.com/?to=/:team/:space) |
| Delete one | [`sf versions delete v12`](/cli/reference/versions#sf-versions-delete-version) | Version detail page |
| Change promotion policy | [`sf channels set live --promotion manual`](/cli/reference/channels#sf-channels-set-name) | **Publishing** on **Versions**: **Automatic** or **Manual** |
## CLI, API, MCP, and SDK

### List versions for a Space

#### CLI

```bash
sf versions list --space quiet-harbor --limit 20
```

Reference: [CLI reference: sf versions list](/cli/reference/versions#sf-versions-list-space)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions?limit=20" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/versions](/api/reference/versions/listspaceversions)

#### MCP

```json
{
  "name": "listSpaceVersions",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "limit": 20
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listSpaceVersions](/api/reference/versions/listspaceversions)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const versions = await client.get("/v1/spaces/{spaceId}/versions", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { limit: 20 },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/versions](/api/reference/versions/listspaceversions)

### Promote or roll back a version

#### CLI

```bash
sf promote ver_8c1d2e3f4a5b6c7d --space quiet-harbor
```

Reference: [CLI reference: sf promote [VERSION]](/cli/reference/promote#sf-promote-version)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/versions/ver_8c1d2e3f4a5b6c7d/promote \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 01J8ZQ7WYX3M4N5P6R7S8T9V0W" \
  -d '{"channel":"live"}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/versions/{versionId}/promote](/api/reference/versions/promotespaceversion)

#### MCP

```json
{
  "name": "promoteSpaceVersion",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "versionId": "ver_8c1d2e3f4a5b6c7d",
    "body": {
      "channel": "live"
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: promoteSpaceVersion](/api/reference/versions/promotespaceversion)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const promoted = await client.post("/v1/spaces/{spaceId}/versions/{versionId}/promote", {
  path: {
    spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    versionId: "ver_8c1d2e3f4a5b6c7d",
  },
  body: { channel: "live" },
  idempotencyKey: crypto.randomUUID(),
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/versions/{versionId}/promote](/api/reference/versions/promotespaceversion)
