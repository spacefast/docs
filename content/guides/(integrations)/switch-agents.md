---
title: Continue with a different agent
description: Carry feedback into a new agent session.
sidebar:
  label: Switch agents
  order: 1
---

A client wants the booking button to say “Reserve a place.” You can switch agents without starting a new Space. Give the new agent access to the project guidance, the reviewed version and the client’s comment. Start with the Space URL and permission to edit.

**Give the new agent the selected Space and review thread.**

> Read the current source, project guidance and the selected comment. Check whether the comment points to an older version. Change only the workshop button label to “Reserve a place.” Show me the diff and run local checks. Leave publishing, committing and resolving the comment to me.

## Find the right project

Open the [agent setup guide](/setup) for your new tool. In a linked terminal, run `sf resolve --json`. From another folder, pass the Space URL to `sf resolve`. Match the Space ID, team and review version. Avoid pasting a private claim link into chat.

If your agent uses the API, start with [resolveResource](/api/reference/spaces/resolveresource), then read [the selected project context](/agents/context). In the [Comments view](/comments), copy the review prompt or use the selected comment’s agent action when available.

## Choose a source

| What exists | Next step |
| --- | --- |
| A connected Git repository | Work on the correct branch and check its publish policy before committing. |
| A pending workspace | [Read its diff](/api/reference/git/getspacesourceworkspacediff) and preserve unrelated edits. |
| An eligible direct upload | [Create a source workspace](/api/reference/git/createspacesourceworkspace) and wait for any import to finish. |
| Only built output | [Check for recoverable source](/api/reference/versions/getspaceversionsource). Ask the owner for the original project if necessary. |

## Give the agent a precise task

Select the Space and the review thread before sending the prompt above. If you have only built files, wait for the owner to supply the editable source.

Review the diff. If you authorize a preview, open it as a reviewer and follow the booking link. Confirm that only the label changed and the destination still works. Return the preview link to the reviewer. The next agent needs the project and decision history, so include the outstanding question in your handoff.

## Add a field to an existing form

For a [workshop contact form](/guides/contact-form), hand the second agent the same project and a test record it can inspect as an admin. Use sample data and keep outbound email off.

> Find the existing form and its submission handler. Add an optional workshop date. Keep the frontend, existing messages, admin-only reads and delivery settings. Show me the diff and the tests. Don’t publish or send mail.

Open the earlier message as an admin. Submit another message with a date, then one without it. Check all three as an admin and verify that another visitor can’t read any of them. Confirm the original workshop page still works.
