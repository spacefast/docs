---
title: Astro
description: Build an Astro Space and publish dist, with optional config and dev-time routing validation
slug: guides/recipes/astro
sidebar:
  order: 4
---

Astro is detected by its `astro` dependency, or by an `astro.config` file in `.mjs`, `.js`, `.ts`, `.cjs`, `.mts`, or `.cts`.

## Build command

The default `astro build`. Spacefast uses that command when your `package.json` has no `build` script of its own.

## Output directory

`dist`.

## Publish

```bash
sf publish
```

That detects Astro, installs dependencies, runs `astro build`, and uploads `dist`. To build locally and upload the archive (preserving `spacefast.config.ts` and `functions/`):

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

## Move an existing Astro site to Spacefast

Follow these mechanical steps to move an Astro project off Vercel, Netlify, or Cloudflare:

1. **Remove the old platform adapter** (`@astrojs/vercel`, `@astrojs/netlify`, or `@astrojs/cloudflare`) from `package.json` and `astro.config.*`:

```bash
npm uninstall @astrojs/vercel @astrojs/netlify @astrojs/cloudflare
```

2. **Choose static or server-rendered output:**
   - **Static site (default):** remove `output: "server"` and `adapter` from `astro.config.mjs`. `astro build` emits static HTML into `dist`.
   - **Server-rendered (SSR) routes:** install `@spacefast/astro` and set the Spacefast adapter (requires Astro 6 or newer; `sharp` runs at build time only):

```bash
npm install @spacefast/astro
```

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefastAstroAdapter from "@spacefast/astro/adapter";

export default defineConfig({
  output: "server",
  adapter: spacefastAstroAdapter(),
});
```

3. **Move redirects, headers, and env vars:** keep redirects and headers in `spacefast.config.ts` (Spacefast also imports existing `vercel.json`, `netlify.toml`, `_redirects`, and `_headers`). Pipe secret values through stdin (`printf '%s' "$VALUE" | sf env set KEY --value-from-stdin`) so they stay out of shell history.
4. **Build and publish:**

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Or run `sf publish --remote` to let Spacefast build remotely from source. Running `sf build` before `--prebuilt` keeps `spacefast.config.ts` and `functions/` inside the archive (publishing `./dist --prebuilt` alone uploads static files only). Run `sf check` first to validate routing and config. New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link, or adjust access with [Spacefast Share](/share).

## Publish receipt

```text
Published: https://quiet-harbor.space.fast

  Live URL      https://quiet-harbor.space.fast
  Version URL   https://quiet-harbor--v2.space.fast
  Version       v2 (ready)
  Files         64
```

Only changed files upload. The second publish to the same Space sends the handful of bytes that moved.

## Routing and headers

Declare redirects, rewrites, and response headers in `spacefast.config.ts` (see [Redirects and rewrites](/redirects) and [Response headers](/headers)):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  redirects: [{ source: "/blog/*", destination: "/articles/:splat", status: 301 }],
});
```

`@spacefast/astro` is optional. Add it when you want inline Astro routing options or optional `_redirects` and `_headers` files checked and served in `astro dev` instead of discovered in production.

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefastAstro from "@spacefast/astro";

export default defineConfig({
  integrations: [spacefastAstro()],
});
```

## Routing validation (`failOnRoutingError`)

The integration's `failOnRoutingError` defaults to `true`. A malformed line in `_redirects` or `_headers` stops `astro build` with an error instead of shipping a Space whose routing silently fails. This means adding the integration can break a build that used to pass. Set `failOnRoutingError: false` to downgrade it to a log line while you fix the file.

The integration needs Astro 6 or newer. Everything else on this page works on any Astro version, because publishing `dist` is a file upload.

More on both integrations, including the server-rendered one at `@spacefast/astro/adapter`, is on [Frameworks and builds](/guides/frameworks).
