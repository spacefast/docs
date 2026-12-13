---
title: Astro
description: Publish static or on-demand Astro routes.
slug: guides/recipes/astro
sidebar:
  order: 4
---

You can publish an existing Astro site on its own. For a portfolio or field guide, a static build is usually enough. If the server needs a visitor's cookie or a query parameter to render a page, use the [server adapter](#server-and-hybrid-rendering).

**Separate static pages from pages that read the request.**

> Prepare this Astro project for Spacefast. Keep articles static. Check whether any page reads a visitor’s cookie or query string on the server. If so, check Astro compatibility and propose the Spacefast adapter for those routes. Build locally and check a nested article and its images. Ask before changing dependencies or uploading.

## Build command

Spacefast detects the `astro` dependency or an `astro.config` file with a `.mjs`, `.js`, `.ts`, `.cjs`, `.mts`, or `.cts` extension. It runs your `build` script or falls back to `astro build`.

## Output directory

A static Astro build writes HTML and assets to `dist/` by default. If your project changes `outDir`, use that directory in the upload command.

## Publish

For a static site with a `build` script, run these commands from the Astro project root. Check [who can open the Space](/share) before publishing private material. New Spaces use your team's default access setting, which starts as private.

```bash
npm run build
sf publish ./dist --prebuilt --target preview
```

Open a nested article directly, reload it, and check its menu and images. This upload includes only the contents of `dist/`. Use the project root if you also need settings or server code outside that folder.

## Server and hybrid rendering

For Astro 6 or newer, install the adapter and merge these settings into your existing config. Keep your other integrations.

```bash
npm install @spacefast/astro
```

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefast from "@spacefast/astro/adapter";

export default defineConfig({
  output: "server",
  adapter: spacefast(),
});
```

With `output: "server"`, Astro renders pages on demand by default. For a mostly static site, leave out `output`, keep the adapter, and add `export const prerender = false` to the frontmatter of each page that needs a request. Sharp processes images at build time only.

From the project root, inspect the detected framework and build command under `data.plan` before publishing.

```bash
sf publish --target preview --dry-run --json
sf publish --target preview
```

Try an on-demand page with two inputs. For example, if the page reads `?day=monday`, try `?day=tuesday` and check that the schedule changes. The [routing integration](#routing-and-headers) is separate from the server adapter.

## Make the content editable

[Read a collection from Astro](/guides/astro-content) to show a schedule that editors can update. A build-time query keeps a snapshot. A request-time query can pick up later edits, subject to caching.

To start a new project with Astro and managed content together, run `sf init field-school --template astro`. Spacefast CLI 0.17.0 creates a static Astro 5 frontend. Upgrade Astro to 6 or newer before adding the server adapter or routing integration.

## Move an existing Astro site to Spacefast

1. Remove your previous host's adapter from `astro.config.*` and uninstall the package you used, such as `@astrojs/vercel`, `@astrojs/netlify`, or `@astrojs/cloudflare`.
2. For static output, remove `output: "server"` and the old `adapter` setting. For on-demand routes, add the [Spacefast adapter](#server-and-hybrid-rendering).
3. Review imported redirects and headers from `vercel.json`, `netlify.toml`, `_redirects`, and `_headers`. Keep ongoing rules in `spacefast.config.ts`. Pipe secrets through stdin with `printf '%s' "$VALUE" | sf env set KEY --value-from-stdin`.
4. Check the configuration and build a complete archive. This keeps the project's routing rules with the build output. If Astro uses the version's [Worker](/functions), put JavaScript endpoints in Astro instead of adding a second Worker under `functions/`.

```bash
sf check
sf build
sf publish .spacefast/build-output.tgz --prebuilt --target preview
```

To build remotely from source, run `sf publish --remote --target preview` from the project root.

## Publish receipt

Open the **Version URL** from the receipt, for example `https://example--v3.space.fast/`. Test a redirect from the old host and an existing article before [promoting the preview](/channels). The **Live URL** stays on its current version during review.

## Routing and headers

Declare [redirects and rewrites](/redirects) and [response headers](/headers) in `spacefast.config.ts`.

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  redirects: [{ source: "/blog/*", destination: "/articles/:splat", status: 301 }],
});
```

The optional integration at `@spacefast/astro` checks inline routing options and any `_redirects` and `_headers` files in `astro dev`. Add it to the existing integrations list to test those rules locally.

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefastAstro from "@spacefast/astro";

export default defineConfig({
  integrations: [spacefastAstro()],
});
```

## Routing validation (`failOnRoutingError`)

The integration's `failOnRoutingError` defaults to `true`. A malformed line in `_redirects` or `_headers` stops `astro build` with an error instead of shipping a Space whose routing silently fails. This means adding the integration can break a build that used to pass. Set `failOnRoutingError: false` to downgrade it to a log line while you fix the file.

The routing integration and the server adapter require Astro 6 or newer. You can upload prebuilt static files from older Astro releases.

More on both integrations, including the server-rendered one at `@spacefast/astro/adapter`, is on [Frameworks and builds](/guides/frameworks).
