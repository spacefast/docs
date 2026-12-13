---
title: Project structure and local development
description: See what the CLI detects and test changes before publishing.
sidebar:
  order: 1
  label: Local development
---

Run the Spacefast CLI in the project root. For a plain HTML folder, that's the directory containing `index.html`. For an app, start beside its configuration. Publishing only the frontend output can leave out your server code.

## Find the files that matter

| File or directory | Purpose |
| --- | --- |
| `index.html`, CSS, images | A plain website can start here without a config file. |
| `spacefast.config.ts` | [Project settings](/config-file) such as redirects, headers, and scheduled requests. Existing `sf.jsonc` projects can keep the JSON format. |
| `spacepress.config.ts` | Some starters put app and seed settings here. Declare collections and tables in `sp/schema.ts`. Use either this file or the inline `app` block in `spacefast.config.ts`. Check [which settings your CLI supports](/config-file) before moving them. |
| `sp/app/` | Pages, layouts, and HTTP routes. For example, `sp/app/account/page.tsx` handles the account page. |
| `sp/` | Application code, including collections, tables, queries, and actions. |
| `functions/` | Worker endpoints. For example, `functions/api/time.mjs` handles `/api/time`. |
| `.spacefast/space.json` | Links the project to a Space. Keep local credentials and `.spacefast/state.json` private. |

Start with [a template](/guides/starters) or [add an account page to existing HTML](/guides/static-and-spacepress).

## Check what will run

If a route starts with `"use worker";`, [check the Worker build](#check-a-worker-build) before trying the development server.

```bash
sf check
sf dev --dry-run
sf dev
```

`sf check` validates the project offline. Fix the first reported file or route conflict and run the check again. The dry run shows which local services the CLI plans to start. Open the address printed by `sf dev`.

- Static sites use the local Pages preview. A supported framework runs its own development server.
- SpacePress uses local WordPress with SQLite. The local environment needs Node.js and `npx`. The CLI keeps the site outside your project.
- With a separate `functions/` handler and no `"use worker"` routes, `sf dev` can start both the Worker and local WordPress. Check the services listed by `sf dev --dry-run`.

Keep local server values in [`.env.server`](/environment-variables). A browser script can expose any value included in its build.

## Check a Worker build

For an app route marked `"use worker";`, run `sf check` and then `sf build`. The build writes `sp/_generated/worker.d.ts` with the action names, inputs and results for `env.SPACE`. Run the build again after changing the schema or actions. Neither `sf check` nor a publish dry run writes that file. A project with only `functions/` handlers gets no such file.

In CLI 0.17.0, local WordPress can’t serve these app routes. For a standalone app, even `sf dev --dry-run` stops with `spacepress_dev_worker_unsupported`. In a mixed project the CLI can start the frontend or `functions/` without WordPress. [Test the route on a preview](/guides/worker-actions#verify-the-results).

## Inspect the publish plan

In another terminal, run this from the same directory.

```bash
sf publish --target preview --dry-run --json
```

Check the target, file list, and detected build settings in the output. Expect a static entry for your files, a SpacePress entry for the app, and a Worker entry for any Worker routes. A dry run uploads nothing.

When the plan matches the project, [publish a preview](/channels) and check the version URL. Test sign-in and forms there. SpacePress previews have isolated databases. A [Worker can call an app query](/guides/worker-actions) to read the same preview data.
