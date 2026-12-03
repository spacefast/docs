---
title: "Share work in Show & Tell"
description: "Submit a public Space for review, read submission feedback, withdraw an entry, or discover approved work."
seo:
  canonical: "https://spacefast.com/docs/recipes/show-and-tell/"
---

Submit a public Space for review, read submission feedback, withdraw an entry, or discover approved work.

**Use when:** Use when a customer asks to join Show & Tell, check their submission, withdraw it, or browse featured work.

## Workflow

1. Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Do not ask the user to pick an editing mode; read `getApprovalPolicy` with `spaceId` if you need to check whether `code_and_deploy` is `allow`, `ask`, or `block`.
2. Change a Space's approval policy only when the user explicitly asks (for example, to require review before code changes or deployments).
3. When `code_and_deploy` is `allow` (Automatic, the default), edits, staging, commits, builds, and promotions run without asking. Inspect diffs and build logs yourself, and do not open code, diff, history, or log Apps unless the user asks. When `workspace.autoDeploy` is enabled, the commit deploys live by itself. Otherwise, only when the user asked for a live update, build the commit and promote the ready version with `promoteSpaceVersion` and `body.channel: "live"`.
4. When `code_and_deploy` is `ask` (Ask before changes), each source step, build, and promotion pauses for the user's approval. Show the existing file, diff, commit history, and build log Apps at the relevant review steps. The Changes App lets the user stage one file or all changes; read workspace status after those clicks before committing. Use the `source_files` view for workspace contents, `source_changes` for the diff, and `source_history` plus `source_comparison` after a commit. Show `build_logs` once when a build starts. The App streams new lines and the final status by itself, so do not show it again for the same build. Wait for the result with `getBuild`.
5. Under any policy, keep the workspace's revision guards, scoped edits, and verification. Operations that the policy or server marks for approval (such as deletions, revocations, ownership transfers, or locked team rules) pause automatically and return continuation instructions.
6. Each Spacefast API operation is an MCP tool named by its operation ID, such as `getAccount`. Read its input schema and any advertised output schema, then send its declared JSON input directly; the host may find the tool through its own tool search. Use only tools advertised by this connection. Finish read-only preparation before generating changes. Preserve failed results and continuation instructions, verify each successful write with a read, and use returned images and files directly.
7. If a call pauses, follow its `resumePrompt` and reuse the exact `executionId`. Do not repeat the original call or start another execution for the same task.
8. On Cloud MCP, call `resume_execution` with only `executionId`. When it opens the inline approval card, let the card run the saved action. Continue the paused task when its result appears in context or in chat. If the host delivers context only on the next user turn, the user can send “Continue” to bring the result into the conversation. Follow any instruction to read the receipt with the same `executionId` and avoid repeating the original action. If there is no inline card, give the user the `approvalUrl` and call `resume_execution` right away. It waits for the decision, and `user_approval_required` again means they have not decided yet. A `subscription` in the result names the `approval.resolved` event that says when they decide.
9. On On-Device MCP, `resume_execution` also takes `action` and `content`. Send `accept` only after the user explicitly approves the shown action, `decline` when they refuse, and `cancel` when they stop the task. Send `content: "{}"` when the paused request has no form fields. When the user decides in Spacefast (an `approvalUrl`), send `action: "wait"` or no action: it waits for their decision.
10. When several independent changes each ask first, make the calls together: the approval card lists every waiting approval, so the user approves them at once. Finish or resume them before starting the next review stage.
11. Featured Spaces appear at https://spacefast.com/discover. Send people there to browse. For agent discovery, call listShowAndTellEntries. Follow nextCursor while hasMore is true, even when a page is empty. Report approved listing links.
12. For submission, resolve the requested Space and its live version. Read listMyShowAndTellSubmissions before changing an existing entry. Submit only with the user's authorization for public inclusion, a screenshot, and display-name credit.
13. The live Space must be public. Version addresses can stay private. Use existing access operations only when the user authorizes a change. Submission itself changes no access grants.
14. Call submitShowAndTellEntry with body.spaceId and a new Idempotency-Key header. Reuse that key only for a retry of the same request. The endpoint extracts the title and description from the website. It accepts no custom listing fields. Report the returned state; pending_review is not approval.
15. Call listMyShowAndTellSubmissions to read feedback. An entry that is pending, approved, or unlisted keeps its current state on repeat submission. Address decline feedback before submitting again.
16. The gallery links to the current live Space. Later publishes remain featured without resubmission or approval. Moderators record the last approved version as a review baseline. This record does not retain its files.
17. When the user requests withdrawal, call withdrawShowAndTellEntry with the entry ID. Withdrawal removes gallery inclusion. It does not delete the Space or make its addresses private. A moderator cannot approve it again until the creator submits it again.
18. If the feature is unavailable, report that result. If submission fails, preserve its code and details.reason. Do not change access or repeat submission to bypass a refusal.

## Verify

- Read listMyShowAndTellSubmissions after a submission or withdrawal. Check the entry ID, Space ID, and state.
- After withdrawal, query listShowAndTellEntries by entry ID and check that it is hidden. Keep sharing settings separate from inclusion.

**MCP helpers:** `resume_execution`. Call other API operations as their named MCP tools.
**Docs:** [Publishing a space](https://spacefast.com/docs/publish)
