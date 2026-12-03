---
title: "Publish and verify"
description: "Publish an existing build, confirm the new version is actually live, and return the useful URLs without leaking credentials."
seo:
  canonical: "https://spacefast.com/docs/recipes/agent-publish/"
---

Publish an existing build, confirm the new version is actually live, and return the useful URLs without leaking credentials.

**Use when:** Use when the artifact already exists and the user wants it published or updated.

**On-Device:** With a shell, run `sf publish <build path> --json` in place of the publish steps here. It waits for the version and prints the receipt. Without a shell, On-Device publishes a workspace-relative path on the native Linux `sf` build, or inline files anywhere.

## Workflow

1. Identify the actual publish root or build output. Run the real build first when the source tree is not the artifact.
2. Call `publish` once. Keep anonymous claim credentials in local custody.
3. For an authenticated `publish`, set a unique `requestId` before the first call. Reuse it only with the same input after an uncertain response.
4. If `publish.result.status` is `publishing`, call `operation_status`. Pass `publish.result.job.poll.url` as `url` when present; otherwise pass `publish.result.job.poll.operationId` as `operationId`. Send one polling field.
5. Call `operation_status` again only while `operation_status.result.done` is false, waiting `operation_status.result.retryAfter` seconds between calls. Continue only when `operation_status.result.status` is `succeeded`. Report `failed` or `canceled` and stop.
6. Return the live, access, and version URLs that are present. For an anonymous publish, send the user `publish.result.shareBlurb` word for word: it carries the preview, the claim link, and the deadline.
7. Never print the bare space key on its own, and never ask the user to paste a credential into chat.

## Verify

- If `publish.result.receipt.claim` is present, the Space is unclaimed and expires unless the user claims it. Send the user `publish.result.shareBlurb` word for word, then stop. Use the completed publish receipt as verification. Do not open a Space App or try to open the private Space until the user claims it.
- If `publish.result.receipt.claim` is absent, open the deployments App for `publish.result.receipt.space.id`. Confirm that the intended version is ready and current.
- Report the stable error code and actionable diagnostics when the deployment failed or stalled.
- For a claimed private Space, follow `workflow/publish-receipt` to mint a bounded version preview session with `versions:download` permission. Verify its content and assets before reporting success. Do not recreate a revoked sharing Link.

**MCP helpers:** `publish`, `operation_status`, `show_space_deployments`. Call other API operations as their named MCP tools.
**Docs:** [Publishing a space](https://spacefast.com/docs/publish), [Publish receipt fields](https://spacefast.com/docs/publish#reading-the-receipt), [Secret handling rules](https://spacefast.com/docs/publish#ignored-files)
