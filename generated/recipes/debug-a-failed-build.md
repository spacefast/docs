---
title: "Debug a failed build"
description: "Use ranked diagnostics and real logs to find why a publish failed or stalled, fix it, and re-verify."
seo:
  canonical: "https://spacefast.com/docs/recipes/debug-a-failed-build/"
---

Use ranked diagnostics and real logs to find why a publish failed or stalled, fix it, and re-verify.

**Use when:** Use when a build, finalize, activation, or live serving step fails or stalls.

## Workflow

1. Call show_space_deployments with top-level space set to the affected Space. Read the failed version, build state, stable error code, and diagnostics.
2. If more detail is required, call the relevant read operation for only the required build logs or version data.
3. Apply the smallest fix supported by the evidence. Run the real build.
4. Call `publish` once with the fixed output.
5. For an authenticated `publish`, set a unique `requestId` before the first call. Reuse it only with the same input after an uncertain response.
6. If `publish.result.status` is `publishing`, call `operation_status`. Pass `publish.result.job.poll.url` as `url` when present; otherwise pass `publish.result.job.poll.operationId` as `operationId`. Send one polling field.
7. Call `operation_status` again only while `operation_status.result.done` is false, waiting `operation_status.result.retryAfter` seconds between calls. Continue only when `operation_status.result.status` is `succeeded`. Report `failed` or `canceled` and stop.

## Verify

- If `publish.result.receipt.claim` is present, the Space is unclaimed and expires unless the user claims it. Send the user `publish.result.shareBlurb` word for word, then stop. Use the completed publish receipt as verification. Do not open a Space App or try to open the private Space until the user claims it.
- If `publish.result.receipt.claim` is absent, open the deployments App for `publish.result.receipt.space.id`. Confirm that the new version is current and ready.
- If `publish.result.receipt.claim` is absent, open the affected live path. Verify that the concrete failure does not occur.

**MCP helpers:** `show_space_deployments`, `resume_execution`, `publish`, `operation_status`. Call other API operations as their named MCP tools.
**Docs:** [Troubleshooting](https://spacefast.com/docs/troubleshooting)
