---
title: Configure a repository build
description: Set the project root, build commands, and output directory.
sidebar:
  order: 3
  label: Build settings
---

Start with [framework detection](/guides/frameworks). Override a setting when the build runs in the wrong directory, uses a different command, or publishes the wrong files.

## Set the project root

For a standalone app, leave the root at the repository root. In a [workspace](/guides/recipes/workspaces), locate the app and check where the package manager needs to install dependencies. In this example the project lives in `apps/web` and produces a `dist` folder.

Repository builds read `spacefast.config.ts` in the isolated build environment. Override build settings there or on the connection. `sf.jsonc` remains supported; TypeScript takes precedence when both files exist. See [Project configuration](/config-file) for imports, migration, and file precedence.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  build: {
    rootDirectory: "apps/web",
    installCommand: "pnpm install",
    buildCommand: "pnpm build",
    outputDirectory: "dist",
    timeoutSeconds: 900,
  },
});
```

The dashboard's **Build settings** section holds the same four fields as **Root directory**, **Install command**, **Build command**, and **Output directory**, each with an **Auto** placeholder. Leave a field empty and the builder decides from the detected framework. **Detect build settings** re-runs detection and shows candidates with a confidence, which you can **Apply**.

## Check what ran

Every run appears under **Runs** on the Builds page, and a run's detail view carries **Commit**, **Pull request**, **Started**, **Duration**, **Artifact**, a **Diagnostics** section, and a **Pipeline** section holding the settings snapshot the run built with. The log pane streams while the build runs.

Pick a run in the CLI and replace `BUILD_ID` with its ID.

```bash
sf builds list
sf builds logs BUILD_ID --follow
```

Compare the recorded commit, root, and output with your local build. If the run succeeded but visitors still see old files, [trace the push through promotion](/guides/git-troubleshooting). For runtime failures after publishing, see [Logs](/logs).
