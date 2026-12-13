---
title: Rehearse a release and rollback
description: Compare releases and practice a rollback.
sidebar:
  order: 5
  label: Recover a release
---

Use a dedicated test Space with a working live site. This exercise changes which version the test Space serves. You need permission to promote versions. Replace `my-space` and the sample version numbers throughout.

**Check whether the previous release can run safely.**

> Compare the live and candidate versions on this test Space. Find the changed workshop time in the served files and check routing changes. Flag schema changes that could break the previous code. Show me how to verify the schedule before and after a rollback. Leave publishing settings and channels untouched.

## Hold a candidate release

1. Open **Versions**. Record the current live version ID, its number, and the **Publishing** setting. For this exercise, the current version is `v12`.
2. Open the live schedule and note the first workshop time. Keep a copy of the complete source.
3. Set **Publishing** to **Manual**. Make one visible change to the time in the source and publish from the project root.

```bash
sf check
sf publish --space my-space --json
sf versions list --space my-space
sf channels list --space my-space
```

The candidate should be `ready`. Open its version URL and check the new time. Check that the live URL still shows the old time. If there is no new version, look for `noop_publish` in the receipt. An identical publish can reuse existing output.

## Compare the files visitors get

A Git diff shows source changes. Two builds of the same commit can have different output. Compare the completed versions using [their served files](/versions#compare-what-you-uploaded-with-what-is-served).

Set `SPACE_ID` to the test Space ID. Copy both `ver_` IDs into `OLD_ID` and `NEW_ID`. Use an [API key](/api-keys) with permission to read the versions.

```bash
curl --fail-with-body -sS \
  "https://api.spacefast.com/v1/spaces/$SPACE_ID/versions/compare?baseVersionId=$OLD_ID&versionId=$NEW_ID" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Check `data.files` for the schedule and any changed assets. Follow the [cursor](/api/pagination) in `data.pagination` if there are more files. Add `&path=index.html` for a single file's contents with `versions:download` permission. A missing diff can mean the file was binary or too large to compare.

If the path behaves differently, compare the compiled [routing artifacts](/api/reference/versions/listspaceversionconventionartifacts) for both versions. Read the [artifact contents](/api/reference/versions/getspaceversionconventionartifactcontent) for `_redirects` and `_headers`. [Check the actual response](/guides/route-checks) too.

## Promote and restore

First confirm no one else has published or promoted since you recorded the live version. If the candidate is `v13`, promote it on the test Space.

```bash
sf promote v13 --space my-space
sf channels history live --space my-space
```

Reload the live schedule and check the new time. To restore `v12` exactly as saved, keep its original rewrites.

```bash
sf rollback v12 --no-refresh-rewrites --space my-space
sf channels list --space my-space
```

If the current rewrites must stay in effect, omit `--no-refresh-rewrites`. Spacefast can reuse the saved version when settings match. If a refresh is needed, Spacefast creates a new version from the old files. A [rollback](/versions#promote-and-roll-back) requires a retained, ready version.

Check which version `live` now points to. On a phone, open the live schedule as a visitor. Use [viewer access](/share) for a private test Space. Follow [an old newsletter link](/guides/route-checks#keep-an-old-link-working) and confirm that it opens the right workshop and shows the original time. Return **Publishing** to its original setting once the exercise is complete.

A rollback changes the code serving visitors. It leaves database writes in place. Check schema compatibility before rolling back an app. For lost records, use the [database recovery instructions](/guides/recover-data).
