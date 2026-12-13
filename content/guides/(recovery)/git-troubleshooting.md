---
title: Find out why a Git push never went live
description: Trace a commit through delivery, build, and promotion.
sidebar:
  order: 4
  label: Find a missing Git build
---

Start with the commit you expected to see. In GitHub, copy its commit ID and check the repository and branch. Keep these details open while you inspect the Space.

**Trace the commit without triggering another build.**

> Find the commit I expected on this Space. Follow it from the repository event through the build, output directory, ready version and live channel history. Identify the first step that differs from what I expected. If the right version is live, compare the affected path on both addresses. Report what you found without rebuilding or promoting.

## Did the push reach Spacefast?

For a connected GitHub repository, open [**Builds**](https://my.spacefast.com/?to=/:team/:space/builds) and expand **Repository events**. Find the delivery for your push.

| What you see | Next check |
| --- | --- |
| No matching delivery | Check the connected repository and the GitHub App installation's access to it. A local commit still needs a push. |
| `received` or `processing` | Check again after processing finishes. |
| `ignored` | Check [which branch publishes what](/git#which-branch-publishes-what). A paused branch still records deliveries. A branch deletion queues no build. |
| `failed` | Inspect the delivery details. Keep its ID if you [contact support](/feedback). |
| `processed` | Follow the queued build for your commit, if any. |

If you pushed to the [Spacefast remote](/git), check that Git accepted the push. Go straight to **Builds → Runs**.

## Did the build produce the intended files?

Open the run whose **Commit** matches your change. **Diagnostics** and the build log show failures. **Pipeline** shows the settings that run used, even if you have since changed them.

A successful build can publish the wrong folder. For example, if the website lives in `apps/site`, check whether the build ran there or at the repository root. Compare its output directory with your [framework's output](/guides/frameworks).

## Is the version live?

Run these read-only commands with your Space slug and commit ID.

```bash
sf versions list --space my-space --commit YOUR_COMMIT_ID
sf channels list --space my-space
sf channels history live --space my-space
```

Compare the version ID with the current version on `live`.

- **Preview branch.** Open its [branch address](/urls#branch-preview-urls). Follow your usual release process to bring the change to the production branch.
- **Production branch with manual publishing.** The version can be ready and waiting. Review it under **Versions** before you [make it live](/versions#promote-and-roll-back).
- **Another release followed yours.** Check the channel history before acting. Promoting an older version can undo a later release.

If the IDs match, compare the fixed version URL with the live address at the same path. Check the [served files](/versions#compare-what-you-uploaded-with-what-is-served), [redirects](/redirects), and [cache settings](/caching) before rebuilding.
