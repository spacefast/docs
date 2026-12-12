---
title: Automated failover
description: How real-time regional replication and graceful cache failover keep Spaces available when an origin fails.
---

Every Space runs on infra with primary and secondary origin servers in different geographic data centers. Real-time replication keeps the two servers synchronized so Spacefast can shift traffic automatically if the primary server or its data center becomes unavailable.

## Real-time replication

The primary and secondary origin servers mirror each other, running the same software with synchronized data for every Space on the pool. Spacefast continuously replicates Space data from primary to secondary in real time.

Keeping the two copies in separate geographic data centers protects Spaces from localized hardware failures or data-center outages.

## Monitoring and traffic failover

Spacefast continuously monitors primary origin health and performance. When a failure or severe degradation requires a switch, traffic moves immediately to the secondary server in the paired data center. Once the primary is restored, traffic returns to it automatically.

You do not need to republish your Space or change its DNS records. The public address reaches the [edge network](/infrastructure/origin-edge-servers), which routes requests to whichever origin is active.

Because a failover changes the active origin location and outbound IP address, do not treat either value as a permanent identifier for your Space. See [IP ranges](/infrastructure/ip-ranges) before integrating with an external service that requires an IP allowlist.

## Graceful failover for cached pages

Graceful failover is separate from origin and data-center failover. If a code or runtime error causes an origin to return an HTTP `5xx` error, Edge Cache may serve an already cached version of the page instead.

Graceful failover keeps eligible cached pages available during an origin error, but it does not repair the underlying error or generate cached copies for responses that were never eligible and stored. Personalized pages, bypassed API calls, and writes still require a healthy origin. See [Caching](/caching) for what Spacefast caches.

## Data location

Because the redundant copy used for automated failover lives in a different region, an origin preference cannot restrict all Space data to one geography. Spacefast can store Space data in both the United States and the European Union.
