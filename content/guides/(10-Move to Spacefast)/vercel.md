---
title: Move from Vercel
description: Carry over Vercel settings and check which functions need changes.
slug: guides/migrate-from/vercel
sidebar:
  order: 9
  label: Vercel
---

Spacefast reads `vercel.json`, converts its routing rules and crons, and runs supported Next.js versions with their server. Vercel functions are the part that needs moving by hand.

**Keep the framework and check the server routes.**

> Inspect this Vercel project for a move to Spacefast. Check the framework version and whether it needs a server. Distinguish built-in framework routes from Vercel functions we need to port. Compare redirects, headers and cron timing. Show me how to test a server-rendered page and a deep link before publishing.

## Move the project

1. **Create the Space**

    In the project directory, create an empty Space. Later publishes from this directory update it.

    ```bash
    sf spaces create --slug my-app
    sf share set --space my-app --level private
    ```

2. **Bring the environment variables**

    Export the project's variables from Vercel as a dotenv file, then import it before the first build so the build can read them.

    ```bash
    sf env import .env --from vercel --space my-app
    ```

    A line with an empty value fails the import, and empty values aren't supported. Remove the line, or give the variable a real value. See [Environment variables](/environment-variables).

3. **Publish the project**

    Run `sf publish --space my-app` in the project and let Spacefast build it. `vercel.json` is read when Spacefast builds.

    ```bash
    sf publish --space my-app
    ```

    To build on every push instead, connect the repository with [Publish from Git](/git).

4. **Check what was flagged**

    Anything Spacefast cannot convert, such as Vercel functions, is flagged at publish. Move it to a supported equivalent, or pass `--allow-unsupported-platform-features` to publish without it.

5. **Check visitor access**

    For a public site, [set access to Public](/share#make-a-space-public), then open the homepage and a deep link while signed out. For a private site, first confirm neither address shows the page while signed out. Then open a [viewer link](/share#create-a-share-link) that covers both paths and confirm they load.

6. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Delete the address records that point at Vercel, because a leftover record blocks verification. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains).

    Once the certificate is active, repeat both checks on your custom domain.

## What carries over

| From Vercel | On Spacefast |
| --- | --- |
| `vercel.json` root directory, install command, build command, and output directory | Read after framework detection, and they override what detection set |
| The `framework` field in `vercel.json` | Overrides the detected framework |
| Redirects, rewrites, and headers in `vercel.json` | Imported automatically during the build |
| Crons in `vercel.json` | Imported automatically as Spacefast crons |
| Environment variables | Imported from a dotenv export with `sf env import --from vercel` |

Once the project is running on Spacefast, move any ongoing build, routing, header, or cron settings into `spacefast.config.ts` so they live in one typed config file (see [Project configuration](/config-file), [Redirects and rewrites](/redirects), and [Response headers](/headers)):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  redirects: [{ source: "/old", destination: "/new", status: 301 }],
  crons: [{ path: "/api/digest", schedule: "daily" }],
});
```

## Crons

A Spacefast cron is a scheduled `GET` against a path on your own Space, like a Vercel cron. The schedule is where they differ:

- A five-field crontab schedule is an **advanced** cron. Advanced crons come with Boost. For now every crontab runs at its closest simple schedule, which may not match the times it names, until advanced scheduling is enabled. See [Crons](/crons#allowance-by-plan).
- Your plan sets how many crons each Space runs, and for now a Space can declare at most 8.

[Crons](/crons) has the schedule grammar and the allowance by plan.

## Next.js

| Next.js | What runs |
| --- | --- |
| 16.4.5 and later 16.4 releases | Server-rendered builds, through the adapter `sf publish` wires in for you |
| 15.5.29 and later 15.5 releases | Server-rendered builds |

Older releases have known security vulnerabilities, so they are refused before anything builds, with the version to upgrade to (matching OpenNext 1.20.17). The [Next.js recipe](/guides/recipes/next) has the details and the static export fallback.

## What does not carry over

- **Vercel functions** are flagged at publish. Move request handling to a [Worker](/functions) route. If the framework already runs in the Space’s Worker, add the handler to the framework’s routes.
- **The `.vercel` folder** is dropped at publish, along with `node_modules` and `.env` files. See [what gets uploaded](/publish#what-gets-uploaded).
