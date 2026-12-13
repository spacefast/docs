---
title: Review a client project before launch
description: Collect comments on a fixed version before launch.
sidebar:
  order: 1
  label: Review a private preview
---

The pricing page is ready for review, but the designer is still editing the next draft. Give the client a link pinned to one version. A branch link follows the next push.

To keep the same link as the draft changes, [share a preview branch](/guides/review-access). That guide also covers broken images and unexpected sign-in screens.

**Prepare a review of one pricing draft.**

> Find the ready version for the pricing draft I selected. Check whether Comments is available and who can already open that version. Draft a seven-day commenter link command pinned to that version with /pricing as the landing page. Explain what else the link would open. Stop before creating or sending a link.

## Prepare a private review

Use the [CLI](/cli) with a claimed Space where you can publish and manage access. [Comments](/comments#before-you-start) requires Go or higher. Personal teams that already had Comments keep access.

1. In **Space settings → General**, turn on **Page Enhancements**.
2. Open **Comments** and check **Where people can comment**. For a new review with no live discussion, choose **Previews only**. If the Space already uses **Everywhere**, leave that setting in place.
3. If you already [reviewed a branch build](/guides/review-access#pin-the-reviewed-build), keep its version ID and [send the review link](#send-the-review-link). Otherwise, publish a [preview](/channels#preview-before-going-live) from the complete project folder. Replace `my-space` with the client's Space slug.

```bash
sf publish --space my-space --target preview --json
```

Open **Versions** and check that the new version is ready and the live version hasn't changed. Find the new version ID in the receipt. It starts with `ver_`.

## Send the review link

Check [Share](/share) for other grants that open this version, including access to all versions. A new link doesn't restrict existing access.

Replace `ver_EXAMPLE` with the version ID. This example lets the client open the whole preview and comment for seven days. The link opens at `/pricing`.

```bash
sf share link create --space my-space --name "Pricing review" \
  --target version:ver_EXAMPLE --landing /pricing \
  --role commenter --expires 7d
```

Test the link in a private window. If the client should see only some pages, [limit the paths](/guides/proof-gallery) before sending it. Anyone with a copy can use the link.

If you’re both online, [point to the price and follow each other down the page](/live-review). Save decisions in a thread so the next reviewer can find them.

**Give the client a concrete task.**

> Check the annual price on the pricing page. Select Comments, select the price, then tell me what it should say. Select Comment to save it.

## Check the revision

1. Open **Comments on This Version** on the version page. Reply to the thread with the change you plan to make.
2. Make the edit and publish another preview. Give the client a link targeting the new version. The first link stays pinned to the earlier draft until it expires or you revoke it.
3. After the client checks the correction, [resolve the original thread](/comments#resolve-and-reopen-a-thread). Preview threads stay with the reviewed version.
4. Match the approved version number to its row in **Versions**. Check for intervening releases before you select **Make live**. Promoting an older version can [roll back later changes](/versions#promote-and-roll-back).

Open the live pricing page and check the amount as a visitor. Revoke the review links when the review ends.
