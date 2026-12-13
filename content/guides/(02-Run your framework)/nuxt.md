---
title: Nuxt
description: Publish a Nuxt server and API routes, or generate a static site.
slug: guides/recipes/nuxt
sidebar:
  order: 5
---

Run Nuxt on its own with a server build for request-time rendering, server middleware, or endpoints in `server/api/`. Choose [static generation](#generate-a-static-site) when every visitor can see the same HTML until the next build.

**Check whether the build keeps your Nuxt API routes.**

> Inspect this Nuxt project for middleware and routes under `server/api`. Compare the build script with the Spacefast preview dry run. If visitors need the server, check that the local build includes Nitro. Show me how to verify the response body and content type of an API route. Leave hosted settings unchanged.

<a id="move-or-configure-a-nuxt-project"></a>

## Publish a server-rendered app

Check [who can open your Space](/share) before publishing private material. From the directory containing your Nuxt project's `package.json`, check the build plan before [publishing a preview](/cli/reference/publish#sf-publish-dir).

```bash
sf publish --target preview --dry-run --json
```

Under `data.plan`, check that `frameworkPreset` is `nuxt`. Spacefast runs your `build` script or falls back to `nuxt build`. Check the script itself for `nuxt generate`, which selects static output. Leave the output directory on automatic.

If you're moving from another host, clear any `NITRO_PRESET` or `SERVER_PRESET` build variable that forces its server format. Spacefast selects the `cloudflare-module` preset for Nitro. If Nitro reports `cloudflare-module-legacy`, set `compatibilityDate` in `nuxt.config.ts` to `"2024-09-19"` or later.

Once the settings match your project, publish the preview.

```bash
sf publish --target preview
```

Spacefast serves assets from `.output/public` and packages the Nitro server in `.output/server` as the version's [Worker](/functions). Keep new JavaScript handlers in Nuxt under `server/api/`. To build remotely from the same source, run `sf publish --remote --target preview`.

## Generate a static site

Set the `build` script in `package.json` to `nuxt generate`, then run `sf publish --target preview` from the project root. Spacefast publishes the prerendered pages and assets from `.output/public`. Server routes can supply data during generation, but they won't run when visitors open the site.

If you already ran `nuxt generate`, you can upload just the generated files.

```bash
sf publish ./.output/public --prebuilt --target preview
```

If the generated site uses client-side routes, check for `200.html` in the output before setting [SPA fallback](/redirects#spa-fallback) to `"/200.html"`.

## Build first and publish later

Uploading `.output/public` alone leaves out the Nitro server and any [project configuration](/config-file) outside that directory. Run `sf build` at the project root to package your configuration, assets, and any server code together. Then publish the archive.

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt --target preview
```

## Check the result

Open a nested route at the returned address and reload it. On a server build, request a known API route. For example, if `server/api/status.get.ts` returns JSON, open `/api/status` and check both the content type and body. A fallback HTML page can also return HTTP 200.

If the assets load but the route is missing, check the [build settings](/build-settings) for a static build command or a custom output directory. You can run [`sf build --dry-run`](/cli/reference/build#sf-build-dir) to inspect the detected settings locally.
