---
title: Recover missing data
description: Choose the right backup and verify a recovery.
sidebar:
  order: 7
  label: Recover data
---

Yesterday's workshop disappeared from the schedule. Before restoring anything, check whether you lost a page, a record, or access to it. A release rollback changes the code serving visitors. It leaves the live database in place.

## Find the smallest change that helps

1. Open the live Space and note its ID, version, and the last time you saw the correct result, including the time zone. A [SpacePress preview](/database) has its own data.
2. Check the same record as an editor and as a reader. If an editor sees it, check draft status, publication time, and [read rules](/protect-pages).
3. Compare the time the problem started with [activity](/activity), recent versions, and schema changes. Save the IDs of a missing record and one that still works.

| What changed | First action |
| --- | --- |
| The new page stopped displaying existing records | Compare the release with a [known working version](/guides/release-recovery). Check schema compatibility before rolling back. |
| An editor overwrote or removed an article | Check [revisions and Trash](/drafts). Recover the individual item if possible. |
| The entire Space was archived | [Restore the archived Space](/exports#archive-and-restore-spaces). This brings back the Space with its existing data. |
| A download stopped working | Look up the object ID in [Storage](/object-storage). Check its visibility and the URL returned by Spacefast. |
| Live rows are missing or damaged | Preserve the current state and identify a recovery point before the change. |

## Preserve what still works

For a migration, do this before you switch traffic. Save exports outside your project folder. Use a private directory and fresh filenames. Replace `YOUR_SPACE` with the source Space ID. The archive command assumes a connected repository. Add `--connection-type hosted` for Spacefast-hosted Git. Skip the command if you have no repository.

```bash
sf db tables --space YOUR_SPACE --json
sf source archive --space YOUR_SPACE --ref main --output ../source.tar.gz
sf storage list --space YOUR_SPACE --limit 100
sf comments export --space YOUR_SPACE --format json > ../review.json
```

- **Code.** Use the actual source branch. Check that the archive contains a known page and its config. For a project without a repository, keep your original source files.
- **Database.** The table list is an inventory. For MySQL, open the [SQL console](/database#open-the-sql-console) and use phpMyAdmin's **Export** for the relevant tables. Check the selected database and include structure and data. For an older Zero capsule with declared tables, use [the JSON export](/exports#export-a-space-database).
- **Objects.** Follow each cursor until the list ends. Use `sf storage download OBJECT_ID --space YOUR_SPACE --output ../sample.pdf` for a sample PDF. Compare its SHA-256 with the stored digest. An inventory alone cannot recover a lost file.
- **Feedback.** Open the comments export and look for a known thread and version. Keep [team activity](/activity#export-activity-as-csv) separately.

## Recover a MySQL backup

Find the [backup window for the plan](/exports#database-backups-and-exports). Choose a time before the unwanted change. Identify bookings, payments, or edits made since then. A full restore can replace newer work.

If you need a managed backup restored, [contact support](/feedback#support) with the Space ID, affected tables, last known good time in UTC, and whether writes are still arriving. Ask which recovery points are available, what the restore will replace, and whether you can recover selected data separately. Keep SQL dumps, sign-in links, and customer records out of the request.

If you already have a row export, rehearse a selective recovery in a **separate test Space** with the corresponding schema installed on its live version. A preview is insufficient for the database CLI. Use synthetic data for the rehearsal.

```bash
sf db tables --space YOUR_TEST_SPACE
sf db rows list notes --space YOUR_TEST_SPACE --limit 5
sf db rows add notes --space YOUR_TEST_SPACE --data '{"title":"Recovery rehearsal"}'
sf db rows list notes --space YOUR_TEST_SPACE --where title="Recovery rehearsal"
```

This example assumes an empty test table named `notes` with an auto-increment key and a `title` column. Use a table you control. The final read should find exactly one new row. Check before repeating an interrupted insert. Direct writes bypass application logic, so use the app's own tools for accounts, orders, and related records.

## Verify the result

Check the previously missing record, the unaffected record, and a newer edit. Compare the schedule, ownership, and permissions with the original evidence. Check orders against the payment provider before retrying fulfillment. Keep exports private until the owner confirms the recovery.
