---
title: Nuxt
description: Build and move a Nuxt project to Spacefast with static generation and sf publish
slug: guides/recipes/nuxt
sidebar:
  order: 6
---

Spacefast detects Nuxt from the `nuxt` dependency, runs `nuxt generate`, and publishes `.output/public`.

## Move or configure a Nuxt project

1. **Remove platform-specific Nitro presets** (such as Vercel or Netlify presets) from `nuxt.config.ts`:

```ts nuxt.config.ts
export default defineNuxtConfig({
  ssr: true,
});
```

2. **Add redirects, headers, or SPA fallback** in `spacefast.config.ts` if your app uses client-side fallback routing:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  fallback: "/200.html",
});
```

3. **Move dynamic API routes (if any):** move `server/api/*` handlers that require live server execution into [Workers](/functions) under `functions/api/`.
4. **Build and publish:**

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Or let Spacefast build remotely from source:

```bash
sf publish --remote
```

Running `sf build` runs `nuxt generate` and packages `spacefast.config.ts` and `functions/` into `.spacefast/build-output.tgz` (publishing `./.output/public --prebuilt` alone uploads static files without config or Workers). New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link to verify rendered routes and assets, then adjust access in [Spacefast Share](/share) and repeat on your custom domain once HTTPS is active. See [Frameworks and builds](/guides/frameworks) for build overrides and variables.
