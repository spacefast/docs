---
title: Nuxt
description: Publish a Nuxt server and API routes, or generate a static site.
slug: guides/recipes/nuxt
sidebar:
  order: 6
---

Use a server build when a page depends on the visitor or your app handles requests in `server/api/`. Choose static generation when every visitor can see the same HTML until the next build.

<a id="move-or-configure-a-nuxt-project"></a>

## Publish a server-rendered app

Check [who can open your Space](/share) before publishing private material. Run [`sf publish`](/cli/reference/publish#sf-publish-dir) from the directory that contains your Nuxt project's `package.json`.

```bash
sf publish
```

Spacefast detects the `nuxt` dependency and runs your `build` script, or `nuxt build` if you have none. Leave the output directory on automatic. Spacefast serves assets from `.output/public` and packages the Nitro server in `.output/server` as a [Worker](/functions). Keep your API handlers in `server/api/`. To build remotely from the same source, run `sf publish --remote`.

If you're moving from another host, clear any `NITRO_PRESET` or `SERVER_PRESET` build variable that forces its server format. Spacefast selects Nitro's `cloudflare-module` preset. If Nitro reports `cloudflare-module-legacy`, set `compatibilityDate` in `nuxt.config.ts` to `"2024-09-19"` or later.

## Generate a static site

Set the `build` script in `package.json` to `nuxt generate`, then run `sf publish` from the project root. Spacefast publishes the prerendered pages and assets from `.output/public`. Server routes can supply data during generation, but they won't run when visitors open the site.

If you already ran `nuxt generate`, you can upload just the generated files.

```bash
sf publish ./.output/public --prebuilt
```

If the generated site uses client-side routes, check for `200.html` in the output before setting [SPA fallback](/redirects#spa-fallback) to `"/200.html"`.

## Build first and publish later

Uploading `.output/public` alone leaves out the Nitro server and any [project configuration](/config-file) outside that directory. Run `sf build` at the project root to package your configuration, assets, and any server code together. Then publish the archive.

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

## Check the result

Open a nested route at the returned address and reload it. On a server build, also request a known API route and check its response. If the assets load but the route is missing, check the [build settings](/build-settings) for a static build command or a custom output directory. You can run [`sf build --dry-run`](/cli/reference/build#sf-build-dir) to inspect the detected settings locally.
