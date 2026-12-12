---
title: Publish from Git
description: Build branches from GitHub or the Spacefast Git remote.
sidebar:
  order: 2
  label: Publish from Git
---

Keep your source in Git and publish from a Spacefast remote (`push.fast`) or a connected GitHub repository. Connected repository pushes queue builds only when auto-deploy is enabled for that branch; deleting a branch does not build it.

There are two ways to connect. The Spacefast remote needs no external Git provider and no app install. A GitHub connection keeps your repository where it is and reacts to its webhooks.

The [`sf git`](/cli/reference/git#sf-git) and `sf source` command families use different names for the same two connection types.

## Source and deployment files

`sf publish dist --prebuilt` uploads the files in `dist`, not the editable project that produced them. A version's Git commit metadata records where a build came from; it does not mean your source or Git history was uploaded.

Keep the editable project in Git. Connect its repository or push it to the Spacefast remote below. Add and commit the source files before pushing. A Git push transfers the committed history on the branch you push; it excludes files you have not committed. Keep an independent copy of your source and history for recovery. Rolling back a deployment restores published files, not deleted source files or branches.

## Push to a Spacefast remote (`push.fast`)

Spacefast provides a Git endpoint (`push.fast`, which routes to `git.spacefast.com`). [`sf git origin`](/cli/reference/git#sf-git-origin) mints a signed remote and installs it.

1. **Install the remote**

    ```bash
    sf git origin
    ```
    The remote is named `origin` when the repository has no `origin` yet, or when you pass `--set-origin`. Otherwise Spacefast uses its own remote, so your upstream stays where it is.

2. **Push**

    Push with `git push spacefast HEAD`.
    The proxy accepts the push, records it, and queues a build for every ref that landed. Deleted branches build nothing.

3. **Watch it**

    ```bash
    sf builds list
    ```
    Or open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) for the Space.

The remote URL carries its credential in the userinfo, with `t` as the user and an `sfp_` token as the password.

```text
https://t:sfp_v1.xxxxxxxx@git.spacefast.com/my-app
```

Treat that URL as a secret. It expires, and the `sf git origin` receipt reports `expiresInSeconds`. Re-run `sf git origin` to refresh it in place, which updates the existing remote rather than adding another.

`sf git origin` also creates the Space's repository connection if it does not have one, so there is nothing else to set up.

## Connect a GitHub repository

Run [`sf git connect`](/cli/reference/git#sf-git-connect) to attach an external repository:

```bash
sf git connect --space docs --provider github --repository owner/repo --production-branch main --sync
```

GitHub connections resolve their installation and repository IDs from your GitHub App installations, so `--repository owner/repo` is enough. When several installations grant the same repository, pass `--installation` to pick one.

| Flag | Default | What it does |
| --- | --- | --- |
| `--provider` | none | `github`, `gitlab`, `bitbucket`, or `generic` |
| `--connection-type` | `connected` | `connected` for an external Git provider with a webhook, `hosted` for the Spacefast remote |
| `--repository` | the `origin` remote | `owner/repo` |
| `--production-branch` | none | The branch that publishes to production |
| `--default-branch` | none | The repository's default branch |
| `--credential` | none | A clone token for a generic Git provider, stored encrypted |
| `--auto-deploy-production` / `--no-…` | on | Builds pushes to the production branch |
| `--auto-deploy-previews` / `--no-…` | on | Builds preview branches and pull requests |
| `--apply-best` | off | Detects and saves the highest-ranked build settings after connecting |
| `--sync` | off | Requests a repository sync after connecting |
| `--build-now` | off | Queues a build after connecting |

`--apply-best`, `--sync`, and `--build-now` need `--connection-type=connected` and exit `2` otherwise. So does connecting with neither `--repository` nor a Git `origin` to read it from.

To connect from the dashboard:

1. Open the Space's [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) page.
2. Click **Connect GitHub**.
3. Click **Connect repository**.
4. Pick an **Installation** and a **Repository**.

**Add repositories** takes you back to GitHub to widen the installation.

Once connected, the sidebar's **Code** row shows **Source**, the repository tree at the production branch, instead of the version's files.

## Pull request preview comments

Spacefast can post one comment on a GitHub pull request and update it with the latest preview status and links.

- In **Team settings**, **GitHub preview comments** sets **Comment on preview pull requests**. The default is on.
- On a Space's [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) page, open repository settings. **Pull request preview comments** can inherit the team default, turn on, or turn off.

The section heading is not a second toggle. The comment does not replace GitHub's deployment timeline entries or change a preview's access rules.

Comments require the GitHub App to have **Pull requests: Read and write** permission. A setting cannot grant that permission. If GitHub offers a permission update, an installation owner must approve it. If no update is available, contact Spacefast support. Detaching and reconnecting the repository does not add a permission that the App does not request.

## Source sharing

[Allow independent copies of your source](/source) with the owner’s consent. This setting is separate from access to the Space.

## Which branch publishes what

The connection carries one production branch. Everything else is a preview.

| Push to | Result |
| --- | --- |
| The production branch | A build that publishes to the `live` channel, when `autoDeployProduction` is on |
| Any other branch | A preview build with its own alias, when `autoDeployPreviews` is on |

Both are on by default. Turn one off and pushes to that side still record a delivery but queue no build. The dashboard's **Publish on every push** toggle flips to **Publishing on push paused**, and its hint says webhooks stay visible while no builds are queued.

Update branch settings with [`sf git update`](/cli/reference/git#sf-git-update):

```bash
sf git update --space docs --production-branch main --no-auto-deploy-previews
```

Force a target by hand when you need to with [`sf git build`](/cli/reference/git#sf-git-build):

```bash
sf git build --space docs --ref main --target production --wait
```

`sf git build` waits by default, polling once a second up to a 900-second timeout. `--no-wait` returns as soon as the build is queued. `--branch`, `--commit`, and `--pull-request` set the preview alias and metadata, and each has an environment variable so CI can pass them without flags.

## Source builds

[Configure a repository build](/build-settings) to override the root directory, install command, build command, or output. Check [why a push never went live](/guides/git-troubleshooting) if the expected change is missing.

## Webhook deliveries

Every push the platform hears about is recorded as a delivery, whether or not it produced a build. That is where to look when a push seems to have done nothing.

Open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) and expand **Repository events**. A delivery carries a status of `received`, `processing`, `processed`, `ignored`, or `failed`, plus the builds it queued and the versions it retired. `ignored` is the normal answer when auto-deploy is off for that branch.

The API exposes the same list.

| Operation | Route |
| --- | --- |
| `listSpaceSourceWebhookDeliveries` | `GET /v1/spaces/{spaceId}/source/connection/webhook-deliveries` |
| `getSpaceSourceWebhookDelivery` | `GET /v1/spaces/{spaceId}/source/connection/webhook-deliveries/{deliveryId}` |
| `createSpaceSourcePushRemote` | `POST /v1/spaces/{spaceId}/source/push-remote` |

## Managing the connection

Inspect, sync, update credentials, or disconnect with [`sf git inspect`](/cli/reference/git#sf-git-inspect-space), [`sf git sync`](/cli/reference/git#sf-git-sync), [`sf git update`](/cli/reference/git#sf-git-update), [`sf git disconnect`](/cli/reference/git#sf-git-disconnect), [`sf git github installations`](/cli/reference/git#sf-git-github-installations), and [`sf git github repos`](/cli/reference/git#sf-git-github-repos-installation):

```bash
sf git inspect --space docs
sf git sync --space docs --ref main
sf git update --space docs --credential "$TOKEN"
sf git disconnect --space docs
```

GitHub installations belong to a team. Replace `examples` with your team slug and set `INSTALLATION_ID` to an ID from the first command before listing repositories.

```bash
sf git github installations --team examples
sf git github repos "$INSTALLATION_ID" --team examples
```

`sf git update` takes `--clear-credential` to remove a stored token, and passing it together with `--credential` is a validation error. `sf git disconnect` confirms first. Disconnecting stops pushes from building the Space. What is already published stays live and your domains do not move. The repository itself is untouched.

## Source workspaces and GitHub export

[Edit source in a workspace or export it to GitHub](/source). To download a copy without changing the connected repository, [create a source archive](/exports#source-archives).

## Connection types for git vs. source commands

The exact values each command family uses:

| Command family | Values | Meaning |
| --- | --- | --- |
| [`sf git connect`](/cli/reference/git#sf-git-connect), [`sf git inspect`](/cli/reference/git#sf-git-inspect-space), [`sf git sync`](/cli/reference/git#sf-git-sync), [`sf git build`](/cli/reference/git#sf-git-build) | `connected`, `hosted` | `connected` is an external Git provider with a webhook. `hosted` is the Spacefast remote |
| [`sf source list`](/cli/reference/source#sf-source-list-space), [`sf source cat`](/cli/reference/source#sf-source-cat-path), [`sf source diff`](/cli/reference/source#sf-source-diff), [`sf source branch`](/cli/reference/source#sf-source-branch), [`sf source merge`](/cli/reference/source#sf-source-merge-source-target), [`sf source tags list`](/cli/reference/source#sf-source-tags-list-space), [`sf source commits list`](/cli/reference/source#sf-source-commits-list-space) | `remote`, `push`, `import` | `remote` is the same thing as `connected`, `push` the same as `hosted`, and `import` is a one-off import remote |

`--connection-type` defaults to `connected` on the `git` commands and to `remote` on most `source` commands. See the full flag lists under [`sf git`](/cli/reference/git#sf-git) and [`sf source list`](/cli/reference/source#sf-source-list-space).
## CLI, API, MCP, and SDK

### Connect a Git repository to a Space

#### CLI

```bash
sf git connect --space quiet-harbor --repository acme/quiet-harbor
```

Reference: [CLI reference: sf git connect](/cli/reference/git#sf-git-connect)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/source/connection \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"repositoryFullName":"acme/quiet-harbor","productionBranch":"main","autoDeployProduction":true}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/source/connection](/api/reference/git/createspacesourceconnection)

#### MCP

```json
{
  "name": "createSpaceSourceConnection",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "body": {
      "repositoryFullName": "acme/quiet-harbor",
      "productionBranch": "main",
      "autoDeployProduction": true
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: createSpaceSourceConnection](/api/reference/git/createspacesourceconnection)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const connection = await client.post("/v1/spaces/{spaceId}/source/connection", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: {
    repositoryFullName: "acme/quiet-harbor",
    productionBranch: "main",
    autoDeployProduction: true,
  },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/source/connection](/api/reference/git/createspacesourceconnection)
