---
title: Replication and automatic failover
description: Understand replication and failover.
slug: infrastructure/automated-failover
sidebar:
  label: Replication and failover
  order: 4
---

Spacefast continuously copies Space data to a second origin in a different data center. If the primary origin becomes unavailable, Spacefast can switch requests to the secondary automatically. Visitors keep using the same address. You can leave DNS and the published version alone.

## Real-time replication

The two origins run the same software. As the primary saves changes, Spacefast replicates them to the secondary in real time. Keeping the copies in separate data centers protects against a server or data-center outage.

A bad import can overwrite bookings on both copies. To recover earlier records, find a [database backup](/exports) from before the import. If a release introduced a bug, inspect the [version history](/versions). Rolling back code leaves application data in place.

## Monitoring and traffic failover

Spacefast monitors the primary origin’s health and performance. A failure or severe slowdown can trigger a switch. The [edge network](/infrastructure/origin-edge-servers) routes requests to the active origin and can switch back when the primary recovers.

A request in progress can be interrupted. If a student submits a booking and the connection drops, check the saved reservations before retrying. The write may have succeeded even if the confirmation never reached the browser. Where an API operation supports [idempotency](/api/idempotency), reuse the same key for a retry of the same operation.

The active origin’s outbound IP address can change during a switch. Review [network requirements](/guides/network-access) before connecting to an external service that uses an IP allowlist.

## Graceful failover for cached pages

An edge server can sometimes keep a public page available even when the active origin returns an HTTP `5xx` error. This requires an eligible response already stored in [cache](/caching). The edge can serve that copy without switching origins.

A workshop description might still load while reservations fail. Personalized pages, requests that bypass the cache and writes still need a working server. Compare the public page and the failed booking in [Logs](/logs). Check the origin error even if the public page looks healthy.

## Data location

Spacefast can store copies of Space data in both the United States and the European Union. Selecting a preferred origin cannot guarantee that all copies stay in one region.

If your project has a residency requirement, a recovery deadline or a limit on acceptable data loss, confirm those requirements before launch. [Practice recovering the project](/guides/recovery-drill) to check your own recovery steps.
