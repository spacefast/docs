---
title: IP ranges
description: Choose the right network for DNS records and IP allowlists.
slug: infrastructure/ip-ranges
sidebar:
  order: 5
  label: Data location and networking
---

A workshop page and the booking service it calls use different networks. Public DNS tells you where visitors enter Spacefast. To configure an IP allowlist for a booking service, first identify which part of your project makes the outbound request.

| Connection | Address to consider |
| --- | --- |
| Visitor opening your Space | The edge addresses Spacefast supplies for your hostname |
| Browser calling an external service directly | The visitor’s own network address |
| Managed app calling a service | The active origin’s shared outbound address, which can change |
| [Worker](/functions#outbound-http) calling a service | Cloudflare’s shared outbound network |
| Spacefast API or platform background service calling a service | The shared IPv4 and IPv6 prefixes in [Spacefast’s platform IP ranges](/api/reference/spaces/getipranges) |

## Inbound addresses

Anycast routes visitors to a nearby edge location even when the origin is in another region. [Spacefast DNS](/domains/dns) configures the inbound routing records automatically. With external DNS, copy the exact address and verification records Spacefast supplies for your hostname.

To [connect a custom domain](/domains), replace the example hostname and Space slug with your own. The first command attaches the domain. If it’s already attached, run only the second command to inspect DNS and certificate status.

```bash
sf domains add ilovespacefast.com --space ilove
sf domains diagnostics ilovespacefast.com --space ilove
```

The default inbound load-balancer range is `192.0.79.128/26`. Approved addresses can differ by hostname. Never pick an address from the range manually or copy one from another Space.

## Outbound origin connections

When the managed app calls an external API or database, the service sees the current origin’s outbound IP. That address can change during [automated failover](/infrastructure/automated-failover), a server migration or a move to a cloned or recreated Space.

[Workers](/functions#outbound-http) run separately. An allowlist for your origin won’t cover Worker requests. The [platform IP ranges](/api/reference/spaces/getipranges) apply to Spacefast’s own API and background services. They cannot tell you which address your app or Worker will use.

Other customers share these networks. Authenticate each request with a scoped credential, signed token or mutual TLS where supported. If your provider requires fixed IPs, confirm the applicable ranges with Spacefast support before changing the allowlist. [Test the connection from the runtime that will use it](/guides/network-access).

## Keep DNS and origin location separate

Changing DNS changes where visitors connect. It doesn’t move your origin or determine its outbound IP. If a page loads but the booking service rejects a call, check the provider’s request log for the caller, time and status before changing public DNS.
