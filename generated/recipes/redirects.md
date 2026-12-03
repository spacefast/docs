---
title: "Ship redirects with a version"
description: "Add redirect rules to the publish artifact so routing changes are versioned and roll back with the content."
seo:
  canonical: "https://spacefast.com/docs/recipes/redirects/"
---

Add redirect rules to the publish artifact so routing changes are versioned and roll back with the content.

**Use when:** Use for moved pages, canonical host paths, and intentional permanent or temporary redirects.

## Workflow

1. Inspect existing routing rules, then add the smallest non-conflicting rules to `_redirects` at the publish root.
2. Choose a temporary or permanent status deliberately. Preserve required path and query behavior.
3. Avoid redirect loops and rules that hide real assets.
4. Call `publish` once. Include the redirect file and related content in the same immutable version.
5. For an authenticated `publish`, set a unique `requestId` before the first call. Reuse it only with the same input after an uncertain response.
6. If `publish.result.status` is `publishing`, call `operation_status`. Pass `publish.result.job.poll.url` as `url` when present; otherwise pass `publish.result.job.poll.operationId` as `operationId`. Send one polling field.
7. Call `operation_status` again only while `operation_status.result.done` is false, waiting `operation_status.result.retryAfter` seconds between calls. Continue only when `operation_status.result.status` is `succeeded`. Report `failed` or `canceled` and stop.

## Verify

- If `publish.result.receipt.claim` is present, the Space is unclaimed and expires unless the user claims it. Send the user `publish.result.shareBlurb` word for word, then stop. Use the completed publish receipt as verification. Do not open a Space App or try to open the private Space until the user claims it.
- If `publish.result.receipt.claim` is absent, open the deployments App for `publish.result.receipt.space.id`. Confirm that the new version is current and ready.
- If `publish.result.receipt.claim` is absent, request representative old and new paths and confirm the exact status and Location header.
- If `publish.result.receipt.claim` is absent, verify the final target serves successfully and unrelated assets are not redirected.

**MCP helpers:** `publish`, `operation_status`, `show_space_deployments`. Call other API operations as their named MCP tools.
**Docs:** [Redirects](https://spacefast.com/docs/redirects)
