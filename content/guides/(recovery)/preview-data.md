---
title: Check what a preview can change
description: Separate preview records from real side effects.
sidebar:
  label: Test preview data
  order: 1
---

Use a test Space and test accounts. Choose a harmless record you can recognize. Avoid real customer data.

**Check where a test reservation would go.**

> Trace a booking on the selected Spacefast preview before submitting anything. Confirm the version is separate from live. List where it stores the reservation and uploads, which email settings apply and which Connectors or external calls could reach real accounts. Flag anything you can’t verify. Stop before making a booking.

## Before running a test

| Resource | What to expect |
| --- | --- |
| Managed app records | A non-live version uses its own seeded SQLite database. Once promoted, even its fixed URL uses live data. |
| Private app uploads | The preview writes to a separate private file area. |
| [App email](/email#send-email-from-actions) | Previews hold mail by default. Check for a `SPACEPRESS_PREVIEW_ALLOW_MAIL` override. Calls to external email providers can still deliver mail. |
| A team or personal Connector role | Read-only calls can reach the real service. Shared-account writes are blocked in previews. |
| A visitor Connector role | The connected visitor’s account may make a real change, subject to permissions. Use a test account. |
| External HTTP endpoints | Check the actual target and credentials. Use the service’s test environment. |

## Check a Worker alongside SpacePress

Keep your existing frontend. If [Astro server rendering](/guides/recipes/astro) already uses the version’s Worker, put JavaScript endpoints in Astro. A statically built Astro site can use a separate `functions/` handler.

Run `sf check` and review `sf publish --target preview --dry-run --json` before uploading. In a non-live preview, call [`env.SPACE.action`](/guides/worker-actions) to read or change test records through a SpacePress action. Direct SQL through `env.DB` rejects even reads in previews. The `sf db` commands query live data.

## Prove the boundary

1. Use the [workshop app](/guides/workshop-booking) on a test Space. Read the current live workshop list without changing it. Save the version ID.
2. Publish a preview using `sf publish --target preview`. Record its fixed version address. Check the audience before inviting anyone.
3. Confirm that the preview version is still separate from live. Add a sample workshop and a reservation in that preview. Reload the same preview and verify both records.
4. Reopen the live list. The test record should be absent and the original version should still be serving.
5. Check signed-in reads as two students. Each should see only their own bookings.

If a test touched the wrong service, stop further writes and identify the account, operation and time before retrying anything.

## Before promotion

The production database can contain records, data types and indexes that the preview never exercised. Read the migration and seed changes. [Rehearse recovery](/guides/recovery-drill) and check the [promotion policy](/channels) before moving live traffic.
