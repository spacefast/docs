---
title: IP ranges
description: Understand Spacefast inbound Anycast addresses, shared outbound origin pools, and Workers outbound networking.
---

Spacefast uses separate IP addresses for inbound visitor traffic and outbound connections from origin servers. When a domain uses [Spacefast DNS](/domains/dns), Spacefast configures inbound routing records automatically; on external DNS, copy the exact records Spacefast returns for your hostname. Inbound addresses route visitors to the edge and never identify the physical server running your Space.

## Inbound addresses

Spacefast routes inbound traffic through an Anycast network, connecting visitors to a nearby edge location even when your Space's origin sits in another region. The DNS addresses returned for your domain are edge load-balancer addresses, not individual origin server addresses.

Connect a custom domain through the [custom domain flow](/domains). The CLI and dashboard return the exact required address and verification records:

```bash
sf domains add example.com --space my-site
sf domains diagnostics example.com --space my-site
```

The default inbound load-balancer CIDR range is `192.0.79.128/26`, but the approved addresses for your hostname can differ. Never pick an address from that range manually or copy one from another Space. Always use the addresses Spacefast supplies for your setup.

## Outbound origin connections

When your Space's origin makes an outbound connection to an external API or database, it uses the outbound address of its current origin server. That address is not permanent. It can change during [automated failover](/infrastructure/automated-failover), automatic server migration, or when a cloned or recreated Space lands on another server.

[Workers](/functions#outbound-http) run separately and make outbound requests from Cloudflare's shared network, so an allowlist built around origin server addresses never covers Workers.

Outbound origin ranges are shared with other sites on the same infra. Adding an entire infra range to an allowlist does not authenticate your Space, and pinning a single observed IP breaks as soon as failover or relocation occurs. Authenticate outbound requests with API keys, signed tokens, or mutual TLS instead. If an external provider strictly requires an IP allowlist, contact Spacefast support before relying on any fixed address.

## Keep DNS and origin location separate

A public DNS lookup shows where inbound traffic enters the edge network. It does not reveal a permanent origin location or the outbound IP address your Space uses, and changing DNS does not move an origin region.
