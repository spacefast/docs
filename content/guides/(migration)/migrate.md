---
title: Migrate an app or site
description: Move an app from source or copy the public pages of a site you own.
sidebar:
  order: 1
  label: Move an app or site
---

Keep your current site available while you test the new one. Use a new Space for the copy. If your project is already linked to a live Space, [publish a preview](/channels#preview-before-going-live) to test changes there.

**Map the parts of your site that need to keep working.**

> Plan a move to Spacefast using the source or public site I provide. Keep the existing framework if the source is available. List the pages we can move and the services behind sign-in, bookings and forms. Include a test for an old newsletter link with a campaign parameter. Stop before copying the site, publishing or changing DNS.

## Choose your migration path

| What you have | First step |
| --- | --- |
| A public website you own, but no source files | [Copy the public pages as static files](#what-the-site-capture-includes) in your [browser](#copy-a-public-website-from-your-browser) or with [`sf migrate site`](#copy-a-public-website-from-the-cli). Accounts, orders and server code stay with the original service. |
| Framework repository (Astro, Next.js, Vite, SvelteKit, Nuxt, Docusaurus, Hugo) | Follow the framework guide ([Astro](/guides/recipes/astro), [Next.js](/guides/recipes/next), [Vite](/guides/recipes/vite), [SvelteKit](/guides/recipes/sveltekit), [Nuxt](/guides/recipes/nuxt), [Docusaurus](/guides/recipes/docusaurus), [Hugo](/guides/recipes/hugo)) and run `sf publish` |
| Multi-app workspace (pnpm, Turborepo, Bun, npm workspaces) | Follow [Multi-app workspaces](/guides/recipes/workspaces) with `--root-directory` and `--install-directory` |
| Another platform (Vercel, Netlify, Cloudflare Pages, GitHub Pages, Glitch, Val Town, here.now) | Follow [Move from another platform](/guides/migrate-from) |
| WordPress with an editor you want to keep | [Build a static frontend from public posts](/guides/wordpress) |
| Plain HTML that needs app sign-in | [Add sign-in beside your static files](/guides/static-and-spacepress) |
| `content.managed` project | [Preview the source conversion](#move-a-legacy-spacefast-app-to-spacepress-sf-migrate-app) in a local copy. |
| No CLI (HTTP request only) | Upload directly via [`POST /v1/publish`](#publish-with-a-single-http-request) |

## Map the links and services you need

List the addresses in your sitemap, newsletters and printed materials. Keep each path where you can. For a changed path, [test the redirect with the original query string](/guides/route-checks). For each form, sign-in or checkout, record which service will handle it after the move.

| Old link | What to check on the new site |
| --- | --- |
| `/classes/night?utm_source=newsletter` | The visitor reaches `/workshops/night/` with the campaign parameter intact. |
| `/contact` | A [test message](/guides/contact-form) reaches the intended inbox and replies go to the sender. |
| A workshop's booking button | The link opens the correct workshop in the booking service. Use its test mode before trying a reservation. |

Use the original links again after [moving the domain](/guides/domain-move). Keep a private export of records you need from the old service.

## Copy a public website from your browser

Open [spacefast.com/migrate](https://spacefast.com/migrate/), paste the address, and select **Migrate**. If you belong to more than one team, pick the one that receives the copy.

The page shows each step and counts pages as they're copied. A small website takes about a minute. A website with hundreds of pages can take most of an hour. Reloading the tab picks the progress back up, but a new tab starts empty.

Keep the tab open until it finishes. Signed in, the copy keeps going if you close it, and the new Space shows up in your [dashboard](https://my.spacefast.com). Signed out, the tab holds your only claim link, so if you close it you can't claim the copy.

When it finishes, the page links to the copy and says how many pages it copied. Check it before you move anything. See [What the site capture includes](#what-the-site-capture-includes).

## Copy a public website from the CLI

[`sf migrate site`](/cli/reference/migrate#sf-migrate-site-url) (shorthand: [`sf migrate`](/cli/reference/migrate#sf-migrate-url)) runs the same capture from a terminal. It doesn't read your current directory.

```bash
sf migrate site https://example.com
```

The CLI starts a capture build, follows it until the copy is published, and prints the result. A capture takes a while. The build can run for up to 75 minutes, and the CLI waits 15 minutes by default. To wait for the whole capture, raise the timeout:

```bash
sf migrate site https://example.com --wait-timeout 4500
```

```text
sf migrate site URL [--team <value>] [--name <value>] [--idempotency-key <value>]
  [--wait | --no-wait] [--wait-timeout <seconds>] [--show-secret]
```

### Arguments

| Argument | What it is |
| --- | --- |
| `URL` | The public `https://` address of the website to copy. Required |

### Flags

| Flag | Default | What it does |
| --- | --- | --- |
| `--team=<value>` | default team | Team that receives the new Space. Requires a login or `--token` |
| `--name=<value>` | source hostname | Title of the new Space |
| `--idempotency-key=<value>` | new key | Recover an earlier attempt. See [Recover an attempt](#recover-an-attempt) |
| `--wait` / `--no-wait` | `--wait` | Wait until the copy is published before returning |
| `--wait-timeout=<seconds>` | `900` | Seconds to wait for the capture and the publish. Minimum 1 |
| `--show-secret` | off | Print the **Open** and **Claim** links in JSON or non-interactive output |

The global flags (`--api-url`, `--profile`, `--token`, `-y`, `--json`) also apply. See [`sf migrate`](/cli/reference/migrate#sf-migrate-url) and [the CLI overview](/cli).

## Copy a public website with an agent

Use [`createPublish`](/api/reference/publishing/createpublish) with `body.sourceUrl`. Replace `team_example` with your team ID and `https://example.com/` with your public site. This creates a new Space. Check the [team's default access](/share) first.

```json
{
  "name": "createPublish",
  "arguments": {
    "body": {
      "teamId": "team_example",
      "sourceUrl": "https://example.com/"
    }
  }
}
```

[Hosted MCP](/agents/mcp-server#choose-a-connection), including `sf mcp proxy`, and OAuth connections require a domain your team registered through Spacefast or a [Spacefast DNS zone](/domains/dns#nameservers-and-propagation) with verified ownership. Otherwise the API returns `403 source_url_domain_unverified`. On-Device MCP with an API key can copy a public site you own before you move DNS.

Follow `links.status` in the build receipt until the copy finishes. Check [the result](#read-the-result) before sharing the new address.

## Move a legacy Spacefast app to SpacePress (`sf migrate app`)

Start in a copy of the project with `content.managed` in `sf.jsonc`. The converter runs locally and checks that the generated app compiles before writing files. Use a lowercase slug such as `field-school` for the project name.

The converter creates a starter [collection](/collections) called `posts` with a title and body. Save a separate copy of the old settings and entries. You’ll need to recreate custom fields and move the records yourself.

```bash
sf migrate app --from content.managed --dry-run
```

Review the proposed files. Pass `--dir <path>` to choose the output directory. Review conflicts before using `--force` to overwrite existing files.

```bash
sf migrate app --from content.managed
sf check
```

If `sf check` reports that it ignored `content`, compare the old settings with the new collection. Once you’ve accounted for the settings, remove the obsolete block from the working copy and run `sf check` again. Check the linked Space and [publish a preview](/channels). Use a sample post to test editing and display before moving any real records.

## Publish with a single HTTP request

If you cannot install `sf`, upload static files or an archive in one `POST` to [`/v1/publish`](/api/reference/publishing/createpublish) (full machine contract at `https://spacefast.com/publish-spec.json`):

```bash
# Single or multiple files as multipart/form-data
curl -sS -X POST https://api.spacefast.com/v1/publish \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -F "files=@index.html"
```

```bash
# Entire site as a ZIP archive (application/zip, application/x-tar, or application/gzip)
curl -sS -X POST https://api.spacefast.com/v1/publish \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/zip" \
  --data-binary @site.zip
```

Omit the `Authorization` header to publish an unclaimed anonymous Space and receive a `claim` link and `sfc_` Space key. New team Spaces use the team's default access setting (private unless changed): confirm that setting before publishing private material, open the access link in the response, or adjust access with [Spacefast Share](/share).

For declared multi-file manifests (`Content-Type: application/json`), send file paths and byte sizes (`{ "files": [{ "path": "index.html", "size": 28 }] }`, not inline file contents), upload each file to its returned signed upload target, and call [`finalizeSpaceVersion`](/api/reference/versions/finalizespaceversion).

## Allowed source URLs

The URL must:

- use `https://`
- have no user name, password, or `#fragment`
- resolve to a public address, not `localhost` or a private or loopback IP address
- not be a Spacefast hostname
- be at most 2,048 characters long

## What the site capture includes

The capture renders the website as portable HTML and publishes those files as a static Space. If the capture produces no HTML file, the build fails.

For example, copying a WordPress, Wix or Squarespace site saves public pages and their assets. Your domain, accounts, stored data and server code stay with the original services. A booking button can still point to its original provider. A form that posted to the old server needs a working destination. Check [each link and service](#map-the-links-and-services-you-need), including search, comments and sign-in.

A large website can finish with only part of its pages copied. The result still publishes, and it says how many pages were copied out of how many it found. Links to pages that weren't copied still point at the old website, so they break once you move your domain. Open the copy and check the pages you need before you switch.

Without a login, the copy publishes as an anonymous Space and gets the anonymous limits:

| Limit | Value |
| --- | --- |
| Files | 1,000 |
| Size of one file | 50 MB |
| Total size | 100 MB |

If the copy is larger, the build fails with the matching code. To lift these limits, sign in and run `sf migrate` again. The copy then publishes to your team under its plan's limits. See [Limits](/limits).

## Read the result

Progress goes to stderr. The result goes to stdout:

```text
Space          spc_0123456789abcdef
Build          bld_0123456789abcdef (succeeded)
Status         https://api.spacefast.com/v1/builds/bld_0123456789abcdef/receipt
Replay key     5f0c6a1e-8a51-4c3b-9d1e-2a7f4b6c8d90
Open           https://swift-otter-4821.space.fast/...
Capture        {"state":"preview_ready",...}
```

| Line | What it is |
| --- | --- |
| `Space` | The new Space ID |
| `Build` | The capture build ID and its status |
| `Status` | The URL that reports the build receipt |
| `Replay key` | The idempotency key for this attempt |
| `Open` | A link that opens the copy, or `Pending publication` |
| `Claim` | The claim link. Anonymous copies only |
| `Capture` | Capture progress and quality evidence |

Team Spaces inherit the team's default access. Check [sharing settings](/share) before sending the address to anyone. Treat **Open** and **Claim** links as private. An unmeasured visual comparison in `Capture` is not a passing comparison. Open the copy and check it yourself.

With `--json`, `data` is the build receipt plus `idempotencyKey`. The receipt carries `space`, `build`, `next`, `links`, and, when they exist, `version`, `access`, `claim`, and `diagnostics`. JSON and non-interactive output replace the access link, the claim link, and `access.token` with `[REDACTED]`. Pass `--show-secret` to print them. The space key in `claim.key` is always masked.

## Recover an attempt

Each run of `sf migrate` starts a new migration. To continue an earlier attempt instead, repeat it with the key from `Replay key`:

```bash
sf migrate https://example.com --idempotency-key 5f0c6a1e-8a51-4c3b-9d1e-2a7f4b6c8d90
```

Use the same URL, `--team`, `--name`, and credential as the first run. The CLI keeps each attempt under `~/.spacefast/migrations/`, and a repeat with matching inputs resumes it without a new capture. When a run fails after the request starts, the error prints the repeat command.

To return at once and check later, pass `--no-wait`. The receipt has the build ID. Follow it with [`sf builds logs`](/cli/reference/builds#sf-builds-logs-build), or repeat the run with the key.

## Claim and attach a custom domain

1. To keep an anonymous copy, open the **Claim** link and pick a team. An unclaimed copy stops serving after {{anonymous-ttlSeconds}}. See [Expiry and recovery window](/agents/anonymous-and-claim#expiry-and-recovery-window).
2. To edit the copy after you claim it, download it with `sf spaces download --space` and the ID from the `Space` line. Change the files, then publish them with `sf publish --space` and the same ID.
3. Complete the [launch checklist](/production-checklist). When the copy works, [move your domain without interrupting email](/guides/domain-move).

## Errors

| Code | Exit | When |
| --- | --- | --- |
| `validation_error` | 2 | The URL is not `https://`, carries credentials or a fragment, or does not parse. Raised before the request |
| `auth_required` | 10 | `--team` without a login or `--token` |
| `not_found` | 20 | No team matches `--team` |
| `invalid_publish_payload` | 2 | The API refused the URL, for example a Spacefast hostname or `localhost` |
| `egress_target_denied` | 2 | The hostname resolves to a private, loopback, or other blocked address |
| `egress_target_unresolvable` | 2 | The hostname does not resolve |
| `build_failed` | 1 | The capture did not publish. The build's diagnostic has `details.captureCode`. Read it with `sf builds inspect <build> --json` |
| `manifest_too_many_files` | 1 | The copy has more files than the limit |
| `version_file_too_large` | 1 | One file in the copy is over the limit |
| `version_total_bytes_exceeded` | 1 | The copy is over the total size limit |
| `timeout_error` | 50 | `--wait-timeout` ran out before the build finished. Repeat with the key |
| `migration_state_invalid` | 2 | The saved attempt file for this key cannot be read. Repair it, or run without the key to start over |
