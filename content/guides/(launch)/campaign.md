---
title: Measure a campaign with consent
description: Preview tags, check consent, and compare visitor counts.
sidebar:
  order: 2
  label: Launch a campaign
---

Field School wants to measure visits to `/workshops/?utm_source=newsletter` before sending a campaign. Use a test Space with [Tag Manager](/tag-manager) and a separate test analytics property. A debug session can send real events to that property. Keep customer data out of your test URL.

**Check for duplicate page views before the newsletter goes out.**

> Review the workshop page and the preview tags on our test Space. Look for duplicate installations of the test measurement ID. Explain how to check that the newsletter link sends one page view after consent and none when blocked. Keep debug URLs private. Leave tags and releases unchanged.

## Create a draft

Replace `my-space` and `G-XXXXXXXXXX` with your test Space slug and measurement ID. Check for an existing tag with the same ID under [Customization](/customization) and in the effective tags. A second installation can count a visit twice.

```bash
sf tags --space my-space --environment preview
sf tags releases --space my-space
sf tags revisions create --space my-space --template google-analytics \
  --field measurementId=G-XXXXXXXXXX
```

Save the previous `preview` revision ID, if any. Set `DRAFT` to the new revision ID. Set `PAGE` to the full HTTPS campaign URL on the test Space.

```bash
sf tags revisions validate "$DRAFT" --space my-space
sf tags revisions diff "$DRAFT" --space my-space
sf tags debug --space my-space --environment preview --revision "$DRAFT" --url "$PAGE"
```

The template command builds a graph for the supplied tag. Stop if the diff removes tags you need. [Include the existing templates](/tag-manager#declarative-config-with-sf-tags-apply) in the draft and check the diff again. Record the reviewed `graphRevision` number. Keep the signed debug URL private.

## Test both consent decisions

Open the debug URL with the browser's Network panel open. Check that the tag requires analytics consent in the [revision graph](/api/reference/tags/getspacetagrevisiongraph). Use separate test profiles so saved decisions don't carry over.

1. With the default [privacy signal settings](/tag-manager#consent-policy), enable Global Privacy Control in one profile. Reload. The analytics tag should stay blocked. Check that the test measurement ID sends no page view.
2. Use a second profile without Global Privacy Control or Do Not Track. Grant analytics consent through your site's consent controls if required. Verify the page view reaches the test property with the expected campaign URL.
3. Revoke the debug session with `sf tags debug --space my-space --revision "$DRAFT" --revoke-session SESSION_ID`. Replace `SESSION_ID` with the session ID returned above.

If the tag fires while blocked, check the page for a second installation outside Tag Manager. If it never fires, check the consent category, trigger, and browser content blockers.

## Review and undo a preview release

Submit with `sf tags revisions submit "$DRAFT" --space my-space`. If review is required, a different team owner or admin must approve. The reviewer should inspect the diff again and use its current number for `GRAPH_REVISION`.

```bash
sf tags revisions approve "$DRAFT" --space my-space --graph-revision "$GRAPH_REVISION"
```

Practice rollback only if you have a prior published preview revision. Set `PREVIOUS` to its ID. Stop and review the current release if either command reports that someone else changed it.

```bash
sf tags releases set preview "$DRAFT" --space my-space --expected-current-revision "$PREVIOUS"
sf tags --space my-space --environment preview
```

Confirm the analytics tag appears on the preview. Restore the earlier release and check again.

```bash
sf tags releases rollback preview "$PREVIOUS" --space my-space --expected-current-revision "$DRAFT"
sf tags --space my-space --environment preview
```

The effective tags should match your starting point. The website version and the production tag release should be unchanged.

## Compare page views and visitors

In [Spacefast Stats](/stats), open **Stats → Visitors** to see how readers found the workshop and how long they stayed. For a single response, use [Edge Logs](/logs#edge-request-logs) to check its status and cache result.

After a campaign, choose the same Space and time range in each report. Run `sf analytics --space my-space --window 7d` for [edge traffic](/requests). Compare complete UTC days. The Space total includes other pages, so check the path and hostname before comparing it with a filtered campaign report.

A visitor who loads one HTML page, one stylesheet, and one image makes three requests. If all three reach the edge, return a status below 400 and pass the crawler filter, they count as three visitor requests. A browser tag can report one page view for that same visit, or none if the visitor declines. Daily unique visitors use a separate measure. Adding daily counts can count a returning visitor more than once.
