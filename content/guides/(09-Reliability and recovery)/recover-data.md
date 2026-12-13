---
title: Recover missing data
description: Choose the right backup and verify a recovery.
sidebar:
  order: 6
  label: Recover records
---

Yesterday's workshop disappeared from the schedule. Before restoring anything, check whether you lost a page, a record, or access to it. A release rollback changes the code serving visitors. It leaves the live database in place.

**Find out why a workshop disappeared.**

> Check the missing workshop against one that still appears. Compare the live version, publication status, read rules and recent changes. Distinguish a hidden record from missing data. Give me the smallest recovery option and a way to verify newer bookings remain intact. Keep customer records private. Leave data and releases unchanged.

## Find the smallest change that helps

1. Open the live Space and note its ID, version, and the last time you saw the correct result, including the time zone. [Check which database the version uses](/database#how-a-space-gets-a-database). Promotion leaves test bookings out of the live database.
2. Check the same record as an editor and as a reader. If an editor sees it, check draft status, publication time, and [read rules](/protect-pages).
3. Compare the time the problem started with [activity](/activity), recent versions, and schema changes. Save the IDs of a missing record and one that still works.

| What changed | First action |
| --- | --- |
| The new page stopped displaying existing records | Compare the release with a [known working version](/guides/release-recovery). Check schema compatibility before rolling back. |
| An editor overwrote or removed an article | Check [revisions and Trash](/drafts). Recover the individual item if possible. |
| An inquiry disappeared after a site move | Check [which service received the form](/guides/migrate#map-the-links-and-services-you-need). Look for the saved message there before [troubleshooting delivery](/guides/contact-form#turn-on-notifications). |
| The entire Space was archived | [Restore the archived Space](/exports#archive-and-restore-spaces). This brings back the Space with its existing data. |
| A download stopped working | Look up the object ID in [Storage](/object-storage). Check its visibility and the URL returned by Spacefast. |
| Live rows are missing or damaged | Preserve the current state and identify a recovery point before the change. |

## Preserve what still works

For a migration, do this before you switch traffic. Save exports outside your project folder. Use a private directory and fresh filenames. Replace `YOUR_SPACE` with the source Space ID. The archive command assumes a connected repository. Add `--connection-type hosted` for Spacefast-hosted Git. Skip the command if you have no repository.

```bash
sf db tables --space YOUR_SPACE --json
sf source archive --space YOUR_SPACE --ref main --output ../source.tar.gz
sf comments export --space YOUR_SPACE --format json > ../review.json
```

- **Code.** Use the actual source branch. Check that the archive contains a known page and its config. For a project without a repository, keep your original source files.
- **Database.** The table list is an inventory. For MySQL, open the [SQL console](/database#open-the-sql-console) and use phpMyAdmin's **Export** for the relevant tables. Check the selected database and include structure and data. For an older capsule with declared tables, use [the JSON export](/exports#export-a-space-database).
- **Objects.** [Save each required file](#back-up-stored-files) alongside its metadata. A list of object IDs alone can't restore a lost upload.
- **Feedback.** Open the comments export and look for a known thread and version. Keep [team activity](/activity#export-activity-as-csv) separately.

## Back up stored files

Use a fresh private directory outside the project. Storage listings can contain private download URLs. Save the first page of [object metadata](/object-storage) there.

```bash
mkdir -m 700 ../objects
sf storage list --space YOUR_SPACE --limit 100 --json > ../objects/page-1.json
```

If the page returns a `nextCursor`, run the list command again with `--cursor NEXT_CURSOR`. Replace `NEXT_CURSOR` with that value and change the output filename to `page-2.json`. Continue with a new filename for each page until `hasMore` is false.

Download **every object needed for recovery**. For each one, replace both occurrences of `OBJECT_ID` with the object's `id`. Using the ID as the filename keeps two uploads named `receipt.pdf` separate.

```bash
sf storage download OBJECT_ID --space YOUR_SPACE --output ../objects/OBJECT_ID
shasum -a 256 ../objects/OBJECT_ID
```

Compare each result with the same object's `sha256` in the saved listing. On Linux you can also use `sha256sum`. Keep the metadata so you can match the file to its record and restore the correct visibility. Before switching traffic, check that every required ID has a verified file. If one is missing or the digest differs, stop and resolve the discrepancy with the source still available.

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

Check the previously missing record, the unaffected record, and a newer edit. Compare the schedule, ownership, and permissions with the original evidence. Open the public schedule signed out. Sign in with a test account and confirm that it can see only its own reservations. Check orders against the payment provider before retrying fulfillment. Keep exports private until the owner confirms the recovery.
