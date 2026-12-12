---
title: Domain verification records
description: Publish the exact TXT records needed to prove control of a Space hostname when another site already holds it.
sidebar:
  order: 6
---

Most hostnames need no verification record, because the address records are enough. A TXT record appears only when the hostname is already in use elsewhere. Copy the exact record names and values from your domain's setup instructions.

## Get the records for your hostname

```bash
sf domains add example.com --space my-site
sf domains diagnostics example.com --space my-site
```

The Space's [**Domains**](https://my.spacefast.com/?to=/:team/:space/domains) setup page also shows the required records. When the domain uses [Spacefast DNS](/domains/dns), Spacefast writes the routing records automatically when you attach it to a Space; on external DNS, add the records wherever your DNS is managed. For the complete connection flow, see [Custom domains](/domains).

There are two kinds of verification records, and they prove different claims:

- An `atomic-domain-…` record proves you control a hostname that another site on the same infra already uses.
- A `_spacefast-claim.<domain>` record moves a hostname away from another Space.

Do not substitute one for the other or construct a TXT value from an example. Collision messages never reveal which other customer or site holds the hostname.

## When an `atomic-domain-` record is required

A hostname already attached to a site elsewhere on the same infra, such as WordPress.com or Pressable, can require an extra TXT record before it can attach to Spacefast. Spacefast retrieves that unique proof and includes it in the DNS instructions.

The value starts with `atomic-domain-` and belongs at the exact hostname being verified. The apex (`example.com`) and `www.example.com` each receive a unique value when both are verified.

Publish only the currently required verification value at each hostname. Multiple distinct TXT values starting with `atomic-domain-` at the same hostname can prevent verification, even when one matches Spacefast's instructions. Remove a superseded `atomic-domain-` value when moving the hostname. Keep unrelated TXT records, including email authentication records.

A `CNAME` cannot coexist with a TXT record at the same hostname. Follow Spacefast's address-record instructions instead.

## Resolve a domain held by an older site

If you recognize the domain as attached to an older site you control, detach it from that older site first. Do not cancel the domain registration or DNS service.

When you cannot detach the domain from the older site, publish the TXT verification record for the apex hostname and, when requested, for `www`. A `www` verification record is rarely needed when `www` is a `CNAME`, but it can still be required if another site previously claimed `www` as a separate alias.

## Check and retain the proof

```bash
sf domains check example.com --space my-site
sf domains diagnostics example.com --space my-site
```

DNS propagation can delay a successful check. Inspect every hostname in diagnostics; a verified apex does not prove that `www` is ready.

Keep required verification records after setup so future checks can still prove control. A domain's verification state, routing readiness, and [TLS certificate](/domains/tls-certificates) state are separate. A TXT record alone does not make the hostname live.
