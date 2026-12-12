---
title: Hugo
description: Build and move a Hugo site to Spacefast with sf publish
slug: guides/recipes/hugo
sidebar:
  order: 8
---

Spacefast detects Hugo from `hugo.toml` or `config.toml`, runs `hugo`, and publishes `public`.

## Move or configure a Hugo project

1. **Set `baseURL`** in `hugo.toml` (or pass `--baseURL` when building):

```toml hugo.toml
baseURL = "https://my-site.space.fast/"
```

2. **Ensure themes are present:** if your site uses a Git submodule theme, initialize it before building (`git submodule update --init --recursive`), or vendor the theme files in `themes/`.
3. **Move redirects or headers** from `netlify.toml` or `vercel.json` into `spacefast.config.ts` (see [Redirects and rewrites](/redirects)).
4. **Build and publish:**

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Or let Spacefast build remotely from source:

```bash
sf publish --remote
```

Running `sf build` packages `spacefast.config.ts` with the built site; publishing `./public --prebuilt` alone uploads static files without config. New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link to verify pages and asset paths, then adjust access in [Spacefast Share](/share) and repeat on your custom domain once HTTPS is active. See [Frameworks and builds](/guides/frameworks) for build overrides and variables.
