---
title: What Spacefast adds to a page
description: Identify a banner, review tool or tracker.
sidebar:
  label: Page additions
  order: 8
---

A published page can combine your own HTML with features supplied by Spacefast. The Space Bar gives authorized people access to tools on the page. Other additions can include comments, visitor measurement, a consent notice, a Remix button and custom code.

Use the [built-in review controls](/live-review) to point out a change. If the panel needs to sit inside your app, [connect your own interface](/collaboration).

## Check the effective settings

From a linked project, run this read-only command.

```bash
sf additions --json
```

The command reads Space settings without selecting a version. Check `injection` for the general switch, then look at `code`, `comments`, `stats`, `bar`, `remix` and `referral`. Each entry shows its value, where the decision came from and whether a policy locks it.

To include the file settings for a particular preview, use [getSpaceAdditions](/api/reference/spaces/getspaceadditions). Replace the IDs with the Space and version IDs from your publish receipt.

```http
GET /v1/spaces/{spaceId}/additions?versionId={versionId}
```

The result has no separate consent setting. Check **Privacy Banner**, Tag Manager and the scripts on the page to identify a consent prompt.

| Symptom | Check first |
| --- | --- |
| A reviewer sees no comment controls | Verify the version, the reviewer’s role and whether comments are enabled on previews or live pages. |
| A visitor sees a second consent notice | Compare the Space’s consent settings with the app’s own scripts and [Tag Manager](/tag-manager). |
| A page has no visitor measurements | Check [Spacefast Stats](/stats), page additions, consent and browser blocking. |
| A Remix button seems to be missing | Check [source availability and button visibility](/remix) separately. |

[Trace a duplicate banner](/guides/consent-check) before changing any site-wide setting.
