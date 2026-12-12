---
title: Pricing and plans
description: Every plan's price, allowances, usage budgets, per-Space Boost, and feature links per team and per Space
mode: wide
sidebar:
  order: 9
  label: Plans and allowances
---

Every plan allows commercial use. Follow a feature name to its documentation. The notes explain what counts toward each limit.

## Plans at a glance

| Item | Personal — $0, no card | Go — $5 a month | Pro — $15 a month | Business (Soon) — From $500, $25 per member | Enterprise — Talk to us |
| --- | --- | --- | --- | --- | --- |
| [Included usage](/usage) | $1 | $5 | $15 | $500 | Contract |
| [Members](/teams) | 1 | 1 | Free up to 5, then $15/month each | $25/month each | Contract |
| [Spaces and custom domains](/spaces) | 20 | 100 | 500 | Custom | Custom |
| [Compute workers per Space](/infrastructure/server-specs-settings) | 2 | 2 | 4 | Custom | Custom |
| [Disk per Space](/infrastructure/server-specs-settings) | 1 GB | 10 GB | 25 GB | Up to 1 TB | Up to 1 TB |
| [Database backups](/database) | Daily, 7 days | Hourly, 7 days | Hourly, 30 days | Custom | Custom |
| [Support](/feedback) | Community | Email | Priority email | Slack Connect | Dedicated, with SLA |

- **Included usage**: Pays for every metered resource on this page, at the listed prices. Resets every month; unused usage doesn't roll over on any plan.
- **Members**: People who can publish and change settings. Reviewers, commenters, agents and app users are free.
- **Spaces and custom domains**: Maximum live Spaces and external custom domain groups per team; Spacefast DNS domains never count.
- **Compute workers per Space**: Dynamic requests one Space runs at the same time.
- **Disk per Space**: The live Space's files and its MySQL database.
- **Database backups**: How far back you can restore yourself. Older backups aren't deleted.
- **Support**: Support channels included with the plan, from community help to dedicated SLA.

## Team pricing and limits

Shared by every Space on a [team](/teams). Your included usage pays first and resets every month; unused usage doesn't roll over on any plan. Track it on [Usage](/usage).

| Item | Personal — $0, no card | Go — $5 a month | Pro — $15 a month | Business (Soon) — From $500, $25 per member | Enterprise — Talk to us |
| --- | --- | --- | --- | --- | --- |
| **Usage** |  |  |  |  |  |
| [Included usage](/usage) | $1 | $5 | $15 | $500 | Contract |
| [Members](/teams) | 1 | 1 | Free up to 5, then $15/month each | $25/month each | Contract |
| **Compute** |  |  |  |  |  |
| [Compute](/functions) | $0.1188 per CPU-hour | $0.1188 per CPU-hour | $0.1188 per CPU-hour | $0.1188 per CPU-hour | Contract |
| [MySQL compute](/database) (Complimentary) | Free now, then $0.1188 per CPU-hour† | Free now, then $0.1188 per CPU-hour† | Free now, then $0.1188 per CPU-hour† | Free now, then $0.1188 per CPU-hour† | Contract |
| [Dynamic requests](/caching) | 1 million, then $0.25 per million | 3 million, then $0.25 per million | 10 million, then $0.25 per million | Custom | Contract |
| [CI compute (builds)](/ci) | 100 min, then $0.0055 per min | 500 min, then $0.0055 per min | 2,000 min, then $0.0055 per min | Custom | Contract |
| [Workers requests](/functions) | $0.30 per million | $0.30 per million | $0.30 per million | $0.30 per million | Contract |
| [Workers compute](/functions) (Complimentary) | Free now, then $0.072 per CPU-hour† | Free now, then $0.072 per CPU-hour† | Free now, then $0.072 per CPU-hour† | Free now, then $0.072 per CPU-hour† | Contract |
| **Delivery** |  |  |  |  |  |
| [Cached traffic](/caching) | 1 TB, then $0.02 per GB | Fair use | Fair use | Fair use | Fair use |
| [Uncached traffic](/caching) | 10 GB, then $0.04 per GB | 100 GB, then $0.04 per GB | 500 GB, then $0.04 per GB | Custom | Contract |
| **Storage** |  |  |  |  |  |
| [Storage](/infrastructure/server-specs-settings) (Complimentary) | Free now; 1 GB per Space, then $0.10 per GB-month† | Free now; 1 GB per Space, then $0.10 per GB-month† | Free now; 1 GB per Space, then $0.10 per GB-month† | Free now; 1 GB per Space, then $0.10 per GB-month† | Contract |
| [Bucket storage](/object-storage) (Beta) | Free now; 10 GB, then $0.016 per GB-month\* | Free now; 25 GB, then $0.016 per GB-month\* | Free now; 100 GB, then $0.016 per GB-month\* | Custom | Contract |
| [Source control storage](/git) (Complimentary) | Free now; 1 GB, then $0.07 per GB-month† | Free now; 10 GB, then $0.07 per GB-month† | Free now; 50 GB, then $0.07 per GB-month† | Custom | Contract |
| **Email, forms and insights** |  |  |  |  |  |
| [Transactional email](/email) | Free now; 20 a day, then $0.50 per 1,000\* | Free now; 200 a day, then $0.50 per 1,000\* | Free now; 2,000 a day, then $0.50 per 1,000\* | Custom | Custom |
| [Spam checks](/actions) | Fair use | Fair use | Fair use | Fair use | Fair use |
| [Stats events](/stats) | Free for now, fair use | Free for now, fair use | Free for now, fair use | Free for now, fair use | Free for now, fair use |
| **Account** |  |  |  |  |  |
| [Spaces](/spaces) | 20 | 100 | 500 | Custom | Custom |
| [Custom domains](/domains) | 20 | 100 | 500 | Custom | Custom |
| [Logs](/logs) | Last 1 day | Last 3 days | Last 7 days | Custom, plus log drains | Custom, plus log drains |
| [Activity history](/activity) | Last 7 days | Last 30 days | Last year | Custom | Custom |

- **Included usage**: Pays for every metered resource on this page, at the listed prices. Resets every month; unused usage doesn't roll over on any plan.
- **Members**: People who can publish and change settings. Reviewers, commenters, agents and app users are free and never count.
- **Compute**: Active CPU time running your Space's code, including Zero apps. Time spent waiting on the network or the database doesn't count.
- **MySQL compute**: Active CPU time your database spends answering queries. Free for a limited time while we finish measuring it.
- **Dynamic requests**: Requests that run on origin compute. Requests served from cache are free and never count.
- **CI compute (builds)**: Elapsed minutes on a 4 vCPU, 8 GB build machine, including install time. Up to 1 / 1 / 3 builds at once.
- **Workers requests**: Requests to your edge functions.
- **Workers compute**: Free for a limited time while we finish measuring it. The price after that is shown.
- **Cached traffic**: Pages and files served from our edge cache.
- **Uncached traffic**: Responses that miss the cache, such as dynamic pages and API responses.
- **Storage**: Everything a Space keeps: published versions, media and its MySQL database. Measured daily and averaged over the month. Free for a limited time while we finish measuring it. Once billed, the first 1 GB of every Space isn't counted; it covers platform files we load onto each Space.
- **Bucket storage**: Files your app stores through the storage API. Free during the beta.
- **Source control storage**: Your Spaces' Git repositories. Free for a limited time while we finish measuring it.
- **Transactional email**: Daily sending limits still apply.
- **Spam checks**: Each form submission or comment checked for spam.
- **Stats events**: Page views and custom events.
- **Spaces**: Personal gets 30, 50 or 100 Spaces when 1, 3 or 5 friends sign up with your referral link.
- **Custom domains**: Domains registered through Spacefast or WordPress.com, and domains using Spacefast DNS, never count.
- **Logs**: Runtime and edge logs: how far back you can look. Build logs are kept with each version.
- **Activity history**: Who did what, when. Nothing is deleted; older entries are hidden on lower plans.

## Space pricing and limits

Set per [Space](/spaces). Every plan shares the same **24 MiB** uncompressed compiled Functions bundle limit, covering compiled JavaScript, embedded modules, and their manifest.

| Item | Personal — $0, no card | Go — $5 a month | Pro — $15 a month | Business (Soon) — From $500, $25 per member | Boost — +$9 per Space | Enterprise — Talk to us |
| --- | --- | --- | --- | --- | --- | --- |
| **Compute** |  |  |  |  |  |  |
| [Compute workers](/infrastructure/server-specs-settings) | 2 | 2 | 4 | Custom | 8 | Custom |
| [Burst](/infrastructure/server-specs-settings) | Off | Up to 4 | Up to 8 | Custom | Up to 16 | Custom |
| [Compute memory per request](/infrastructure/server-specs-settings) | 512 MB | 512 MB | 1 GB | 2 GB | 2 GB | 2 GB |
| [Workers bundle](/functions) | 24 MiB | 24 MiB | 24 MiB | 24 MiB | 24 MiB | 24 MiB |
| [Function run time](/functions) | 60 s | 60 s | 120 s | Custom | 300 s | Custom |
| **Storage** |  |  |  |  |  |  |
| [Disk](/infrastructure/server-specs-settings) | 1 GB | 10 GB | 25 GB | Up to 1 TB | 50 GB | Up to 1 TB |
| [VideoPress storage](/object-storage#videopress) (preview) | 5 GB | 100 GB | 256 GB | Custom | 1 TB | Custom |
| [Version size](/versions) | 500 MB | 2 GB | 2 GB | Custom | 5 GB | Custom |
| [File size](/limits) | 100 MB | 1 GB | 1 GB | Custom | 1 GB | Custom |
| [Files per version](/versions) | 20,000 | 100,000 | 100,000 | Custom | 100,000 | Custom |
| [Stored file size](/object-storage#limits) (plan allowance) | 100 MB | 1 GB | 1 GB | Custom | 1 GB | Custom |
| [Environment variables](/environment-variables) | 256, up to 16 KB each, 64 KB total | 256, up to 16 KB each, 64 KB total | 256, up to 16 KB each, 64 KB total | Custom | 256, up to 16 KB each, 64 KB total | Custom |
| [Database backups](/database) | Daily, restore 7 days back | Hourly, restore 7 days back | Hourly, restore 30 days back | Custom | Hourly, restore 30 days back | Custom |
| **Builds** |  |  |  |  |  |  |
| [Build timeout](/guides/frameworks) | 30 min | 30 min | 45 min | 2 h | 2 h | 2 h |
| **Scheduling and traffic** |  |  |  |  |  |  |
| [Crons](/crons) | 3 | 10 | 20 | Custom | 40 | Custom |
| [Advanced crons](/crons) | — | — | — | Custom | Up to 10 | Custom |
| [Cron run time](/crons) | 55 s | 55 s | 5 min | Custom | 15 min | Custom |
| [Redirects](/redirects) | 500 + 25 dynamic | 1,000 + 50 dynamic | 1,500 + 75 dynamic | Custom | 2,000 + 100 dynamic | Custom |
| [Header rules](/headers) | 25 | 50 | 75 | Custom | 100 | Custom |
| [Firewall and cache rules](/traffic-rules) | 10 | 25 | 50 | Custom | 100 | Custom |
| **Security** |  |  |  |  |  |  |
| [DDoS challenge mode](/traffic-rules#defensive-mode-and-browser-challenges) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Custom certificate](/domains/tls-certificates) | — | — | — | ✓ | ✓ | ✓ |
| **Email and sharing** |  |  |  |  |  |  |
| [Extra email a day](/email) | — | — | — | Custom | +5,000 | Custom |
| [Share links](/share) | No predefined limit | No predefined limit | No predefined limit | No predefined limit | No predefined limit | No predefined limit |
| [Pending invitations](/share) | No predefined limit | No predefined limit | No predefined limit | No predefined limit | No predefined limit | No predefined limit |

- **Compute workers**: How many dynamic requests one Space runs at the same time. Requests beyond that wait briefly, then get a 429.
- **Burst**: Extra compute workers a Space can borrow when the server has room.
- **Compute memory per request**: Maximum memory available to one dynamic request.
- **Workers bundle**: Uncompressed compiled Workers bundle limit on every plan, covering compiled JavaScript, embedded modules, and manifest.
- **Function run time**: The longest one request can run, including time spent waiting on other services. Requests default to 30 s; raise it per route up to this limit.
- **Disk**: The live Space's files and its MySQL database.
- **VideoPress storage** lists plan allowances. Check [VideoPress availability](/object-storage#videopress) before uploading videos.
- **Version size**: Maximum combined size of all files in one published version.
- **File size**: Maximum size of a single published asset file in a version.
- **Files per version**: Maximum number of files allowed in a single published version.
- **Stored file size** is the plan allowance. The [runtime object endpoint](/object-storage#limits) currently accepts at most 5 MiB per upload, even on higher plans.
- **Environment variables**: Space-scoped build and runtime variables, write-only secrets by default.
- **Database backups**: Automatic MySQL backups. The days shown are how far back you can restore yourself; older backups aren't deleted, and support can restore them.
- **Build timeout**: Maximum wall-clock duration for a single remote build before cancellation.
- **Crons**: Scheduled jobs that run hourly, daily or weekly. A project config declares at most 8 today, whatever the plan allows.
- **Advanced crons**: Any five-field crontab schedule, down to every minute. Counts toward the crons above.
- **Cron run time**: Maximum execution duration for one scheduled cron invocation.
- **Redirects**: Static redirects plus dynamic ones that use patterns, from spacefast.config.ts, sf.jsonc, or a _redirects file.
- **Header rules**: Custom HTTP response header rules declared in config or Space settings.
- **Firewall and cache rules**: Edge rules that block, challenge or bypass the cache for matching requests.
- **DDoS challenge mode**: Turn on a browser challenge for every visitor while a Space is under attack, then turn it off.
- **Custom certificate**: Bring your own TLS certificate for this Space's domain instead of the managed one.
- **Extra email a day**: Added to the team's daily limit, for this Space only.
- **Share links**: No set number on any plan. Abuse protections still apply.
- **Pending invitations**: No set number on any plan. Abuse protections still apply.

### Per-Space Boost

Add Boost to one Space on **Go** or **Pro** for **$9 a month** instead of upgrading the whole team. Boost appears on the same invoice as your plan. The first charge is prorated. Canceling credits unused time on the next invoice.

Boost ends when the plan ends. Deleting the Space or [moving it to an unrelated team](/space-transfers) ends Boost without proration. Moves within the same parent team and its subteams keep Boost.

On a Go or Pro Space, Boost raises:

- **Scheduled crons**: at least **30** basic crons (hourly, daily, or weekly) and **10** five-field crontab crons, up to the config cap. See [Crons](/crons).
- **Transactional email**: adds **5,000** recipients per day on top of the plan's base allowance (Go: 5,200; Pro: 7,000). See [Transactional email](/email).

## Features

| Item | Personal — $0, no card | Go — $5 a month | Pro — $15 a month | Business (Soon) — From $500, $25 per member | Enterprise — Talk to us |
| --- | --- | --- | --- | --- | --- |
| **Publishing** |  |  |  |  |  |
| [Publish from any agent: CLI, MCP and API](/publish) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Publish without an account, claim it later](/agents/anonymous-and-claim) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Hosted builds for 30+ frameworks](/guides/frameworks) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Copy any public website (sf migrate)](/guides/migrate) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [GitHub deploys and pull request previews](/git) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Git repository for every Space](/git#push-to-a-spacefast-remote-pushfast) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Source workspaces and GitHub export](/git#source-workspaces-and-github-export) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Preview versions and instant rollback](/versions) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Visual reviews and screenshots](/visual-reviews) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Rename a Space's address](/spaces#rename-a-space) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Move Spaces between teams](/space-transfers) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Signed-in links agents can hand you](/agents) | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Domains and delivery** |  |  |  |  |  |
| [Managed HTTPS](/domains/tls-certificates) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Custom domains](/domains) | 20 | 100 | 500 | Custom | Custom |
| [Register and renew domains at cost](/domains/registration) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Spacefast DNS and Domain Connect](/domains/dns) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [SSH domain search](/domains/registration) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Wildcard domains](/domains) | — | — | ✓ | ✓ | ✓ |
| [Global edge cache and purge](/caching) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Redirects and header rules](/redirects) | 500 per Space | 1,000 per Space | 1,500 per Space | Custom | Custom |
| [Firewall and cache rules](/traffic-rules) | 10 per Space | 25 per Space | 50 per Space | Custom | Custom |
| [Choose a datacenter](/infrastructure/origin-edge-servers) | — | ✓ | ✓ | ✓ | ✓ |
| [DDoS challenge mode](/traffic-rules#defensive-mode-and-browser-challenges) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Custom certificates](/domains/tls-certificates) | — | With Boost | With Boost | ✓ | ✓ |
| **Build apps** |  |  |  |  |  |
| [SpacePress full-stack TypeScript runtime](/build) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [MySQL database](/database) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Object storage and uploads API](/object-storage) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Collections, CMS, and server actions](/collections) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Drafts, revisions, staged versions, RSS, and sitemaps](/collections#built-in-content-features) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [WooCommerce stores](/collections#native-woocommerce-stores-sf-add-shop) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [WordPress REST API, Abilities, and WP-CLI](/wordpress) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Workers: edge functions](/functions) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Crons](/crons) | 3 per Space | 10 per Space | 20 per Space | Custom | Custom |
| [Forms with spam checks](/actions) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [External API proxy](/redirects) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Page templates](/customization) | — | — | ✓ | ✓ | ✓ |
| [Transactional email](/email) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Space users and sign-in](/users) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Sign in with Spacefast for your apps](/share#offer-sign-in-with-spacefast-in-your-app) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Tag Manager](/tag-manager) | — | ✓ | ✓ | ✓ | ✓ |
| [Connectors to other services](/connectors) | — | ✓ | ✓ | ✓ | ✓ |
| [Draw on pages when giving feedback](/comments) | — | ✓ | ✓ | ✓ | ✓ |
| **Sharing and feedback** |  |  |  |  |  |
| [Private by default, share links, passwords](/share) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Invitations and access requests](/share#invite-people) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Comments on any page](/comments) | — | ✓ | ✓ | ✓ | ✓ |
| [Show & Tell: share public Spaces for discovery](/spaces#show--tell) (Beta) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Live comment updates](/comments) | — | ✓ | ✓ | ✓ | ✓ |
| [Custom access page without Spacefast branding](/customization) | — | — | — | — | ✓ |
| **Agents** |  |  |  |  |  |
| [Spacefast skills for Claude, Codex and Cursor](/agents/skills) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Approval policies and Emergency Pause](/approvals) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Custom team skills](/team-skills) (Beta) | — | ✓ | ✓ | ✓ | ✓ |
| [Team memories](/team-memories) (Beta) | — | ✓ | ✓ | ✓ | ✓ |
| [Design systems](/design-system) (Beta) | — | ✓ | ✓ | ✓ | ✓ |
| **Insights** |  |  |  |  |  |
| [Edge traffic stats](/stats) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Spacefast Stats](/stats#browser-stats-spacefast-stats) (Beta) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [VideoPress](/object-storage#videopress) | Preview | Preview | Preview | Preview | Preview |
| [Runtime and edge logs](/logs) | Last 1 day | Last 3 days | Last 7 days | Custom | Custom |
| [Build logs, kept with each version](/guides/frameworks#reading-logs) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Log drains](/logs) | — | — | — | ✓ | ✓ |
| **Infrastructure** |  |  |  |  |  |
| [Edge locations](/infrastructure/origin-edge-servers) | 28+ | 28+ | 28+ | 28+ | 28+ |
| [Datacenters](/infrastructure/origin-edge-servers) | 4 | 4 | 4 | 4 | 4 |
| [Disaster-recovery backups](/infrastructure/automated-failover) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [DDoS protection and firewall](/traffic-rules) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Automated failover](/infrastructure/automated-failover) | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Data** |  |  |  |  |  |
| [Database backups](/database) | Daily, 7 days | Hourly, 7 days | Hourly, 30 days | Custom | Custom |
| [Export everything](/exports) | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Team and security** |  |  |  |  |  |
| [Commercial use](/billing) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Usage budgets and spend caps](/usage#usage-budgets) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Team roles](/teams) | — | — | ✓ | ✓ | ✓ |
| [API keys, deploy tokens, and webhooks](/api-keys) | ✓ | ✓ | ✓ | ✓ | ✓ |
| [Subteams](/subteams) | — | — | — | — | ✓ |
| [Connector allowlists and blocklists](/connectors) | — | — | — | — | ✓ |
| [External access inventory](/security) | — | — | — | — | ✓ |
| [SSO, SAML and SCIM](/sso) | — | — | — | — | ✓ |
| [Network policies and egress firewall](/security) | — | — | — | — | ✓ |
| [WordPress VIP integration](/platforms) | — | — | — | — | ✓ |
| [Support](/feedback) | Community | Email | Priority email | Slack Connect channel | Dedicated, with SLA |
| [Nonprofit and education pricing](/billing) | Contact sales | Contact sales | Contact sales | Contact sales | Contact sales |

- **Publish from any agent: CLI, MCP and API**: Publish files, folders, or source from sf CLI, hosted or local MCP, REST API, or SDK.
- **Publish without an account, claim it later**: Publish an anonymous Space immediately with drop.fast or HTTP and claim it into a team later.
- **Hosted builds for 30+ frameworks**: Remote Spacefast Builds auto-detect Next.js, Astro, Vite, SvelteKit, Nuxt, Hugo, and more.
- **Copy any public website (sf migrate)**: Capture a live public website into a static Space from spacefast.com/migrate or sf migrate.
- **GitHub deploys and pull request previews**: Connect GitHub repositories for automatic production builds and per-PR preview links.
- **Git repository for every Space**: Push directly to a Spacefast Git remote without an external Git provider.
- **Source workspaces and GitHub export**: Edit hosted Git repositories via API workspaces without cloning, or export history to GitHub.
- **Preview versions and instant rollback**: Every publish creates an immutable version URL; promote or roll back live without rebuilding.
- **Visual reviews and screenshots**: Inspect a version, capture screenshots, and fetch social cards.
- **Rename a Space's address**: Rename a Space slug and managed hostname together with automatic forwarding from the old address.
- **Move Spaces between teams**: Move a Space and its published versions to another team. [Transfer rules](/space-transfers#start-a-transfer) determine whether the receiving team needs to accept.
- **Signed-in links agents can hand you**: Agents generate one-use links that open the exact dashboard screen already signed in.
- **Managed HTTPS**: Automatic TLS certificate issuance and renewal for managed and custom domains.
- **Custom domains**: Connect apex domains or subdomains to any Space; domains on Spacefast DNS never count toward limits.
- **Register and renew domains at cost**: Buy and auto-renew 370+ generic TLDs at registry price plus ICANN fee with zero markup.
- **Spacefast DNS and Domain Connect**: Managed DNS zones with BIND import/export, CLI record edits, and one-click Domain Connect setup.
- **SSH domain search**: Search and compare available domain names interactively from any terminal via ssh fastdomainsearch.com.
- **Wildcard domains**: Attach wildcard hostnames such as \*.example.com to serve every subdomain from one Space.
- **Global edge cache and purge**: Serve static and cacheable responses from 28+ edge locations with instant cache purges.
- **Redirects and header rules**: Declarative redirects, rewrites, SPA fallbacks, and custom HTTP response headers per Space.
- **Firewall and cache rules**: Edge Traffic Rules to block, challenge, or bypass cache by path, IP, country, header, or cookie.
- **Choose a datacenter**: Pick the origin region for a Space: Amsterdam, Burbank, Washington DC, and Dallas.
- **DDoS challenge mode**: Turn on a browser challenge for every visitor while a Space is under attack, then turn it off.
- **Custom certificates**: Bring your own TLS certificate for a Space's domain instead of the managed one.
- **SpacePress full-stack TypeScript runtime**: Managed full-stack runtime compiling sp/ collections, tables, actions, jobs, and TSX pages.
- **MySQL database**: Dedicated MySQL database per Space with typed ORM queries, env.DB SQL binding, sf db, and SQL console.
- **Object storage and uploads API**: Runtime file storage separate from published versions, with public/private access and signed URLs.
- **Collections, CMS, and server actions**: Typed collections, SQL tables, globals, zero-JS forms, transactional hooks, and Action Scheduler jobs.
- **Drafts, revisions, staged versions, RSS, and sitemaps**: Built-in publishing lifecycle, revision checks, previews of staged edits, RSS/Atom feeds, sitemaps, and \*.md twins.
- **WooCommerce stores**: Native WooCommerce storefront via sf add shop with store(), products, shipping zones, checkout, and cart hooks.
- **WordPress REST API, Abilities, and WP-CLI**: SpacePress Admin with live co-editing, proxied or direct REST API, typed Abilities, and allowlisted sf wp.
- **Workers: edge functions**: Server-side JavaScript and TypeScript via functions/, handler.ts, or "use worker"; routes with npm support.
- **Crons**: Scheduled GET requests in spacefast.config.ts alongside recurring SpacePress jobs and cron() handlers.
- **Forms with spam checks**: Progressive zero-JS forms wired to typed mutations with built-in spam checking.
- **External API proxy**: Rewrite paths to external backends or proxy WordPress REST without exposing origin credentials.
- **Page templates**: Customize Spacefast system and error pages (_layout.html, _pages/\*.html) and theme.json styling.
- **Transactional email**: Send signed outbound email from your verified custom domain using React Email templates or Workers.
- **Space users and sign-in**: Built-in Sign in with Spacefast (/__spacefast/sign-in) with visitor roles and ctx.user in SpacePress.
- **Sign in with Spacefast for your apps**: Register OAuth 2.0 / OIDC apps (sf oauth-apps) so external apps and Spaces accept Spacefast accounts.
- **Tag Manager**: Governed analytics and marketing tag revisions, preview sessions, consent policy, and rollbacks.
- **Connectors to other services**: Connect external REST, GraphQL, and MCP services once with server-sealed credentials for agents and Spaces.
- **Draw on pages when giving feedback**: Annotate live or preview pages directly inside on-page Comments threads.
- **Private by default, share links, passwords**: Every new Space starts private; grant access with scoped share links, Argon2id passwords, or public rules.
- **Invitations and access requests**: Invite people by email with path-scoped roles and approve or deny visitor access requests.
- **Comments on any page**: Threaded on-page review comments on previews, live Spaces, and embedded external websites.
- **Show & Tell: share public Spaces for discovery**: Submit public Spaces to Spacefast's community showcase for review and discovery.
- **Live comment updates**: Real-time thread updates, emoji reactions, and unread indicators across open reviewers.
- **Custom access page without Spacefast branding**: Serve your own branded sign-in and access gate on Enterprise Spaces.
- **Spacefast skills for Claude, Codex and Cursor**: Official plugins, MCP servers, Poppy discovery, and bundled skills via sf setup agent.
- **Approval policies and Emergency Pause**: Unified approval inbox, Team Reviews, standing rules, and one-click Emergency Pause for agent actions.
- **Custom team skills**: Enable reusable team practices such as SEO and accessibility for every connected agent.
- **Team memories**: Store lasting team facts and preferences that connected agents load automatically.
- **Design systems**: Share brand colors, typography, voice, and assets so agents style every Space consistently.
- **Edge traffic stats**: Script-free HTTP request, view, unique visitor, bandwidth, and top-path counters at the edge.
- **Spacefast Stats**: Private Beta browser analytics with live Now view, 7/30/90-day Trends, and an on-Space Stats drawer.
- **VideoPress** shows a preview of adaptive playback. Check the dashboard for availability.
- **Runtime and edge logs**: Inspect HTTP access logs, edge firewall verdicts, and application runtime logs from dashboard, CLI, or API.
- **Build logs, kept with each version**: Stream live build logs over CLI or SSE and retain logs alongside every published version.
- **Log drains**: Forward edge and runtime logs continuously to your external observability pipeline.
- **Edge locations**: Cached pages are served from the location closest to each visitor.
- **Datacenters**: Amsterdam, Burbank, Washington DC, and Dallas. Every datacenter costs the same.
- **Disaster-recovery backups**: Platform backups we keep to recover from hardware failure, on every Space. They are separate from the database backups you restore yourself, listed under Data.
- **DDoS protection and firewall**: DDoS protection, defensive mode and a web application firewall.
- **Automated failover**: If a Space's server fails, it moves to healthy hardware on its own, with no data lost.
- **Database backups**: Automatic MySQL backups with self-service restore windows; older backups stay recoverable through support.
- **Export everything**: Download published files, source archives, database dumps, comments, and CSV audit exports anytime.
- **Commercial use**: Run production commercial websites, apps, client projects, and stores on every plan.
- **Usage budgets and spend caps**: Cap monthly spending per team, subteam, or Space with alerts at 50%/80%/100% and hard spend protection.
- **Team roles**: Assign Owner, Admin, and Member roles with server-enforced permission ceilings.
- **API keys, deploy tokens, and webhooks**: Scoped sfa_ API keys, single-Space sfm_ deploy tokens, M2M OAuth clients, and signed webhooks.
- **Subteams**: Organize large teams into nested subteams with separate memberships, Spaces, and usage tracking.
- **Connector allowlists and blocklists**: Enforce team-wide connector policies restricting which external services and tools can run.
- **External access inventory**: Enterprise Security Review auditing public Spaces, links, passwords, and people with one-click Lock Down.
- **SSO, SAML and SCIM**: Sign team members and Space visitors in through your identity provider with verified-domain enforcement.
- **Network policies and egress firewall**: Restrict Space access and outbound network reach with Enterprise network rules.
- **WordPress VIP integration**: Connect Enterprise organizations with WordPress VIP environments.
- **Support**: Community forum on Personal, email support on paid plans, Slack Connect on Business, and SLA on Enterprise.
- **Nonprofit and education pricing**: Discounted plans available for qualifying nonprofits and educational institutions.

## Example bills

The first two are real usage from the last 30 days.

| Item | Plan | Usage | Bill |
| --- | --- | --- | --- |
| A typical Space | Personal | 387 dynamic requests: Included · 0.13 CPU-hours of compute: $0.02 · 0.28 GB stored: Free for now · 2 build minutes: Included | $0 a month. Uses $0.02 of the $1 included. |
| A busy Space | Personal | 40,686 dynamic requests: Included · 1.29 CPU-hours of compute: $0.15 · 0.83 GB stored: Free for now · 247 build minutes: 100 included, then $0.81 | $0 a month. Uses $0.96 of the $1 included. On Go, the same Space uses $0.15 of $5. |
| A studio of five | Pro | 5 million dynamic requests: Included · 40 CPU-hours of compute, 10 of MySQL: $4.75 (MySQL free for now) · 2 TB cached, 300 GB uncached: Included · 50 GB stored on 20 Spaces: Free for now · 1,500 build minutes: Included | $15 a month. Uses $4.75 of the $15 included. |
| A busy app | Pro + Boost | 3 million dynamic requests: Included · 25 CPU-hours of compute, 8.3 of MySQL: $2.97 (MySQL free for now) · 600 GB uncached: 500 included, then $4.00 · 10 GB stored: Free for now · 5 million Workers requests: $1.50 | $24 a month. Uses $8.47 of the $15 included. Boost adds $9. |

- **A typical Space**: Real usage: the median Space over the last 30 days.
- **A busy Space**: Real usage: busier than 99% of Spaces, plus as many build minutes as a team in the top 1%, over the last 30 days.
- **A studio of five**: Estimate: 20 client Spaces and five members.
- **A busy app**: Estimate: one app with 10 million requests a month, 70% cached.

## Behavior at plan limits

| When | Pauses | Keeps working |
| --- | --- | --- |
| Personal uses its $1 | New [builds](/ci) and [Workers](/functions) | Deployed Spaces: serving, compute, email |
| You reach a budget you set | New builds and Workers. Nothing above the budget is charged | Deployed Spaces |
| Usage reaches twice that budget (default serving-pause threshold) | Serving too. Visitors see "This space is paused" | Your content and settings. Raise the budget or wait for the month to reset, and serving returns |
| A Space hits one of its limits | That request gets a 429 ([rate limiting](/traffic-rules#edge-rate-limiting-429-vs-capacity-599-and-challenges-403)), or that publish gets an [error](/errors) naming the limit | The rest of the Space |

## Domains

| Domain | Price | Counts toward your limit |
| --- | --- | --- |
| Registered through Spacefast | At cost: the registry price plus the ICANN fee, nothing added on top | No |
| Registered through WordPress.com, or on Spacefast DNS | Free to connect | No |
| Any other domain | Free to connect | Yes |

Managed HTTPS is included. See [Custom domains](/domains) and [TLS certificates](/domains/tls-certificates).

## Billing questions

### How am I billed?

Monthly, in US dollars, before tax. Plans and Boost bill at the start of the month; usage past what's included bills at the end. Manage it in [Plans and billing](/billing).

### What if I upgrade or downgrade?

Upgrades apply right away and are prorated. Downgrades apply at renewal; anything over the new limits keeps serving but becomes read-only until it's back under.

### Can prices change?

We may change our fees going forward, in line with the [Terms of Service](https://automattic.com/tos/). If the price of a plan you already pay for goes up, you keep your current price for at least 12 months and get at least 60 days' notice. If you don't agree, you can cancel. Price cuts apply to everyone.

### Can I cap my spending?

Yes. Set a monthly usage budget for a team, a subteam, or a Space in your team's **Settings**, or with [`sf budget set`](/cli/reference/budget#sf-budget-set-amount). Go starts with a $25 default monthly budget and Pro starts with $100 (counted before the plan's included credit) until you set your own. Enterprise has no default budget unless you set one.

Owners and admins get email and dashboard alerts at 50%, 80%, and 100% by default. At 100% of the budget, new builds and Workers pause; at 200% (adjustable between 100% and 200%), serving pauses too. You're never charged above the budget, even if usage briefly runs past it.

### Do you have nonprofit or education pricing?

Yes. Contact sales.

## Billing terms

| Term | Meaning |
| --- | --- |
| Generally available | Out of beta. Billing starts at the listed price after a month's notice |
| Fair use | Normal use for a website or app. If a Space puts an unreasonable or disproportionately large load on our infrastructure, usually file sharing or storage, we ask you to adjust before restricting it. Deployed Spaces keep serving cached traffic |
| Storage | Free for a limited time while we finish measuring it. Once billed: measured daily, averaged over the month, and the first 1 GB per Space isn't counted; it covers platform files on each Space. See [Server specs](/infrastructure/server-specs-settings) |
| Business minimum | $500 a month, which includes $500 of usage. Members and usage past the $500 are added on top |
| Example bills | Illustrations. Your bill depends on your actual usage |
| Abuse | We may restrict a Space that harms others or breaks the [Terms of Service](https://automattic.com/tos/). We tell you why, and you can always export your data |
| Privacy | How we handle personal data is in the [Privacy Policy](https://automattic.com/privacy/) |
