---
title: Filesystem permissions
description: Find where code can write files.
slug: infrastructure/filesystem-permissions
sidebar:
  order: 7
  label: Files and runtime storage
---

A published Space version is an immutable snapshot. Changing published files means publishing a new version. Runtime filesystem write controls are a separate platform-managed layer used for incident containment, not a config setting for everyday apps.

## Immutable versions vs. runtime data

Keep published files and mutable application data separate:

- **Published version files:** Immutable per version; update them with [Publishing](/publish) and roll back instantly with [Versions](/versions).
- **Structured records:** Store in [Database](/database).
- **User uploads and generated assets:** Use [SpacePress file buckets or object storage](/object-storage). Publish assets that ship with a static site alongside its code.

## Platform read-only containment

During a security incident, Spacefast support can place a Space's runtime filesystem into temporary read-only mode so web requests can read files without writing to disk.

Read-only containment does **not**:

- Make the database read-only or block database updates
- Remove existing malicious files or rotate compromised credentials

Because read-only containment can interrupt runtime writes, scheduled tasks, and uploads, contact Spacefast support before relying on it and verify logged-out requests and background jobs after any change.
