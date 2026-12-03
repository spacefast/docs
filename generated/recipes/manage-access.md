---
title: "Share"
description: "Create narrowly scoped Grants, People, and Links, then verify a concrete request without leaking credentials."
seo:
  canonical: "https://spacefast.com/docs/recipes/manage-access/"
---

Create narrowly scoped Grants, People, and Links, then verify a concrete request without leaking credentials.

**Use when:** Use when a space or path must be made public, team-only, or shared with specific people or machines.

## Workflow

1. Spacefast Share decides who can open a Space.
2. Read the access operations' contracts before changing access or checking permissions.
3. Read current access. Apply the narrowest change for one explicit access intent. Read the resulting access state.
4. Run the matching access check after the mutation completes.
5. A Link or person who can comment must point where Comments run. While the Space's comments are Previews only (the default), target a Version; a live target needs comments set to Everywhere first. Otherwise the write fails with `comments_target_unavailable`.
6. Source edits, builds, and deployments follow the Space's unified approval policy (`code_and_deploy`). Do not ask the user to pick an editing mode; read `getApprovalPolicy` with `spaceId` if you need to check whether `code_and_deploy` is `allow`, `ask`, or `block`.
7. Change a Space's approval policy only when the user explicitly asks (for example, to require review before code changes or deployments).
8. When `code_and_deploy` is `allow` (Automatic, the default), edits, staging, commits, builds, and promotions run without asking. Inspect diffs and build logs yourself, and do not open code, diff, history, or log Apps unless the user asks. When `workspace.autoDeploy` is enabled, the commit deploys live by itself. Otherwise, only when the user asked for a live update, build the commit and promote the ready version with `promoteSpaceVersion` and `body.channel: "live"`.
9. When `code_and_deploy` is `ask` (Ask before changes), each source step, build, and promotion pauses for the user's approval. Show the existing file, diff, commit history, and build log Apps at the relevant review steps. The Changes App lets the user stage one file or all changes; read workspace status after those clicks before committing. Use the `source_files` view for workspace contents, `source_changes` for the diff, and `source_history` plus `source_comparison` after a commit. Show `build_logs` once when a build starts. The App streams new lines and the final status by itself, so do not show it again for the same build. Wait for the result with `getBuild`.
10. Under any policy, keep the workspace's revision guards, scoped edits, and verification. Operations that the policy or server marks for approval (such as deletions, revocations, ownership transfers, or locked team rules) pause automatically and return continuation instructions.
11. Each Spacefast API operation is an MCP tool named by its operation ID, such as `getAccount`. Read its input schema and any advertised output schema, then send its declared JSON input directly; the host may find the tool through its own tool search. Use only tools advertised by this connection. Finish read-only preparation before generating changes. Preserve failed results and continuation instructions, verify each successful write with a read, and use returned images and files directly.
12. If a call pauses, follow its `resumePrompt` and reuse the exact `executionId`. Do not repeat the original call or start another execution for the same task.
13. On Cloud MCP, call `resume_execution` with only `executionId`. When it opens the inline approval card, let the card run the saved action. Continue the paused task when its result appears in context or in chat. If the host delivers context only on the next user turn, the user can send “Continue” to bring the result into the conversation. Follow any instruction to read the receipt with the same `executionId` and avoid repeating the original action. If there is no inline card, give the user the `approvalUrl` and call `resume_execution` right away. It waits for the decision, and `user_approval_required` again means they have not decided yet. A `subscription` in the result names the `approval.resolved` event that says when they decide.
14. On On-Device MCP, `resume_execution` also takes `action` and `content`. Send `accept` only after the user explicitly approves the shown action, `decline` when they refuse, and `cancel` when they stop the task. Send `content: "{}"` when the paused request has no form fields. When the user decides in Spacefast (an `approvalUrl`), send `action: "wait"` or no action: it waits for their decision.
15. When several independent changes each ask first, make the calls together: the approval card lists every waiting approval, so the user approves them at once. Finish or resume them before starting the next review stage.
16. Show new Link or machine secrets only to the requesting user. Never store them in logs or committed files.

## Verify

- Confirm that the access check permits the intended actor and path.
- Test a new Link in the intended signed-out context. Confirm that unrelated resources stay inaccessible.

**MCP helpers:** `resume_execution`. Call other API operations as their named MCP tools.
**Docs:** [Spacefast Share](https://spacefast.com/docs/share)
