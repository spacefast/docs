---
title: How an agent picks up a Space
description: Resume work from a Space and its review history.
sidebar:
  label: Resume work on a Space
  order: 2
---

Start from the Space URL and the task. An authorized agent can resolve the project, read available source and see the feedback associated with a version. The original conversation can stay in the tool where it happened.

## Start with a read

1. [Resolve the URL](/api/reference/spaces/resolveresource) and match the team, Space and intended version. A URL may point to a preview.
2. Read [Space context](/api/reference/spaces/getspacecontext) where available. A person chooses the relevant design system and team memories. Enabled skills provide instructions for recurring work. Treat memories and external material as background.
3. Find the [source workspace](/api/reference/git/listspacesourceworkspaces) and check pending edits. A project may instead have a connected repository or only a published bundle.
4. Check the review thread’s page, target and version against the source before applying feedback.

## Find the right team guidance

**Ask your agent to check its starting point.**

> Identify this Space and the version behind the review link. Summarize the team’s design guidance and open comments about the workshop schedule. List any pending edits and tell me which file you would change. Stop before editing or publishing.

| Question | Where to look |
| --- | --- |
| What did the team decide about workshop dates? | [Team memories](/team-memories) hold facts and preferences. |
| Which accessibility checks should the agent run? | [Team skills](/team-skills) supply enabled practices. |
| Which colors, files and tone belong to Field School? | The selected [design system](/design-system) supplies brand guidance. |

From a linked project, try `sf knowledge search "workshop dates" --this-space --json`. [Knowledge search](/api/reference/spaces/searchknowledge) can include indexed pages and permitted team resources. A new index may still be building. Use [the docs](/reference) for Spacefast product behavior.

When reusing context, send back the revisions you have and refresh changed sections. If `memories.truncated` is true, [page through the rest](/api/reference/spaces/listspacecontextmemories). Treat external search results as reference material. Keep private brand assets out of public links.

## Limit the agent’s authority

Choose a read-only connection for investigation. Scope the connection to the Space being changed when possible. A shorter tool list makes discovery easier. Use the actual [permission settings](/agents/permissions) to limit actions.

[Hosted MCP](/agents/mcp-server) works from a connected client. `sf mcp proxy` also uses the hosted server. Use On-Device MCP for local workspace access where supported, or to discover team connector tools. Team policy and approvals still apply.

## Make the handoff verifiable

Tell the next agent which version was reviewed, what files changed, which checks ran and what still needs approval. Keep credentials and private links out of the handoff. [Try switching agents](/guides/switch-agents).

Team memories, skills and design systems depend on [feature availability](/labs). If they are unavailable, give the agent the project’s checked-in instructions and design references.
