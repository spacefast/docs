---
title: Move a website without interrupting email
description: Point a domain at a Space and preserve mail records.
sidebar:
  order: 1
  label: Move a domain
---

Keep your current nameservers and mail provider. To serve a new website at `example.com`, you can change the web records where you already manage DNS. You don't need to transfer the registration.

**Check whether changing the website could affect email.**

> Compare the existing DNS records with the web records requested by the selected Space. Trace each mail destination and flag any that depend on the root domain or the www hostname. List the records to preserve and the tests for HTTPS, incoming mail and replies. Make no DNS or domain changes.

## Check what uses the domain

Open the new site at its Spacefast address. Check the home page and [the paths visitors already use](/guides/migrate#map-the-links-and-services-you-need), including forms and booking links. Confirm that visitors have the [access](/share) you intend.

Find the nameservers listed at your registrar. The provider running those nameservers manages your DNS records. It can be a different company from the one that sold you the domain. Save a copy of the records there and keep the old site available until you've tested the move.

| Record | Check before changing web traffic |
| --- | --- |
| `MX` | Keep each mail destination and priority. Check where each destination resolves. |
| `A` or `AAAA` for `mail.example.com` | Preserve these if mail goes to that hostname. |
| `TXT` for SPF and DMARC, plus DKIM records | Keep the mail provider's values, including any DKIM aliases. |
| Web addresses for `example.com` and `www.example.com` | Record the old values in case you need to restore them. |

If any `MX` record points to `example.com` or `www.example.com`, changing that web address can redirect mail too. Work with your provider to set up and test a separate mail destination before changing either address. Check with the provider if there's no `MX` record.

## Change the website records

1. Open **Domains → Add domain** on the Space. Enter the domain. Choose whether the main address should include `www`.
2. Add a [verification record](/domains/verification) only if Spacefast requests one. A `_spacefast-claim` record can move a hostname away from another Space as soon as the check succeeds. Publish it only when you're ready to switch.
3. If you use an external DNS provider, replace the old website records there with the exact values from [**DNS records**](/domains#required-dns-records). Check both the root domain and `www`. Remove obsolete web addresses, including old IPv6 records. Leave unrelated records alone. With [Spacefast DNS](/domains/dns), Spacefast writes the routing records for you.
4. Check the domain in Spacefast. Wait for the domain to become active and verify the [HTTPS certificate](/domains/tls-certificates). Keep any required verification records in place.

## Test web and mail delivery

Open both addresses over HTTPS, signed out and without a reviewer link. One should redirect to the other. Try an original newsletter link, including any query string. Check the final address and the page that opens. [Test the contact form](/guides/contact-form) separately from your mailbox.

Send mail from an outside account to your domain, then reply. Confirm that both messages arrive. If either fails, compare the [mail records](/domains/dns#set-up-email) with your saved copy. Check whether any mail destination now points at the website.

If a page fails, try the same path on the Spacefast address. If it works there, check [DNS and certificate diagnostics](/domains#troubleshooting) for both hostnames. If it fails there too, [trace the response](/guides/route-checks#trace-the-deployed-response) before changing DNS again.
