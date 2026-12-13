---
title: Prepare for a teammate leaving
description: Replace personal connections and verify team access.
sidebar:
  order: 6
  label: Offboard a teammate
---

A team's Spaces stay online when a member leaves. A dashboard that reads their personal calendar can lose its data source immediately.

Use an owner or admin account in the dashboard. Removing a member requires a [signed-in person](/api-keys#what-an-agent-grant-cannot-do). If the person is the last owner, have them [transfer ownership](/teams#change-a-role-or-remove-someone) first.

**Find what depends on the departing teammate.**

> Make a handoff checklist from the dependencies I share from the team’s removal review. For each affected Space, distinguish personal connections from team connections. Identify the calendar roles that need a replacement and how to confirm the new calendar is serving fresh events. Flag anything you can’t inspect. Leave accounts, bindings and membership unchanged.

## Review dependencies before removal

1. Open the team's [**Members**](https://my.spacefast.com/?to=/:team/members) page. Start the removal review for the departing teammate. Leave the final action unconfirmed.
2. If you use [Connectors](/connectors), note the affected Spaces, roles, and accounts. Include any affected subteams.
3. Identify who will maintain each Space. Check that they can reach the source repository and start a preview build.

## Replace accounts that will disconnect

| Connection | What to do |
| --- | --- |
| Personal | Arrange a replacement before removal. Removing the member disconnects their account and clears bindings that depend on it. |
| Team | Confirm the provider account will remain active. Spacefast keeps the team connection and existing bindings when its creator leaves. |

For a private schedule that reads a departing instructor's calendar, decide which calendar it should show next. If you switch to a team connection, [configure the role](/connectors#declare-a-role) with `as: "team"`. Review who can see that calendar before switching.

Use the Space's **Integrations** page to [bind the replacement account](/connectors#bind-an-account-and-site-serving). Team connections need site serving enabled. On public, link-shared, or password-protected Spaces, rebinding resets the separate public-serving permission. Review the audience before allowing it again.

Open the schedule as a regular viewer. Look for an event unique to the replacement calendar. If the [connector response](/connectors#declare-a-role) includes `cachedAt`, check that the timestamp is later than the switch. If it's older, wait for the role's cache window to pass and check again before removing the member.

## Remove the member and check access

1. [Replace credentials](/api-keys#rotate-a-key) that depend on the departing person's membership. Test the replacement in each integration before revoking an old key.
2. Return to **Members**. Review the dependencies again and confirm removal.
3. Review [Share](/share) for separate invitations, links, or passwords that still grant access. Check the team's [automatic enrollment settings](/auto-enroll) if the email address is still active.
4. Ask the new maintainer to start a preview build. Check the calendar again and confirm the membership change in [team activity](/activity).
