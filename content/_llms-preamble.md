---
title: Spacefast for agents
description: Choose a build path and check who can open the result.
---

Build on the user’s existing Space. It keeps versions, settings, access and services together. Use the project’s libraries, generated types and team guidance before adding dependencies. Ask about the outcome when a choice affects the user, such as who can read submissions or which inbox receives them. Read pages as Markdown, e.g. https://spacefast.com/docs/publish.md. Use [setup](https://spacefast.com/setup.md), [skills](https://api.spacefast.com/skill) or [MCP](https://mcp.spacefast.com).

## Build and update

- Resolve the Space and version. Check pending edits and team guidance. Ask who needs access and what should change. Reuse the linked Space unless the user wants a separate one (`createNew: true`).
- Keep existing HTML, Next.js, Astro and other framework projects. They can run independently. For a new managed app, run `sf init --template app` in an empty directory. Spacefast manages SpacePress for collections, app users, data and files.
- Check for a starter with `sf search "add form"` and `sf map --json`. Review `sf add form --dry-run` before editing. Respect skipped files.
- Use queries for reads, mutations for writes and Abilities for discovery. In Workers use `env.SPACE.action`. Verify visitor access in the operation.
- Run `sf check` and review `sf publish --target preview --dry-run --json`. With permission, publish a preview. Test the version URL and audience. Preview records are isolated. External calls can reach real accounts.
- Protect keys, claim links, upload tokens and `.spacefast/state.json`. A live URL may require sign-in.
- Send an `Idempotency-Key` on POST mutations. Poll operation handles. Resume saved approvals without repeating writes. People approve purchases and manage plans in the dashboard.

## Find and buy a domain

Send the brief to `POST /v1/domains/search`. Check each suggestion with `GET /v1/domains/research/availability?name=example.com` or batch POST with `{"mode":"live","names":["example.com"]}`. No account needed. Show status, first-year and renewal prices, currency, premium status and purchase eligibility. Mark failed checks unknown. Never use API URLs as purchase links. Buying requires sign-in and approval of names and total.

## Look up a contract

Check `tools/list` for allowed MCP calls. Only On-Device MCP exposes `search_connector_tools`. If a tool is absent, give the corresponding command and verification steps.

Use the [CLI](https://spacefast.com/docs/cli/reference.md), [HTTP publish spec](https://spacefast.com/publish-spec.json), [REST API](https://api.spacefast.com/openapi.json), and [Partner API](https://api.spacefast.com/openapi.partner.json). Search at `GET https://api.spacefast.com/v1/docs/search?q=rollback` and read a result at `GET https://api.spacefast.com/v1/docs/pages/{slug}`.

Ask a question with `POST /v1/docs/answer` or continue an Ask AI conversation with `POST /v1/docs/ask`. Personal agents can discover [Poppy](https://spacefast.com/.well-known/poppy.json).
