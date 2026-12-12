---
title: Schema changes and migrations
description: Add a field to an existing table, keep stored values through a rename, and check data before changing live code.
sidebar:
  order: 3
  label: Schema changes
---

> **Private beta** To publish a SpacePress app, your team needs SpacePress turned on in [Labs](/labs). A team owner or admin can join the waitlist.

A release rollback restores code and files. It leaves the database at its current schema. Make each change compatible with both the current release and the next one.

## Add a field to existing bookings

1. Check the [backup and recovery options](/exports) for the Space. Verify the table and existing rows in [Database](/database#inspect-tables-and-rows).
2. In the [bookings table](/tables), add `room: f.text().optional()`. For a required field, pick a default that makes sense for existing records.
3. Run `sf check`. Review generated migrations under `sp/_generated/migrations/` when present. Commit generated migration folders in order. Never edit their operations by hand.
4. In a [preview](/channels), create a booking without the field, then try one with a value. Check that the page handles both cases. A preview uses isolated SQLite. It cannot verify the values already stored in live MySQL.
5. Check the original records after release. Fill missing values before requiring a value on every row.

## Rename a field without replacing its values

Suppose an existing field named `venue` stores text in a column named `venue`. To expose the field as `location`, keep the same physical column and accept the earlier API name.

```ts
location: f.text().column("venue").alias("venue"),
```

Keep the original column's type, required status, and access rules. For a table rename, preserve its storage name with `storageName` in the table options. Check a record written before the rename and test both field names with a client.

## Plan recovery

SpacePress applies table migrations in order. Removing a field retires it. Reverting the release does not reverse a migration. Keep the old read path available until all callers use the new one. Use [revisions](/drafts#native-revisions-and-optimistic-concurrency) for an individual edit and [database recovery](/exports) for a wider incident.
