---
title: Start from an example or repository
description: Import a snapshot or connect Git.
sidebar:
  label: Start from code
  order: 6
---

Choose an independent copy when you want to change an example without touching its owner’s project. Choose a [Git connection](/git) if future commits should keep updating this Space.

**Find the smallest part of the repository you can copy.**

> Help me try one example from this repository in a new Space. Ask which example to use, then identify the revision, folder and shared packages it needs. Explain whether I can copy that folder alone. Show me the Spacefast CLI command for a one-time import. Leave my current project link untouched and wait before creating the Space.

## Copy one example

Use an empty local folder so linking the new Space does not replace another project’s link. Sign in, select your destination team and check you have permission to reuse the source.

Set `REPOSITORY_URL` to the public GitHub or GitLab repository, `EXAMPLE_PATH` to the example folder and `REVISION` to a branch, tag or commit you have reviewed. The following command creates a new Space and records its ID in local CLI state.

```bash
sf spaces create --git "$REPOSITORY_URL" --path "$EXAMPLE_PATH" --ref "$REVISION"
sf resolve --json
```

Check the new Space ID, team and source tree. To share the destination with teammates, set `SPACE_ID` to the returned ID and run [`sf link --space "$SPACE_ID"`](/cli/reference/link). The selected folder becomes the root. If the example depends on workspace packages outside the folder, import the entire repository and [select the app for the build](/guides/recipes/workspaces).

## Use a different starting point

- To fork a source-available Space, use its Remix control or supply the shared source reference to `sf spaces create --git`.
- To copy the published files without copying live records, see `sf spaces duplicate` in the [CLI reference](/cli/reference/spaces).
- To keep the current project running under a new owner, use [transfer](/space-transfers).

After reviewing configuration and variables, verify the first [preview](/channels) before sharing.
