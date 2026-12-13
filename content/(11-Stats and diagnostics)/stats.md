---
title: Spacefast Stats
description: See how visitors find and read your pages.
sidebar:
  order: 1
---

**Spacefast Stats** measures visits in the browser. Open [**Stats**](https://my.spacefast.com/?to=/:team/:space/stats) in your Space and choose **Visitors** to see how readers find a page and how much of it they read.

Suppose Field School sends a newsletter about a new workshop. Select the workshop in **Top pages**. Compare its visitors and referrers during the campaign, then check engaged time and scroll depth. To count reservations, use the app’s booking records.

| Question | Where to look |
| --- | --- |
| Did readers spend time on the workshop page? | **Stats → Visitors** |
| Did traffic spike after the newsletter went out? | [Stats → Requests](/requests) for traffic totals and [Edge Logs](/logs#edge-request-logs) for individual requests |
| Why did a booking fail? | [Logs](/logs) for the request and messages from your code |
| Who changed a sharing setting? | [Activity](/activity) |

## Browser stats (Spacefast Stats)

Spacefast Stats is in Private Beta. If you only see requests, check your team’s enrollment or join the waitlist in [**Team settings → Labs**](https://my.spacefast.com/?to=/:team/settings/labs). [Requests and bandwidth](/requests) are available independently.

### Requirements and controls

- **Team access.** Once your team has [Labs](/labs) access, open the Space as an editor. The Space’s settings and team policies determine whether it can collect visits.
- **Per-Space switch.** On **Stats → Visitors**, choose **Turn Off Stats** to stop collection and keep your history. **Turn On Stats** resumes measurement on subsequent visits.
- **Page settings.** Check `injection` and `stats` with `sf additions --json` for Space settings. Include the version ID in the [Page Additions API](/page-additions) to check a particular preview. You can read dashboard reports with [Comments](/comments) turned off.
- **Consent.** Review **Privacy Banner** and any consent tools in your app. While a visitor decides, Spacefast can count a visit without a visitor ID. Spacefast respects refusal and Global Privacy Control. A browser that blocks the tracker can still load your pages.

[Check for duplicate consent banners](/guides/consent-check) if you already run your own consent manager. [Measure a campaign with consent](/guides/campaign) to see how visitor choices affect coverage.

### Features included in Spacefast Stats

Choose a range of 7, 30 or 90 days for **Trends**. Your [plan](/pricing) determines the available history and event allowance.

| Measure | How to read it |
| --- | --- |
| Average daily visitors | A returning reader counts once on each day they visit. The range shows a daily average. |
| Page views | Loads measured by the browser tracker. One reader can view several pages. |
| Top pages and referrers | Find popular pages and the links readers followed to reach them. |
| Average engaged time | How long each measured page view kept the page in front of the reader. Views without a time measurement are excluded. |
| Scroll depth | How far readers scrolled on measured page views. Views without a scroll measurement are excluded. |

An unavailable measurement tells you nothing about how many people visited. If **Trends** cannot be reached, reload the page and check the affected panel again.

### Watch on the live Space

When page additions are on and you have the Space Bar, choose `Spacebar Stats` from the dashboard. The drawer on the published site lets you switch between **This page** and **Whole Space**. If the button says **Open**, it opens the published site without the drawer.

For a live snapshot in a supported [MCP client](/agents/mcp-server), use `show_space_stats` with `window` set to `now`. Replace `example` with a Space you edit. For history, use `7d`, `30d` or `90d`.

```json
{
  "name": "show_space_stats",
  "arguments": {
    "space": "example",
    "window": "now"
  }
}
```

## Third-party analytics tags

Use [Tag Manager](/tag-manager) for external analytics such as Google Analytics, Plausible or PostHog with consent controls and reviewed releases. You can also add a Google Analytics measurement ID or Google Tag Manager container ID under [**Customization**](https://my.spacefast.com/?to=/:team/:space/customization). Check [existing integrations](/customization) before adding another copy of a tag.

## Edge traffic stats

Open **Stats → Requests** to read [requests and bandwidth](/requests). If your team doesn’t have visitor analytics, **Stats** opens this report directly.

The edge counts HTTP requests even when a visitor declines measurement. Suppose the browser downloads the workshop HTML, a stylesheet and a photo once each. Those files account for three edge requests and can produce one measured page view. [Trace a visit](/guides/trace-request) to compare the sources.

Choose **Time period** to switch between windows. The dashboard labels periods in UTC.

| Window | Traffic by period |
| --- | --- |
| 48 hours | Hourly |
| 7 days | Daily |
| 30 days | Daily |

The **Traffic by Period** table shows requests and visitor requests. Use its field picker to show bandwidth. **Top Paths** ranks paths by visitor requests. See [pricing](/pricing) for cached and uncached traffic allowances.

### What counts as a view

The **Requests** total includes every HTTP request the edge answered. A request counts toward **Visitor requests** (the API field `views`) if the status is below 400 and the edge didn’t classify it as a crawler request. Assets and redirects qualify. Crawler traffic and responses with status 400 or higher explain the difference between the two totals.

**Visitors per day** averages distinct visitors over complete UTC days. The edge estimates daily visitors across all mapped hostnames independently of the status and crawler filters. Adding daily counts would count a returning visitor on each day. Find the daily numbers in the table for daily windows and under the visitor card for the hourly window.

### How edge stats work

The edge counts requests without adding scripts or setting cookies. This works even for a static HTML file with no JavaScript. Spacefast reads the traffic report from the edge when you open it.

Publish a version before reading traffic. A Space without a runtime can return `runtime_not_provisioned`. If the dashboard says **Requests Are Temporarily Unavailable**, select **Try Again**. Report errors can occur while the Space continues to serve traffic.

### Read edge stats from the CLI

From the linked project, run [`sf analytics`](/cli/reference/analytics#sf-analytics-space) to read the edge report.

```bash
sf analytics --window 30d --json
```

`--window` accepts `48h`, `7d` or `30d` and defaults to `7d`. Omit `--json` to see the totals, daily visitors, top paths and time series in the terminal.

### Read edge stats from the API

[Get the traffic report](/api/reference/activity/getspaceanalytics) for the same window. To calculate the request total, sum `series[].requests` across the returned buckets. The response has no separate window-level request count.

| Field | What it holds |
| --- | --- |
| `window`, `since`, `until` | Selected window and its time boundaries |
| `granularity` | `hourly` for `48h`, `daily` otherwise |
| `views` | Total visitor requests in the window |
| `bandwidthBytes` | Total bytes served |
| `series[]` | `bucket`, `requests`, `views` and `bandwidthBytes` per interval |
| `visitorsByDay[]` | `date` and `visitors` for each day |
| `topPaths[]` | Up to 10 paths with their `views` |
| `topHosts[]` | Up to 10 hosts with their `views` |
| `unavailable[]` | Panels that couldn’t be read, when present |

## CLI, API, MCP, and SDK

### Read Space analytics

These examples read seven days of **edge traffic**. Substitute your own Space slug or ID. In MCP, `show_space_analytics` displays the report and `getSpaceAnalytics` returns the underlying numbers. For [browser visitor measurements](#watch-on-the-live-space), use `show_space_stats`.

#### CLI

```bash
sf analytics --space example --window 7d
```

[CLI reference for sf analytics](/cli/reference/analytics#sf-analytics-space)

#### API

```bash
curl -sS "https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/analytics?window=7d" \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

[API reference for GET /v1/spaces/{spaceId}/analytics](/api/reference/activity/getspaceanalytics)

#### MCP

```json
{
  "name": "getSpaceAnalytics",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "window": "7d"
  }
}
```

[MCP server reference](/agents/mcp-server#available-tools) · [Tool schema for getSpaceAnalytics](/api/reference/activity/getspaceanalytics)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const traffic = await client.get("/v1/spaces/{spaceId}/analytics", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  query: { window: "7d" },
});
```

[TypeScript SDK reference](/api/sdk) · [API operation GET /v1/spaces/{spaceId}/analytics](/api/reference/activity/getspaceanalytics)
