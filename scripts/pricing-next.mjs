// The next plans (Personal, Go, Pro, Business, Enterprise and Boost) for the
// draft Pricing & Limits page, content/(account)/pricing.mdx. They are not
// live: GET /v1/pricing still serves the current plans, so this module is the
// one source for every number on that page until the API does.
// components/PricingTable.astro renders it, and blume.config.ts renders the same
// tables as Markdown for .md pages and agents.

const BETA = "Beta";
const SOON = "Soon";
const COMP = "Complimentary";
const YES = "✓";
const NO = "—";

export const PLANS = ["Personal", "Go", "Pro", "Business", "Enterprise"];
export const SPACE_PLANS = ["Personal", "Go", "Pro", "Business", "Boost", "Enterprise"];

const row = (label, tip, values, tag) => ({ label, tip, values, tag });
const NO_LIMIT = "No predefined limit";
const all5 = (value) => [value, value, value, value, value];
const CPU = "$0.1188 per CPU-hour";
// Origin datacenters, named the same everywhere the docs list them.
export const DATACENTERS = "Amsterdam, Burbank, Washington DC, and Dallas";

// Per team, per month: [Personal, Go, Pro, Enterprise]. Business is added from BUSINESS_TEAM.
const TEAM = [
  ["Usage", [
    row("Included usage", "Pays for every metered resource on this page, at the listed prices. Resets every month; unused usage doesn't roll over on any plan.",
      ["$1", "$5", "$15", "Contract"]),
    row("Members", "People who can publish and change settings. Reviewers, commenters, agents and app users are free and never count.",
      ["1", "1", "Free up to 5, then $15/month each", "Contract"]),
  ]],
  ["Compute", [
    row("Compute", "Active CPU time running your Space's code, including Zero apps. Time spent waiting on the network or the database doesn't count.",
      [CPU, CPU, CPU, "Contract"]),
    row("MySQL compute", "Active CPU time your database spends answering queries. Free for a limited time while we finish measuring it.",
      ["Free now, then $0.1188 per CPU-hour†", "Free now, then $0.1188 per CPU-hour†", "Free now, then $0.1188 per CPU-hour†", "Contract"], "comp"),
    row("Dynamic requests", "Requests that run on origin compute. Requests served from cache are free and never count.",
      ["1 million, then $0.25 per million", "3 million, then $0.25 per million", "10 million, then $0.25 per million", "Contract"]),
    row("CI compute (builds)", "Elapsed minutes on a 4 vCPU, 8 GB build machine, including install time. Up to 1 / 1 / 3 builds at once.",
      ["100 min, then $0.0055 per min", "500 min, then $0.0055 per min", "2,000 min, then $0.0055 per min", "Contract"]),
    row("Workers requests", "Requests to your edge functions.",
      ["$0.30 per million", "$0.30 per million", "$0.30 per million", "Contract"]),
    row("Workers compute", "Free for a limited time while we finish measuring it. The price after that is shown.",
      ["Free now, then $0.072 per CPU-hour†", "Free now, then $0.072 per CPU-hour†", "Free now, then $0.072 per CPU-hour†", "Contract"], "comp"),
  ]],
  ["Delivery", [
    row("Cached traffic", "Pages and files served from our edge cache.",
      ["1 TB, then $0.02 per GB", "Fair use", "Fair use", "Fair use"]),
    row("Uncached traffic", "Responses that miss the cache, such as dynamic pages and API responses.",
      ["10 GB, then $0.04 per GB", "100 GB, then $0.04 per GB", "500 GB, then $0.04 per GB", "Contract"]),
  ]],
  ["Storage", [
    row("Storage", "Everything a Space keeps: published versions, media and its MySQL database. Measured daily and averaged over the month. Free for a limited time while we finish measuring it. Once billed, the first 1 GB of every Space isn't counted; it covers platform files we load onto each Space.",
      ["Free now; 1 GB per Space, then $0.10 per GB-month†", "Free now; 1 GB per Space, then $0.10 per GB-month†", "Free now; 1 GB per Space, then $0.10 per GB-month†", "Contract"], "comp"),
    row("Bucket storage", "Files your app stores through the storage API. Free during the beta.",
      ["Free now; 10 GB, then $0.016 per GB-month*", "Free now; 25 GB, then $0.016 per GB-month*", "Free now; 100 GB, then $0.016 per GB-month*", "Contract"], "beta"),
    row("Source control storage", "Your Spaces' Git repositories. Free for a limited time while we finish measuring it.",
      ["Free now; 1 GB, then $0.07 per GB-month†", "Free now; 10 GB, then $0.07 per GB-month†", "Free now; 50 GB, then $0.07 per GB-month†", "Contract"], "comp"),
  ]],
  ["Email, forms and insights", [
    row("Transactional email", "Daily sending limits still apply.",
      ["Free now; 20 a day, then $0.50 per 1,000*", "Free now; 200 a day, then $0.50 per 1,000*", "Free now; 2,000 a day, then $0.50 per 1,000*", "Custom"]),
    row("Spam checks", "Each form submission or comment checked for spam.",
      ["Fair use", "Fair use", "Fair use", "Fair use"]),
    row("Stats events", "Page views and custom events.",
      ["Free for now, fair use", "Free for now, fair use", "Free for now, fair use", "Free for now, fair use"]),
  ]],
  ["Account", [
    row("Spaces", "Personal gets 30, 50 or 100 Spaces when 1, 3 or 5 friends sign up with your referral link.",
      ["20", "100", "500", "Custom"]),
    row("Custom domains", "Domains registered through Spacefast or WordPress.com, and domains using Spacefast DNS, never count.",
      ["20", "100", "500", "Custom"]),
    row("Logs", "Runtime and edge logs: how far back you can look. Build logs are kept with each version.",
      ["Last 1 day", "Last 3 days", "Last 7 days", "Custom, plus log drains"]),
    row("Activity history", "Who did what, when. Nothing is deleted; older entries are hidden on lower plans.",
      ["Last 7 days", "Last 30 days", "Last year", "Custom"]),
  ]],
];

// Per Space: [Personal, Go, Pro, Boost, Enterprise]. Business is added from BUSINESS_SPACE.
const SPACE = [
  ["Compute", [
    row("Compute workers", "How many dynamic requests one Space runs at the same time. Requests beyond that wait briefly, then get a 429.",
      ["2", "2", "4", "8", "Custom"]),
    row("Burst", "Extra compute workers a Space can borrow when the server has room.",
      ["Off", "Up to 4", "Up to 8", "Up to 16", "Custom"]),
    row("Compute memory per request", "Maximum memory available to one dynamic request.", ["512 MB", "512 MB", "1 GB", "2 GB", "2 GB"]),
    row("Workers bundle", "Uncompressed compiled Workers bundle limit on every plan, covering compiled JavaScript, embedded modules, and manifest.",
      ["24 MiB", "24 MiB", "24 MiB", "24 MiB", "24 MiB"]),
    row("Function run time", "The longest one request can run, including time spent waiting on other services. Requests default to 30 s; raise it per route up to this limit.",
      ["60 s", "60 s", "120 s", "300 s", "Custom"]),
  ]],
  ["Storage", [
    row("Disk", "The live Space's files and its MySQL database.",
      ["1 GB", "10 GB", "25 GB", "50 GB", "Up to 1 TB"]),
    row("VideoPress storage", "Ad-free 4K adaptive video. Streaming has no bandwidth limit and never counts toward your traffic. Each video can be up to 5 GB.",
      ["5 GB", "100 GB", "256 GB", "1 TB", "Custom"]),
    row("Version size", "Maximum combined size of all files in one published version.", ["500 MB", "2 GB", "2 GB", "5 GB", "Custom"]),
    row("File size", "Maximum size of a single published asset file in a version.", ["100 MB", "1 GB", "1 GB", "1 GB", "Custom"]),
    row("Files per version", "Maximum number of files allowed in a single published version.", ["20,000", "100,000", "100,000", "100,000", "Custom"]),
    row("Stored file size", "The largest single file your app can store, uploaded directly.",
      ["100 MB", "1 GB", "1 GB", "1 GB", "Custom"]),
    row("Environment variables", "Space-scoped build and runtime variables, write-only secrets by default.",
      ["256, up to 16 KB each, 64 KB total", "256, up to 16 KB each, 64 KB total", "256, up to 16 KB each, 64 KB total", "256, up to 16 KB each, 64 KB total", "Custom"]),
    row("Database backups", "Automatic MySQL backups. The days shown are how far back you can restore yourself; older backups aren't deleted, and support can restore them.",
      ["Daily, restore 7 days back", "Hourly, restore 7 days back", "Hourly, restore 30 days back", "Hourly, restore 30 days back", "Custom"]),
  ]],
  ["Builds", [
    row("Build timeout", "Maximum wall-clock duration for a single remote build before cancellation.", ["30 min", "30 min", "45 min", "2 h", "2 h"]),
  ]],
  ["Scheduling and traffic", [
    row("Crons", "Scheduled jobs that run hourly, daily or weekly. A project config declares at most 8 today, whatever the plan allows.", ["3", "10", "20", "40", "Custom"]),
    row("Advanced crons", "Any five-field crontab schedule, down to every minute. Counts toward the crons above.", [NO, NO, NO, "Up to 10", "Custom"]),
    row("Cron run time", "Maximum execution duration for one scheduled cron invocation.", ["55 s", "55 s", "5 min", "15 min", "Custom"]),
    row("Redirects", "Static redirects plus dynamic ones that use patterns, from spacefast.config.ts, sf.jsonc, or a _redirects file.",
      ["500 + 25 dynamic", "1,000 + 50 dynamic", "1,500 + 75 dynamic", "2,000 + 100 dynamic", "Custom"]),
    row("Header rules", "Custom HTTP response header rules declared in config or Space settings.", ["25", "50", "75", "100", "Custom"]),
    row("Firewall and cache rules", "Edge rules that block, challenge or bypass the cache for matching requests.",
      ["10", "25", "50", "100", "Custom"]),
  ]],
  ["Security", [
    row("DDoS challenge mode", "Turn on a browser challenge for every visitor while a Space is under attack, then turn it off.", [YES, YES, YES, YES, YES]),
    row("Custom certificate", "Bring your own TLS certificate for this Space's domain instead of the managed one.", [NO, NO, NO, YES, YES]),
  ]],
  ["Email and sharing", [
    row("Extra email a day", "Added to the team's daily limit, for this Space only.", [NO, NO, NO, "+5,000", "Custom"]),
    row("Share links", "No set number on any plan. Abuse protections still apply.", all5(NO_LIMIT)),
    row("Pending invitations", "No set number on any plan. Abuse protections still apply.", all5(NO_LIMIT)),
  ]],
];

const all = (value) => [value, value, value, value];
// Every feature: [Personal, Go, Pro, Enterprise]. Business is added from BUSINESS_FEATURES.
const FEATURES = [
  ["Publishing", [
    row("Publish from any agent: CLI, MCP and API", "Publish files, folders, or source from sf CLI, hosted or local MCP, REST API, or SDK.", all(YES)),
    row("Publish without an account, claim it later", "Publish an anonymous Space immediately with drop.fast or HTTP and claim it into a team later.", all(YES)),
    row("Hosted builds for 30+ frameworks", "Remote Spacefast Builds auto-detect Next.js, Astro, Vite, SvelteKit, Nuxt, Hugo, and more.", all(YES)),
    row("Copy any public website (sf migrate)", "Capture a live public website into a static Space from spacefast.com/migrate or sf migrate.", all(YES)),
    row("GitHub deploys and pull request previews", "Connect GitHub repositories for automatic production builds and per-PR preview links.", all(YES)),
    row("Git repository for every Space", "Push directly to a Spacefast Git remote without an external Git provider.", all(YES)),
    row("Source workspaces and GitHub export", "Edit hosted Git repositories via API workspaces without cloning, or export history to GitHub.", all(YES)),
    row("Preview versions and instant rollback", "Every publish creates an immutable version URL; promote or roll back live without rebuilding.", all(YES)),
    row("Visual reviews and screenshots", "Open one-hour visual review sessions, capture version screenshots, and fetch social cards.", all(YES)),
    row("Rename a Space's address", "Rename a Space slug and managed hostname together with automatic forwarding from the old address.", all(YES)),
    row("Move Spaces between teams", "Transfer Spaces, versions, and settings between teams with owner approval.", all(YES)),
    row("Signed-in links agents can hand you", "Agents generate one-use links that open the exact dashboard screen already signed in.", all(YES)),
  ]],
  ["Domains and delivery", [
    row("Managed HTTPS", "Automatic TLS certificate issuance and renewal for managed and custom domains.", all(YES)),
    row("Custom domains", "Connect apex domains or subdomains to any Space; domains on Spacefast DNS never count toward limits.", ["20", "100", "500", "Custom"]),
    row("Register and renew domains at cost", "Buy and auto-renew 370+ generic TLDs at registry price plus ICANN fee with zero markup.", all(YES)),
    row("Spacefast DNS and Domain Connect", "Managed DNS zones with BIND import/export, CLI record edits, and one-click Domain Connect setup.", all(YES)),
    row("SSH domain search", "Search and compare available domain names interactively from any terminal via ssh fastdomainsearch.com.", all(YES)),
    row("Wildcard domains", "Attach wildcard hostnames such as *.example.com to serve every subdomain from one Space.", [NO, NO, YES, YES]),
    row("Global edge cache and purge", "Serve static and cacheable responses from 28+ edge locations with instant cache purges.", all(YES)),
    row("Redirects and header rules", "Declarative redirects, rewrites, SPA fallbacks, and custom HTTP response headers per Space.", ["500 per Space", "1,000 per Space", "1,500 per Space", "Custom"]),
    row("Firewall and cache rules", "Edge Traffic Rules to block, challenge, or bypass cache by path, IP, country, header, or cookie.", ["10 per Space", "25 per Space", "50 per Space", "Custom"]),
    row("Choose a datacenter", `Pick the origin region for a Space: ${DATACENTERS}.`, [NO, YES, YES, YES]),
    row("DDoS challenge mode", "Turn on a browser challenge for every visitor while a Space is under attack, then turn it off.", all(YES)),
    row("Custom certificates", "Bring your own TLS certificate for a Space's domain instead of the managed one.", [NO, "With Boost", "With Boost", YES]),
  ]],
  ["Build apps", [
    row("SpacePress full-stack TypeScript runtime", "Managed full-stack runtime compiling sp/ collections, tables, actions, jobs, and TSX pages.", all(YES)),
    row("MySQL database", "Dedicated MySQL database per Space with typed ORM queries, env.DB SQL binding, sf db, and SQL console.", all(YES)),
    row("Object storage and uploads API", "Runtime file storage separate from published versions, with public/private access and signed URLs.", all(YES)),
    row("Collections, CMS, and server actions", "Typed collections, SQL tables, globals, zero-JS forms, transactional hooks, and Action Scheduler jobs.", all(YES)),
    row("Drafts, revisions, staged versions, RSS, and sitemaps", "Built-in publishing lifecycle, _rev concurrency, previewable staged edits, RSS/Atom feeds, sitemaps, and *.md twins.", all(YES)),
    row("WooCommerce stores", "Native WooCommerce storefront via sf add shop with store(), products, shipping zones, checkout, and cart hooks.", all(YES)),
    row("WordPress REST API, Abilities, and WP-CLI", "SpacePress Admin with live co-editing, proxied or direct REST API, typed Abilities, and allowlisted sf app wp.", all(YES)),
    row("Workers: edge functions", "Server-side JavaScript and TypeScript via functions/, handler.ts, or \"use worker\"; routes with npm support.", all(YES)),
    row("Crons", "Scheduled GET requests in spacefast.config.ts alongside recurring SpacePress jobs and cron() handlers.", ["3 per Space", "10 per Space", "20 per Space", "Custom"]),
    row("Forms with spam checks", "Progressive zero-JS forms wired to typed mutations with built-in spam checking.", all(YES)),
    row("External API proxy", "Rewrite paths to external backends or proxy WordPress REST without exposing origin credentials.", all(YES)),
    row("Page templates", "Customize Spacefast system and error pages (_layout.html, _pages/*.html) and theme.json styling.", [NO, NO, YES, YES]),
    row("Transactional email", "Send signed outbound email from your verified custom domain using React Email templates or Workers.", all(YES)),
    row("Space users and sign-in", "Built-in Sign in with Spacefast (/__spacefast/sign-in) with visitor roles and ctx.user in SpacePress.", all(YES)),
    row("Sign in with Spacefast for your apps", "Register OAuth 2.0 / OIDC apps (sf oauth-apps) so external apps and Spaces accept Spacefast accounts.", all(YES)),
    row("Tag Manager", "Governed analytics and marketing tag revisions, preview sessions, consent policy, and rollbacks.", [NO, YES, YES, YES]),
    row("Connectors to other services", "Connect external REST, GraphQL, and MCP services once with server-sealed credentials for agents and Spaces.", [NO, YES, YES, YES]),
    row("Draw on pages when giving feedback", "Annotate live or preview pages directly inside on-page Comments threads.", [NO, YES, YES, YES]),
  ]],
  ["Sharing and feedback", [
    row("Private by default, share links, passwords", "Every new Space starts private; grant access with scoped share links, Argon2id passwords, or public rules.", all(YES)),
    row("Invitations and access requests", "Invite people by email with path-scoped roles and approve or deny visitor access requests.", all(YES)),
    row("Comments on any page", "Threaded on-page review comments on previews, live Spaces, and embedded external websites.", [NO, YES, YES, YES]),
    row("Show & Tell: share public Spaces for discovery", "Submit public Spaces to Spacefast's community showcase for review and discovery.", all(BETA)),
    row("Live comment updates", "Real-time thread updates, emoji reactions, and unread indicators across open reviewers.", [NO, YES, YES, YES]),
    row("Custom access page without Spacefast branding", "Serve your own branded sign-in and access gate on Enterprise Spaces.", [NO, NO, NO, YES]),
  ]],
  ["Agents", [
    row("Spacefast skills for Claude, Codex and Cursor", "Official plugins, MCP servers, Poppy discovery, and bundled skills via sf setup agent.", all(YES)),
    row("Approval policies and Emergency Pause", "Unified approval inbox, Team Reviews, standing rules, and one-click Emergency Pause for agent actions.", all(YES)),
    row("Custom team skills", "Enable reusable team practices such as SEO and accessibility for every connected agent.", [NO, BETA, BETA, BETA]),
    row("Team memories", "Store lasting team facts and preferences that connected agents load automatically.", [NO, BETA, BETA, BETA]),
    row("Design systems", "Share brand colors, typography, voice, and assets so agents style every Space consistently.", [NO, BETA, BETA, BETA]),
  ]],
  ["Insights", [
    row("Edge traffic stats", "Script-free HTTP request, view, unique visitor, bandwidth, and top-path counters at the edge.", all(YES)),
    row("Spacefast Stats", "Private Beta browser analytics with live Now view, 7/30/90-day Trends, and an on-Space Stats drawer.", all(BETA)),
    row("VideoPress", "Ad-free 4K adaptive video storage and streaming with no bandwidth metering.", all(BETA)),
    row("Runtime and edge logs", "Inspect HTTP access logs, edge firewall verdicts, and application runtime logs from dashboard, CLI, or API.", ["Last 1 day", "Last 3 days", "Last 7 days", "Custom"]),
    row("Build logs, kept with each version", "Stream live build logs over CLI or SSE and retain logs alongside every published version.", all(YES)),
    row("Log drains", "Forward edge and runtime logs continuously to your external observability pipeline.", [NO, NO, NO, YES]),
  ]],
  ["Infrastructure", [
    row("Edge locations", "Cached pages are served from the location closest to each visitor.", all("28+")),
    row("Datacenters", `${DATACENTERS}. Every datacenter costs the same.`, all("4")),
    row("Disaster-recovery backups", "Platform backups we keep to recover from hardware failure, on every Space. They are separate from the database backups you restore yourself, listed under Data.", all(YES)),
    row("DDoS protection and firewall", "DDoS protection, defensive mode and a web application firewall.", all(YES)),
    row("Automated failover", "If a Space's server fails, it moves to healthy hardware on its own, with no data lost.", all(YES)),
  ]],
  ["Data", [
    row("Database backups", "Automatic MySQL backups with self-service restore windows; older backups stay recoverable through support.", ["Daily, 7 days", "Hourly, 7 days", "Hourly, 30 days", "Custom"]),
    row("Export everything", "Download published files, source archives, database dumps, comments, and CSV audit exports anytime.", all(YES)),
  ]],
  ["Team and security", [
    row("Commercial use", "Run production commercial websites, apps, client projects, and stores on every plan.", all(YES)),
    row("Usage budgets and spend caps", "Cap monthly spending per team, subteam, or Space with alerts at 50%/80%/100% and hard spend protection.", all(YES)),
    row("Team roles", "Assign Owner, Admin, and Member roles with server-enforced permission ceilings.", [NO, NO, YES, YES]),
    row("API keys, deploy tokens, and webhooks", "Scoped sfa_ API keys, single-Space sfm_ deploy tokens, M2M OAuth clients, and signed webhooks.", all(YES)),
    row("Subteams", "Organize large teams into nested subteams with separate memberships, Spaces, and usage tracking.", [NO, NO, NO, YES]),
    row("Connector allowlists and blocklists", "Enforce team-wide connector policies restricting which external services and tools can run.", [NO, NO, NO, YES]),
    row("External access inventory", "Enterprise Security Review auditing public Spaces, links, passwords, and people with one-click Lock Down.", [NO, NO, NO, YES]),
    row("SSO, SAML and SCIM", "Sign team members and Space visitors in through your identity provider with verified-domain enforcement.", [NO, NO, NO, YES]),
    row("Network policies and egress firewall", "Restrict Space access and outbound network reach with Enterprise network rules.", [NO, NO, NO, YES]),
    row("WordPress VIP integration", "Connect Enterprise organizations with WordPress VIP environments.", [NO, NO, NO, YES]),
    row("Support", "Community forum on Personal, email support on paid plans, Slack Connect on Business, and SLA on Enterprise.", ["Community", "Email", "Priority email", "Dedicated, with SLA"]),
    row("Nonprofit and education pricing", "Discounted plans available for qualifying nonprofits and educational institutions.", all("Contact sales")),
  ]],
];

// Business (coming soon): from $500 a month with $500 of included usage, $25 per member.
// A row without an override copies Pro when Pro's cell is a yes/no, Beta, Soon
// or Contact sales, and otherwise matches Enterprise, with Contract shown as Custom.
const BUSINESS_TEAM = {
  "Included usage": "$500",
  Members: "$25/month each",
  Compute: CPU,
  "MySQL compute": "Free now, then $0.1188 per CPU-hour†",
  "Workers requests": "$0.30 per million",
  "Workers compute": "Free now, then $0.072 per CPU-hour†",
  Storage: "Free now; 1 GB per Space, then $0.10 per GB-month†",
};
const BUSINESS_SPACE = {
  "Advanced crons": "Custom",
  "Extra email a day": "Custom",
  "DDoS challenge mode": YES,
  "Custom certificate": YES,
  "Share links": NO_LIMIT,
  "Pending invitations": NO_LIMIT,
};
const BUSINESS_FEATURES = {
  "Edge locations": "28+",
  Datacenters: "4",
  "Custom certificates": YES,
  "Log drains": YES,
  Support: "Slack Connect channel",
};

/** Insert the Business column after Pro: an override, Pro's non-limit value, or Enterprise's. */
export function withBusiness(groups, overrides, proIndex = 2) {
  const used = new Set();
  const out = groups.map(([group, rows]) => [group, rows.map((item) => {
    const pro = item.values[proIndex];
    const copies = [YES, NO, BETA, SOON, "Contact sales"].includes(pro);
    const enterprise = item.values.at(-1);
    const value = Object.hasOwn(overrides, item.label) ? overrides[item.label] : copies ? pro : enterprise === "Contract" ? "Custom" : enterprise;
    if (Object.hasOwn(overrides, item.label)) used.add(item.label);
    return { ...item, values: [...item.values.slice(0, proIndex + 1), value, ...item.values.slice(proIndex + 1)] };
  })]);
  const missing = Object.keys(overrides).filter((label) => !used.has(label));
  if (missing.length > 0) throw new Error(`Business override for unknown rows: ${missing.join(", ")}`);
  return out;
}

// Example bills. The first two use real usage across every Space in the last
// 30 days (median and 99th percentile per Space, measured 9 Nov 2026).
export const EXAMPLES = [
  { title: "A typical Space", plan: "Personal", price: "$0", basis: "Real usage: the median Space over the last 30 days.",
    lines: [["387 dynamic requests", "Included"], ["0.13 CPU-hours of compute", "$0.02"], ["0.28 GB stored", "Free for now"], ["2 build minutes", "Included"]],
    note: "Uses $0.02 of the $1 included." },
  { title: "A busy Space", plan: "Personal", price: "$0", basis: "Real usage: busier than 99% of Spaces, plus as many build minutes as a team in the top 1%, over the last 30 days.",
    lines: [["40,686 dynamic requests", "Included"], ["1.29 CPU-hours of compute", "$0.15"], ["0.83 GB stored", "Free for now"], ["247 build minutes", "100 included, then $0.81"]],
    note: "Uses $0.96 of the $1 included. On Go, the same Space uses $0.15 of $5." },
  { title: "A studio of five", plan: "Pro", price: "$15", basis: "Estimate: 20 client Spaces and five members.",
    lines: [["5 million dynamic requests", "Included"], ["40 CPU-hours of compute, 10 of MySQL", "$4.75 (MySQL free for now)"], ["2 TB cached, 300 GB uncached", "Included"], ["50 GB stored on 20 Spaces", "Free for now"], ["1,500 build minutes", "Included"]],
    note: "Uses $4.75 of the $15 included." },
  { title: "A busy app", plan: "Pro + Boost", price: "$24", basis: "Estimate: one app with 10 million requests a month, 70% cached.",
    lines: [["3 million dynamic requests", "Included"], ["25 CPU-hours of compute, 8.3 of MySQL", "$2.97 (MySQL free for now)"], ["600 GB uncached", "500 included, then $4.00"], ["10 GB stored", "Free for now"], ["5 million Workers requests", "$1.50"]],
    note: "Uses $8.47 of the $15 included. Boost adds $9." },
];

// Card processing for Store and payments, at US rates.
export const PAYMENTS = [
  ["Cards", "2.9% + $0.30"],
  ["Apple Pay, Google Pay", "Same as cards"],
  ["International card", "+1.5%"],
  ["Currency conversion", "+1%"],
  ["Klarna", "5.99% + $0.30"],
  ["Affirm, Afterpay", "6% + $0.30"],
  ["Subscriptions", "+1% on orders with a subscription payment"],
  ["Dispute", "$15, refunded if you win"],
  ["Instant payout", "1.5% of the payout"],
];

// Structured tables for components/PricingTable.astro: columns, then [group, rows].
// Row values are plain text; tags and tips are rendered by the component.
const PLAN_HEAD = {
  Personal: { note: "$0, no card" },
  Go: { note: "$5 a month" },
  Pro: { note: "$15 a month" },
  Business: { tag: "soon", note: "From $500, $25 per member" },
  Boost: { note: "+$9 per Space" },
  Enterprise: { note: "Talk to us" },
};
const columnsFor = (names) => names.map((name) => ({ name, ...PLAN_HEAD[name] }));

const AT_A_GLANCE = [
  ["", [
    row("Included usage", "Pays for every metered resource on this page, at the listed prices. Resets every month; unused usage doesn't roll over on any plan.", ["$1", "$5", "$15", "$500", "Contract"]),
    row("Members", "People who can publish and change settings. Reviewers, commenters, agents and app users are free.", ["1", "1", "Free up to 5, then $15/month each", "$25/month each", "Contract"]),
    row("Spaces and custom domains", "Maximum live Spaces and external custom domain groups per team; Spacefast DNS domains never count.", ["20", "100", "500", "Custom", "Custom"]),
    row("Compute workers per Space", "Dynamic requests one Space runs at the same time.", ["2", "2", "4", "Custom", "Custom"]),
    row("Disk per Space", "The live Space's files and its MySQL database.", ["1 GB", "10 GB", "25 GB", "Up to 1 TB", "Up to 1 TB"]),
    row("Database backups", "How far back you can restore yourself. Older backups aren't deleted.", ["Daily, 7 days", "Hourly, 7 days", "Hourly, 30 days", "Custom", "Custom"]),
    row("Support", "Support channels included with the plan, from community help to dedicated SLA.", ["Community", "Email", "Priority email", "Slack Connect", "Dedicated, with SLA"]),
  ]],
];

// In structured tables, a cell that is only a Beta or Soon badge becomes a ✓ (or —),
// and the label moves to the row title, so the cells stay plain values.
function plainRows(groups) {
  return groups.map(([group, rows]) => [group, rows.map((item) => {
    const badges = new Set(item.values.filter((v) => v === BETA || v === SOON));
    if (badges.size === 0) return item;
    const tag = item.tag ?? (badges.has(SOON) ? "soon" : "beta");
    return { ...item, tag, values: item.values.map((v) => (v === BETA ? YES : v === SOON ? "Soon" : v)) };
  })]);
}

// Docs pages that explain a row, linked from its name.
const ROW_LINKS = {
  // Team & Space & Plans at a glance
  "Included usage": "/usage",
  Members: "/teams",
  Compute: "/functions",
  "MySQL compute": "/database",
  "Dynamic requests": "/caching",
  "CI compute (builds)": "/ci",
  "Workers requests": "/functions",
  "Workers compute": "/functions",
  "Cached traffic": "/caching",
  "Uncached traffic": "/caching",
  Storage: "/infrastructure/server-specs-settings",
  "Bucket storage": "/object-storage",
  "Source control storage": "/git",
  "Transactional email": "/email",
  "Spam checks": "/actions",
  "Stats events": "/stats",
  Spaces: "/spaces",
  "Custom domains": "/domains",
  Logs: "/logs",
  "Activity history": "/activity",
  "Compute workers": "/infrastructure/server-specs-settings",
  Burst: "/infrastructure/server-specs-settings",
  "Compute memory per request": "/infrastructure/server-specs-settings",
  "Workers bundle": "/functions",
  "Function run time": "/functions",
  Disk: "/infrastructure/server-specs-settings",
  "VideoPress storage": "/object-storage",
  "Version size": "/versions",
  "File size": "/limits",
  "Files per version": "/versions",
  "Stored file size": "/object-storage",
  "Environment variables": "/environment-variables",
  "Database backups": "/database",
  "Build timeout": "/guides/frameworks",
  Crons: "/crons",
  "Advanced crons": "/crons",
  "Cron run time": "/crons",
  Redirects: "/redirects",
  "Header rules": "/headers",
  "Firewall and cache rules": "/traffic-rules",
  "DDoS challenge mode": "/traffic-rules#defensive-mode-and-browser-challenges",
  "Custom certificate": "/domains/tls-certificates",
  "Extra email a day": "/email",
  "Share links": "/share",
  "Pending invitations": "/share",
  "Spaces and custom domains": "/spaces",
  "Compute workers per Space": "/infrastructure/server-specs-settings",
  "Disk per Space": "/infrastructure/server-specs-settings",
  // Features table: Publishing
  "Publish from any agent: CLI, MCP and API": "/publish",
  "Publish without an account, claim it later": "/agents/anonymous-and-claim",
  "Hosted builds for 30+ frameworks": "/guides/frameworks",
  "Copy any public website (sf migrate)": "/guides/migrate",
  "GitHub deploys and pull request previews": "/git",
  "Git repository for every Space": "/git#push-to-a-spacefast-remote-pushfast",
  "Source workspaces and GitHub export": "/git#source-workspaces-and-github-export",
  "Preview versions and instant rollback": "/versions",
  "Visual reviews and screenshots": "/visual-reviews",
  "Rename a Space's address": "/spaces#rename-a-space",
  "Move Spaces between teams": "/space-transfers",
  "Signed-in links agents can hand you": "/agents",
  // Features table: Domains and delivery
  "Managed HTTPS": "/domains/tls-certificates",
  "Register and renew domains at cost": "/domains/registration",
  "Spacefast DNS and Domain Connect": "/domains/dns",
  "SSH domain search": "/domains/registration",
  "Wildcard domains": "/domains",
  "Global edge cache and purge": "/caching",
  "Redirects and header rules": "/redirects",
  "Choose a datacenter": "/infrastructure/origin-edge-servers",
  "Custom certificates": "/domains/tls-certificates",
  // Features table: Build apps
  "SpacePress full-stack TypeScript runtime": "/build",
  "MySQL database": "/database",
  "Object storage and uploads API": "/object-storage",
  "Collections, CMS, and server actions": "/collections",
  "Drafts, revisions, staged versions, RSS, and sitemaps": "/collections#built-in-content-features",
  "WooCommerce stores": "/collections#native-woocommerce-stores-sf-add-shop",
  "WordPress REST API, Abilities, and WP-CLI": "/wordpress",
  "Workers: edge functions": "/functions",
  "Forms with spam checks": "/actions",
  "External API proxy": "/redirects",
  "Page templates": "/customization",
  "Space users and sign-in": "/users",
  "Sign in with Spacefast for your apps": "/share#offer-sign-in-with-spacefast-in-your-app",
  "Tag Manager": "/tag-manager",
  "Connectors to other services": "/connectors",
  "Draw on pages when giving feedback": "/comments",
  // Features table: Sharing and feedback
  "Private by default, share links, passwords": "/share",
  "Invitations and access requests": "/share#invite-people",
  "Comments on any page": "/comments",
  "Show & Tell: share public Spaces for discovery": "/spaces#show--tell",
  "Live comment updates": "/comments",
  "Custom access page without Spacefast branding": "/customization",
  // Features table: Agents
  "Spacefast skills for Claude, Codex and Cursor": "/agents/skills",
  "Approval policies and Emergency Pause": "/approvals",
  "Custom team skills": "/team-skills",
  "Team memories": "/team-memories",
  "Design systems": "/design-system",
  // Features table: Insights
  "Edge traffic stats": "/stats",
  "Spacefast Stats": "/stats#browser-stats-spacefast-stats",
  VideoPress: "/object-storage",
  "Runtime and edge logs": "/logs",
  "Build logs, kept with each version": "/guides/frameworks#reading-logs",
  "Log drains": "/logs",
  // Features table: Infrastructure
  "Edge locations": "/infrastructure/origin-edge-servers",
  Datacenters: "/infrastructure/origin-edge-servers",
  "Disaster-recovery backups": "/infrastructure/automated-failover",
  "DDoS protection and firewall": "/traffic-rules",
  "Automated failover": "/infrastructure/automated-failover",
  // Features table: Data
  "Export everything": "/exports",
  // Features table: Team and security
  "Commercial use": "/billing",
  "Usage budgets and spend caps": "/usage#usage-budgets",
  "Team roles": "/teams",
  "API keys, deploy tokens, and webhooks": "/api-keys",
  Subteams: "/subteams",
  "Connector allowlists and blocklists": "/connectors",
  "External access inventory": "/security",
  "SSO, SAML and SCIM": "/sso",
  "Network policies and egress firewall": "/security",
  "WordPress VIP integration": "/platforms",
  Support: "/feedback",
  "Nonprofit and education pricing": "/billing",
};
const withLinks = (groups) => groups.map(([group, rows]) => [group, rows.map((item) => ({ ...item, href: item.href ?? ROW_LINKS[item.label] }))]);

/**
 * One table, or only some of its rows, so another page can show plan limits
 * without copying them. `rowLabels` is one label or several joined with " | ".
 */
export function pricingTable(name, rowLabels) {
  const table = fullPricingTable(name);
  if (!rowLabels) return table;
  const all = table.groups.flatMap(([, items]) => items);
  const rows = rowLabels.split(" | ").map((label) => {
    const matches = all.filter((item) => item.label === label);
    if (matches.length !== 1) throw new Error(`Pricing table ${name} has ${matches.length} rows labelled ${label}`);
    return { ...matches[0], href: undefined };
  });
  return { ...table, groups: [["", rows]] };
}

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/^-|-$/gu, "");

/**
 * `{{plan-<table>-<row>-<plan>}}` content variables for every cell of the team
 * and space tables, such as `{{plan-team-members-pro}}`, so prose quotes the
 * same value Pricing & Limits shows.
 */
export function planVariables() {
  const variables = { "plan-datacenters": DATACENTERS };
  for (const name of ["team", "space"]) {
    const { columns, groups } = fullPricingTable(name);
    for (const [, rows] of groups) {
      for (const item of rows) {
        item.values.forEach((value, index) => {
          variables[`plan-${name}-${slug(item.label)}-${slug(columns[index].name)}`] = value;
        });
      }
    }
  }
  return variables;
}

function fullPricingTable(name) {
  switch (name) {
    case "plans":
      return { columns: columnsFor(PLANS), groups: withLinks(AT_A_GLANCE) };
    case "team":
      return { columns: columnsFor(PLANS), groups: withLinks(withBusiness(TEAM, BUSINESS_TEAM)) };
    case "space":
      return { columns: columnsFor(SPACE_PLANS), groups: withLinks(withBusiness(SPACE, BUSINESS_SPACE)), highlight: "Boost" };
    case "features":
      return { columns: columnsFor(PLANS), groups: withLinks(plainRows(withBusiness(FEATURES, BUSINESS_FEATURES))) };
    case "examples":
      return {
        columns: [{ name: "Plan" }, { name: "Usage" }, { name: "Bill" }],
        groups: [["", EXAMPLES.map(({ title: label, plan, price, basis, lines, note }) =>
          row(label, basis, [plan, lines.map(([what, cost]) => `${what}: ${cost}`).join(" · "), `${price} a month. ${note}`]))]],
      };
    case "payments":
      return { columns: [{ name: "Rate" }], groups: [["", PAYMENTS.map(([what, rate]) => row(what, null, [rate]))]] };
    default:
      throw new Error(`Unknown pricing table: ${name}`);
  }
}

const TAG_TEXT = { beta: "Beta", soon: "Soon", comp: "Complimentary" };
const md = (value) => String(value).replaceAll("*", String.raw`\*`).replaceAll("|", String.raw`\|`);

function prefixBase(href, base) {
  if (!base || href.startsWith("http://") || href.startsWith("https://")) return href;
  return `${base.replace(/\/$/u, "")}${href}`;
}

/** The same table as plain Markdown, for .md pages, llms-full.txt and MCP. */
export function pricingTableMarkdown(name, rowLabels, base = "") {
  const { columns, groups } = pricingTable(name, rowLabels);
  const head = columns.map((c) => [c.name, c.tag ? `(${TAG_TEXT[c.tag]})` : "", c.note ? `— ${c.note}` : ""].filter(Boolean).join(" "));
  const lines = [`| Item | ${head.map(md).join(" | ")} |`, `| --- | ${columns.map(() => "---").join(" | ")} |`];
  const notes = [];
  for (const [group, rows] of groups) {
    if (group) lines.push(`| **${md(group)}** | ${columns.map(() => "").join(" | ")} |`);
    for (const item of rows) {
      const label = item.href ? `[${md(item.label)}](${prefixBase(item.href, base)})` : md(item.label);
      lines.push(`| ${label}${item.tag ? ` (${TAG_TEXT[item.tag]})` : ""} | ${item.values.map(md).join(" | ")} |`);
      if (item.tip) notes.push(`- **${md(item.label)}**: ${md(item.tip)}`);
    }
  }
  return notes.length ? `${lines.join("\n")}\n\n${notes.join("\n")}` : lines.join("\n");
}
