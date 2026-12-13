---
title: Plan for a busy month on one Space
description: Estimate usage and decide when spending should stop.
sidebar:
  order: 3
  label: Plan a launch budget
---

A workshop site expects 120 registrations on launch day. Each registration sends a confirmation to the attendee and a copy to the organizer. Will they all arrive?

**Estimate the busiest hour before choosing a plan.**

> Plan for 120 workshop registrations in one UTC day, including 110 in the busiest hour. Compare sending two messages per booking with sending one attendee confirmation and one daily organizer summary. Show the recipient counts, the hourly and daily limits for our Space and what our budget could pause. Leave the plan and budget unchanged.

## Count recipients during the busiest hour

Count every address in `to`, `cc`, and `bcc`. Include other mail the Space sends in the same period.

| Period | Estimate for the workshop |
| --- | --- |
| Launch day, in UTC | 120 registrations × 2 recipients = 240 recipients |
| Busiest hour | 110 registrations × 2 recipients = 220 recipients |

Compare both estimates with the [email limits](/email#limits) for the Space. Go includes 200 recipients per day. [Boost](/pricing#per-space-boost) adds 5,000 daily recipients on Go or Pro. The hourly cap stays at 200. In this example, the busiest hour would still exceed it.

Change the workflow before buying more capacity. With one confirmation per attendee and one daily summary for the organizer, the estimate drops to 120 + 1 = 121 recipients a day. Even if the summary goes out in the busiest hour, that's 110 + 1 = 111 recipients.

Check the [sending domain](/email#set-up-your-sending-domain) before launch. A preview holds outbound mail. A live send that exceeds a limit fails without an automatic retry.

## Verify the daily summary

If your summary uses a [scheduled request](/crons), check **Crons** on the Space after the intended version goes live. Confirm the schedule is active and inspect recent failures. A preview leaves the live schedule alone. A publish can succeed with a warning while a task stays unscheduled.

Count the schedules, too. A Go Space with two existing daily tasks and one new daily summary needs three basic slots. That fits the [Go allowance and the project config limit](/crons#allowance-by-plan). If the summary must run at a specific minute, a five-field expression uses an advanced slot. Check the Space's eligibility for Boost before switching schedules.

## Check spending thresholds

Open **Team settings → Usage**. Check the team's [usage budgets](/usage#usage-budgets) and any budget on this Space. From the CLI, replace `my-team` with your team slug.

```bash
sf budget list --team my-team
```

With a `$25` monthly budget and the default serving threshold, new builds and Workers pause at `$25` of measured usage. Serving pauses at `$25 × 200% = $50` of measured usage. The budget caps the usage charge at `$25`. [Plan and add-on fees](/pricing) are separate.

Check who receives the alerts. If a Worker handles bookings, registrations can stop at the first threshold even while the static schedule stays online.

## Set a client budget

Choose a Space budget for one project or a team budget if the client owns the whole team. A shared team budget can pause unrelated work. Check higher-level budgets as well.

The following example replaces the current Space budget. A team API key with billing write access applies it immediately. Replace the slugs and amount only after the billing owner approves the change.

```bash
sf budget set 25 --team my-team --space my-space --serving-pause 200
sf budget list --team my-team
```

If the CLI requests browser approval, have the billing owner or admin check the exact target and amount. Verify the saved scope and both pause thresholds in **Usage**. For a team-wide budget, omit `--space my-space`.
