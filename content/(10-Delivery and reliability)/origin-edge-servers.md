---
title: Origin and edge servers
description: Find where a request runs.
slug: infrastructure/origin-edge-servers
sidebar:
  order: 2
  label: Global network and origins
---

Edge servers receive visitor requests close to the requester and serve eligible cached responses. Origin servers hold your Space's current files, settings, and database, and produce uncached responses. A Space's origin location does not determine the DNS address or the edge location a visitor reaches.

## How a request flows

1. Your hostname resolves to an Anycast address. Network routing takes the visitor to a nearby edge location, where a load balancer checks traffic protections and Edge Cache.
2. When Edge Cache holds an eligible response, the edge returns it immediately without contacting the origin.
3. Requests that miss or bypass Edge Cache continue to the Space's origin data center. Each origin server is self-sufficient: the application runtime, files, database, and object cache run together on the same server so uncached dynamic requests avoid extra remote hops.

Origin Page Cache and Edge Cache are separate layers, but Page Cache lifetime and bypass rules influence which responses can be stored at the edge and for how long. An eligible origin response can be cached for subsequent visitors at both layers. See [Caching](/caching) for Spacefast's response and invalidation rules.

## Origin regions and network locations

Spacefast's origin data centers sit in Amsterdam, Burbank, Washington DC, and Dallas, paired with edge locations worldwide. An origin data center can also serve as an edge location for Spaces whose origin lives in another region.

| City | Code | Role |
| --- | --- | --- |
| Amsterdam | `AMS` | Origin and edge |
| Ashburn | `DCA` | Origin and edge |
| Dallas | `DFW` | Origin and edge |
| Los Angeles | `BUR` | Origin and edge |
| Atlanta, Chicago, Denver, Miami, New Jersey, New York, San Jose, Seattle, Toronto | `ATL`, `MDW`, `DEN`, `MIA`, `EWR`, `JFK`, `SJC`, `SEA`, `YYZ` | Edge |
| Frankfurt, London, Madrid, Milan, Paris, Stockholm, Vienna | `HHN`, `LHR`, `MAD`, `MXP`, `CDG`, `ARN`, `VIE` | Edge |
| Hong Kong, Mumbai, Osaka, Singapore, Sydney, Tokyo | `HKG`, `BOM`, `KIX`, `SIN`, `SYD`, `NRT` | Edge |
| Johannesburg, Santiago, São Paulo | `JNB`, `SCL`, `GRU` | Edge |

Network capacity and available locations can change over time. The public DNS address does not identify a Space's physical origin server.

Spacefast manages Space placement. An origin preference is chosen at creation time, not changed in place on an existing Space, and is not a per-request routing rule. Spacefast can relocate Spaces between server pools for hardware replacement, capacity balance, or performance, and [automated failover](/infrastructure/automated-failover) can temporarily shift the active origin.

Space replicas can span the United States and the European Union. Do not infer a single-region data-residency guarantee from an origin preference, a DNS answer, or the edge that served one request.

## Where request logs appear

[Edge request logs](/logs#edge-request-logs) record requests handled at the edge, including cache hits, rate limits, and security challenges that never reach the origin. [Access and runtime logs](/logs) record requests that reach the origin along with application output.

Use [Requests and bandwidth](/requests) for traffic totals. A missing origin log entry does not mean the edge never received the request.
