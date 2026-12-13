---
title: Apply team standards to an existing Space
description: Review a branded preview with a coding agent.
sidebar:
  order: 2
  label: Set up a team agent
---

Field School has a new logo and calls its events *workshops*. Ask a coding agent to update one schedule without changing the live page or other client sites.

**Find the schedule before giving your agent edit access.**

> Find Field School’s schedule in the selected team. Show me the team slug, Space ID, live address, and current version. Stop if more than one Space matches. Make no changes.

## Limit the first session

[Connect your assistant](/setup) and review [what it can do](/agents/permissions). For the first pass, choose **Read-only access** where available. Under **Choose teams**, select the team that owns the schedule. Team access can cover more than one Space.

Run the prompt above and compare the result with **Overview** in the dashboard. Stop if the team or address differs.

## Save a fact, a practice, and a design choice

The following tools require separate [Labs](/labs) access. Check that each one you plan to use is **On**. If a tool is unavailable, give the agent that instruction in the project brief.

| Decision | Where to put it | Example |
| --- | --- | --- |
| A fact the next session should remember | [Team Memories](/team-memories) | Save “Field School calls its events workshops” on the schedule Space if other clients use different terms. |
| A repeatable check for the team | [Team Skills](/team-skills) | Enable the **Accessibility** preset for keyboard and contrast checks. Team Skills offers preset briefs. Keep custom procedures in the project instructions. |
| Approved brand values | [Design System](/design-system) | Under **Look & feel**, set the approved accent. Add the logo to **Brand files** and say where it belongs. |

Check the scope before saving. A team-wide change can affect what agents do for other clients. Saving a Design System leaves existing pages unchanged.

## Check a fresh session

Start a new conversation with the connected agent. Ask it to read the [team context](/api/reference/teams/getteamagentcontext) for the schedule and identify the preferred term, active skills, and logo instructions. Compare the answers with the dashboard before allowing edits.

In **Design System**, choose **Apply with your agent → Copy prompt**. Give the agent the copied prompt, the complete project source, and the verified Space ID. Allow only the permissions needed to prepare a preview. Review the team and action on each [approval request](/approvals).

**Ask for a preview after checking the Space and team guidance.**

> Update the schedule heading and logo. Keep the existing navigation and reservation form. Check keyboard focus on the reservation link. Show the diff, then publish only a preview to the specified Space. Leave live, access, and domains unchanged.

Open the original page and preview side by side. Verify the heading, accent, keyboard focus, and image on a narrow screen. A viewer must be able to load the logo without access to the team's private Media Library. Check **Versions** to confirm the previous version is still live.
