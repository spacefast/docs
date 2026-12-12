---
title: Keep a review link working across revisions
description: Share a branch and troubleshoot private links.
sidebar:
  order: 5
  label: Troubleshoot review access
---

A designer needs the latest pricing draft each morning. The client needs to approve a specific price. Give the designer a branch link and send the client a [link pinned to a version](/guides/client-review).

## Follow a preview branch

Use a private test Space with [Git previews](/git) enabled. Create a non-production branch named `proposal` and push a draft with a `/pricing` page. Wait for the branch build to succeed. Pick a visible phrase you can change, such as **Autumn rates**.

Replace `my-space` with your Space slug. This link opens the whole branch for seven days. Anyone with the link can view it. If the branch contains other clients' work, [restrict the paths first](/guides/proof-gallery).

```bash
sf share link create --space my-space --name "Pricing draft" \
  --target branch:proposal --landing /pricing --role viewer --expires 7d
```

1. Open the link in a private window. Confirm the page says **Autumn rates**.
2. Change the heading to **Winter rates** on `proposal`. Push the commit and check its build under **Versions**.
3. Open the original link in a fresh private window. It should show **Winter rates**. Check that the live site hasn't changed.
4. For final approval, [share that version](/guides/client-review) and record its ID. Later branch pushes won't change the approved version.

## Limit a contractor to the pricing section

Use a separate test account with no team membership or other grants. Test with your own address before inviting a contractor. Keep the price list under `/pricing` and its required files under `/pricing-assets`. Replace the example email with the intended address. This command sends an invitation.

```bash
sf share people invite reviewer@example.com --space my-space \
  --target branch:proposal --role viewer --scope /pricing --scope /pricing-assets
```

[Grants add together](/share#sharing-uses-grants). A contractor who already has the whole-branch link can still use it. Review other invites, public paths, passwords, and shared links before relying on these scopes.

## Test what the reviewer sees

Use the invited account in its own browser profile. An owner can open pages a reviewer cannot.

| Symptom | Check |
| --- | --- |
| The link shows the old draft | Match the target branch or version with the latest successful build. A pinned link should stay on its original version. |
| The visitor sees a sign-in page | Check the invitation address, target, expiry, and landing path in [Share](/share). Open the invitation in the same profile. |
| The page loads without its images | Inspect the failed file's path in the browser's Network panel. Move the asset under an allowed path or grant access to its directory after checking what else it contains. |
| A sibling page opens too | Test a known private page such as `/contracts`. Check other grants and the browser's existing sessions. |

Before sharing a private URL, check what someone can see without the invitation. In [Customization](/customization), set **Title** and **Social image** under **Search & sharing** to material you can show publicly. Check the display name and logo under **Theme**. Compare **Visitor sees** with the bare URL in a signed-out window. Keep client names and draft prices out of both previews.
