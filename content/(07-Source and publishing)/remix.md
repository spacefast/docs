---
title: Remix, duplicate or transfer
description: Copy files, reuse source or change owners.
sidebar:
  label: Remix or transfer
  order: 2
---

If you want an independent copy, decide whether you need the source or just the files people receive. If a client should take over the project, transfer the existing Space.

| Goal | Use | What changes |
| --- | --- | --- |
| Start from an example | [Remix or import source](/guides/start-from-code) | A new project begins with a snapshot of the selected source. |
| Copy a published result | `sf spaces duplicate` | A new Space receives the version’s files. App records and original development source may be absent. |
| Keep publishing new commits | [Git publishing](/git) | A connected repository supplies future builds. |
| Let a client own the running project | [Transfer ownership](/space-transfers) | The Space continues serving. Ownership and credentials change when the transfer completes. |

## Three decisions before sharing

1. Decide who can open the [published pages](/share). A public page alone gives no right to remix its source.
2. Review the [source](/source) before enabling remixes. Include the main branch and any known draft commits that could be reached. Keep credentials and private documents out of the repository.
3. Choose whether to show the Remix button. Hiding the button leaves the source availability setting unchanged.

In the linked project, read the current setting with `sf source availability`. For a reviewer who only needs to leave feedback, [share a preview](/guides/client-review).
