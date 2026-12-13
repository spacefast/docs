---
title: Share, edit, or export source
description: Find editable files and inspect pending changes.
sidebar:
  order: 1
  label: Source and workspaces
---

Source is what you edit. A build turns source into files and server code. A version is the result Spacefast can serve. Compare source to see what the author changed. Compare [versions](/versions) to see what visitors received.

A reviewer can open a [preview](/channels) without getting the source. Enable source sharing only when you want people to make their own copies. If you need someone to take over the original project, [transfer the Space](/space-transfers).

## Find the editable copy

In a linked project, `sf resolve --json` identifies the Space. Check which repository and branch supply its builds. Open [Source workspaces](/api/reference/git/listspacesourceworkspaces) to find pending work. If the Space started with a direct upload, [check what source can be recovered](/api/reference/versions/getspaceversionsource) before promising an editable copy.

An authorized client can [create a workspace](/api/reference/git/createspacesourceworkspace) from saved source or an eligible upload. Wait for any import to finish. Inspect existing work, [read the diff](/api/reference/git/getspacesourceworkspacediff) and [stage selected changes](/api/reference/git/stagespacesourceworkspacechanges). Save a commit only after checking automatic publishing settings.

When the branch has advanced, sync and resolve conflicting edits before committing.

[Compare remixes, duplicates and transfers](/remix) before sharing source.

## Let someone remix a project

Check or toggle whether a Space's repository allows independent forks of `main` with [`sf source availability`](/cli/reference/source#sf-source-availability) or the API:

- `GET /v1/spaces/{spaceId}/source/availability` returns whether the current repository permits independent forks of `main`, its remix URL, and whether the Remix button is shown.
- `PUT /v1/spaces/{spaceId}/source/availability` accepts `{"enabled":true}` to allow forks or `{"enabled":false}` to stop allowing them, plus an optional `remixButton` boolean.

Obtain the owner's consent before enabling source sharing. **Anyone can then fork `main`, even if they can't open the website.** Draft commits may also be accessible. Check the repository for private files first. Hiding the Remix button leaves sharing enabled. Replacing the repository or transferring ownership requires new consent.

### Check a remix

Use a test repository the owner has cleared for public copying. Set the Space slug in place of `my-space`.

```bash
sf share show --space my-space
sf source availability --space my-space --enable --remix-button
sf source availability --space my-space
```

Open the returned remix URL with a separate test account and make a copy. Confirm the copy has its own Space ID and the expected files. Run `sf share show --space my-space` again. Check that the original website still has its previous audience. Turning off source sharing later stops future remixes. Anyone who already copied the source keeps their copy.

## Edit the repository without a local clone

When an agent or tool needs to edit a Space's hosted Git repository without cloning it locally, use **Source Workspaces** over the API (no external Git repository required):

| Operation | Route | What it does |
| --- | --- | --- |
| [`createSpaceSourceWorkspace`](/api/reference/git/createspacesourceworkspace) | `POST /v1/spaces/{spaceId}/source/workspaces` | Open a durable server-side workspace (pass a unique `operationId` to make retries safe) |
| [`listSpaceSourceWorkspaces`](/api/reference/git/listspacesourceworkspaces) / [`getSpaceSourceWorkspaceStatus`](/api/reference/git/getspacesourceworkspacestatus) | `GET /v1/spaces/{spaceId}/source/workspaces` (`/{workspaceId}`) | List open workspaces or inspect changed, staged, and conflicted paths |
| [`editSpaceSourceWorkspaceFiles`](/api/reference/git/editspacesourceworkspacefiles) / [`restoreSpaceSourceWorkspaceFiles`](/api/reference/git/restorespacesourceworkspacefiles) | `POST .../workspaces/{workspaceId}/files` (`/restore`) | Write, delete, or restore files inside the workspace |
| [`stageSpaceSourceWorkspaceChanges`](/api/reference/git/stagespacesourceworkspacechanges) / [`unstageSpaceSourceWorkspaceChanges`](/api/reference/git/unstagespacesourceworkspacechanges) | `POST .../workspaces/{workspaceId}/stage` (`/unstage`) | Stage or unstage paths for the next commit |
| [`getSpaceSourceWorkspaceDiff`](/api/reference/git/getspacesourceworkspacediff) / [`getSpaceSourceWorkspaceConflicts`](/api/reference/git/getspacesourceworkspaceconflicts) / [`resolveSpaceSourceWorkspaceConflicts`](/api/reference/git/resolvespacesourceworkspaceconflicts) | `GET .../diff`, `GET .../conflicts`, `POST .../resolve-conflicts` | Inspect diffs and resolve merge conflicts before committing |
| [`commitSpaceSourceWorkspaceChanges`](/api/reference/git/commitspacesourceworkspacechanges) / [`syncSpaceSourceWorkspace`](/api/reference/git/syncspacesourceworkspace) / [`prepareSpaceSourceWorkspaceUndo`](/api/reference/git/preparespacesourceworkspaceundo) / [`closeSpaceSourceWorkspace`](/api/reference/git/closespacesourceworkspace) | `POST .../commit`, `/sync`, `/undo`, `/close` | Commit changes, sync with upstream, prepare an undo, or close the workspace |

### Edit one file on a test branch

Use a hosted repository with an existing non-production branch named `schedule-review`. Without `targetBranch`, the workspace uses the production branch. A commit can trigger an automatic build.

1. Create a workspace with `{"operationId":"open-schedule-1","targetBranch":"schedule-review"}`. If the operation is still running, [wait for completion](/api/long-running-operations). Record `data.workspace.id`, the starting revision, and the base commit.
2. Check that `schedule-note.txt` is unused on this branch. Send the following body to [edit the working files](/api/reference/git/editspacesourceworkspacefiles). Replace `0` with the current workspace revision. An upsert supplies the entire file.

```json
{
  "expectedRevision": 0,
  "operationId": "edit-schedule-1",
  "operations": [
    { "action": "upsert", "path": "schedule-note.txt", "contents": "Sunrise walk at 6 am." }
  ]
}
```

3. Read the diff with `view=working`. Confirm only the note changed. Stage `paths: ["schedule-note.txt"]` and check `view=staged` before committing.
4. Commit with `message: "Record the sunrise walk time"`. Check the commit against your original base in the branch history. Verify the [preview build](/guides/git-troubleshooting) if the branch builds automatically.

For each edit, stage, or commit, send the latest `expectedRevision` and a fresh `operationId`. Use your own operation IDs in place of the examples. Retry an uncertain request with the same ID and body. If the branch moved, sync the workspace, review conflicts, and compare the staged diff again.

## Connect an empty GitHub repository

To move a Space that started on Spacefast's hosted Git remote into GitHub later, call [`createSpaceGithubExport`](/api/reference/git/createspacegithubexport) (`POST /v1/spaces/{spaceId}/source/github-export`). [Review the export requirements](/exports#export-source-to-github) before you authorize GitHub access. An export copies the hosted history and connects the new repository to the Space.

For a download without changing where the Space builds, see [source archives](/exports#source-archives). Check the next [Git deployment](/guides/git-troubleshooting) after a move.

Before export, record the current branch name and latest commit. After export, compare that commit and its history in GitHub. Verify the repository and production branch on the Space. Push a small change to a preview branch with automatic preview builds enabled. Match its commit to the new [build and version](/guides/git-troubleshooting). The live version should stay the same.
