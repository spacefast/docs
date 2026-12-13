---
title: SvelteKit
description: Publish prerendered SvelteKit pages.
slug: guides/recipes/sveltekit
sidebar:
  order: 7
  label: SvelteKit static output
---

Spacefast detects SvelteKit from the `@sveltejs/kit` dependency, runs your `package.json` `build` script, and publishes `build`.

**Check which SvelteKit routes can run as static pages.**

> Review this SvelteKit project for a static build on Spacefast. Identify the installed major version and compatible static adapter. Flag any routes that need a server at request time before changing the adapter. If the project already builds static pages, check that the homepage and a nested route have distinct HTML files. Report the results without publishing.

## Move or configure a SvelteKit project

1. **Remove any platform adapter and install `@sveltejs/adapter-static`** matching your `@sveltejs/kit` major version:

```bash
npm uninstall @sveltejs/adapter-auto @sveltejs/adapter-vercel @sveltejs/adapter-netlify @sveltejs/adapter-cloudflare

# SvelteKit 3 (@sveltejs/kit ^3)
npm install -D @sveltejs/adapter-static

# SvelteKit 2 (@sveltejs/kit ^2)
npm install -D @sveltejs/adapter-static@^3
```

2. **Point your adapter config at `@sveltejs/adapter-static`** (SvelteKit 3 configures the adapter inside `vite.config.*`; SvelteKit 2 configures it in `svelte.config.js`):

**SvelteKit 3 (vite.config.js)**

Replace the `@sveltejs/adapter-auto` (or old platform adapter) import in `vite.config.js` or `vite.config.ts`:

```js vite.config.js
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({
        pages: "build",
        assets: "build",
      }),
    }),
  ],
});
```

**SvelteKit 2 (svelte.config.js)**

Replace the adapter import in `svelte.config.js`:

```js svelte.config.js
import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      pages: "build",
      assets: "build",
    }),
  },
};
```

---

3. **Enable prerendering or SPA mode:**
   - **Prerendered site (default):** keep `fallback` unset (setting `fallback: "index.html"` overwrites a prerendered `build/index.html`) and export `export const prerender = true;` in `src/routes/+layout.js` (or `+layout.ts`).
   - **Single-page app (SPA):** set `fallback: "index.html"` in `adapter(...)`, export `export const ssr = false;` in `src/routes/+layout.js`, and add `fallback: "/index.html"` in `spacefast.config.ts`:

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  fallback: "/index.html",
});
```

4. **Move server endpoints (if any):** rewrite `+server.ts` routes that run at request time as [Workers](/functions) under `functions/`.
5. **Build and publish:**

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Or let Spacefast build remotely from source:

```bash
sf publish --remote
```

Running `sf build` packages `spacefast.config.ts` and `functions/` with the built site; publishing `./build --prebuilt` alone uploads static files only. New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link, or adjust access with [Spacefast Share](/share). See [Frameworks and builds](/guides/frameworks) for build overrides and variables.
