---
title: Share, edit, or export source
description: Control remix access, edit hosted Git files, or move history to GitHub.
sidebar:
  order: 7
  label: Source and remixing
---

A reviewer can open a [preview](/channels) without getting the source. Enable source sharing only when you want people to make their own copies. If you need someone to take over the original project, [transfer the Space](/space-transfers).

## Let someone remix a project

Check or toggle whether a Space's repository allows independent forks of `main` with [`sf source availability`](/cli/reference/source#sf-source-availability) or the API:

- `GET /v1/spaces/{spaceId}/source/availability` returns whether the current repository permits independent forks of `main`, its remix URL, and whether the Remix button is shown.
- `PUT /v1/spaces/{spaceId}/source/availability` accepts `{"enabled":true}` to allow forks or `{"enabled":false}` to stop allowing them, plus an optional `remixButton` boolean.

Obtain the owner's consent before enabling source sharing. **Anyone can then fork `main`, even if they can't open the website.** Draft commits may also be accessible. Check the repository for private files first. Hiding the Remix button leaves sharing enabled. Replacing the repository or transferring ownership requires new consent.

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

## Connect an empty GitHub repository

To move a Space that started on Spacefast's hosted Git remote into GitHub later, call [`createSpaceGithubExport`](/api/reference/git/createspacegithubexport) (`POST /v1/spaces/{spaceId}/source/github-export`). [Review the export requirements](/exports#export-source-to-github) before you authorize GitHub access. An export copies the hosted history and connects the new repository to the Space.

For a download without changing where the Space builds, see [source archives](/exports#source-archives). Check the next [Git deployment](/guides/git-troubleshooting) after a move.
