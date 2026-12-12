---
title: What Spacefast manages
description: Check managed delivery, failover, and server settings.
---

Spacefast runs on managed global infra. Most of it needs no setup from you: [TLS certificates](/domains/tls-certificates) renew automatically, failover moves traffic without a republish, and [Traffic Rules and edge protection](/traffic-rules) work with no plugin. These pages cover the underlying network, hardware, and runtime controls. [Workers](/functions) run separately and have their own outbound network rules.

## What to check yourself

Connect your domain and [verify DNS](/domains/verification). Choose [who can open the Space](/share) and check [plan allowances](/pricing) before announcing it. Failover keeps requests moving when an origin fails. To undo a code change, [roll back the version](/versions). Use [database backups](/exports) to recover records.

## Network and availability

**[Origin and edge servers](/infrastructure/origin-edge-servers)**

The edge receives requests close to your visitors; self-sufficient origin servers handle uncached requests.

**[Automated failover](/infrastructure/automated-failover)**

Primary and secondary origins sit in separate data centers. When the primary fails, traffic shifts automatically without a republish or DNS change.

**[IP ranges](/infrastructure/ip-ranges)**

Inbound Anycast edge addresses, shared outbound origin pools, and Workers outbound networking.

**[HTTP status codes](/infrastructure/http-status-codes)**

Platform-controlled status codes for rate limits, security challenges, suspension, and maintenance.

## Origin runtime

**[Server specifications and settings](/infrastructure/server-specs-settings)**

Managed origin specs, plan compute allowances, compression defaults, and configuration boundaries.

**[Filesystem permissions](/infrastructure/filesystem-permissions)**

How immutable published versions differ from runtime storage and temporary read-only containment.

## Related guides

- [TLS certificates](/domains/tls-certificates) and [Domain verification records](/domains/verification) under Domains
- [Traffic Rules and firewall](/traffic-rules): edge firewall, DDoS mitigation, Defensive Mode, and edge rate limiting
- [Response headers](/headers): security headers, CORS, and HSTS
- [Logs](/logs): edge request logs, origin access logs, runtime output, and build logs
