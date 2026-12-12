---
title: Traffic Rules and firewall
description: Block or challenge requests at the edge, bypass edge cache, and understand Spacefast DDoS protection, Defensive Mode, and rate limiting
---

Traffic Rules run at the edge to block or challenge requests (`firewall`) or skip the edge cache (`cache.bypass`) based on request attributes such as path, country, IP, or headers. Every Space also includes automatic edge DDoS protection, browser challenges (Defensive Mode), and traffic rate limiting with no setup required.

## Where Traffic Rules live

| Source | `origin` | Takes effect |
| --- | --- | --- |
| `firewall` and `cache.bypass` in `spacefast.config.ts` or `sf.jsonc` | `config` | On publish |
| Space settings: [**Traffic Rules**](https://my.spacefast.com/?to=/:team/:space/rules), `sf rules add`, or [`updateSpace`](/api/reference/spaces/updatespace) | `overlay` | On save, without a publish |

Settings rules evaluate before config rules. A settings rule with the same `name` and kind replaces the config rule at the edge. Put rules that ship with your code in `spacefast.config.ts`, and use Space settings for urgent blocks or bypasses that must apply immediately.

A Space provisions its edge on its first publish. Validation, pause, and resume fail with [`traffic_rules_unavailable`](/errors/traffic_rules_unavailable) until the Space has published once.

## Declare Traffic Rules

Configure `firewall` and `cache.bypass` in `spacefast.config.ts` (the same keys work in `sf.jsonc`):

```ts spacefast.config.ts
import { defineConfig } from "spacefast/config";

export default defineConfig({
  firewall: [
    { name: "protect-admin", action: "challenge", match: { path: "/admin/*" } },
    {
      name: "block-logins",
      action: "block",
      status: 403,
      match: { path: "/wp-login.php*" },
    },
  ],
  cache: {
    bypass: [
      { name: "fresh-api", match: { path: "/api/*" } },
      { name: "previews", match: { query: { preview: { op: "exists" } } } },
    ],
  },
});
```

| Field | Type | Default | What it does |
| --- | --- | --- | --- |
| `name` | string | none | Lowercase letters, digits, `-`, and `_`, up to 61 characters; not all digits or reserved words (`add`, `validate`, `preview`, `bulk`, `ingress-allowlist`, `suspend-all`, `restore-all`); unique within its list |
| `description` | string, max 255 chars | none | Notes what the rule does |
| `action` | `"block"` \| `"challenge"` | required (firewall) | `block` answers without reaching the Space; `challenge` asks for human proof |
| `status` | integer, `400` to `499` | `403` | HTTP status for blocked requests (`block` only) |
| `match` | object | required | Request attributes to compare (at least one field) |
| `any` | boolean | `false` | When `true`, any matching field triggers the rule; otherwise all fields must match |

Each list stops at the first matching rule. Firewall rules never match platform-reserved internal transport paths.

### Match fields and operators

| Field | Supported operators |
| --- | --- |
| `path`, `host` | `eq`, `neq`, `in`, `contains`, `startsWith`, `endsWith`, `wildcard` |
| `method`, `country`, `asn` | `eq`, `neq`, `in` |
| `ip` | `eq`, `neq`, `in`, `inCidr` |
| `userAgent`, `referer` | `eq`, `neq`, `in`, `contains`, `startsWith`, `endsWith`, `wildcard`, `exists` |
| `header`, `cookie`, `query` | Same as `userAgent`, keyed by name (for example `{ "x-api-client": { op: "exists" } }`) |
| `extension` | `eq`, `neq`, `in`, `exists` (without the leading dot) |
| `ja3`, `ja4` | `eq`, `in`, `exists` |

Shorthand values expand as follows: a string with `*` uses `wildcard`, any other string uses `eq` (text fields ignore case), an array uses `in`, and an `ip` string with `/` uses `inCidr`. Use an explicit clause object for everything else (`{ op: "startsWith", value: "/admin/" }`, `{ op: "in", values: ["RU"], not: true }`, `{ op: "exists" }`). Read the full catalog via [`getTrafficRuleCatalog`](/api/reference/spaces/gettrafficrulecatalog).

## Add, inspect, and remove settings rules

Add Space settings rules without publishing from the CLI or dashboard:

```bash
sf rules add --kind firewall --action challenge --path '/wp-login.php*'
sf rules add --kind firewall --action block --country US,CA --not country
sf rules add --kind cache-bypass --path '/api/*' --name fresh-api
sf rules list
sf rules remove block-logins --kind firewall
```

To add a rule in the dashboard:

1. Open the Space's [**Traffic Rules**](https://my.spacefast.com/?to=/:team/:space/rules) page and select **New Rule**.
2. Choose **Firewall** or **Cache**.
3. Configure the match pattern and action.
4. Select **Create Rule**.

Use **Move up** and **Move down** to reorder rules, or **Remove** to delete Space settings rules. To edit a config rule without publishing, select **Override in Dashboard** to copy it into Space settings.

The **Edge Allowance** card and `sf rules list` (`listSpaceTrafficRules`) show each rule's placement (**Edge** or **Origin**) and state (`live`, `pending`, `over_quota`, `invalid`, `failed`, `suspended`, `disabled`, or `unknown`). Duplicate rules or duplicate names are reported under `collapsed`.

To write settings rules over the API, read the Space with [`getSpace`](/api/reference/spaces/getspace), send back the full `config` with your updated `config.firewall` or `config.cache.bypass` arrays via [`updateSpace`](/api/reference/spaces/updatespace), and pass `settingsDigest` as `baseSettingsDigest` to avoid overwriting concurrent edits.

## Test a URL and validate rules

Evaluate firewall and cache-bypass rules locally without sending requests to your Space:

```bash
sf rules test /wp-login.php --country RU
sf rules test /api/orders --file spacefast.config.ts
sf rules validate
```

`sf rules validate` checks your config file against the grammar and edge limits, printing field paths such as `firewall[0].match.country` and exiting `2` on errors (same check as [`validateSpaceTrafficRules`](/api/reference/spaces/validatespacetrafficrules)).

On the Space's [**Traffic Rules**](https://my.spacefast.com/?to=/:team/:space/rules) page, open **Test a request against your rules** under the rule list to test a path with optional **Country**, **IP address**, **User agent**, **Header**, or **Cookie** values. The dashboard tester does not accept method, ASN, referrer, JA3, or JA4 inputs, so rules using those fields may behave differently at the edge.

## Pause and resume all rules

Pause every Traffic Rule at once without deleting them:

```bash
sf rules pause
sf rules resume
```

In the dashboard, select **Pause All Edge Rules** and **Resume**. Over the API, call [`pauseSpaceTrafficRules`](/api/reference/spaces/pausespacetrafficrules) and [`resumeSpaceTrafficRules`](/api/reference/spaces/resumespacetrafficrules). Pause and resume apply immediately without a publish. Rules added while paused stay parked until resumed.

## Place redirects and headers at the edge

By default, your Space answers redirects and header rules at origin. To move eligible rules to the edge, set `config.placement.edge` to `true` via [`updateSpace`](/api/reference/spaces/updatespace); the change applies at the next publish. Rules the edge cannot evaluate faithfully (such as path captures, proxies, `404` rules, or redirects outside `301`/`302`/`307`/`308`) remain at origin. Publishing with edge placement while rules are paused fails with [`traffic_rules_placement_incomplete`](/errors/traffic_rules_placement_incomplete).

### When rule changes take effect

| Change | Takes effect |
| --- | --- |
| `firewall` or `cache.bypass` in `spacefast.config.ts` or `sf.jsonc` | On publish |
| `firewall` or `cache.bypass` in Space settings | On settings save |
| `redirects`, `rewrites`, or `headers` in Space settings | Immediately on a Space with a live version, else first publish |
| `_redirects`, `_headers`, or config `redirects`, `rewrites`, `headers` | On publish |
| Pause or resume | Immediately |
| `placement.edge` | Next publish |

## Automatic DDoS protection

Spaces include platform-level protection against denial-of-service and distributed denial-of-service (DDoS) attacks automatically at the edge with no setup or plugin required.

Inbound requests arrive through an Anycast IP range that connects visitors to a nearby Spacefast edge data center without exposing origin addresses directly. At the edge, a load balancer answers eligible requests from Edge Cache, applies rate limiting and traffic classification, and filters repeated or unwanted traffic before it consumes origin compute. Send traffic directly to Spacefast DNS rather than stacking a third-party proxy in front whenever possible, because extra proxies can mask client IPs and interfere with edge classification and TLS HTTP-01 checks.

## Defensive Mode and browser challenges

Defensive Mode uses edge browser challenges to reduce unwanted automated traffic. Most challenges are automated proof-of-work checks that pass in up to five seconds, though the platform can escalate to an interactive checkbox. Spacefast also challenges suspicious traffic independently of Defensive Mode (such as spoofed crawlers), so seeing a browser-check page does not by itself mean manual or Automatic Defensive Mode is active.

| Trigger | Behavior |
| --- | --- |
| Manual Defensive Mode | Lasts from 30 minutes to seven days. Contact Spacefast support if site-wide protection is needed during an incident. |
| Automatic Defensive Mode | Enabled temporarily after an origin compute-limit event recorded internally as HTTP `599` (a compute worker was not available in time, even if CPU is not maxed out). Can auto-extend while conditions persist; legitimate visitors are challenged at most once per hour. |
| Traffic classification | Triggered when a request matches an abusive or spoofed pattern, such as a spoofed crawler, even while Defensive Mode is off. |
| Firewall `challenge` rule | A `sf rules` rule with `action: "challenge"` targets patterns you define, independently of site-wide Defensive Mode. |

Challenge responses return HTTP `403`. The platform challenge system cannot be fully disabled. Recognized legitimate traffic (including essential commerce callbacks) has built-in exceptions that also apply to firewall `challenge` rules, but always test critical webhooks and integrations after adding challenge rules.

## Edge rate limiting (`429`) vs. capacity (`599`) and challenges (`403`)

The edge classifies traffic by request rate, URL pattern, `User-Agent`, proxy traits, and connection signals rather than IP address alone. Exact thresholds evolve with traffic; do not build applications around an undocumented requests-per-second cap.

- **True edge rate limit (`429`)**: The request matched an edge rate limit and appears as `429` in [edge request logs](/logs#edge-request-logs) and [Stats](/stats). Bursts of `429`s can also accompany a DDoS event or crawl loops hitting `404` URLs.
- **Origin compute limit (`599`)**: A visitor-facing rate-limit page can represent an internal HTTP `599` event (no compute worker available in time). Compare edge logs and origin logs rather than assuming every visible `429` is a request-rate rule.
- **Application admission limit (`429` + `Retry-After`)**: Spacefast bounds concurrent application work. Respect `Retry-After` and back off exponentially.
- **Browser challenge (`403`)**: Belongs to Defensive Mode or traffic classification, not rate limiting. See [HTTP status codes](/infrastructure/http-status-codes) for all platform-controlled codes and [API rate limits](/api/rate-limits) for `api.spacefast.com` limits.

### Send an accurate `User-Agent` from your own automation

Send a specific, accurate `User-Agent` (such as `ExampleMonitor/1.0`) from every monitor, webhook, sync job, or API client you control instead of generic library defaults. Never copy a browser or `Googlebot` `User-Agent`: spoofed crawler headers from outside Google's network trigger an HTTP `403` challenge and do not show how Spacefast treats genuine search crawlers.

### Verify or report unexpected blocks

Inspect edge and origin logs together for the affected hostname and UTC window:

```bash
sf logs edge --space my-site --status 429
sf logs edge --space my-site --status 403
sf logs access --space my-site
```

When reporting an unexpected challenge or false-positive rate limit to Spacefast support, include the affected Space and hostname, exact UTC timestamps, full request URLs, source IP addresses, complete `User-Agent` headers, and whether any third-party proxy sits in front of the Space.

## Limits

| Limit | Value |
| --- | --- |
| Rules per `firewall` or `cache.bypass` list | 50 |
| Comparisons per firewall rule | 47 |
| Comparisons per cache-bypass rule | 50 |
| Values in one `in` or `inCidr` clause | 1,000 |
| Characters per value | 4,096 |
| Characters per header, cookie, or query name | 128 |
| Characters in `description` | 255 |
| Rules active at the edge | Set by the edge (shown in **Edge Allowance**) |

Space settings and config files each keep their own lists. Keyed fields count one comparison per key, and a firewall rule with `any: true` uses one edge slot per comparison.

## CLI, API, MCP, and SDK

### List Space traffic and firewall rules

#### CLI

```bash
sf rules list --space quiet-harbor
```

Reference: [CLI reference: sf rules list](/cli/reference/rules#sf-rules-list-space)

#### API

```bash
curl -sS https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/rules \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: GET /v1/spaces/{spaceId}/rules](/api/reference/spaces/listspacetrafficrules)

#### MCP

```json
{
  "tool": "listSpaceTrafficRules",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: listSpaceTrafficRules](/api/reference/spaces/listspacetrafficrules)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const rules = await client.get("/v1/spaces/{spaceId}/rules", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: GET /v1/spaces/{spaceId}/rules](/api/reference/spaces/listspacetrafficrules)
