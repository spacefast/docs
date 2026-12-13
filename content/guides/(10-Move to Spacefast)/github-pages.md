---
title: Move from GitHub Pages
description: Build a GitHub Pages or Jekyll repository.
slug: guides/migrate-from/github-pages
sidebar:
  order: 4
  label: GitHub Pages
---

Connect the repository and Spacefast builds it on every push to the production branch. Jekyll is detected from its config file, and other generators are detected the same way.

**Check what will change at the new address.**

> Inspect this GitHub Pages repository. Identify the generator, build root and output folder Spacefast should use. Find links or images that assume a repository prefix. In a local copy, test the home page and one nested page at the site root. Show me broken paths before connecting Git or changing DNS.

## Move the website

1. **Create the Space and connect the repository**

    In the dashboard:

    1. Create a new Space, or open an existing one.
    2. Open the Space's [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) page.
    3. Click **Connect GitHub**.
    4. Pick the repository.

    If it is missing from the list, **Add repositories** takes you to GitHub to grant the Spacefast app access to it.

    From the CLI, create the Space, then connect it:

    ```bash
    sf spaces create --slug my-space
    sf git connect --space my-space --provider github --repository owner/repo --production-branch main --build-now
    ```

    Pushes to the production branch publish. See [Publish from Git](/git) for every flag.

2. **Let it build**

    Spacefast detects Jekyll from `_config.yml`, `_config.yaml`, or `_config.toml`, builds the project, and publishes `_site`, or the `destination` your config names. A project website built with `baseurl: /repo` links its assets under `/repo/`, but a Space serves from the root, so set `baseurl: ""` and set `url` to the new address. Commit a `Gemfile` that lists the `jekyll` gem, because the build command runs through `bundle exec`.

3. **Choose who can open it**

    A team's new Spaces start private unless the team changed its default. Make the Space public, or share it with a link, in [Spacefast Share](/share).

4. **Point your domain**

    Add the domain to the Space and add the DNS records it asks for. Delete the address records that point at GitHub Pages, because a leftover record blocks verification. Spacefast issues the certificate once DNS points at it. See [Custom domains](/domains).

## What carries over

| From GitHub Pages | On Spacefast |
| --- | --- |
| The repository | Stays on GitHub. Spacefast builds from its webhooks |
| A Jekyll project with a `Gemfile` | Detected from its config file and built with `bundle exec jekyll build` |
| Hugo, Astro, MkDocs, and other generators | Detected from their dependency or config file. See [Frameworks and builds](/guides/frameworks) |
| Pages served from a folder such as `/docs` | Set **Output directory**, or **Root directory** for a generator, under **Build settings** |

## Additional Spacefast capabilities

- **Previews.** Pushes to other branches and pull requests build previews with their own alias, alongside the production branch.
- **Overrides.** Set `build` options in `spacefast.config.ts` (see [Project configuration](/config-file)), or set **Root directory**, **Install command**, **Build command**, or **Output directory** under **Build settings**.
- **Logs.** Every run is listed under **Runs** on the [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) page, with its log.

To publish from GitHub Actions instead of a connected repository, see [Publish from CI](/ci).
