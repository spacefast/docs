---
title: Next.js
description: Choose a server build or static export, add managed data, and test a Next.js preview.
slug: guides/recipes/next
sidebar:
  order: 3
---

Keep your existing Next.js project. Spacefast detects its `next` dependency. Projects with `nextra` use the Nextra preset with the same build and output settings.

## Choose what runs on the server

| What does the page do? | What to publish |
| --- | --- |
| Shows a schedule that changes with each build | A [static export](#output-directory). Next runs Server Components at build time. |
| Filters the schedule in the browser | A static export with a [Client Component](https://nextjs.org/docs/app/getting-started/server-and-client-components). |
| Reads a visitor's cookies, handles a form POST in Next or uses a Next Server Action | A [server build](#publish) from the project root. |
| Lets editors update a workshop or students reserve a place | Publish the project root to include [managed content and data](#add-managed-content-and-data) alongside Next. |

## Add managed content and data

For a new project with an editable collection, start with the Next.js template.

```bash
sf init field-school --template next
cd field-school
```

With CLI 0.17.0, remove the generated `build` property from `spacefast.config.ts`. Keep the rest of the config. The explicit build command disables automatic OpenNext packaging. Pin a supported Next.js release and install the TypeScript dependencies the starter needs.

```bash
npm install --save-prefix="~" next@~16.4.5
npm install --save-dev typescript@^5.9.3 @types/node@22 @types/react@19 @types/react-dom@19
sf dev --dry-run --json
```

If the starter already pins Next.js to the 16.4 line and includes those development dependencies, run `npm install` and `sf dev --dry-run --json` instead.

Look for `next` and `spacepress` under `data.services`. Run `sf dev` to start both. Open the Next URL and edit `app/page.tsx` to change the homepage.

Spacefast manages the app backend using SpacePress. The starter defines a Notes [collection](/collections) in `spacepress.config.ts`. Add [tables](/tables) and [server actions](/actions) under `sp/`. During local development, Next server code can use `process.env.WORDPRESS_REST_URL` to reach the local REST API. Keep that local URL out of the browser bundle.

Give each path one owner. If the Next server build already produces a [Worker](/functions), put JavaScript endpoints in [Next Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers), such as `app/api/status/route.ts`. A version can run one Worker. Adding a separate `"use worker"` route under `sp/` in this case fails validation.

## Build command

Spacefast runs `next build` by default. On Next 16.4.5 and later 16.4 releases, the CLI sets `NEXT_ADAPTER_PATH` to load the bundled `@spacefast/next-adapter`. No `next.config` changes are needed for the adapter. It enables immutable static assets and records the build output in `.spacefast/next-build.json`.

## Supported Next versions

| Next.js | Server-rendered build | `output: "export"` |
| --- | --- | --- |
| 16.4.5 and later 16.4 releases | Yes, through the bundled adapter | Yes |
| 15.5.29 and later 15.5 releases | Yes | Yes |

Spacefast supports the same stable releases as OpenNext 1.20.17. The minimum versions follow Next.js [security advisories](https://github.com/vercel/next.js/security/advisories). Automatic builds exclude canary and other prerelease versions.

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

Open the preview and reload a page directly. If you have dynamic routes, try a path returned by `generateStaticParams()`. This upload contains only the exported files. Use the project workflow below if you also need a server or app backend.

## Publish

For a server build or a project with managed data, run this from the project root. Spacefast packages the server entry and static assets automatically.

```bash
sf publish --target preview
```

Open the version URL. If a route reads the visitor's session, try it signed in and signed out. If the app calls another service, [check the backend URL in the browser bundle](/environment-variables#check-the-backend-url-in-a-browser-build). Then [promote the tested version](/channels) when it's ready.

For a direct publish, run `sf publish`. Add redirects, headers, crons or custom build settings in [`spacefast.config.ts`](/config-file).

## Publish receipt

```text
Published: https://quiet-harbor.space.fast

  Live URL      https://quiet-harbor.space.fast
  Version URL   https://quiet-harbor--v3.space.fast
  Version       v3 (ready)
  Files         212
```

## Unsupported Next.js versions and wrapper pitfalls

A version outside the table fails with [`next_version_unsupported`](/errors/next_version_unsupported) before anything builds and exits with code 2:

```text
next_version_unsupported
```

For an older release, the error names the version to upgrade to. Install a supported release and publish again. If the project can run entirely as [exported files](#output-directory), you can build those files yourself and publish the prebuilt directory.

One related failure mode on Next 16.4: if a custom build command runs `next build` in a way that loses the environment the CLI set, the adapter never runs. The publish then stops with `build_failed`, saying `.spacefast/next-build.json` was not written. Let the CLI invoke the build, or pass its environment through your wrapper.

See [Frameworks and builds](/guides/frameworks) for full detection rules and build overrides.
