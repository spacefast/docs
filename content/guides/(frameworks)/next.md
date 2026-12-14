---
title: Next.js
description: Publish a Next.js server or static export.
slug: guides/recipes/next
sidebar:
  order: 3
---

Run Next.js on its own or add managed features to the same Space. Keep the project root for request handlers, server rendering, and Server Actions. For a static export, you can publish just the generated files.

**Check that Next.js keeps every route working.**

> Check my Next.js and Spacefast CLI versions. Identify routes that read cookies, run Server Actions or need a request handler. If any route needs a server, keep automatic server packaging. For a static export, check that each dynamic path has an output file. Run the local build and show me one route to test. Leave the site unpublished.

## Choose what runs on the server

| What does the page do? | What to publish |
| --- | --- |
| Shows a schedule that changes with each build | A [static export](#output-directory). Next runs Server Components at build time. |
| Filters the schedule in the browser | A static export with a [Client Component](https://nextjs.org/docs/app/getting-started/server-and-client-components). |
| Reads a visitor's cookies, handles a form POST in Next or uses a Next Server Action | A [server build](#publish) from the project root. |
| Uses Spacefast to let editors update a workshop or students reserve a place | Publish the project root to include [managed content and data](#add-managed-content-and-data) alongside Next. |

## Build command

Spacefast detects the `next` dependency and runs `next build` by default. Projects with `nextra` use the Nextra preset with the same build and output settings.

On supported Next.js 16 releases, the CLI sets `NEXT_ADAPTER_PATH` to load the bundled `@spacefast/next-adapter`. No `next.config` changes are needed for the adapter. It enables immutable static assets and records the build output in `.spacefast/next-build.json`.

## Supported Next versions

Run `sf --version` to check which automatic builds your Spacefast CLI supports. Each supported release can produce a server build or a static export.

| Next.js | CLI 0.17.0 | CLI 0.18.0 |
| --- | --- | --- |
| 16.5.1 and later 16.5 releases | No | Bundled adapter |
| 16.4.5 and later 16.4 releases | Bundled adapter | Bundled adapter |
| 15.5.29 and later 15.5 releases | Supported without the adapter | Supported without the adapter |

Check the [package history](/changelog/packages) for released CLI versions. The minimum versions follow Next.js [security advisories](https://github.com/vercel/next.js/security/advisories). Automatic builds exclude canary and other prerelease versions.

## Output directory

For a static site, set `output` to `"export"` in your existing Next config. Dynamic routes such as `app/workshops/[slug]/page.tsx` need `generateStaticParams()` for every path you publish. Check the [static export limitations](https://nextjs.org/docs/app/guides/static-exports) first.

```js next.config.mjs
export default { output: "export" };
```

Next writes the export to `out/` by default. From the project root, build and preview those files.

```bash
npx next build
sf publish ./out --prebuilt --target preview
```

Open the preview and reload a page directly. If you have dynamic routes, try a path returned by `generateStaticParams()`. This upload includes only the exported files. If the page needs a Server Action, remove `output: "export"` and publish the project root.

## Publish

For a server build, inspect the plan from the directory containing your Next.js project's `package.json`.

```bash
sf publish --target preview --dry-run --json
```

Check the directory and build command under `data.plan`. Leave the output directory on automatic so Spacefast can package the server and assets together. Check [who has access](/share) before publishing private material.

```bash
sf publish --target preview
```

## Publish receipt

Open the **Version URL** from the receipt, for example `https://example--v3.space.fast/`. A preview leaves the **Live URL** unchanged.

1. Reload a prerendered page and check that its styles and images load.
2. Open a route that reads a session cookie. Try it signed in and signed out. If you have a Server Action, submit a test form and check the result after reloading.
3. If the app calls another service, [check the backend URL in the browser bundle](/environment-variables#check-the-backend-url-in-a-browser-build).

[Promote the tested version](/channels) when it's ready. For a direct publish, run `sf publish`. Configure redirects, headers, and crons in [`spacefast.config.ts`](/config-file).

## Add managed content and data

Already have a Next.js project? [Add a workshop booking page](/guides/next-managed) and keep Next.js in charge of the homepage. [Check both compilers](/guides/next-managed#check-both-parts-of-the-project) if your TypeScript settings include every source file. For a new project with an editable collection, start with the combined template.

```bash
sf init field-school --template next
cd field-school
```

If the starter pins a supported Next.js release, includes TypeScript dependencies and leaves the build command on automatic, run `npm install` and `sf dev --dry-run --json`.

For the **CLI 0.17.0 starter**, remove the generated `build` property from `spacefast.config.ts`. Keep the rest of the config. The explicit build command disables automatic OpenNext packaging. Pin a supported Next.js release and install the missing TypeScript dependencies.

```bash
npm install --save-prefix="~" next@~16.4.5
npm install --save-dev typescript@^5.9.3 @types/node@22 @types/react@19 @types/react-dom@19
sf dev --dry-run --json
```

Look for `next` and `spacepress` under `data.services`. Run `sf dev` to start both. Open the Next URL and edit `app/page.tsx` to change the homepage.

Spacefast manages SpacePress for the app. Find the starter’s Notes [collection](/collections) in `sp/schema.ts` or, in older starters, `spacepress.config.ts`. Add [tables](/tables) and [queries and mutations](/actions) under `sp/`. During local development, Next server code can use `process.env.WORDPRESS_REST_URL` to reach the local REST API. Keep that local URL out of the browser bundle.

Give each path one owner. If the Next server build already produces a [Worker](/functions), put JavaScript endpoints in [Next Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers), such as `app/api/status/route.ts`. A version can run one Worker. Adding a separate `"use worker"` route under `sp/` in this case fails validation.

## Unsupported Next.js versions and wrapper pitfalls

A version outside the table fails with [`next_version_unsupported`](/errors/next_version_unsupported) before the build starts. The CLI exits with code 2.

```text
next_version_unsupported
```

For an older release, the error names the version to upgrade to. Install a supported release and publish again. If the project can run entirely as [exported files](#output-directory), you can build those files yourself and publish the prebuilt directory.

If a custom Next.js 16 build command drops `NEXT_ADAPTER_PATH`, the adapter never runs. The publish then stops with `build_failed`, saying `.spacefast/next-build.json` was not written. Let the CLI invoke the build, or pass its environment through your wrapper.

See [Frameworks and builds](/guides/frameworks) for full detection rules and build overrides.
