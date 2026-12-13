---
title: Vite
description: Build and publish a Vite project.
slug: guides/recipes/vite
sidebar:
  order: 6
  label: Vite and React
---

Vite is detected by its `vite` dependency, or by a `vite.config` file in `.js`, `.ts`, `.mjs`, `.mts`, `.cjs`, or `.cts`.

A framework built on Vite matches its own row first. Astro, VitePress, Nuxt, SvelteKit, SolidStart, and TanStack Start all sit above Vite in the table, so this recipe is for a plain Vite app.

**Make a direct link work after a reload.**

> Check how this Vite site handles a nested URL. If the browser handles routing, configure the Spacefast fallback to `/index.html`. Keep ordinary static pages on their own paths. Build locally, check the generated HTML and assets, and show me a nested URL to reload in a preview. Stop before uploading.

## Build command

The default `vite build`.

## Output directory

`dist`.

## Publish

```bash
sf publish
```

## Publish receipt

```text
Published: https://quiet-harbor.space.fast

  Live URL      https://quiet-harbor.space.fast
  Version URL   https://quiet-harbor--v1.space.fast
  Version       v1 (ready)
  Files         31
```

Vite emits hashed filenames like `index-DiwrgTda.js`, and Spacefast serves those with a one-year immutable cache. See [Caching](/caching).

For single-page app routing, redirects, or response headers, configure `fallback`, `redirects`, `rewrites`, and `headers` in `spacefast.config.ts`:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  fallback: "/index.html",
});
```

See [Project configuration](/config-file), [Redirects and rewrites](/redirects), and [Response headers](/headers).

## Validate builds with `@spacefast/vite-plugin`

`@spacefast/vite-plugin` is optional. It checks that the Vite build can be published before you find out in production, and it can also compile inline or optional `_redirects` and `_headers` files in `vite dev`.

```ts vite.config.ts
import { defineConfig } from "vite";
import spacefast from "@spacefast/vite-plugin";

export default defineConfig({
  plugins: [spacefast()],
});
```

## Static vs. SPA mode

The plugin's `mode` defaults to `static`, and a static build whose output holds no `.html` file anywhere fails the build. A blank Space is a real outcome of a misconfigured Vite entry, and failing is more useful than deploying it.

For a single-page app, say so:

```ts vite.config.ts
spacefast({ mode: "spa" });
```

That writes an `/index.html` fallback for `/*` into the output, and then checks that the fallback file exists. A `build.ssr` config is refused outright unless you pass `allowSsrBuild`.

The plugin needs Vite 6 or newer. TanStack Start has its own entry point at `@spacefast/vite-plugin/tanstack-start`. More on [Frameworks and builds](/guides/frameworks).
