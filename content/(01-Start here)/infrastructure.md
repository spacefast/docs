---
title: How Spacefast serves your project
description: Follow traffic from the edge to the active origin.
sidebar:
  label: How requests are served
  order: 6
---

A visitor opens Field School’s workshop schedule and reserves a place. Both requests go to the same hostname. A nearby edge server can serve a cached schedule. To confirm the booking, the app has to check availability and save a reservation.

## From a domain to a response

1. **The edge receives the request.** Anycast routes visitors to a nearby network location. Spacefast handles HTTPS, renews [TLS certificates](/domains/tls-certificates) and applies the relevant [traffic rules](/traffic-rules).
2. **The edge checks the cache.** An eligible page or image can load from [cache](/caching) without a trip to the origin. Keep private responses out of shared caches.
3. **The selected route handles any remaining work.** A [Worker](/functions) can run JavaScript for selected routes. The active origin serves uncached files and runs the managed app, including the booking operation.
4. **You can trace the response.** Check [Edge Logs](/logs#edge-request-logs) for the cache result, **Access** for requests that reached the origin and **App** for messages from your code.

| Request | Path through Spacefast | Evidence |
| --- | --- | --- |
| A cached schedule | Browser → edge cache → browser | A cache hit in Edge Logs. The origin may have no entry. |
| A reservation | Browser → edge → app at the active origin → database | An uncached response and a saved booking. |
| A schedule after an origin failure | Browser → edge → secondary origin after failover | The address stays the same. Check the response and the incident status. |

[Follow a request in detail](/request-lifecycle) or [trace a visit on your own Space](/guides/trace-request).

## What to check yourself

Before sharing the link, [verify your DNS records](/domains/verification), check [who can open the Space](/share) and review [resource limits](/limits) and [plan allowances](/pricing). If your app calls another service, check [which network it uses](/guides/network-access).

| What went wrong? | What helps? |
| --- | --- |
| The active origin or its data center failed | [Automatic failover](/infrastructure/automated-failover) can route requests to a second origin. |
| A public page returns a server error | An edge server may still have an eligible [cached response](/caching). Check the origin error even if the page loads. |
| A release broke the booking form | Compare [versions](/versions) and [roll back the release](/guides/release-recovery) if needed. |
| An import overwrote reservations | Identify a [database backup](/exports) from before the import. |

[Practice recovery](/guides/recovery-drill) to find out which copies of the code, records and uploads you need.

## Network and availability

- [Origin and edge servers](/infrastructure/origin-edge-servers) explains where Spacefast handles each request.
- [Automated failover](/infrastructure/automated-failover) covers continuous replication and how Spacefast switches origins without changing DNS.
- [IP ranges](/infrastructure/ip-ranges) distinguishes visitor addresses from the networks that call external services.
- [HTTP status codes](/infrastructure/http-status-codes) covers rate limits, security challenges, suspension and maintenance.

## Origin runtime

- [Server specifications and settings](/infrastructure/server-specs-settings) lists compute allowances, compression defaults and settings you can change.
- [Filesystem permissions](/infrastructure/filesystem-permissions) explains which files belong to a published version, where the app can write and when storage can become read-only.

## Related guides

- [Set up a domain with Spacefast DNS](/domains/dns)
- [Manage traffic rules, firewall protection, Defensive Mode and rate limits](/traffic-rules)
- [Set response headers for security, CORS and HSTS](/headers)
- [Read edge, access, app and build logs](/logs)
