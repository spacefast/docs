---
title: Docusaurus
description: Build and move a Docusaurus documentation site to Spacefast with sf publish
slug: guides/recipes/docusaurus
sidebar:
  order: 7
---

Spacefast detects Docusaurus from the `@docusaurus/core` dependency, runs your `package.json` `build` script, and publishes `build`.

## Move or configure a Docusaurus project

1. **Check `url` and `baseUrl`** in `docusaurus.config.ts` (or `.js`) so links resolve at the root of your Space:

```ts docusaurus.config.ts
const config = {
  url: "https://my-docs.space.fast",
  baseUrl: "/",
};
```

2. **Move redirects or headers** from `vercel.json`, `netlify.toml`, or `@docusaurus/plugin-client-redirects` into `spacefast.config.ts` (see [Redirects and rewrites](/redirects)).
3. **Build and publish:**

```bash
sf build
sf publish .spacefast/build-output.tgz --prebuilt
```

Or let Spacefast build remotely from source:

```bash
sf publish --remote
```

Running `sf build` packages `spacefast.config.ts` with the built site; publishing `./build --prebuilt` alone uploads static files without config. New Spaces use your team's default access setting (private unless changed): confirm that setting before publishing private material, open the returned access link to verify docs pages and search, then adjust access in [Spacefast Share](/share) and repeat on your custom domain once HTTPS is active. See [Frameworks and builds](/guides/frameworks) for build overrides and variables.
