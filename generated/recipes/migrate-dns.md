---
title: "Migrate DNS without avoidable downtime"
description: "Pre-stage a custom domain, prove certificate readiness, and cut traffic over with a reversible DNS change."
seo:
  canonical: "https://spacefast.com/docs/recipes/migrate-dns/"
---

Pre-stage a custom domain, prove certificate readiness, and cut traffic over with a reversible DNS change.

**Use when:** Use when an existing production domain must move to Spacefast.

## Workflow

1. Inventory the current authoritative DNS records. Lower the TTL before cutover when the provider and timing permit it.
2. Call show_space_domains with top-level space set to the affected Space. Read the current DNS and certificate state.
3. If setup is required, read the add or assign operation's contract, then call it for the requested change.
4. Read the domain again after the mutation completes.
5. Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Do not ask the user to pick an editing mode; read `getApprovalPolicy` with `spaceId` if you need to check whether `code_and_deploy` is `allow`, `ask`, or `block`.
6. Change a Space's approval policy only when the user explicitly asks (for example, to require review before code changes or deployments).
7. When `code_and_deploy` is `allow` (Automatic, the default), edits, staging, commits, builds, and promotions run without asking. Inspect diffs and build logs yourself, and do not open code, diff, history, or log Apps unless the user asks. When `workspace.autoDeploy` is enabled, the commit deploys live by itself. Otherwise, only when the user asked for a live update, build the commit and promote the ready version with `promoteSpaceVersion` and `body.channel: "live"`.
8. When `code_and_deploy` is `ask` (Ask before changes), each source step, build, and promotion pauses for the user's approval. Show the existing file, diff, commit history, and build log Apps at the relevant review steps. The Changes App lets the user stage one file or all changes; read workspace status after those clicks before committing. Use the `source_files` view for workspace contents, `source_changes` for the diff, and `source_history` plus `source_comparison` after a commit. Show `build_logs` once when a build starts. The App streams new lines and the final status by itself, so do not show it again for the same build. Wait for the result with `getBuild`.
9. Under any policy, keep the workspace's revision guards, scoped edits, and verification. Operations that the policy or server marks for approval (such as deletions, revocations, ownership transfers, or locked team rules) pause automatically and return continuation instructions.
10. Each Spacefast API operation is an MCP tool named by its operation ID, such as `getAccount`. Read its input schema and any advertised output schema, then send its declared JSON input directly; the host may find the tool through its own tool search. Use only tools advertised by this connection. Finish read-only preparation before generating changes. Preserve failed results and continuation instructions, verify each successful write with a read, and use returned images and files directly.
11. If a call pauses, follow its `resumePrompt` and reuse the exact `executionId`. Do not repeat the original call or start another execution for the same task.
12. On Cloud MCP, call `resume_execution` with only `executionId`. When it opens the inline approval card, let the card run the saved action. Continue the paused task when its result appears in context or in chat. If the host delivers context only on the next user turn, the user can send “Continue” to bring the result into the conversation. Follow any instruction to read the receipt with the same `executionId` and avoid repeating the original action. If there is no inline card, give the user the `approvalUrl` and call `resume_execution` right away. It waits for the decision, and `user_approval_required` again means they have not decided yet. A `subscription` in the result names the `approval.resolved` event that says when they decide.
13. On On-Device MCP, `resume_execution` also takes `action` and `content`. Send `accept` only after the user explicitly approves the shown action, `decline` when they refuse, and `cancel` when they stop the task. Send `content: "{}"` when the paused request has no form fields. When the user decides in Spacefast (an `approvalUrl`), send `action: "wait"` or no action: it waits for their decision.
14. When several independent changes each ask first, make the calls together: the approval card lists every waiting approval, so the user approves them at once. Finish or resume them before starting the next review stage.
15. Create the returned DNS records at the provider. Keep the previous origin available during propagation.
16. Cut over only after the expected content and TLS state are ready.

## Verify

- Open the domains App for the affected Space. Confirm that DNS and certificate states are ready.
- Check more than one resolver. Confirm that the certificate matches the final hostname.
- Open the public HTTPS URL. Verify representative content before removing rollback records.

**MCP helpers:** `show_space_domains`, `resume_execution`. Call other API operations as their named MCP tools.
**Docs:** [Custom domains](https://spacefast.com/docs/domains)
