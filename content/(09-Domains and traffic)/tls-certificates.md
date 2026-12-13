---
title: TLS certificates
description: Check HTTPS and troubleshoot certificate issuance.
slug: domains/tls-certificates
sidebar:
  order: 6
  label: HTTPS and certificates
---

Spacefast provisions and renews Transport Layer Security (TLS) certificates (often called SSL certificates) for your Space's hostnames automatically. When a custom domain uses [Spacefast DNS](/domains/dns) (including domains registered through Spacefast), Spacefast writes the required routing records and sets up HTTPS automatically with no manual DNS changes. On external DNS, issuance starts once the hostname resolves to Spacefast with a reachable validation path.

> [!NOTE]
> **SSL vs. TLS**
>
> TLS is the modern successor to SSL. The UI and API still use the familiar name SSL in some fields, even though every version of the legacy SSL protocol is disabled.

## Provisioning and renewal

Spacefast issues certificates through Let's Encrypt and Google Trust Services. Issuance uses the ACME HTTP-01 challenge, so each hostname must resolve to the supplied infra addresses and allow the certificate authority to fetch its challenge over HTTP.

If your domain uses Spacefast DNS, attaching a hostname to a Space configures its routing records automatically (attaching either the apex or `www` sets up both names in that pair) so validation and certificate issuance run on their own. You only need to intervene if pre-existing conflicting records (`A`, `AAAA`, `CNAME`, or `ALIAS`) or restrictive `CAA` records in the zone block issuance. Clear conflicting records in a Spacefast DNS zone with [`sf domains dns replace`](/cli/reference/domains#sf-domains-dns-replace-domain).

The apex (`example.com`) and `www` (`www.example.com`) are validated and managed independently. One hostname can have an active certificate while the other is still pending or reporting an error. Check every hostname returned by your domain setup.

Renewals happen automatically with no routine maintenance. Failed attempts are requeued automatically, and consecutive failures increase the delay before the next attempt (`retry_date` moves farther into the future). Fix the underlying DNS or configuration problem before requesting an immediate retry. If Let's Encrypt itself is experiencing an outage, check Let's Encrypt service status before changing DNS.

## Check a certificate

```bash
sf domains diagnostics example.com --space my-site
```

Diagnostics report DNS, verification, and SSL state for each hostname, including the issuing authority, expiration, validation state, HTTPS status, and any failed attempt.

To inspect the certificate presented by a public hostname from the terminal:

```bash
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | openssl x509 -noout -issuer -dates
```

Certificate chains and issuer common names can change. Check the issuer organization (`Let's Encrypt` or `Google Trust Services`) or the provider field returned by the API rather than pinning an integration to a specific common name.

## When issuance is blocked

Check that the hostname's address records match Spacefast's instructions. Remove old `A` and `AAAA` records that still send requests elsewhere. If `CAA` records restrict certificate authorities, allow Let's Encrypt and Google Trust Services. Check that an extra proxy or redirect does not intercept the HTTP-01 validation request.

After fixing the cause, select **Retry HTTPS** on the Space's [**Domains**](https://my.spacefast.com/?to=/:team/:space/domains) page (shown while a certificate is failing), run `sf domains check example.com --space my-site --retry-ssl`, or call [`retrySpaceCustomDomainSsl`](/api/reference/domains/retryspacecustomdomainssl) (`POST /v1/spaces/{spaceId}/domains/{domainId}/ssl/retry`). Retries are rate limited; repeated retries do not repair a DNS or `CAA` error.

See [Custom domains](/domains#troubleshooting) for diagnostic codes such as `ssl_pending` and `ssl_renewal_blocked`, and [Domain verification records](/domains/verification) when another site already holds the hostname.

## Protocol support and cipher negotiation

During the TLS handshake, the edge and client pick the strongest mutually supported cipher from the server's preferred list. Spacefast disables SSL, TLS 1.0, and TLS 1.1. Modern clients negotiate TLS 1.2 or TLS 1.3.

Some TLS 1.2 ciphers remain enabled for compatibility with older browsers and devices. A security scanner can flag one of those fallback ciphers even when modern clients negotiate a stronger choice. Evaluate scanner findings against protocol version, negotiation order, browser compatibility, and the specific exploit described in the report.
