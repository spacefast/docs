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
| `spacepress.config.ts` | Some starters put the app schema and seed settings here. Use either this file or the inline `app` block in `spacefast.config.ts`. Check [which settings your CLI supports](/config-file) before moving them. |
| `sp/app/` | Pages, layouts, and HTTP routes. For example, `sp/app/account/page.tsx` handles the account page. |
| `sp/` | Application code, including collections, tables, queries, and actions. |
| `functions/` | Worker endpoints. For example, `functions/api/time.mjs` handles `/api/time`. |
| `.spacefast/space.json` | Links the project to a Space. Keep local credentials and `.spacefast/state.json` private. |

Start with [a template](/guides/starters) or [add an account page to existing HTML](/guides/static-and-spacepress).

## Check what will run

```bash
sf check
sf dev --dry-run
sf dev
```

`sf check` validates the project offline. Fix the first reported file or route conflict and run the check again. The dry run shows which local services the CLI plans to start. Open the address printed by `sf dev`.

- Static sites use the local Pages preview. A supported framework runs its own development server.
- SpacePress uses local WordPress with SQLite. The local environment needs Node.js and `npx`. The CLI keeps the site outside your project.
- A SpacePress route marked `"use worker"` needs a hosted preview. In a mixed project with those routes, `sf dev` starts the frontend or Functions without local WordPress.

Keep local server values in [`.env.server`](/environment-variables). A browser script can expose any value included in its build.

## Inspect the publish plan

In another terminal, run this from the same directory.

```bash
sf publish --target preview --dry-run --json
```

Check the target, file list, and detected build settings in the output. Expect a static entry for your files, a SpacePress entry for the app, and a Worker entry for any Worker routes. A dry run uploads nothing.

When the plan matches the project, [publish a preview](/channels) and check the version URL. Test sign-in and forms there. SpacePress previews have isolated databases. A [Worker can call an app query](/guides/worker-actions) to read the same preview data.
