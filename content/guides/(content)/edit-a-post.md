---
title: Schedule a change to a published article
description: Review and schedule a story.
sidebar:
  order: 3
  label: Review and publish
---

The field trip now starts at 8 am. Announce the change on Friday while readers can still check the current time. Stage an edit to the post that already has the right link.

Use the [blog example](/guides/recipes/spacepress-blog) in a test Space. Start with a published post whose subtitle says **Meet at 9 am**. Work on one version throughout. [Staging an edit](/drafts) changes a record in that version's database.

**Prepare a change for review without scheduling it.**

> Help me change a field trip subtitle from “Meet at 9 am” to “Meet at 8 am” on my Spacefast test site. Read the current post and check for a staged edit. If another edit exists, stop. Otherwise show me the proposed change and explain which revision token to use for staging and scheduling. Make no writes and keep review links private.

## Check the current version

Use an authenticated [WordPress REST client](/wordpress#call-your-spaces-wordpress-rest-api) with permission to edit the post. Each path below starts at `/wp-json/spacepress/v1` on your Space's hostname. Replace `42` with the post ID.

1. Call `GET /posts/42`. Confirm the title and subtitle. Keep the current `data._rev` token.
2. Call `GET /posts/42/staged` to check for an existing edit. If another editor has staged changes, review those changes together before continuing. Use a fresh test post for this exercise.
3. Open `/blog/` as a reader in another browser profile. Find the post and check for **Meet at 9 am** under the title. The example shows subtitles on the list.

## Stage the new time

Send `PATCH /posts/42/staged` with the following JSON. Replace `CURRENT_REV` with the token you just read from the post.

```json
{
  "_rev": "CURRENT_REV",
  "subtitle": "Meet at 8 am"
}
```

Call `GET /posts/42/staged/compare`. The subtitle should be the only change. For a reviewer, send `POST /posts/42/staged/preview` with `{}`. The response includes a signed `api` link. The `url` field can be null when a custom page handles the article URL. Keep both links private.

Check the staged subtitle and reload the normal blog list. Readers should still see **Meet at 9 am**.

## Schedule publication

Read `GET /posts/42/staged` again. Check `data.row.subtitle` and copy the staged `data._rev`. Send `POST /posts/42/staged/promote` with the staged token and your own future time. The `Z` suffix means UTC.

```json
{
  "_rev": "STAGED_REV",
  "at": "2030-05-03T08:00:00Z"
}
```

Check `promoteAt` on the staged version. Before the scheduled time, reload `/blog/` and check for **Meet at 9 am**. After the scheduled change runs, reload that list and check for **Meet at 8 am**. To cancel a pending schedule, send the same request with the latest staged token and `"at": null`.

## Test two editors on a draft

Use a separate unpublished test post. In two REST client sessions, read the same draft with `GET /posts/ID`. Copy the same `_rev` into both edits.

1. In the first session, send `PATCH /posts/ID` with the token and a changed subtitle. Keep the draft unpublished.
2. In the second session, try to change the same subtitle with the old token. A stale write returns `409 stale_revision`. If you see `409 locked`, let the other editor finish first.
3. Read the draft again. Compare the returned text with your proposed change. Agree on a combined subtitle and save it with the new token.
4. Read the draft in both sessions. Check the combined text and confirm the draft stays off the public list.

Keep `_rev` on writes. Omitting it allows an unconditional update. For a simultaneous edit to a file in Git, [compare source and editor revisions](/content-sync).
