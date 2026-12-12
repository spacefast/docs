---
title: Multi-app workspaces
description: Publish one or more apps from a pnpm, Turborepo, Bun, or npm workspace repository to Spacefast
slug: guides/recipes/workspaces
sidebar:
  order: 9
---

Publish any app inside a multi-app workspace by pointing Spacefast at the app's `rootDirectory` and installing dependencies from the workspace root with `installDirectory`.

## Configure in `spacefast.config.ts`

Place `spacefast.config.ts` inside the app directory (for example `apps/web/spacefast.config.ts`) or at the repository root:

```ts apps/web/spacefast.config.ts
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

## Publish from the CLI

### Option 1: Build locally, upload output directly

```bash
pnpm --filter web build
sf publish ./apps/web/dist --prebuilt --space my-web-space
```

Omit `--space` to publish to a new Space. New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link, or adjust access with [Spacefast Share](/share).

### Option 2: Remote build from workspace root

```bash
sf publish . --remote \
  --root-directory apps/web \
  --install-directory . \
  --build-command "pnpm --filter web build" \
  --output-directory dist \
  --space my-web-space
```

## Multiple Spaces in one workspace repository

1. **Create one Space per app:** run `sf spaces create --name web` and `sf spaces create --name docs`.
2. **Link each app directory separately:** run `sf link --space <web-id>` inside `apps/web` and `sf link --space <docs-id>` inside `apps/docs` (each directory gets its own `.spacefast/space.json`).
3. **Connect GitHub with per-Space root directories:** connect the same repository to each Space and set **Builds → Build settings → Root directory** (`apps/web` vs `apps/docs`). Spacefast skips pushes that do not touch files under that Space's `rootDirectory`.

See [Frameworks and builds](/guides/frameworks) and [Publish from Git](/git).
