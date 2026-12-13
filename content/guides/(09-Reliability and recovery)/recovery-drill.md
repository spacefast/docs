---
title: Rehearse recovery before a migration
description: Rehearse a migration on a test project.
sidebar:
  label: Rehearse recovery
  order: 2
---

Use an isolated test project with representative, non-sensitive data. Pick a record, a file attachment and a public page that depends on both. Write down their expected values and which version serves the page.

**Design a recovery test for a workshop and its attachment.**

> Plan a rehearsal in a separate test Space with a sample workshop, its PDF and the public schedule. Identify which backup covers each part, how to check the file and record still match and how to test the previous code against the changed schema. Explain which failures replication can handle. Stop before importing or restoring anything.

## Build a recovery checklist

| Failure | First evidence | Recovery path |
| --- | --- | --- |
| A route broke after a release | Version and file comparison | [Restore a working release](/guides/release-recovery). |
| An import changed records incorrectly | Import time and affected record IDs | [Recover data](/guides/recover-data) from a suitable earlier copy. |
| An upload disappeared | File ID, bucket, owner and a known working link | Locate the file copy and verify its relationship to the record. |
| An origin became unavailable | Edge responses, cache results and origin errors | Check [automatic failover](/infrastructure/automated-failover) and incident status. |

## Practice without changing live data

1. Identify the latest usable [backup](/exports) and the plan’s restore window. Record which records and files the copy covers. Treat database exports as sensitive.
2. Recreate the representative records in an isolated environment. If the source is a backup, follow the approved restore procedure and confirm the destination before applying it.
3. Run the proposed migration in the test environment. Compare the record’s fields, related IDs, file access and page output with the original checklist.
4. Check whether the previous code can read the changed schema. A code rollback may require a compatible schema change first.
5. Record what you could restore, how long it took and any data you would need to re-enter. Assign a person to authorize the live recovery.

[Replication](/infrastructure/automated-failover#real-time-replication) helps keep a Space available if an origin fails. A replica can carry the same bad update as the primary. Keep a recoverable historical copy. A successful SQLite preview also leaves MySQL-specific migration behavior untested.
