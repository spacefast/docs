---
title: Spacefast for Platforms
description: Sell Spacefast infrastructure under your own brand. You keep the customer, the pricing, and the relationship.
---

Spacefast for Platforms is for platforms, domain registrars, agencies, and organizations that run Spaces at scale. You put Spacefast infrastructure inside your own product. Customers see your brand, your prices, and your dashboard, and you don't run any servers.

Spacefast runs on the same infrastructure as WordPress.com and Pressable. The [Partner API](/platforms/partner-api) brings the Spaces and apps your customers build, with agents or by hand, onto that infrastructure under your own name.

**[Talk to the founder](https://spacefast.com/founder-chat/)**

Tell us what you want to sell and who you sell it to. We'll set up your partner account.

Book a founder chat

## Who it's for

| You are | What you get |
| --- | --- |
| A web platform or provider | Spaces and apps for your customers, without running servers or building a control panel |
| A domain registrar | A live Space for each new domain, right at registration |
| An agency or reseller | One integration for every client Space, billed and branded as yours |
| An organization with large fleets | A Space for each team, created from code, all under one account |

## What you control

- **Brand.** Set your name, logo, support links, and error docs once. When customers claim a Space or get access to one, they land on your portal.
- **Customers.** Each customer is an ID from your own system. Spacefast creates the customer the first time you use that ID, so there's no separate signup.
- **Pricing.** Define plans with their own features and quotas. Read each customer's usage records and bill them however you like.
- **Domains.** Serve customer Spaces from your own hostname, and put the API behind your own origin.
- **Interface.** Everything is API-first. Build your own interface, or give customers scoped tokens so their apps call Spacefast directly.

## What Spacefast handles

Publishing, builds, versions and rollbacks, custom domains and certificates, and the CDN and cache. Spacefast serves your customers' Spaces the same way it serves every other Space.

## How integration works

1. **Get partner access.** Your account gets a live tenant and a linked test tenant. Provisioning on the test tenant is simulated, and its usage costs nothing.
2. **Create customer Spaces.** Publish for a customer with a tenant API key and the customer's ID. See the [Partner API quickstart](/platforms/partner-api).
3. **Configure your account.** Branding, signing keys, plans, event subscriptions, and hostnames all live in one [system Space](/platforms/partner-api/configuration).
4. **Give customers access.** Issue [customer JWTs](/platforms/partner-api/tokens), each scoped to one customer.
5. **Go live.** Try the failure cases in test mode, then [promote your configuration](/platforms/partner-api/go-live) to the live tenant.

**[Partner API](/platforms/partner-api)**

Create your first customer Space with a tenant API key.

**[Partner API reference](/platforms/api/reference)**

Every tenant, customer, and usage operation, with schemas.

**[Customers and usage](/platforms/partner-api/customers)**

Plans, suspension, and the usage records you bill from.

**[Go live](/platforms/partner-api/go-live)**

Test failure handling, then promote your configuration to live.
