---
title: Frameworks and builds
description: Choose a static or server build.
sidebar:
  order: 1
  label: Compare frameworks
---

Bring an existing [Next.js](/guides/recipes/next), [Astro](/guides/recipes/astro), or [Nuxt](/guides/recipes/nuxt) project to Spacefast. You can run the framework on its own. Choose a build based on what happens when someone opens a page.

| What visitors need | What to publish |
| --- | --- |
| Read an article or filter a schedule in the browser | Publish the static output folder. Browser code can still call an external API. |
| See their own schedule based on a cookie, submit a Next.js Server Action, or call a Nuxt API route | Publish the project root so Spacefast can package the framework server and assets together. |
| [Sign in](/guides/static-and-spacepress) or [book a workshop](/guides/next-managed) using managed features | Keep your frontend. Add the features you need and publish the combined project from its root. Spacefast manages SpacePress for the app. |

In a [workspace](/guides/recipes/workspaces), choose the app directory before checking the build. A version can run one [Worker](/functions). If the framework server uses it, add JavaScript endpoints in the framework.

**Find out what your site needs when a visitor opens it.**

> Inspect my project for server routes, cookies and forms that need a server. Run `sf publish --target preview --dry-run --json` in the project root. Compare the detected build with what the routes need. Recommend a static upload or a framework build and name a route that would reveal a wrong choice. Leave the project unchanged.

## Check the plan and preview

From the project root, inspect the build without uploading anything.

```bash
sf publish --target preview --dry-run --json
```

Check `workingDirectory`, `frameworkPreset`, and `buildCommand` under `data.plan`. If `data.runtimeDetection` is `after_build`, Spacefast will identify the server from the finished build. A framework match alone can't tell you whether the server will run.

Check [who can open the Space](/share) before publishing private material. Run `sf publish --target preview` to build a [preview](/channels). Open a nested URL in a fresh tab, reload it, and check a stylesheet and an image. If a route reads a cookie, try it with and without that cookie. A prerendered homepage can work even when a server route is missing.

## Try a working project

Run the project from its own directory. Each README includes a local check. The paired examples show which behavior you gain by sending the backend with the frontend.

| Framework | Serve files | Add a server |
| --- | --- | --- |
| Next.js | [Read essays without JavaScript](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/nextjs-static) | [Remember a visitor with a cookie](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/nextjs) or [record a vote in the database](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/nextjs-with-spacepress) |
| Astro | [Generate a field guide](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/astro) or [import public WordPress posts at build time](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/astro-with-wordpress) | [Update the schedule from a collection](https://github.com/spacefast/examples/tree/30e08015971d4a8948fdc17d68cd5a344f9e2726/astro-with-spacepress) without rebuilding |

For the combined projects, run `sf build` from the directory containing `sp/`. Uploading only the static output leaves out the server actions. If the content already lives in another Space, [query it from Astro](/guides/astro-content) at build time or on each request.

## Remote builds vs. prebuilt uploads

**Upload a static build.** If your machine or CI already builds the site, send the generated folder. Only files inside that folder go into the upload. A server entry or project configuration outside the folder stays behind.

```bash
npm run build
sf publish ./dist --prebuilt --target preview
```

**Build from source remotely.** Spacefast installs dependencies, runs the build in a sandbox, and publishes the output as a version. You can also [connect a Git repository](/git) for builds on push.

```bash
sf publish --remote --target preview
```

For a local build, run `sf publish --target preview` from the project root. If there is nothing to build, the CLI publishes the directory as it is.

`--prebuilt` publishes a built directory or archive without installing dependencies or running a build. `--build` forces build mode for directories. Without `--prebuilt`, archives go through remote detection.

## Which directory to publish

Spacefast uses these defaults when building from source. For a prebuilt static site, pass your actual output directory to `sf publish` with `--prebuilt`. For a server build, keep the full project or publish the archive from `sf build`.

| Framework | Detected by | Default build command | Output directory |
| --- | --- | --- | --- |
| `vinext` | `vinext` dependency, unless the build script runs `next build`. If `next` is also installed, the build script must run `vinext build`, `vinext deploy`, or `vinext export` | `vinext build` | `dist/client` |
| [Next.js, server-rendered](/guides/recipes/next) | `next` or `nextra` dependency on a supported release | `next build` | Publish from the project root |
| [Next.js, static export](/guides/recipes/next#output-directory) | Next.js configured with `output: "export"` | `next build` | `out` by default |
| TanStack Start | `@tanstack/react-start` dependency | package script | `dist/client` |
| [Nuxt](/guides/recipes/nuxt) | `nuxt` dependency | `nuxt build` for server rendering on a Worker. A `nuxt generate` build script publishes static files | Publish from the project root for the server, or `.output/public` for a static site |
| [Astro](/guides/recipes/astro) | `astro` dependency or `astro.config.*` | `astro build` | `dist` for static files. Use the [adapter](/guides/recipes/astro#server-and-hybrid-rendering) and project root for on-demand routes |
| VitePress | `vitepress` dependency | `vitepress build docs` | `docs/.vitepress/dist` |
| [SvelteKit](/guides/recipes/sveltekit) | `@sveltejs/kit` dependency | package script | `build` |
| SolidStart | `@solidjs/start` dependency | `vinxi build` | `.output/public` |
| Qwik | `@builder.io/qwik-city` dependency | package script | `dist` |
| Gatsby | `gatsby` dependency | package script | `public` |
| Remix | `@remix-run/dev` dependency | package script | `build/client` |
| [Docusaurus](/guides/recipes/docusaurus) | `@docusaurus/core` dependency | package script | `build` |
| RedwoodJS | `@redwoodjs/core` dependency or `redwood.toml` | `redwood build web` | `web/dist` |
| Angular | `@angular/cli` dependency or `angular.json` | `ng build` | `dist` |
| Ember | `ember-cli` dependency or `ember-cli-build.js` | `ember build` | `dist` |
| Gridsome | `gridsome` dependency or `gridsome.config.js` | `gridsome build` | `dist` |
| Hexo | `hexo` dependency | `hexo generate` | `public` |
| [Vite](/guides/recipes/vite) | `vite` dependency or `vite.config.*` | `vite build` | `dist` |
| Zola | `config.toml` plus a `templates` directory | `zola build` | `public` |
| [Hugo](/guides/recipes/hugo) | `hugo.toml` or `config.toml` | `hugo` | `public` |
| Jekyll | `_config.yml`, `_config.yaml`, or `_config.toml` | `bundle exec jekyll build --config <detected config>` | `_site`, or `destination` from the config |
| MkDocs | `mkdocs.yml` or `mkdocs.yaml` | `mkdocs build` | `site` |
| Sphinx | `conf.py` | `sphinx-build -M html . _build` | `_build/html` |
| Middleman | `config.rb` plus a `source` directory | `bundle exec middleman build` | `build` |

Where the table says "package script", the build command comes from your `package.json` `build` script.

### How detection picks a row

1. The first row whose dependency appears in `dependencies` or `devDependencies`, with all its required files present. A dependency match wins outright.
2. Only if no dependency matched, the first row whose config file is present.
3. Otherwise nothing is detected, and the output directory falls back to `dist` if a `dist` directory exists.

Spacefast reads `vercel.json`, `netlify.toml`, or `wrangler.toml` **after** framework detection and overrides the detected root directory, install command, build command, and output directory. Vercel's `framework` field also overrides the detected framework. Spacefast imports redirects, rewrites, headers, and crons from those files automatically during the build.

Keep ongoing rules in [`spacefast.config.ts`](/config-file). Spacefast also reads `_redirects` and `_headers` during migration. Review anything Spacefast cannot convert, such as Vercel functions or Netlify edge functions. Pass `--allow-unsupported-platform-features` only if you can publish without those features. If you are moving a project from one of those platforms, see [Move from another platform](/guides/migrate-from).

### Install commands

Spacefast chooses an install command from the lockfile.

| Lockfile | Install command |
| --- | --- |
| `bun.lock` or `bun.lockb` | `bun install --frozen-lockfile` |
| `pnpm-lock.yaml` | `corepack enable && pnpm install --frozen-lockfile` |
| `yarn.lock` | `corepack enable && yarn install --immutable` with a `--frozen-lockfile` fallback |
| `package-lock.json` or a shrinkwrap | `npm ci` |
| A `package.json` with no lockfile | `npm install` |
| No `package.json` | Nothing |

For Jekyll, Spacefast also runs `bundle install` if a `Gemfile` is present. Otherwise it runs `gem install jekyll`.

There is no Node.js version field. Set `NODE_OPTIONS` as a build variable if you need to change the heap.

## Overriding the detected settings

Set build overrides in `spacefast.config.ts` (or `sf.jsonc`), pass them as CLI flags, or configure them on a connected repository. Every field is optional, and an empty field means "decide from the framework".

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  build: {
    rootDirectory: "apps/web",
    installCommand: "pnpm install",
    buildCommand: "pnpm build",
    outputDirectory: "dist",
  },
});
```

| Setting | CLI flag | What it does |
| --- | --- | --- |
| `rootDirectory` | `--root-directory` | Subdirectory holding the app |
| `installDirectory` | `--install-directory` | Subdirectory to install from, for a workspace root |
| `installCommand` | `--install-command` | Replaces the lockfile-derived command |
| `buildCommand` | `--build-command` | Replaces the detected build command |
| `outputDirectory` | `--output-directory` | Directory to publish, relative to the app root |
| `ignoredBuildCommand` | `--ignored-build-command` | Skips the build when it exits `0` |
| `allowUnsupportedPlatformFeatures` | `--allow-unsupported-platform-features` | Publishes despite unconvertible imported config |
| `timeoutSeconds` | Not exposed on the CLI | 60 to 7,200 seconds, default 900 |

`--skip-install` and `--skip-build` cut the corresponding step out entirely.

For a connected repository, you can configure the same fields in the dashboard.

1. Open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds).
2. Open **Build settings**.
3. Fill in **Root directory**, **Install command**, **Build command**, and **Output directory**.

Each placeholder reads **Auto**, and the note under them says **Leave a field empty and the builder decides from the detected framework.** **Detect build settings** runs detection against your repo and offers ranked candidates with an **Apply** button.

## Variables during a build

Space variables override external customer variables, which override team variables. Within one variable, a branch-specific value beats a target value, which beats the base value.

```bash
sf env set API_URL https://api.example.com --space docs
sf env set API_URL --preview-value https://staging.api.example.com --space docs
sf env set API_URL --branch-value release=https://api.example.com --space docs
printf %s "$TOKEN" | sf env set BUILD_TOKEN --value-from-stdin --space docs
```

`--value-from-stdin` keeps a secret out of your shell history. New values are write-only by default, and `--no-secret` makes one readable.

Spacefast redacts secrets from build logs. Every non-empty resolved value becomes a redaction string, along with its base64 and URI-encoded forms, so a value that gets encoded mid-build still comes out masked. On the build record, Spacefast stores only the variable's name, a hash of its value, whether it is secret, and which scope it came from — never the value.

For builds that target no channel, such as platform previews, Spacefast sets these variables unless you define them yourself.

| Variable | Value |
| --- | --- |
| `PUBLIC_PREVIEW` | `true` |
| `SPACEFAST_BUILD_TARGET` | `preview` or `production` |

## Build states

| State | Meaning |
| --- | --- |
| `waiting_for_source` | The build exists, the source archive has not arrived |
| `uploading_source` | The source archive is uploading |
| `queued` | Waiting for a runner |
| `running` | Installing and building |
| `succeeded` | Done, with a version produced or an identical one reused |
| `failed` | The build stopped on an error |
| `canceled` | You stopped it |
| `skipped` | The runner decided not to run it at all |

Spacefast can skip a push that leaves the app and its [workspace build inputs](/guides/recipes/workspaces) unchanged. It can also skip a build superseded by a newer push on the same branch.

A build whose output is byte-identical to the live version succeeds without minting a version. It records the version it reused, and the dashboard shows **No changes. Reused v12.**

## Reading logs

**CLI**

```bash
sf builds list --space docs
sf builds logs bld_7c3e0a19d84b42f0916d5ac8b7e21f34 --follow
```

`--follow` streams until the build reaches a terminal state.

**Dashboard**

[**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) lists runs newest first under **Runs**. Open one for the log pane, which says **Streaming while the build runs.** while it is live. The meta strip carries **Source**, **Commit**, **Started**, **Duration**, **Artifact**, and either **Will become** or **Produced**. **Cancel** and **Retry build** are in the header.

**API**

```bash
curl -N https://api.spacefast.com/v1/builds/bld_7c3e.../events \
  -H "Accept: text/event-stream" \
  -H "Authorization: Bearer sfa_xxxxxxxxxxxxxxxxxxxxxxxx"
```

[`listBuildEvents`](/api/reference/builds/listbuildevents) streams `build.log` and `build` events over server-sent events, and resumes from `Last-Event-ID`. Without the `Accept` header it returns a page of log lines instead. [`listBuildLogs`](/api/reference/builds/listbuildlogs) is the plain paginated read.

---

Logs cap at 500 entries and 512 KiB per build. Past that limit, Spacefast drops the oldest entries.

## Timeouts and retries

| What | Value |
| --- | --- |
| Build timeout | 900 seconds by default, 60 to 7,200 |
| Per-phase timeout | 180 seconds |
| Build output archive | 512 MiB by default |

Spacefast doesn't retry your build commands. If a run crashes, the build fails instead of running your commands again. Spacefast queues a build again only after an infrastructure failure before the build starts, at most twice.

Retrying is explicit and creates a **new** build, linked back to the original and reusing its exact input and settings snapshot.

```bash
sf builds retry bld_7c3e0a19d84b42f0916d5ac8b7e21f34
```

In the dashboard, choose **Retry build**. If the build is still running, the API returns `build_retry_requires_terminal_state`. Cancel it first with `sf builds cancel` or **Cancel**.

## Adapter packages

These packages handle routing or describe a framework’s build output. You can upload plain static files without installing an adapter. Server builds have framework-specific requirements.

### `@spacefast/astro`

```js astro.config.mjs
import { defineConfig } from "astro/config";
import spacefastAstro from "@spacefast/astro";

export default defineConfig({
  integrations: [spacefastAstro()],
});
```

It merges inline `redirects` and `headers` options with any optional `_redirects` and `_headers` files in your project root, public directory, and any `publishDir` you name. It compiles the result and applies it in `astro dev`, so local behavior matches production, then writes the merged files into the build output. A routing error fails the build, because `failOnRoutingError` defaults to `true`. Requires Astro 6 or newer.

For server-rendered Astro there is a second integration at `@spacefast/astro/adapter`, `spacefastAstroAdapter()`, which records route facts and emits the server entry. Sharp runs at build time only.

### `@spacefast/vite-plugin`

```ts vite.config.ts
import { defineConfig } from "vite";
import spacefast from "@spacefast/vite-plugin";

export default defineConfig({
  plugins: [spacefast()],
});
```

Same routing conventions as the Astro integration, plus a check that the build can be published. `mode` defaults to `static`, and a static build with no `.html` file anywhere in the output fails rather than deploying a blank Space. `mode: "spa"` writes an `/index.html` fallback for `/*` instead. Spacefast refuses a `build.ssr` config unless you pass `allowSsrBuild`. Requires Vite 6 or newer. TanStack Start has its own entry point at `@spacefast/vite-plugin/tanstack-start`.

### `@spacefast/next-adapter`

Wired for you. When `sf publish` runs `next build` on Next 16.4.5 and later 16.4 releases, it points Next at the bundled adapter through `NEXT_ADAPTER_PATH`, so there is nothing to add to `next.config`. The adapter opts the build into immutable static assets and writes down what Next produced for the classifier to read.

Server-rendered builds also work on Next 15.5.29 and later 15.5 releases without the adapter, matching the releases OpenNext 1.20.17 supports. Older releases have known security vulnerabilities, so Spacefast refuses to build them. See the [Next.js recipe](/guides/recipes/next) for the full table and static export fallback.

## Next steps

Start with the [plain HTML recipe](/guides/recipes/html) for an exported page. If a build fails, use [Troubleshooting](/troubleshooting) and [`sf builds logs`](/cli/reference/builds#sf-builds-logs-build) to inspect the failure.
