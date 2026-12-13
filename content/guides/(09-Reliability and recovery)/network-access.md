---
title: Connect to an IP-restricted API
description: Identify the caller before allowing IPs.
sidebar:
  label: Reach a restricted API
  order: 3
---

Your workshop page reaches Spacefast through an edge address. An outbound request from the managed app, a Worker or the Spacefast API can come from different networks. The IP you see in public DNS only describes the inbound path.

**Find which service calls the restricted API.**

> Trace the workshop page’s API request in the project source. Identify whether the browser, a Worker, the managed app or a platform service makes the call. Explain which IP ranges apply and how to confirm the caller in the provider’s test logs. Keep credentials private and leave the allowlist unchanged.

## Identify the caller

| Caller | Check |
| --- | --- |
| Browser | The visitor’s network originates the request. Keep service secrets on the server. |
| Managed app | Origin egress can change after failover or relocation. |
| Worker or framework server | Worker egress uses separate shared infrastructure. |
| Spacefast platform service | Read the documented scope of the published IP ranges for that service. |

The [platform IP ranges](/api/reference/spaces/getipranges) describe infrastructure used by the Spacefast API and its background services. They do not establish which IP a particular Space or JavaScript Worker will use.

Prefer authentication through a scoped credential, signed request or mutual TLS where supported. If an external service requires fixed IPs, confirm the applicable ranges and support for that caller with Spacefast before changing the allowlist. Shared IPs alone cannot identify your Space.

## Confirm the result

Use a harmless authenticated read against the service’s test environment from the same runtime as the final integration. Check the provider’s request log for the intended identity, status and time. Repeat after any move between a Worker and a managed route.

Keep tokens and private request data out of screenshots. If the service rejects the request, compare its account permissions, network policy and the caller you identified. [Read about inbound and outbound addresses](/infrastructure/ip-ranges).
