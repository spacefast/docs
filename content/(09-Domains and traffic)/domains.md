---
title: Custom domains
description: Point a domain at a Space and verify DNS and HTTPS.
sidebar:
  order: 2
  label: Connect a domain
---

Point a domain you own at a Space, then promote it to the Space's primary address so Spacefast reports it as the live URL.

To buy a new domain, [register one through Spacefast](/domains/registration) and skip manual DNS setup: it runs on [Spacefast DNS](/domains/dns), so Spacefast writes the routing records for you.

A domain belongs to a **team**, not to a Space. You add it once to the team's inventory, then assign it to a Space. One hostname serves one Space; one Space can hold several hostnames.

## Connect a domain

Already using the domain for a website or email? [Check the existing records and save a copy](/guides/domain-move#check-what-uses-the-domain) before attaching it. You can keep your current registrar and DNS provider.

1. **Add the domain to a Space**

    **CLI**

    One command adds the domain to the team, assigns it to the Space, and queues the first DNS check:

    ```bash
    sf domains add example.com --space my-space
    ```

    Pass `--role primary` (or `--primary`) to make it the Space's live address as soon as it becomes `active`.

    **Dashboard**

    Open the Space's **Domains** page and select [**Add domain**](https://my.spacefast.com/?to=/:team/:space/domains/add). The wizard walks **Enter**, **Setup**, and **Verify**. For a root domain, **Enter** asks you to choose a **Primary address**, either the apex or `www`.

    ---

    Over the API, call [`addSpaceCustomDomain`](/api/reference/domains/addspacecustomdomain) (`POST /v1/spaces/{spaceId}/domains`), or create the inventory record with [`createDomain`](/api/reference/domains/createdomain) (`POST /v1/domains`) and assign it with [`updateDomain`](/api/reference/domains/updatedomain) (`PATCH /v1/domains/{domainId}`).

2. **Configure DNS**

    If the domain uses [Spacefast DNS](/domains/dns), Spacefast writes the records automatically. Otherwise, use one-click setup through [Domain Connect](/domains/dns#domain-connect) if your DNS provider supports it. For manual setup, copy the records shown in the CLI output or the dashboard's **DNS records** card to the provider running your domain's nameservers. Add a [verification TXT record](/domains/verification) only when requested.

3. **Check the domain**

    Trigger a check after DNS changes land:

    ```bash
    sf domains check example.com --space my-space
    ```

    Spacefast also rechecks automatically. While pending, it checks every 15 to 60 minutes at first and backs off to seven days if nothing changes. Once live, the next check runs about three weeks before the certificate expires. A manual check only shortens the wait.

4. **Make it primary**

    **CLI**

    ```bash
    sf domains add example.com --space my-space --role primary
    ```

    **Dashboard**

    Edit the row on the Space's [**Domains**](https://my.spacefast.com/?to=/:team/:space/domains) page and choose **Serve this space** with **Primary domain, the live URL**.

    ---

    Once the domain reaches `active`, it becomes the Space's `liveUrl`.

## Required DNS records

An unassigned domain has no routing records to show. Instructions appear once the domain is assigned to a Space.

Each record the API returns has four fields: `type`, `name`, `value`, and `purpose`. Adding an apex such as `example.com` usually produces three records, because Spacefast sets up `www.example.com` with it:

| Type | Name | Value | Purpose |
| --- | --- | --- | --- |
| `A` | `example.com` | `192.0.79.157` | `routing` |
| `A` | `example.com` | `192.0.79.175` | `routing` |
| `CNAME` | `www.example.com` | `example.com` | `routing` |

A subdomain such as `app.example.com` usually gets two `A` records. Spacefast generates addresses for your hostname, so copy the exact values from your setup output.

> [!CAUTION]
> **Check what uses the old addresses**
>
> If mail goes to the same hostname as the website, [protect mail delivery](/guides/domain-move) first. When you're ready to switch, replace the old web records. A leftover `A` record from a previous provider can block verification. An obsolete `AAAA` record can send IPv6 visitors to the old site.

If existing `A`, `AAAA`, `CNAME`, or `ALIAS` records in a Spacefast DNS zone block an attachment, review [how to replace them](/domains/dns#what-spacefast-manages-in-a-zone). The command `sf domains dns replace example.com --space my-space` replaces records for **every blocked hostname** by default. Use `--name` to select one. Removing the domain later won't restore the old records.

### When a TXT record appears

Most domains need no TXT record. One appears only when the hostname is already in use elsewhere and you must prove control (see [Domain verification records](/domains/verification)):

- **Another provider holds the hostname**: Publish the `TXT` record named for the hostname whose value starts with `atomic-domain-`. Remove any `CNAME` at that name first, because a `TXT` record cannot share a name with a `CNAME`. Keep only one `atomic-domain-` record per hostname; two cause the claim to fail.
- **Another Space serves the hostname**: Adding it to your Space creates a claim and returns a `_spacefast-claim.<domain>` `TXT` record. Publish it at your DNS provider and run `sf domains check`. Once Spacefast observes it, the hostname moves to your Space and stops serving the old one. A claim does not expire and changes nothing until proven. If you manage both Spaces, you can remove the domain from the old Space and add it here instead.

Spacefast provisions and renews certificates automatically once DNS validates. See [TLS certificates](/domains/tls-certificates) and [IP ranges](/infrastructure/ip-ranges).

## Apex and `www` hostnames

Adding a registrable apex or its `www` twin sets up both: `example.com` includes `www.example.com`, and `www.example.com` includes `example.com`. Other subdomains, such as `app.example.com`, connect on their own.

Whichever of the pair serves the Space, the other answers with a `308` redirect to it. To swap which half serves the Space, run:

```bash
sf domains update example.com --space my-space --serve-from www.example.com
```

Over the API, pass `hostname` to [`patchSpaceCustomDomain`](/api/reference/domains/patchspacecustomdomain). If only one half is bound, diagnostics report `companion_hostname_unbound`.

The public suffix list decides the apex, not label count: `example.co.uk` is an apex, while `www.example.com` is not.

## Verification states

`verification.status` depends on the API projection you read:

- **Native Space-attachment responses** (`/v1/spaces/{spaceId}/domains` and its detail route) report provider HTTPS readiness in `verification.status`. `pending` means DNS, attachment, or certificate issuance is still settling; `verified` means the hostname is active; `failed` reports an attachment error. Legacy attachments can still report DNS ownership proof in this field, so check certificate diagnostics before treating them as HTTPS-ready.
- **Legacy inventory records** report DNS ownership proof (table below); **native inventory records** report `not_required`. Default `/v1/domains` compatibility responses can overlay an attached hostname's HTTPS readiness onto the inventory record, so `verified` is not universally a DNS-proof verdict.

| Status | Legacy inventory meaning | What to do |
| --- | --- | --- |
| `not_required` | Native inventory record, or a legacy record requiring no ownership proof | Inspect the Space attachment for HTTPS readiness |
| `pending` | Assigned and waiting for records in public DNS | Add the records, then wait or run `sf domains check` |
| `verified` | A current positive signal proves control | Nothing |
| `failed` | Records were never observed, or stopped verifying after earlier proof | Run `sf domains diagnostics` to inspect observed records |

For separate progress signals, read hostname diagnostics: `dns.txtVerified` reports observed TXT ownership proof, `dns.pointsToProvider` reports routing, and `ssl.status` reports certificate state. A `null` TXT observation is inconclusive because diagnostics may not include a prefixed ownership record; follow your setup instructions rather than assuming no TXT proof is required. A pending certificate does not undo completed ownership proof.

A verification failure does not take a live Space down right away. Routes and certificates stay in place while the domain re-verifies; only a failure past the notice window blocks the attachment.

## Certificates

Spacefast issues a certificate per hostname once DNS points at Spacefast:

| SSL status | Meaning |
| --- | --- |
| `missing` | No certificate information yet; DNS has usually not landed |
| `pending` | Issuance is in progress |
| `active` | The hostname has a certificate and serves HTTPS |
| `broken` | Issuance failed and is blocked by something in the zone |

`broken` carries a reason, last error, retry date, and failure count. The usual cause is a `CAA` record that does not permit the issuing authority. Fix the record, inspect with `sf domains diagnostics`, then retry:

```bash
sf domains check example.com --space my-space --retry-ssl
```

Over the API, call [`retrySpaceCustomDomainSsl`](/api/reference/domains/retryspacecustomdomainssl) (`POST /v1/spaces/{spaceId}/domains/{domainId}/ssl/retry`) or [`retryDomainSsl`](/api/reference/domains/retrydomainssl) (`POST /v1/domains/{domainId}/ssl/retry`), or select **Verify** in the dashboard wizard. Retrying SSL on an unassigned domain fails with [`domain_not_bound`](/errors/domain_not_bound).

Manual verification checks and certificate retries are each limited to **6 per hour per domain** and **120 per hour per team**. Exceeding either returns [`rate_limited`](/errors/rate_limited).

## Primary and whole-host redirects

A domain assigned to a Space either serves the Space or redirects the entire hostname elsewhere, never both.

- **Primary**: The one assigned, `active` domain Spacefast reports as `liveUrl`. Promoting a new primary releases the previous one. A domain still verifying or blocked can be marked primary, but `liveUrl` stays on the default hostname until it reaches `active`.
- **Redirect**: Sends every request for the hostname to an absolute URL or another Space:

```bash
sf domains add www.example.com --space my-space --role redirect --redirect-to example.com
```

`--redirect-status` accepts `301`, `302`, `307`, or `308` and defaults to `308`. In the dashboard, edit the domain row on the Space's [**Domains**](https://my.spacefast.com/?to=/:team/:space/domains) page and select **Redirect to another domain**.

A redirecting domain cannot be primary. Setting a redirect on the current primary releases the primary slot; promoting a redirecting domain to primary without clearing its redirect fails with [`domain_primary_redirect_conflict`](/errors/domain_primary_redirect_conflict).

Domain redirects apply to the whole hostname. For per-path redirects and rewrites, see [Redirects and rewrites](/redirects).

## Moving a domain to another Space

Unassign the domain from the old Space, then assign it to the new one:

```bash
sf domains remove example.com --space old-space
sf domains add example.com --space new-space
```

`sf domains remove` waits for teardown to drain by default (`--wait`). Reassigning while teardown is still draining fails with `domain_detach_in_progress`. Adding a domain still served by another Space creates a TXT ownership claim instead.

## Removing versus deleting

Removing a domain from a Space and deleting it from your team's inventory are separate actions:

| Action | Effect | How |
| --- | --- | --- |
| Unassign | Stops routing the domain to the Space and keeps it in the team's inventory for reuse | `sf domains rm <domain> --space <space>`, `DELETE /v1/spaces/{spaceId}/domains/{domainId}`, or `PATCH /v1/domains/{domainId}` with `{"spaceId": null}` |
| Delete | Removes the domain from the team's inventory and stops Spacefast DNS from answering for it | `sf domains delete <domain> [--team <team>]`, `DELETE /v1/domains/{domainId}`, or **Delete domain** on the team domain detail page |

`sf domains remove` (aliased as `sf domains rm`) prompts before removing the domain from the Space.

`sf domains delete` selects a team with `--team`, not a Space. It prompts unless you pass `--yes` (`-y`), and exits with `confirmation_required` in non-interactive or agent mode without `--yes`. Spacefast refuses deletion while the domain is attached to a Space ([`domain_in_use`](/errors/domain_in_use)), registered or transferring through Spacefast, or served by a connected DNS provider. It also blocks deletion while any Space uses a hostname under that Spacefast DNS zone.

> [!CAUTION]
> **Older CLI versions**
>
> In CLI releases before `sf domains delete` was separated (including `0.8.0` and `0.8.1`), `sf domains delete` was an alias for `sf domains rm` and accepted `--space` to unassign a live domain without deleting it. Run `sf domains delete --help` to check: if it lists `--space`, you are on the old alias. Use `sf domains rm <domain> --space <space>` in scripts that unassign domains.

## Team domain inventory and limits

Every domain your team owns appears under [**Team → Domains**](https://my.spacefast.com/?to=/:team/domains), assigned to a Space or unassigned. Over the API, [`listDomains`](/api/reference/domains/listdomains) (`GET /v1/domains`) lists the team inventory and [`listSpaceDomains`](/api/reference/domains/listspacedomains) (`GET /v1/spaces/{spaceId}/domains`) lists domains attached to one Space. `sf domains list` lists a Space's attached domains.

Two teams can add the same hostname to inventory, but only one Space serves it. Publishing a claim's TXT record moves serving to the claiming Space.

External custom domains count toward your plan's custom domain limit, counted by external domain group (one registrable apex plus all of its subdomains). Domains registered through Spacefast or served on Spacefast DNS do not count toward this limit. Exceeding the limit fails with [`domain_quota_exceeded`](/errors/domain_quota_exceeded). See [Pricing](/pricing) for plan allowances.

## Crawler checks

Crawler identification at the edge is separate from domain verification and Space access. Requests sending a crawler `User-Agent` such as `Googlebot`, `Bingbot`, `GPTBot`, or `ClaudeBot` from IPs that do not belong to those crawlers can receive a `403` verification challenge. Testing with `curl` and a spoofed crawler `User-Agent` does not show how genuine crawlers are handled.

If you report an unexpected crawler challenge to support, include the URL, timestamp, HTTP status, response body, `User-Agent`, and source IP.

## Troubleshooting

Inspect live DNS, TXT, and certificate state for every hostname in the setup:

```bash
sf domains diagnostics example.com --space my-space
```

```text
Diagnostics for example.com:
example.com      purpose=apex  dns=ok             txt=ok        ssl=active
www.example.com  purpose=www   dns=not_configured txt=missing   ssl=missing
```

### Diagnostic codes

| Code | Meaning | Fix |
| --- | --- | --- |
| `dns_records_missing` | Required records have not been observed yet | Add the records at your DNS provider |
| `verification_required` | The hostname needs DNS proof to keep serving | Publish the verification TXT record |
| `domain_ownership_required` | Another Space currently serves this hostname | Publish the claim TXT record, then run `sf domains check` |
| `ssl_pending` | Certificate issuance is in progress | Wait |
| `ssl_renewal_blocked` | A DNS record, usually `CAA`, blocks issuance | Fix the DNS record, then run `sf domains check --retry-ssl` |
| `provider_pending` | The edge has not observed the hostname yet | Wait |
| `provider_rejected` | The hostname claim was rejected | Contact support |
| `provider_error` | Attaching or detaching the hostname failed | Contact support |
| `companion_hostname_unbound` | Only one of the apex and `www` pair is bound | Bind the companion hostname or configure a redirect |
| `provider_cannot_host` | The hostname appears active on another provider without ownership proof | Complete DNS setup and publish the `atomic-domain-` TXT record |
| `nameserver_divergence` | Observed nameservers differ from the expected set | Informational; does not change serving |

### Errors when adding or assigning

| Code | Status | Meaning |
| --- | --- | --- |
| [`invalid_domain_name`](/errors/invalid_domain_name) | 400 | Invalid hostname: no dot, IP literal, over 253 characters, or not ASCII-convertible |
| [`domain_wildcard_label`](/errors/domain_wildcard_label) | 400 | Contains `*`; add the apex or a concrete hostname instead |
| [`domain_reserved_suffix`](/errors/domain_reserved_suffix) | 400 | Ends in a Spacefast-managed suffix (`.space.fast` or `.view.fast`) |
| [`managed_domain_protected`](/errors/managed_domain_protected) | 400 | Targeted a built-in `.space.fast` or `.view.fast` hostname ID |
| [`domain_already_exists`](/errors/domain_already_exists) | 409 | Already in the team's domain inventory |
| [`domain_quota_exceeded`](/errors/domain_quota_exceeded) | 409 | Plan's external domain group limit reached |
| [`domain_in_use`](/errors/domain_in_use) | 409 | Already attached to this Space, teardown in progress, or still assigned when deleting |
| `domain_detach_in_progress` | 409 | Previous unassign is still draining |
| [`domain_not_bound`](/errors/domain_not_bound) | 409 | Attempted to redirect or retry SSL on an unassigned domain |
| [`domain_primary_redirect_conflict`](/errors/domain_primary_redirect_conflict) | 400 | Tried to promote a redirecting domain to primary without clearing its redirect |
| [`rate_limited`](/errors/rate_limited) | 429 | Over 6 verify or SSL retries per hour for this domain, or 120 per hour for the team |

### Preflight before adding

[`preflightDomain`](/api/reference/domains/preflightdomain) (`GET /v1/domains/preflight?name=example.com`) runs name validation and serving checks before creating any record. Its `canHost` field is advisory: `false` still lets you add the domain and claim it with TXT proof, and `null` means the check was unavailable.

## CLI, API, MCP, and SDK

### Attach a custom domain to a Space

#### CLI

```bash
sf domains add example.com --space quiet-harbor
```

Reference: [CLI reference: sf domains add HOSTNAME](/cli/reference/domains#sf-domains-add-hostname)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/spaces/spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c/domains \
  -H "Authorization: Bearer $SPACEFAST_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"example.com","primary":true}'
```

Reference: [API reference: POST /v1/spaces/{spaceId}/domains](/api/reference/domains/addspacecustomdomain)

#### MCP

```json
{
  "name": "addSpaceCustomDomain",
  "arguments": {
    "spaceId": "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c",
    "body": {
      "name": "example.com",
      "primary": true
    }
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: addSpaceCustomDomain](/api/reference/domains/addspacecustomdomain)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const domain = await client.post("/v1/spaces/{spaceId}/domains", {
  path: { spaceId: "spc_4a7f9c2e8b1d0a6f5c3e9d2b7a1f8e4c" },
  body: { name: "example.com", primary: true },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/spaces/{spaceId}/domains](/api/reference/domains/addspacecustomdomain)

### Verify domain DNS records

#### CLI

```bash
sf domains check example.com
```

Reference: [CLI reference: sf domains check DOMAIN](/cli/reference/domains#sf-domains-check-domain)

#### API

```bash
curl -sS -X POST https://api.spacefast.com/v1/domains/dom_example/verify \
  -H "Authorization: Bearer $SPACEFAST_API_KEY"
```

Reference: [API reference: POST /v1/domains/{domainId}/verify](/api/reference/domains/verifydomain)

#### MCP

```json
{
  "name": "verifyDomain",
  "arguments": {
    "domainId": "dom_example"
  }
}
```

Reference: [MCP server reference](/agents/mcp-server#available-tools) · [Tool schema: verifyDomain](/api/reference/domains/verifydomain)

#### JS SDK

```ts
import { createSpacefastClient } from "@spacefast/sdk";

const client = createSpacefastClient({
  baseUrl: "https://api.spacefast.com",
  apiKey: "<api-key>",
});

const status = await client.post("/v1/domains/{domainId}/verify", {
  path: { domainId: "dom_example" },
});
```

Reference: [TypeScript SDK reference](/api/sdk) · [API operation: POST /v1/domains/{domainId}/verify](/api/reference/domains/verifydomain)

## Next steps

- [DNS](/domains/dns): Spacefast DNS zones, email records, nameservers, and Domain Connect
- [Domain registration](/domains/registration): buy domains at cost and manage renewals
- [Domain transfers](/domains/transfers): transfer registrations into or out of Spacefast
- [`sf domains` CLI reference](/cli/reference/domains#sf-domains): full command flags and examples
- [Requests and bandwidth](/requests) to check traffic on the new domain
