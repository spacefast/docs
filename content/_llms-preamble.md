---
title: Spacefast for agents
description: Choose a build path and check who can open the result.
---

A Space holds a project's files, versions, access rules, and services. Read a page as Markdown at `https://spacefast.com/docs/publish.md` or fetch `https://spacefast.com/docs/llms-full.txt`. Start with [agent setup](https://spacefast.com/setup.md), [skills](https://api.spacefast.com/skill), or [MCP](https://mcp.spacefast.com).

## Build and update

- Keep basic pages static. Use a Worker for a JavaScript endpoint. Add SpacePress for editable content, accounts, or app logic. See [building options](https://spacefast.com/docs/build.md) and [mixed projects](https://spacefast.com/docs/guides/static-and-spacepress.md).
- Publishing SpacePress requires team approval in Labs. Check access before choosing `sf init --template app`. Use `sf check` and `sf publish --target preview`. SpacePress previews use isolated SQLite. Workers can only query `env.DB` on live versions. Skip any recipe that starts a new Zero capsule. For editable posts, [add a SpacePress blog](https://spacefast.com/docs/guides/recipes/spacepress-blog.md). Use [migration guidance](https://spacefast.com/docs/guides/zero-migration.md) for old Zero projects.
- Reuse the linked Space on updates. Set `createNew: true` only for a separate Space. Keep keys, claim links, upload tokens, and `.spacefast/state.json` private. Check the audience. A live URL can require sign-in.
- Send an `Idempotency-Key` on POST mutations. Poll returned operation handles to completion. When approval pauses a call, wait and resume the saved execution. Never repeat the mutation to bypass approval.
- A person must approve purchases and manage plan changes in the dashboard.

## Find and buy a domain

Send the brief to `POST https://api.spacefast.com/v1/domains/search`. Check each suggestion live with `GET https://api.spacefast.com/v1/domains/research/availability?name=example.com` or `POST` to that availability path with `{"mode":"live","names":["example.com"]}`. Research needs no account. Show status, first-year price, renewal, currency, premium status, and whether Spacefast can sell the name. Mark failed checks unknown. Never present API URLs as purchase links. Buying requires the person's sign-in and approval of the names and total. See [domain research](https://spacefast.com/docs/agents/domain-research.md).

## Look up a contract

Use the [CLI](https://spacefast.com/docs/cli/reference.md), [HTTP publish spec](https://spacefast.com/publish-spec.json), [REST API](https://api.spacefast.com/openapi.json), and [Partner API](https://api.spacefast.com/openapi.partner.json). Search at `GET https://api.spacefast.com/v1/docs/search?q=rollback` and read a result at `GET https://api.spacefast.com/v1/docs/pages/{slug}`.

Ask a question with `POST /v1/docs/answer` or continue an Ask AI conversation with `POST /v1/docs/ask`. Personal agents can discover [Poppy](https://spacefast.com/.well-known/poppy.json).
