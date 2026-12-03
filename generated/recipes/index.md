---
title: "Agent workflow recipes"
description: "Step-by-step Spacefast workflows shared across the docs site, docs API, CLI, and MCP server."
seo:
  canonical: "https://spacefast.com/docs/recipes/"
---

These workflow recipes are the exact step-by-step playbooks shared across the Spacefast docs site, `GET /v1/docs/pages/recipes/<slug>`, `sf docs`, and MCP prompts. For framework build guides (Astro, Vite, Next.js, plain HTML), see [Framework recipes](/guides/recipes/html/).

| Recipe | What it covers |
| --- | --- |
| [Create and publish a polished website](/recipes/create-and-publish-site/) | Build a responsive website from a brief. Publish it when requested and verify the live version. |
| [Publish your first small Space](/recipes/first-publish-tutorial/) | Build and publish a tiny editable page, then try comments, a local design comparison, rollback, and access on the same Space. |
| [Publish and verify](/recipes/agent-publish/) | Publish an existing build, confirm the new version is actually live, and return the useful URLs without leaking credentials. |
| [Publish from GitHub Actions](/recipes/github-deploys/) | Create a repository-aware GitHub Actions workflow that builds and publishes with a masked Spacefast token. |
| [Preview changes safely](/recipes/preview-channels/) | Publish branch or pull-request work to an isolated private preview and share it explicitly without touching production. |
| [Claim an anonymous space](/recipes/claim-flow/) | Attach an anonymous space to an account or team before expiry. Keep claim credentials in server or local custody. |
| [Roll back safely](/recipes/rollback-safely/) | Promote a known-good ready version with current rewrites, then prove the live URL serves it. |
| [Set up a custom domain](/recipes/custom-domain/) | Attach a domain, provide the exact DNS records, and wait for HTTPS serving proof before reporting it live. |
| [Ship redirects with a version](/recipes/redirects/) | Add redirect rules to the publish artifact so routing changes are versioned and roll back with the content. |
| [Migrate DNS without avoidable downtime](/recipes/migrate-dns/) | Pre-stage a custom domain, prove certificate readiness, and cut traffic over with a reversible DNS change. |
| [Debug a failed build](/recipes/debug-a-failed-build/) | Use ranked diagnostics and real logs to find why a publish failed or stalled, fix it, and re-verify. |
| [Share](/recipes/manage-access/) | Create narrowly scoped Grants, People, and Links, then verify a concrete request without leaking credentials. |
| [Connect a Space's content to its dashboard](/recipes/zero-content/) | Move a static Space to a Zero capsule whose posts live in WordPress. The content dashboard then edits the posts, and the page lists them. |
| [Share work in Show & Tell](/recipes/show-and-tell/) | Submit a public Space for review, read submission feedback, withdraw an entry, or discover approved work. |
