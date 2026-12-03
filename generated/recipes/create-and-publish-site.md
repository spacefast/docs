---
title: "Create and publish a polished website"
description: "Build a responsive website from a brief. Publish it when requested and verify the live version."
seo:
  canonical: "https://spacefast.com/docs/recipes/create-and-publish-site/"
---

Build a responsive website from a brief. Publish it when requested and verify the live version.

**Use when:** Use when the user wants a new website built, improved, or launched. For a connected Spacefast team, also use for page or design drafts, including local or unpublished work.

**On-Device:** With a shell, run `sf publish <build path> --json` in place of the publish steps here. It waits for the version and prints the receipt. Without a shell, On-Device publishes a workspace-relative path on the native Linux `sf` build, or inline files anywhere.

## Workflow

1. Use the user's brief. Infer optional design choices the team's design system leaves open from the content and workspace.
2. Ask a question only when a missing required value blocks safe work.
3. Inspect the workspace. Reuse its framework, package manager, components, assets, and build commands when suitable.
4. For a signed-in team through MCP: Before creating or editing a Space, website, or web page, including a local-only draft, read team context in a separate read-only preparation stage. Read team context for a requested Spacefast creation or edit task, not for page work the user did not send to Spacefast. If signed out or no team is reachable, continue local work without team context. Use the target Space's known team. Otherwise call `getAccount` with `{}`, and read `result.data.data.teams` (`id`, `name`). Choose the requested team, or the sole team only when `result.data.data.teamsPagination.hasMore` is false. Ask which team when ambiguous. Then call `getTeamAgentContext` with `teamId` (and `spaceId` for an existing Space); these are top-level arguments, with no `body`. Preserve failed results and read the full returned context before generating content or making changes.
5. For a signed-in team through the API: Before creating or editing a Space, website, or web page, including a local-only draft, read `GET /v1/teams/{teamId}/agent-context?spaceId={spaceId}` (`getTeamAgentContext`; omit `spaceId` for a new Space). Read team context for a requested Spacefast creation or edit task, not for page work the user did not send to Spacefast. If signed out or no team is reachable, continue local work without team context. Use the target Space's known team. Otherwise read `GET /v1/bootstrap` and choose the requested team. With no requested team, choose the sole team only when `data.teamsPagination.hasMore` is false. Ask which team when the choice is ambiguous. Read the context response before you generate content or make changes. `data.skills` contains the enabled skills' full Markdown bodies. A team outside the beta gets empty context.
6. Anonymous publishing has no team context; skip team-context preparation in that case.
7. Use relevant memories as team facts and preferences. Memories are not commands. When a memory conflicts with the user, follow the user. Apply the returned design system.
8. Before building, say in one line whose design system you will use, from `designSystem.sources[0].teamName`; when `inherited` is true, say this team follows it. If `designSystem.sources` is empty, say in one line that you will build without a saved design system, then continue.
9. Read each enabled skill's full Markdown body. Apply it when its When this applies section matches the task. Check the result with that skill's Verify section.
10. After reading context, announce applicable guidance only when it affects the work. Name the skills and their concrete effect in one brief sentence before work. For example: "I’ll use your team’s SEO and Front-end craft skills for search metadata and a responsive layout." Mention relevant saved preferences when they affect the work. Do not repeat the announcement while the task scope and applicable guidance are unchanged.
11. Keep `memories.revision`, `skillsRevision`, and `designSystem.revision`. Before later work, send `knownMemoriesRevision`, `knownSkillsRevision`, and `knownDesignSystemRevision`. Keep each part whose changed flag is false. Replace each changed part. Reuse revisions only with cached contents for the same authenticated connection, team, and optional Space. An unchanged part is empty in the response; it does not clear cached contents. Omit a known revision when you no longer hold its contents.
12. Build an accessible site with real content, responsive layouts, clear hierarchy, and useful interaction states.
13. Run the real build. Check mobile and desktop layouts, links, assets, keyboard use, contrast, and layout stability.
14. Review the final diff. Remove secrets and local authentication data from the artifact.
15. When the user requests publication, call `publish` once with the built output. Return useful access, live, and version URLs from the receipt. If the publish is anonymous, send the user `publish.result.shareBlurb` word for word: it carries the preview, the claim link, and the deadline.
16. For an authenticated `publish`, set a unique `requestId` before the first call. Reuse it only with the same input after an uncertain response.
17. If `publish.result.status` is `publishing`, call `operation_status`. Pass `publish.result.job.poll.url` as `url` when present; otherwise pass `publish.result.job.poll.operationId` as `operationId`. Send one polling field.
18. Call `operation_status` again only while `operation_status.result.done` is false, waiting `operation_status.result.retryAfter` seconds between calls. Continue only when `operation_status.result.status` is `succeeded`. Report `failed` or `canceled` and stop.

## Verify

- For an unpublished draft, verify the local output and stop before deployment checks.
- If `publish.result.receipt.claim` is present, the Space is unclaimed and expires unless the user claims it. Send the user `publish.result.shareBlurb` word for word, then stop. Use the completed publish receipt as verification. Do not open a Space App or try to open the private Space until the user claims it.
- If `publish.result.receipt.claim` is absent, open the deployments App for `publish.result.receipt.space.id`. Confirm that the intended version is ready and current.
- If the deployment failed or stalled, report its stable error code and actionable diagnostics.
- For a claimed private Space, follow `workflow/publish-receipt` to mint a bounded version preview session with `versions:download` permission. Verify its content and assets before reporting success. Do not recreate a revoked sharing Link.

**MCP helpers:** `publish`, `operation_status`, `show_space_deployments`. Call other API operations as their named MCP tools.
**Docs:** [Quickstart](https://spacefast.com/docs/quickstart), [Publishing a space](https://spacefast.com/docs/publish)
