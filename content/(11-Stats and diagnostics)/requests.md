---
title: Requests and bandwidth
description: Count HTTP requests and response bytes.
sidebar:
  order: 2
---

Open **Stats → Requests** to investigate bandwidth, request volume and busy paths. These measures work at the edge, including requests that never run your application.

| Measure | How to read it |
| --- | --- |
| Requests | Every HTTP request in the selected window, including assets, crawlers, redirects and errors. |
| Bandwidth | Response bytes served over that window. |
| API field `views` | Requests classified as non-crawler with response status below 400. This includes assets and redirects. |
| Daily visitors | Daily estimates. The same visitor can appear on multiple days, so adding them overstates period uniques. |

## Read the traffic report

In a linked project, request the past week. See [the same report across interfaces](/stats#read-space-analytics) for complete requests.

```bash
sf analytics --window 7d --json
```

Use [getSpaceAnalytics](/api/reference/activity/getspaceanalytics) over HTTP or `show_space_analytics` in a supported MCP client. Treat an unavailable panel as unknown. Compare the same hostnames and time windows.

With an authenticated [TypeScript SDK](/api/sdk) client and the ID of a Space you can read, use the same seven-day window.

```ts
const traffic = await client.get("/v1/spaces/{spaceId}/analytics", {
  path: { spaceId },
  query: { window: "7d" },
});
console.log(traffic.bandwidthBytes);
```

For an HTTP integration, use `GET /v1/spaces/{spaceId}/analytics?window=7d` with your normal API authentication. In MCP, look for `getSpaceAnalytics` in the available tools.

## Follow one request

Use [Edge Logs](/logs) for an individual URL, status, cache result and duration. Access logs show requests that reached the origin. App logs contain messages your code emitted. A cache hit can leave no trace in either of those logs.

[Spacefast Stats](/stats) answers questions about readers and engagement. [Trace a visit](/guides/trace-request) to investigate a mismatch.
