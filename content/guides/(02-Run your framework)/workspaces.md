---
title: Multi-app workspaces
description: Publish one app from a shared repository.
slug: guides/recipes/workspaces
sidebar:
  order: 10
  label: Monorepos and workspaces
---

Keep shared dependencies at the repository root and build one app at a time. For example, a workspace can publish `apps/web` and `apps/docs` to different Spaces while sharing one lockfile.

**Build one app with the shared lockfile.**

> Prepare a Spacefast build plan for `apps/web` in this workspace. Keep dependency installation at the repository root and leave `apps/docs` alone. Run `sf build --dry-run --json`. Show me the install directory, app directory and output location. Flag any missing shared packages. Leave saved Space links unchanged and stop before publishing.

## Configure in `spacefast.config.ts`

Place this config at the repository root. The example builds a static app named `web` with pnpm. The install runs at the repository root, the build runs in `apps/web`, and the output resolves to `apps/web/dist`.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  build: {
    rootDirectory: "apps/web",
    installDirectory: ".",
    installCommand: "pnpm install --frozen-lockfile",
    buildCommand: "pnpm --filter web build",
    outputDirectory: "dist",
  },
});
```

Run `sf build --dry-run --json` from the repository root. Under `data.plan`, check `installDirectory`, `workingDirectory`, and `outputDirectory`. If your app needs a [Next.js](/guides/recipes/next) or [Nuxt](/guides/recipes/nuxt) server, start with just `rootDirectory` and `installDirectory`. Leave the build command and output directory on automatic so Spacefast can package the server.

## Publish from the CLI

For either option, run the commands from the repository root. Replace `$WEB_SPACE` with the intended Space ID or set that variable in your shell. If you omit `--space`, the CLI can use a saved project link. New Spaces use your team's default access setting, which starts as private. [Check access](/share) before publishing private material.

### Option 1: Build locally, upload output directly

```bash
pnpm --filter web build
sf publish ./apps/web/dist --prebuilt --space "$WEB_SPACE" --target preview
```

Open the **Version URL** and reload a nested page. This upload contains only files in `apps/web/dist`. Use a project build for server code or project settings outside that folder.

### Option 2: Remote build from workspace root

With the config above, run `sf publish . --remote --space "$WEB_SPACE" --target preview`. You can also pass the app settings as flags.

```bash
sf publish . --remote \
  --root-directory apps/web \
  --install-directory . \
  --build-command "pnpm --filter web build" \
  --output-directory dist \
  --space "$WEB_SPACE" --target preview
```

## Multiple Spaces in one workspace repository

1. If your apps need new Spaces, sign in and choose your team. Run `sf spaces create --name web --no-save-state` and `sf spaces create --name docs --no-save-state` to leave the repository root’s saved destination unchanged. Save both Space IDs.
2. To link each app separately, run `sf link --space <web-id>` inside `apps/web` and `sf link --space <docs-id>` inside `apps/docs` (each directory gets its own `.spacefast/space.json`).
3. Connect the same GitHub repository to both Spaces. Set **Builds → Build settings → Root directory** to `apps/web` on one and `apps/docs` on the other. Spacefast can skip pushes that leave an app unchanged. A change to the shared lockfile or a workspace dependency manifest can still trigger a build.

See [Frameworks and builds](/guides/frameworks) and [Publish from Git](/git).
