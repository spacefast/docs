---
title: Move from another platform
description: Move a website to Spacefast from Netlify, Vercel, Cloudflare Pages, GitHub Pages, Glitch, Val Town, or here.now, or import any live website from its address
---

Most projects move with one publish. Spacefast builds the same source, reads the config files other platforms leave in a repository, and flags what it cannot convert. Pick the platform you are leaving.

**[Netlify](/guides/migrate-from/netlify)**

`netlify.toml` build settings, redirects, and headers carry across.

**[Vercel](/guides/migrate-from/vercel)**

`vercel.json` build settings, redirects, headers, and crons carry across.

**[Cloudflare Pages](/guides/migrate-from/cloudflare-pages)**

`_redirects`, `_headers`, and `wrangler.toml` build settings carry across.

**[GitHub Pages](/guides/migrate-from/github-pages)**

Connect the repository. Jekyll and other generators are detected.

**[Glitch](/guides/migrate-from/glitch)**

Publish a downloaded Glitch folder; rewrite Node routes as Workers.

**[Val Town](/guides/migrate-from/val-town)**

Move HTTP and scheduled vals before Val Town shuts down.

**[here.now](/guides/migrate-from/here-now)**

Publish the same folder from the same agent.

**[Any live website](/guides/migrate#copy-a-public-website-from-your-browser)**

No source to bring, as on Wix or Squarespace? Paste the address at spacefast.com/migrate, or run `sf migrate site <url>`.

## What every move has in common

1. **Publish it.** Hand Spacefast the source and let it build, so it reads your old platform's config file, or publish the built output. Set environment variables on the Space before the first build. See [Frameworks and builds](/guides/frameworks).
2. **Check what was flagged.** Platform features Spacefast cannot convert are flagged at publish. Move them to a supported equivalent, or pass `--allow-unsupported-platform-features` to publish without them.
3. **Choose who can open it.** A team's new Spaces start private unless the team changed its default. Make the Space public or create a share link with [Spacefast Share](/share). For a public site, open the Live URL signed out and test the homepage and a deep link.
4. **Point your domain.** Add the domain to the Space and add the DNS records it asks for. Delete the address records that point at your old platform, because a leftover record blocks verification. Spacefast issues the certificate once DNS points at it. Once the certificate is active, repeat both checks on your custom domain. See [Custom domains](/domains).
