---
title: Production checklist
description: Test access, delivery, recovery, and costs before launch.
sidebar:
  order: 8
  label: Launch checklist
---

Start with the task that brings someone to your site. For a workshop, can a new visitor find the next date, check the time and get directions on a phone?

## Try the site as a visitor

1. Follow the links in the menu and footer. Check that the contact details are meant to be public and that the privacy link works.
2. If you take inquiries, [test the contact form](/guides/contact-form) with an address you control. Try an invalid address first. Submit a clearly labeled test and check the saved message, destination inbox and reply address separately.
3. Before you announce the site, open the live address signed out, without a reviewer link. Check that public pages open and private pages stay protected. Check the schedule again. [Space DB](/database#how-a-space-gets-a-database) keeps live records separate from preview data.

Spacefast manages [HTTPS and delivery](/infrastructure) and [automatic failover](/infrastructure/automated-failover). Use the checks below for the features your site uses.

## Custom domain and HTTPS

- If the domain already serves a website or email, [check what needs to keep working](/guides/domain-move) before changing DNS.
- [Attach the domain](/domains). Check [DNS records](/domains/dns) and [TLS certificates](/domains/tls-certificates) with [`sf domains check`](/cli/reference/domains#sf-domains-check-domain) and [`sf domains diagnostics`](/cli/reference/domains#sf-domains-diagnostics-domain) (`sf domains diagnostics example.com --space my-space`).
- Confirm your primary hostname (`example.com` vs `www.example.com`) so the secondary hostname redirects cleanly with `308`.

## Channels and promotion

- Run [`sf check`](/cli/reference/check#sf-check-dir), then [`sf publish --target preview`](/cli/reference/publish#sf-publish-dir). [Publishing a preview](/publish) leaves `live` unchanged. Open the version URL and [test the routes](/guides/route-checks).
- For a frontend that calls an external service, [check which backend the browser will contact](/environment-variables#check-the-backend-url-in-a-browser-build) before promotion.
- If you deploy from Git, verify the connected production branch and pull request preview settings in [Publish from Git](/git).
- Use [`sf promote`](/cli/reference/promote#sf-promote-version) to move [`live`](/channels#promote-a-version) to the `ready` version you tested.

## Rollback plan

- Before promotion, record the current live version ID in [Versions](/versions). [Rehearse a rollback](/guides/release-recovery) with [`sf rollback <version-id>`](/cli/reference/rollback#sf-rollback-version) on a separate test Space.
- Rolling back code leaves database writes in place. Check that both versions can use the new [schema](/schema-changes).

## Budgets and plan limits

- Set team or Space usage budgets with [`sf budget set`](/cli/reference/budget#sf-budget-set-amount) so you receive alerts before hitting spend ceilings. See [Usage](/usage) and [Billing](/billing).
- Verify your Space stays within plan ceilings for compute workers, disk, file sizes, crons, redirects, and header rules on [Limits](/limits).

## Access and indexing

- Run [`sf share show`](/cli/reference/share#sf-share-show-space) (`sf share show --space my-space`) to verify general access (`private` vs `public`), search-engine indexing, and whether Comments are limited to previews or live. See [Share and access](/share).
- If you publish articles, [check what a reader can discover](/search-and-feeds#check-what-a-reader-can-discover) in search, feeds and sitemaps. Try a draft as well as a published post.
- Revoke any temporary review links or test passwords before launch. If your Space uses SSO, verify the identity connection and external grants on [SSO and external identity](/sso).
- On Enterprise teams, audit public reach in [**Security Review**](https://my.spacefast.com/?to=/:team/external-access) on [Security and trust](/security).

## Headers, redirects, and caching

- Configure redirects, rewrites, and response headers in [`spacefast.config.ts`](/config-file) and inspect local rules with [`sf routing inspect`](/cli/reference/routing#sf-routing-inspect) before promoting. See [Redirects and rewrites](/redirects) and [Headers](/headers).
- Add security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Content-Security-Policy`) without overriding platform-managed transport headers. See [HTTP and security headers](/headers#security-cors-and-caching-headers).
- [Verify the public response and cache policy](/guides/route-checks#find-a-slow-or-stale-asset) after promotion. A private preview can return `private, no-store` even when the public page is cacheable. See [Caching](/caching) and [Performance and optimization](/performance).

## Stats and tags

- Confirm **Settings → Stats** (and [**Stats**](https://my.spacefast.com/?to=/:team/:space/stats), if your team has browser stats) reports traffic after launch. See [Stats](/stats).
- When shipping analytics or marketing scripts through [Tag Manager](/tag-manager), validate the revision and test it with [`sf tags debug`](/cli/reference/tags#sf-tags-debug) before releasing to `production`.
- [Test an analytics tag](/guides/campaign) with consent denied and granted. Record the previous revision before releasing a change.

## Logs and audit trail

- Verify access to origin logs ([`sf logs`](/cli/reference/logs#sf-logs-target-kind)), edge logs (`sf logs edge`), and runtime logs (`sf logs runtime --follow`). See [Logs](/logs) and [Edge request logs](/logs#edge-request-logs).
- Confirm your team's log and activity retention windows match your incident-response requirements on [Activity and audit logs](/activity).

## Backups and exports

- Locate [your data backups](/exports) and confirm the [MySQL backup schedule](/exports#database-backups-and-exports). [Rehearse a recovery](/guides/recover-data) before a major data change.
- Keep a clean recovery path for source code via Git or [`sf source archive`](/cli/reference/source#sf-source-archive).
