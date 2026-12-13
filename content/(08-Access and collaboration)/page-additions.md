---
title: What Spacefast adds to a page
description: Identify a banner, review tool or tracker.
sidebar:
  order: 5
---

A published page can combine your own HTML with features supplied by Spacefast. The Space Bar gives authorized people access to tools on the page. Other additions can include comments, visitor measurement, a consent notice, a Remix button and custom code.

## Check the effective settings

From a linked project, run this read-only command.

```bash
sf additions --json
```

Read the result for the active version. A team policy, project setting, feature requirement or higher-level lock can explain why a control is unavailable. The [Page Additions API](/api/reference/spaces/getspaceadditions) lets an agent inspect the same decision.

| Symptom | Check first |
| --- | --- |
| A reviewer sees no comment controls | Verify the version, the reviewer’s role and whether comments are enabled on previews or live pages. |
| A visitor sees a second consent notice | Compare the Space’s consent settings with the app’s own scripts and [Tag Manager](/tag-manager). |
| A page has no visitor measurements | Check [Spacefast Stats](/stats), page additions, consent and browser blocking. |
| A Remix button seems to be missing | Check [source availability and button visibility](/remix) separately. |

[Trace a duplicate banner](/guides/consent-check) before changing any site-wide setting.
