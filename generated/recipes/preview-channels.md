---
title: "Preview changes safely"
description: "Publish branch or pull-request work to an isolated private preview and share it explicitly without touching production."
seo:
  canonical: "https://spacefast.com/docs/recipes/preview-channels/"
---

Publish branch or pull-request work to an isolated private preview and share it explicitly without touching production.

**Use when:** Use when reviewers need a realistic preview before a change goes live.

## Workflow

1. Use `publish` for a separate preview Space. Pass its `spaceId`, or on On-Device set `createNew: true` when the user requests a new Space.
2. For a source preview in an existing Space, read the `createSpaceBuild` contract. Use a repository input pinned to the saved commit.
3. Set `body.target` to `{ preview: true, channel: null }`. Set the described `Idempotency-Key` header and keep `wait` false.
4. Poll `getBuild` until it succeeds or fails. A build response does not prove that a version is live.
5. Direct `publish` has no channel input. Keep the production target unchanged.
6. For an authenticated `publish`, set a unique `requestId` before the first call. Reuse it only with the same input after an uncertain response.
7. If `publish.result.status` is `publishing`, call `operation_status`. Pass `publish.result.job.poll.url` as `url` when present; otherwise pass `publish.result.job.poll.operationId` as `operationId`. Send one polling field.
8. Call `operation_status` again only while `operation_status.result.done` is false, waiting `operation_status.result.retryAfter` seconds between calls. Continue only when `operation_status.result.status` is `succeeded`. Report `failed` or `canceled` and stop.
9. Omit `access` on a new preview Space so the team's default applies. Change access only when the user asks.
10. After preparation, use the access operations for reviewer access. Read current access, create the narrowest Link, then read it again.
11. Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Do not ask the user to pick an editing mode; read `getApprovalPolicy` with `spaceId` if you need to check whether `code_and_deploy` is `allow`, `ask`, or `block`.
12. Change a Space's approval policy only when the user explicitly asks (for example, to require review before code changes or deployments).
13. When `code_and_deploy` is `allow` (Automatic, the default), edits, staging, commits, builds, and promotions run without asking. Inspect diffs and build logs yourself, and do not open code, diff, history, or log Apps unless the user asks. When `workspace.autoDeploy` is enabled, the commit deploys live by itself. Otherwise, only when the user asked for a live update, build the commit and promote the ready version with `promoteSpaceVersion` and `body.channel: "live"`.
14. When `code_and_deploy` is `ask` (Ask before changes), each source step, build, and promotion pauses for the user's approval. Show the existing file, diff, commit history, and build log Apps at the relevant review steps. The Changes App lets the user stage one file or all changes; read workspace status after those clicks before committing. Use the `source_files` view for workspace contents, `source_changes` for the diff, and `source_history` plus `source_comparison` after a commit. Show `build_logs` once when a build starts. The App streams new lines and the final status by itself, so do not show it again for the same build. Wait for the result with `getBuild`.
15. Under any policy, keep the workspace's revision guards, scoped edits, and verification. Operations that the policy or server marks for approval (such as deletions, revocations, ownership transfers, or locked team rules) pause automatically and return continuation instructions.
16. Each Spacefast API operation is an MCP tool named by its operation ID, such as `getAccount`. Read its input schema and any advertised output schema, then send its declared JSON input directly; the host may find the tool through its own tool search. Use only tools advertised by this connection. Finish read-only preparation before generating changes. Preserve failed results and continuation instructions, verify each successful write with a read, and use returned images and files directly.
17. If a call pauses, follow its `resumePrompt` and reuse the exact `executionId`. Do not repeat the original call or start another execution for the same task.
18. On Cloud MCP, call `resume_execution` with only `executionId`. When it opens the inline approval card, let the card run the saved action. Continue the paused task when its result appears in context or in chat. If the host delivers context only on the next user turn, the user can send “Continue” to bring the result into the conversation. Follow any instruction to read the receipt with the same `executionId` and avoid repeating the original action. If there is no inline card, give the user the `approvalUrl` and call `resume_execution` right away. It waits for the decision, and `user_approval_required` again means they have not decided yet. A `subscription` in the result names the `approval.resolved` event that says when they decide.
19. On On-Device MCP, `resume_execution` also takes `action` and `content`. Send `accept` only after the user explicitly approves the shown action, `decline` when they refuse, and `cancel` when they stop the task. Send `content: "{}"` when the paused request has no form fields. When the user decides in Spacefast (an `approvalUrl`), send `action: "wait"` or no action: it waits for their decision.
20. When several independent changes each ask first, make the calls together: the approval card lists every waiting approval, so the user approves them at once. Finish or resume them before starting the next review stage.
21. Label the preview with its branch, change, or pull request. Report what is out of scope.

## Verify

- If `publish.result.receipt.claim` is present, the Space is unclaimed and expires unless the user claims it. Send the user `publish.result.shareBlurb` word for word, then stop. Use the completed publish receipt as verification. Do not open a Space App or try to open the private Space until the user claims it.
- If `publish.result.receipt.claim` is absent, open the deployments App for each affected Space. Confirm that the preview changed. Confirm that production did not change.
- If `publish.result.receipt.claim` is absent, test the reviewer Link in a signed-out context. Report its scope and expiry.

**MCP helpers:** `publish`, `operation_status`, `show_space_deployments`, `resume_execution`. Call other API operations as their named MCP tools.
**Docs:** [Build from Git](https://spacefast.com/docs/git), [Spacefast Share](https://spacefast.com/docs/share)
