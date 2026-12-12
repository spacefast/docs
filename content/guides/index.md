---
title: Guides
description: Starters, framework builds, publishing recipes, and platform migration guides for Spacefast
---

Start a new Space from a starter template, wire a full-stack app in one Space, configure a framework build, or move an existing website onto Spacefast.

## Build your first full-stack Space

Use a signed-in [CLI](/cli), a team with SpacePress enabled, and a custom domain you control for the form’s email notifications.

1. Create the project and add the [contact form starter](/guides/starters).

   ```bash
   sf init my-space
   cd my-space
   sf add form
   ```

2. Set the `to` address in `sp/contact.ts` to your inbox. Run `sf check`, then `sf publish` from the project directory.
3. Attach your domain, make it primary, and [verify its DKIM records](/email#set-up-your-sending-domain). Wait until the sending domain is ready.
4. Open `/contact` on your Space. Submit a message you can recognize, such as `First form test`. Check your inbox for the notification.
5. Run `sf db tables` to find the table for `contactMessages`. Use the name it prints in `sf db rows list TABLE` and look for your message. See [Inspect tables and rows](/database#inspect-tables-and-rows).

To let someone else try the form, [create a viewer link](/share).

## Starters

**[Starters and templates](/guides/starters)**

Scaffold a new project with `sf init` or add starter source files for forms, sign-in, and streaming AI routes with `sf add`.

## Frameworks

**[Frameworks and builds](/guides/frameworks)**

See how Spacefast detects frameworks, picks install and build commands, runs builds, and wires adapter packages.

## Recipes

**[SpacePress blog and CMS](/guides/recipes/spacepress-blog)**

Typed collections, Markdown sync, drafts, revisions, RSS/Atom feeds, XML sitemaps, and TSX pages in one Space.

**[SpacePress full-stack app](/guides/recipes/spacepress-app)**

Dedicated MySQL tables, typed server actions, Sign in with Spacefast, progressive forms, and background jobs.

**[Plain HTML](/guides/recipes/html)**

Publish a folder of HTML, CSS, and assets with no build step and no package manager.

**[Vite](/guides/recipes/vite)**

Build a Vite app, publish `dist`, and catch blank builds with `@spacefast/vite-plugin`.

**[Next.js](/guides/recipes/next)**

Build a supported Next.js release with server rendering or publish a prebuilt static export.

**[Astro](/guides/recipes/astro)**

Deploy static or server-rendered Astro, or move an existing Astro project off another platform.

**[SvelteKit](/guides/recipes/sveltekit)**

Swap in `@sveltejs/adapter-static`, configure prerendering or SPA fallback, and publish `build`.

**[Nuxt](/guides/recipes/nuxt)**

Remove platform Nitro presets, run `nuxt generate`, and publish `.output/public`.

**[Docusaurus](/guides/recipes/docusaurus)**

Set `url` and `baseUrl`, run `npm run build`, and publish `build`.

**[Hugo](/guides/recipes/hugo)**

Set `baseURL`, build `public`, and publish with `sf publish`.

**[Multi-app workspaces](/guides/recipes/workspaces)**

Publish apps from pnpm, Turborepo, Bun, or npm workspaces with `--root-directory` and `--install-directory`.

## Migrate

**[Migrate a website or app](/guides/migrate)**

Pick the right mechanical path for a public website, framework repo, multi-app workspace, legacy app, or single HTTP request.

**[Move from another platform](/guides/migrate-from)**

Compare what carries across automatically and pick the guide for your current platform.

**[Move from Vercel](/guides/migrate-from/vercel)**

Carry over `vercel.json` settings, routing rules, crons, and supported Next.js builds.

**[Move from Netlify](/guides/migrate-from/netlify)**

Carry over `netlify.toml` settings, redirects, and headers, then rewrite Netlify Functions.

**[Move from Cloudflare Pages](/guides/migrate-from/cloudflare-pages)**

Carry over `wrangler.toml`, `_redirects`, and `_headers`, then move Pages Functions to `functions/`.

**[Move from GitHub Pages](/guides/migrate-from/github-pages)**

Connect your GitHub repository so Spacefast builds Jekyll and other generators on every push.

**[Move from here.now](/guides/migrate-from/here-now)**

Publish the same folder from the same agent and choose who can open the Space.
