---
title: Move from Netlify
description: Bring Netlify build settings, redirects, and headers.
slug: guides/migrate-from/netlify
sidebar:
  order: 7
  label: Netlify
---

Spacefast reads `netlify.toml` and any optional `_redirects` and `_headers` files you already have, so a static or prerendered Netlify website usually moves with one publish.

**Check which Netlify settings carry over.**

> Read netlify.toml and the build output in this project. Compare what Spacefast would import from the source with what it would find in the output folder. Trace one redirect and one response header. Identify any functions that need a Worker or framework route. Give me the test plan before changing files or publishing.

## Move the website

1. **Create the Space**

    In the project directory, create an empty Space. Later publishes from this directory update it.

    ```bash
    sf spaces create --slug my-space
    sf share set --space my-space --level private
    ```

2. **Bring the environment variables**

    Export the project's variables from Netlify as a dotenv file, then import it before the first build so the build can read them.

    ```bash
    sf env import .env --from netlify --space my-space
    ```

    A line with an empty value fails the import, and empty values aren't supported. Remove the line, or give the variable a real value. See [Environment variables](/environment-variables).

3. **Publish the project**

    Run `sf publish --space my-space` in the project and let Spacefast build it. `netlify.toml` is read when Spacefast builds, so a folder you built yourself carries over only the `_redirects` and `_headers` files inside it.

    ```bash
    sf publish --space my-space
    ```

    To build on every push instead, connect the repository with [Publish from Git](/git).

4. **Check what was flagged**

    Anything Spacefast cannot convert is flagged at publish. Move it to a supported equivalent, or pass `--allow-unsupported-platform-features` to publish without it.

5. **Check visitor access**

    For a public site, [set access to Public](/share#make-a-space-public), then open the homepage and a deep link while signed out. For a private site, first confirm neither address shows the page while signed out. Then open a [viewer link](/share#create-a-share-link) that covers both paths and confirm they load.

6. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Delete the address records that point at Netlify, because a leftover record blocks verification. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains).

    Once the certificate is active, repeat both checks on your custom domain.

## What carries over

| From Netlify | On Spacefast |
| --- | --- |
| `netlify.toml` build command and publish directory | Read after framework detection, and they override the detected build command and output directory |
| Redirects and headers in `netlify.toml` | Imported automatically during the build |
| `_redirects` and `_headers` files | Supported as optional migration files and applied as routing and header rules |
| Environment variables | Imported from a dotenv export with `sf env import --from netlify` |

For ongoing rules once you have moved, declare redirects, rewrites, and response headers in `spacefast.config.ts` (see [Project configuration](/config-file), [Redirects and rewrites](/redirects), and [Response headers](/headers)):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  redirects: [{ source: "/blog/*", destination: "/articles/:splat", status: 301 }],
});
```

The full rules for build detection are on [Frameworks and builds](/guides/frameworks).

## What does not carry over

- **Netlify Functions and edge functions.** Move request handling to a [Worker](/functions) route or a supported framework's server. Edge functions are flagged at publish.
- **`netlify-cdn-cache-control`** is rejected with `header_cdn_cache_unsupported`. Spacefast manages shared caching. `Cache-Control` still applies to browsers. See [Caching](/caching).
- **The `.netlify` folder** is dropped at publish, along with `node_modules` and `.env` files. See [what gets uploaded](/publish#what-gets-uploaded).
