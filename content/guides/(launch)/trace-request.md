---
title: Trace a visit from the browser to the origin
description: Compare browser, edge and origin activity.
sidebar:
  label: Trace a request
  order: 5
---

Use a Space you can inspect. Pick one public page and one harmless, signed-in read. Record the hostname, path, time including time zone, and version. Keep credentials and complete private URLs out of shared notes.

**Explain what happened to one workshop page load.**

> Use the hostname, path and visit time I provide. Match the page, stylesheet and photo to Edge Logs for this Space. Show which requests reached the origin and where the evidence is missing. Explain how one browser page view in Spacefast Stats can produce several edge requests. Omit private URLs and visitor details.

## Follow the public page

1. Open a fresh browser profile. In the network panel, reload the page and record the HTML response, one stylesheet and one image. Note which came from the browser cache.
2. Open [Stats → Requests](/requests) to see aggregate traffic. Open [Logs → Edge Logs](/logs#edge-request-logs) for the same hostname and a short window around the visit. Match the paths and inspect status, cache outcome and timing.
3. For a request sent to the origin, check **Logs → Access**. If your handler logged a message, inspect **Logs → App**. Allow time for logs to arrive.
4. Open **Stats → Visitors** if [Spacefast Stats](/stats) is enabled and measurement was allowed. Look at trends for the page. These reports may combine several visits.

If the HTML, stylesheet and photo each reached the edge once, those files account for three requests. If all three were cache hits, the origin handled none of them. The browser could record one page view. This example excludes other files and measurement requests.

## Compare the signed-in read

Use a test account to open its own records. Check that the response stays private. In another profile, request the same path and verify that the first account’s data never appears. For an unexpected response, compare the effective route and the version that answered.

```bash
sf routing inspect --url /workshops
sf routing compute
sf fetch /workshops --status --headers --json
sf logs edge --json
sf logs --json
sf logs runtime --json
```

Run these commands from the linked project, replacing `/workshops` with your test path. The first reads local routing rules. The second reads effective live routing. The remaining commands inspect the response and recent logs. For a preview, use the exact preview hostname in the dashboard and request that version URL.

To verify the linked Space’s main address after a release, set `VERSION_ID` to the expected live version ID from the receipt. Run `sf fetch / --verify "$VERSION_ID" --json`. Check the returned status and version before reporting success.

## Automate the same investigation

| Need | Operation |
| --- | --- |
| Traffic totals | [getSpaceAnalytics](/api/reference/activity/getspaceanalytics) |
| Requests that reached the edge | [listSpaceEdgeLogs](/api/reference/activity/listspaceedgelogs) |
| Origin requests | [listSpaceAccessLogs](/api/reference/activity/listspaceaccesslogs) |
| Messages emitted by code | [listSpaceRuntimeLogs](/api/reference/activity/listspaceruntimelogs) |

A missing app log can mean a cache hit, a handler that emitted nothing, or an ingestion delay. Use the edge result and request time before deciding the application failed.
